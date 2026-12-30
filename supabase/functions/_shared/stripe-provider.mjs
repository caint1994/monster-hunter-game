// Private transport. The issuer and verifier use separate restricted keys.
// Every route is fixed here. Callers never supply a host, path or headers.
import {liveWallet,sandboxWallet} from './stripe-mode.mjs';
const version = '2026-12-16.endive';
const ids = {
  payment_intent:/^pi_[a-zA-Z0-9]{1,200}$/,
  charge:/^ch_[a-zA-Z0-9]{1,200}$/,
  refund:/^re_[a-zA-Z0-9]{1,200}$/,
  dispute:/^du_[a-zA-Z0-9]{1,200}$/,
  review:/^prv?_[a-zA-Z0-9]{1,200}$/
};
const sessionsPath = 'checkout/sessions';
const failure = () => new Error('Stripe request unavailable');
function check(ok) {
  if (!ok) throw failure();
}
async function readJSON(response) {
  const max = 2*1024*1024;
  check(response.status===200 && !response.redirected &&
    /^application\/json(?:;|$)/i.test(response.headers.get('content-type')) &&
    Number(response.headers.get('content-length'))<=max);
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8',{fatal:true});
  let size=0, text='';
  for (;;) {
    const {value,done} = await reader.read();
    if (done) break;
    size+=value.byteLength;
    check(size<=max);
    text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
}

export const createStripeProvider = options => transport(liveWallet,options);
export const createSandboxProvider = options => transport(sandboxWallet,options);

function transport(mode,{key,request=fetch,role,timeoutMs=8000}={}) {
  function checkId(type,id) {
    const pattern=type==='checkout.session'?mode.session:ids[type];
    check(typeof id==='string' && pattern.test(id));
  }
  check(['issuer','verifier'].includes(role) && typeof request==='function' &&
    typeof key==='string' && mode.key.test(key) &&
    Number.isInteger(timeoutMs) && timeoutMs>0 && timeoutMs<=8000);

  // A timeout covers receiving the body too. No hidden retries or upstream
  // details in errors. The caller can retry the same confirmed order safely.
  async function call(path,type,id,body,idempotencyKey) {
    const headers = {Authorization:'Bearer '+key,'Stripe-Version':version};
    if (body!==undefined) {
      check(role==='issuer' && typeof idempotencyKey==='string' &&
        /^[a-zA-Z0-9._:-]{1,255}$/.test(idempotencyKey));
      headers['Content-Type']='application/x-www-form-urlencoded';
      headers['Idempotency-Key']=idempotencyKey;
    }
    const controller = new AbortController();
    let timer;
    try {
      const timeout = new Promise((_,reject)=>{ timer=setTimeout(()=>reject(failure()),timeoutMs); });
      const operation = async()=>{
        const response=await request('https://api.stripe.com/v1/'+path,{
          method:body===undefined?'GET':'POST',headers,body,redirect:'error',
          signal:controller.signal,cache:'no-store'
        });
        return readJSON(response);
      };
      const item=await Promise.race([operation(),timeout]);
      check(item?.object===type);
      if (type==='list') {
        check(Array.isArray(item.data) && item.data.length<=100 && typeof item.has_more==='boolean');
      } else {
        checkId(type,item.id);
        check(item.livemode===mode.live && (id===null || item.id===id));
      }
      return item;
    } catch {
      controller.abort();
      throw failure();
    } finally { clearTimeout(timer); }
  }

  const retrieve = (path,type,allowed) => async (id,options={})=>{
    checkId(type,id);
    let query='';
    if (options.expand!==undefined) {
      check(allowed && Array.isArray(options.expand) && options.expand.length===1 &&
        options.expand[0]===allowed);
      query='?'+new URLSearchParams({'expand[]':allowed});
    }
    return call(path+'/'+id+query,type,id);
  };
  const history = type => Object.freeze({async list({charge,limit,starting_after}) {
    checkId('charge',charge);
    check(Number.isInteger(limit) && limit>=1 && limit<=100);
    const query=new URLSearchParams({charge,limit:String(limit)});
    if (starting_after!==undefined) {
      checkId(type,starting_after);
      query.set('starting_after',starting_after);
    }
    return call(type+'s?'+query,'list');
  }});

  const sessions={retrieve:retrieve(sessionsPath,'checkout.session',
    role==='issuer'?'payment_intent':'payment_intent.latest_charge')};
  if (role==='issuer') {
    sessions.create=async (params,options)=>{
      check(params?.mode==='payment' && typeof params==='object' && !Array.isArray(params));
      const form=new URLSearchParams();
      for (const [name,value] of Object.entries(params)) {
        check(typeof value==='string' || Number.isSafeInteger(value) || typeof value==='boolean');
        form.set(name,String(value));
      }
      return call(sessionsPath,'checkout.session',null,form,options?.idempotencyKey);
    };
    sessions.expire=async id=>{
      checkId('checkout.session',id);
      return call(sessionsPath+'/'+id+'/expire','checkout.session',id,
        new URLSearchParams(),'scanborn-expire-'+id);
    };
  }
  const checkout=Object.freeze({sessions:Object.freeze(sessions)});
  if (role==='issuer') return Object.freeze({checkout});
  return Object.freeze({
    checkout,refunds:history('refund'),disputes:history('dispute'),
    charges:Object.freeze({retrieve:retrieve('charges','charge','payment_intent')}),
    reviews:Object.freeze({retrieve:retrieve('reviews','review')}),
    paymentIntents:Object.freeze({retrieve:retrieve('payment_intents','payment_intent')})
  });
}
