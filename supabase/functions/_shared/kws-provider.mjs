// Candidate KWS integration. No Deno listener, credentials, ambient fetch or
// fallback provider. Only the isolated rehearsal supplies a transport and policy.
// https://dev.epicgames.com/docs/kids-web-services/age-verification-service/av-service-integration
// https://dev.epicgames.com/docs/kids-web-services/age-verification-service/set-up/av-service-configure-webhook
import {readBytes,reply} from './payment-http.mjs';

const auth='https://auth.kidswebservices.com/auth/realms/kws/protocol/openid-connect/token';
const send='https://api.kidswebservices.com/v1/verifications/send-email';
const uuid=s=>typeof s==='string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);
const emailOk=s=>typeof s==='string' && s.length<=254 && /^[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+$/u.test(s);
const secretOk=s=>typeof s==='string' && /^[!-~]{16,4096}$/.test(s);
const json=msg=>/^application\/json(?:;|$)/i.test(msg.headers.get('content-type')??'');
const utf8=new TextEncoder();
const parse=bytes=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
const unavailable=()=>new Error('Age check unavailable');
function check(ok) { if (!ok) throw unavailable(); }

export function createKwsProvider({clientId,apiKey,request,timeoutMs=6000}={}) {
  check(typeof clientId==='string' && /^[\w.-]{1,256}$/.test(clientId) && secretOk(apiKey) &&
    typeof request==='function' && request!==globalThis.fetch &&
    Number.isInteger(timeoutMs) && timeoutMs>0 && timeoutMs<=8000);
  const basic='Basic '+btoa(clientId+':'+apiKey);

  async function post(url,authorization,type,body,status) {
    const controller=new AbortController();
    let timer;
    try {
      const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(unavailable()),timeoutMs);});
      const run=async()=>{
        const res=await request(url,{method:'POST',body,cache:'no-store',redirect:'error',
          signal:controller.signal,headers:{'User-Agent':'Scanborn/1.0','Accept':'application/json',
            'Content-Type':type,Authorization:authorization}});
        check(!res.redirected && res.status===status && json(res));
        return parse(await readBytes(res,16384));
      };
      return await Promise.race([run(),timeout]);
    } catch {
      controller.abort();
      throw unavailable();
    } finally { clearTimeout(timer); }
  }

  async function start(reference,email) {
    check(uuid(reference) && emailOk(email));
    const token=await post(auth,basic,'application/x-www-form-urlencoded',
      'grant_type=client_credentials&scope=verification',200);
    check(typeof token?.access_token==='string' && /^[\w.~+/-]{1,8192}={0,2}$/.test(token.access_token) &&
      Number.isSafeInteger(token.expires_in) && token.expires_in>0);
    // The API acknowledges the mail request only. Never infer verification
    // from a 202 or retry an ambiguous dispatch in the player's request.
    const data=await post(send,'Bearer '+token.access_token,'application/json',
      JSON.stringify({email,externalPayload:reference,location:'GB',language:'en',userContext:'age'}),202);
    check(data?.response?.trustEmailRequestAccepted===true);
    return {sessionId:reference};
  }
  return Object.freeze({kind:'kws',start});
}

function exact(value,keys) {
  return value && typeof value==='object' && !Array.isArray(value) &&
    Object.keys(value).length===keys.length && keys.every(k=>Object.hasOwn(value,k));
}
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(text))),
  n=>n.toString(16).padStart(2,'0')).join('');

async function verify(req,secrets) {
  const header=req.headers.get('x-kws-signature')??'';
  check(/^t=\d{13}(?:,\s?v1=[a-f0-9]{64}){1,2}$/.test(header));
  const [time,...parts]=header.split(/,\s?/);
  const timestamp=time.slice(2);
  check(Math.abs(Date.now()-Number(timestamp))<=300000);
  const bytes=await readBytes(req,8192);
  const signed=new Uint8Array(timestamp.length+1+bytes.length);
  signed.set(utf8.encode(timestamp+'.'));
  signed.set(bytes,timestamp.length+1);
  // During key rotation Epic signs the exact bytes with up to two v1 keys.
  let valid=false;
  for (const secret of secrets) {
    const key=await crypto.subtle.importKey('raw',utf8.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
    for (const part of parts) {
      const sig=Uint8Array.from(part.slice(3).match(/../g),pair=>parseInt(pair,16));
      if (await crypto.subtle.verify('HMAC',key,sig,signed)) valid=true;
    }
  }
  check(valid && Math.abs(Date.now()-Number(timestamp))<=300000);
  return parse(bytes);
}

// A success webhook has no method field. The ID policy must be confirmed
// independently, including AgeGraph reuse. No production attestation is wired.
export function createKwsWebhook({orgId,productId,secrets,db,confirmIdPolicy}={}) {
  const off=()=>reply({received:false},503);
  if (!uuid(orgId) || !uuid(productId) || !Array.isArray(secrets) || ![1,2].includes(secrets.length) ||
      !secrets.every(secretOk) || typeof db?.query!=='function' || typeof confirmIdPolicy!=='function') return off;
  const keys=[...secrets];
  return async req=>{
    if (req.method!=='POST') return reply({received:false},405);
    let ref,mailTag,transactionTag,time;
    try {
      check(json(req));
      const event=await verify(req,keys);
      check(exact(event,['name','time','orgId','productId','payload']) &&
        event.name==='age-verified' && event.orgId===orgId && event.productId===productId);
      time=event.time;
      check(typeof time==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(time) &&
        Date.parse(time)<=Date.now()+30000 && Date.parse(time)>=Date.now()-900000);
      const p=event.payload;
      check(exact(p,['email','externalPayload','status']) && uuid(p.externalPayload) && emailOk(p.email));
      const s=p.status;
      check(exact(s,['verified','transactionId','verifiedMinimumAge']) && s.verified===true &&
        s.verifiedMinimumAge===18 && typeof s.transactionId==='string' && /^[\w.-]{1,200}$/.test(s.transactionId));
      ref=p.externalPayload;
      mailTag=await digest(ref+':'+p.email);
      transactionTag=await digest(s.transactionId);
    } catch { return reply({received:false},400); }
    try {
      if (await confirmIdPolicy({orgId,productId})!==true) return off();
      // This separate role can only record evidence. It cannot grant approval.
      // Identical acknowledgements hide whether an attempt still exists.
      await db.query('select scanborn_payments.record_kws($1,$2,$3,$4) as result',
        [ref,mailTag,transactionTag,time]);
      return reply({received:true});
    } catch { return off(); }
  };
}
