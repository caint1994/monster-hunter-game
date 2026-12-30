// Private age-check service. The browser can ask to start, check or cancel.
// It cannot choose an identity, a provider session or an approval outcome.
import {readBytes,reply} from '../_shared/payment-http.mjs';
import {paymentDatabase,playerAuth} from '../_shared/checkout-runtime.mjs';
import {createAdultProvider} from '../_shared/adult-provider.mjs';

const site='https://scanbornmonsters.com';
const cors={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Vary':'Origin'};
const respond=(data,status=200)=>reply(data,status,cors);
const uuid=v=>typeof v==='string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);
const terminal=['disabled','unverified','expired','revoked','declined','cancelled','limited','error'];
const safeError=()=>respond({status:'error'},503);
function requireCheck(ok) {
  if (!ok) throw new Error('Age check unavailable');
}

export function createAgeHandler({db,provider,authenticate,enabled=false}={}) {
  // The server chooses the method. Never forward an old Digital ID consent
  // to an email-based service or accept a provider name from the browser.
  const kws=provider?.kind==='kws';
  const result=data=>respond(kws?{...data,provider:'kws'}:data);
  return async req=>{
    if (req.headers.get('origin')!==site) return reply({status:'disabled'},403);
    if (req.method==='OPTIONS') return new Response(null,{status:204,headers:cors});
    if (req.method!=='POST') return respond({status:'disabled'},405);
    if (enabled!==true) return respond({status:'disabled'});
    let body;
    try {
      requireCheck(/^application\/json(?:;|$)/i.test(req.headers.get('content-type')??''));
      body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBytes(req,1024)));
      requireCheck(uuid(body?.expectedUser) && ['start','status','cancel'].includes(body.action));
      const start=body.action==='start';
      requireCheck(Object.keys(body).length===(start?3:2) &&
        (!start || body.consent===(kws?'kws-gb-id-v1':true)));
    } catch { return respond({status:'error'},400); }
    let user;
    try {
      user=await authenticate(req.headers.get('authorization'));
      requireCheck(user?.id===body.expectedUser && uuid(user.sessionId));
    } catch { return respond({status:'disabled'},401); }

    async function step(action,ref=null,session=null) {
      const {rows}=await db.query('select scanborn_payments.age_step($1,$2,$3,$4,$5) as result',
        [user.id,user.sessionId,kws?'kws-'+action:action,ref,session]);
      return rows[0].result;
    }
    try {
      let state=await step(body.action);
      if (body.action==='start' && state.status==='creating') {
        requireCheck(uuid(state.ref));
        let session;
        try {
          session=(await provider.start(state.ref,kws?state.email:undefined)).sessionId;
          requireCheck(uuid(session));
        } catch {
          // Erase only this unbound attempt. Never include upstream diagnostics.
          await step('error',state.ref);
          return result({status:'error'});
        }
        state=await step('bind',state.ref,session);
      } else if (!kws && ['status','start'].includes(body.action) && state.status==='pending') {
        // A lost create reply can be retried. Only reissue the URL while the
        // provider confirms that the original session has never been used.
        requireCheck(uuid(state.session) && uuid(state.ref));
        const outcome=await provider.result(state.session,state.ref);
        requireCheck(['pending','waiting','approved','declined','cancelled','error'].includes(outcome));
        const session=state.session;
        state=await step(outcome==='waiting'?'pending':outcome,state.ref,session);
        if (state.status==='pending') {
          if (outcome==='waiting') return respond({status:'waiting'});
          state.session=session;
        }
      }

      // Construct a minimal response. Never reflect a DB row or provider data.
      if (state.status==='verified') {
        const until=new Date(state.until);
        requireCheck(until.getTime()>Date.now());
        return result({status:'verified',until:until.toISOString()});
      }
      if (!kws && state.status==='pending' && body.action==='start') {
        requireCheck(uuid(state.session));
        return respond({status:'pending',url:provider.url(state.session)});
      }
      if (state.status==='pending' || state.status==='waiting') return result({status:state.status});
      requireCheck(terminal.includes(state.status));
      return result({status:state.status});
    } catch (err) {
      if (err?.code==='42501') return respond({status:'disabled'},403);
      return safeError();
    }
  };
}

// The dedicated runtime reads no Stripe, service-role or wallet credentials.
export function ageRuntime({env,Pool,request=fetch}) {
  try {
    // KWS has no deployed wiring or method assurance yet. Didit is a separate
    // backup candidate. Unknown configuration never falls back to Yoti.
    if (env('SCANBORN_AGE_CHECKS')!=='enabled' || env('SCANBORN_AGE_PROVIDER')!=='yoti')
      return createAgeHandler();
    const supabase=env('SUPABASE_URL');
    const provider=createAdultProvider({sdkId:env('SCANBORN_AGE_SDK_ID'),apiKey:env('SCANBORN_AGE_API_KEY'),request});
    const authenticate=playerAuth({supabase,anon:env('SUPABASE_ANON_KEY'),request});
    const db=paymentDatabase(Pool,env('SCANBORN_AGE_DATABASE_URL'),'age',supabase);
    return createAgeHandler({enabled:true,db,provider,authenticate});
  } catch { return createAgeHandler(); }
}
