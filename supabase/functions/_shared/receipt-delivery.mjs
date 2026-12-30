// Isolated rehearsal. No entry point, credentials or mail provider.
// PostgreSQL owns leases, retries and eligibility. The injected test inbox
// must deduplicate by deliveryId across attempts, including a lost response.
const uuid=value=>typeof value==='string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);
const mailbox=value=>typeof value==='string' && value.indexOf('@')<=64 &&
  /^[a-zA-Z0-9_+-]+(?:\.[a-zA-Z0-9_+-]+)*@scanborn\.invalid$/.test(value);
const subject='Scanborn order confirmation (test only)';

function stamp(value) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/.test(value)) return false;
  const millis=value.slice(0,23)+'Z';
  return new Date(millis).toJSON()===millis;
}

// The private confirmation is authoritative. Only the loopback rehearsal
// supplies an additional, immutable copy of the expected UK-02 wording.
function validDocument(text,sandboxTerms) {
  if (typeof text!=='string' || text.length>16000 ||
      /[\x00-\x09\x0b-\x1f\x7f<>]|https?:|\b(?:cs|ch|pi|re|sk|rk|whsec)_/i.test(text)) return false;
  const [title,ref,paid,pack,status,gap,agreed,supply,cancel,space,terms,notice]=text.split('\n',12);
  const verified=paid?.slice('Payment verified '.length);
  const accepted=agreed?.slice('Choices agreed '.length);
  return title==='SCANBORN · ORDER CONFIRMATION · TEST ONLY' &&
    ref?.startsWith('Reference ') && uuid(ref.slice('Reference '.length)) &&
    paid?.startsWith('Payment verified ') && stamp(verified) &&
    /^[1-9]\d{2,3} ST · GBP £\d{1,2}\.\d{2} · One-time card payment$/.test(pack) &&
    status==='Check Game receipts for current delivery, refund or dispute status.' && gap==='' &&
    agreed?.startsWith('Choices agreed ') && stamp(accepted) && accepted<=verified &&
    supply?.startsWith('Yes — I want Scanborn to supply these tokens ') &&
    cancel?.startsWith('Yes — I understand that once supply starts ') && space==='' &&
    (sandboxTerms===undefined ? terms==='Scanborn UK purchase terms · UK-01 · Review only' :
      terms==='Scanborn UK purchase terms · UK-02 · Review only' &&
      supply==='Yes — '+sandboxTerms.earlySupply && cancel==='Yes — '+sandboxTerms.cancelRight &&
      text.split('\n').slice(10).join('\n')===sandboxTerms.text) &&
    notice?.startsWith('This is an isolated rehearsal.') && notice.endsWith('No real charge.') &&
    text.endsWith('Never send a card number, ID, password, login code or private link.');
}

export function createReceiptDelivery({db,inbox,limit=5,timeoutMs=5000,sandboxTerms}={}) {
  if (typeof db?.query!=='function' || typeof inbox?.send!=='function' || inbox.send===globalThis.fetch ||
      (sandboxTerms!==undefined && (sandboxTerms?.version!=='UK-02' || !Object.isFrozen(sandboxTerms))) ||
      !Number.isInteger(limit) || limit<1 || limit>25 ||
      !Number.isInteger(timeoutMs) || timeoutMs<1 || timeoutMs>10000)
    throw Error('Invalid receipt worker configuration');

  async function scalar(sql,args,key) {
    const {rows}=await db.query(sql,args);
    if (!Array.isArray(rows) || rows.length!==1 || !Object.hasOwn(rows[0],key))
      throw Error('Invalid receipt response');
    return rows[0][key];
  }

  async function submit(message) {
    const {deliveryId,to,document}=message;
    if (Object.keys(message).length!==3 || !uuid(deliveryId) || !mailbox(to) || !validDocument(document,sandboxTerms))
      return 'review';
    const controller=new AbortController();
    let timer;
    try {
      const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Inbox timeout')),timeoutMs);});
      const attempt=inbox.send({idempotencyKey:deliveryId,to,subject,text:document},{signal:controller.signal});
      const result=await Promise.race([attempt,timeout]);
      // Acceptance records submission only. Never infer inbox delivery.
      return result==='accepted' || result==='retry' ? result : 'review';
    } catch {
      controller.abort();
      return 'retry';
    } finally { clearTimeout(timer); }
  }

  let busy=false;
  async function batch(signal) {
    const counts={accepted:0,retry:0,review:0,skipped:0,errors:0};
    try {
      for (let i=0;i<limit && !signal?.aborted;i++) {
        const lease=await scalar('select scanborn_payments.claim_receipt() as lease',[],'lease');
        if (lease===null) break;
        if (!uuid(lease)) throw Error('Invalid receipt lease');
        const message=await scalar('select scanborn_payments.read_receipt($1) as message',[lease],'message');
        if (message===null) { counts.skipped++; continue; }
        const outcome=await submit(message);
        const finished=await scalar('select scanborn_payments.finish_receipt($1,$2) as finished',
          [lease,outcome],'finished');
        if (typeof finished!=='boolean') throw Error('Invalid receipt completion');
        counts[finished ? outcome : 'skipped']++;
      }
    } catch {
      // Stop on database uncertainty. Leave any outstanding lease to expire.
      // No raw errors, references, addresses or document text reach the host.
      counts.errors++;
    }
    return counts;
  }

  async function tick() {
    if (busy) return {busy:1};
    busy=true;
    try { return await batch(); }
    finally { busy=false; }
  }

  // An explicit, cancellable rehearsal. Finish an in-flight claim before
  // stopping and wait between batches, even when the database is unavailable.
  async function watch(signal,intervalMs=30000) {
    if (!(signal instanceof AbortSignal) || !Number.isInteger(intervalMs) ||
        intervalMs<100 || intervalMs>300000) throw Error('Invalid receipt polling settings');
    if (busy) return {busy:1};
    busy=true;
    const totals={accepted:0,retry:0,review:0,skipped:0,errors:0};
    try {
      while (!signal.aborted) {
        const counts=await batch(signal);
        for (const key of Object.keys(totals)) totals[key]+=counts[key];
        if (signal.aborted) break;
        await new Promise(resolve=>{
          function wake() {
            clearTimeout(timer);
            signal.removeEventListener('abort',wake);
            resolve();
          }
          const timer=setTimeout(wake,intervalMs);
          signal.addEventListener('abort',wake,{once:true});
        });
      }
      return totals;
    } finally { busy=false; }
  }
  return Object.freeze({tick,watch});
}
