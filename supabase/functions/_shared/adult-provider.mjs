// Server only. Yoti hosted Age Verification API, restricted to Digital ID.
// https://developers.yoti.com/age-verification/digital-id
// https://developers.yoti.com/age-verification/results
import {readBytes} from './payment-http.mjs';

const endpoint='https://age.yoti.com/api/v1/sessions';
const callback='https://scanbornmonsters.com/age-return';
const ttl=900;
const uuid=value=>typeof value==='string' &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value);
const failure=()=>new Error('Age check unavailable');
function check(value) {
  if (!value) throw failure();
}

function current(expiry) {
  if (typeof expiry!=='string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?(?:Z|[+-]\d\d:\d\d)$/.test(expiry)) return false;
  const remaining=Date.parse(expiry)-Date.now();
  return remaining>0 && remaining<=(ttl+30)*1000;
}

// Input is the private server's stored provider session ID. Never accept an
// arbitrary provider link or a callback query parameter as a result or target.
export function createAdultProvider({sdkId,apiKey,request=fetch,timeoutMs=8000}={}) {
  check(uuid(sdkId) && typeof apiKey==='string' && /^[a-zA-Z0-9._~+/-]{16,4096}={0,2}$/.test(apiKey) &&
    typeof request==='function' && Number.isInteger(timeoutMs) && timeoutMs>0 && timeoutMs<=8000);

  const url=sessionId=>{
    check(uuid(sessionId));
    return 'https://age.yoti.com/yoti?sessionId='+sessionId+'&sdkId='+sdkId;
  };

  async function call(path,body) {
    const controller=new AbortController();
    let timer;
    try {
      const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(failure()),timeoutMs);});
      const read=async()=>{
        const response=await request(endpoint+path,{
          method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
          headers:{Authorization:'Bearer '+apiKey,'Yoti-Sdk-Id':sdkId,'Content-Type':'application/json'},
          cache:'no-store',redirect:'error',signal:controller.signal
        });
        check(response.status===200 && !response.redirected &&
          /^application\/json(?:;|$)/i.test(response.headers.get('content-type')));
        const bytes=await readBytes(response,65536);
        const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
        check(data && typeof data==='object' && !Array.isArray(data) &&
          !data.sandbox && !data.test_mode && !data.is_sandbox);
        return data;
      };
      return await Promise.race([read(),timeout]);
    } catch {
      controller.abort();
      // The upstream response and exceptions can include credentials or PII.
      throw failure();
    } finally { clearTimeout(timer); }
  }

  async function start(reference) {
    check(uuid(reference));
    const data=await call('',{
      type:'OVER',ttl,reference_id:reference,
      digital_id:{allowed:true,threshold:18,age_estimation_allowed:false},
      callback:{auto:true,url:callback},cancel_url:callback,
      retry_enabled:false,resume_enabled:false
    });
    // The creation schema guarantees id and expires_at. Some versions also
    // return status. Never approve a player from the creation response.
    check(current(data.expires_at) && (data.status===undefined || data.status==='PENDING') &&
      (data.sdk_id===undefined || data.sdk_id===sdkId) &&
      (data.reference_id===undefined || data.reference_id===reference));
    return {sessionId:data.id,url:url(data.id)};
  }

  async function result(sessionId,reference) {
    check(uuid(sessionId) && uuid(reference));
    const data=await call('/'+sessionId+'/result');
    check(data.id===sessionId && data.sdk_id===sdkId && data.reference_id===reference);
    if (data.status==='CANCELLED' || data.status==='EXPIRED') return 'cancelled';
    if (data.status==='ERROR' || !current(data.expires_at)) return 'error';
    const digital=data.digital_id;
    // Some result versions omit age_estimation_allowed. The stored session
    // was created with estimates explicitly disabled. Reject contradictory
    // settings, including other enabled methods, even on a COMPLETE result.
    check(data.type==='OVER' && digital?.allowed===true && digital.threshold===18 &&
      (digital.age_estimation_allowed===undefined || digital.age_estimation_allowed===false) &&
      !digital.age_estimation_threshold && !data.rule_id && !data.retry_enabled && !data.resume_enabled &&
      !Object.entries(data).some(([key,value])=>key!=='digital_id' && value?.allowed));
    switch (data.status) {
      case 'PENDING': return 'pending';
      case 'PROCESSING':
      case 'IN_PROGRESS': return 'waiting';
      case 'FAIL': return 'declined';
      case 'COMPLETE':
        // In OVER mode age echoes the tested threshold, never a date of birth.
        check(data.method==='DIGITAL_ID' && data.age===18);
        return 'approved';
      default: return 'error';
    }
  }
  return Object.freeze({start,result,url});
}
