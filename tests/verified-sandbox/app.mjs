// Loopback only. The browser has a temporary tester capability, never a Stripe key.
const byId = id => document.getElementById(id);
const controls = byId('controls');
const message = text => { byId('status').textContent = text; };
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value);
const packs = new Map([[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence])=>['st_'+units,{units,pence}]));
const price = pence => '£'+(pence/100).toFixed(2);
const st = n => n.toLocaleString('en-GB')+' ST';
const statuses = new Map(Object.entries({
  pending:'Pending', delivered:'Delivered', expired:'Expired', refunded:'Refunded',
  partial:'Partly refunded', held:'On hold', review:'In review', lost:'Dispute lost'
}));
let token, buyer, quote, busy = false;

function check(ok) {
  if (!ok) throw new Error('Unexpected sandbox response');
}

async function request(action, fields = {}) {
  const body = ['wallet','recover'].includes(action) ? {action} : {action,expectedUser:buyer,...fields};
  const response = await fetch('/api',{
    method:'POST', credentials:'omit', cache:'no-store', redirect:'error', mode:'same-origin', referrerPolicy:'same-origin',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
    body:JSON.stringify(body), signal:AbortSignal.timeout(30000)
  });
  if (response.status === 401 || response.status === 403) {
    sessionStorage.removeItem('tester');
    controls.hidden = true;
    throw new Error('Session closed');
  }
  const data = await response.json();
  check(response.ok && data && typeof data === 'object' && !Array.isArray(data));
  if (data.error) throw Object.assign(new Error('Order unavailable'),{reason:data.error});
  return data;
}

// Serialize taps, including repeated confirms. Losing a response leaves the same
// quote and order available for retry. No checkout link is stored in the browser.
async function run(task) {
  if (busy) return;
  busy = true;
  controls.inert = true;
  message('Checking the test wallet…');
  try {
    await task();
  } catch (error) {
    if (controls.hidden) message('Open the latest local test link from the terminal.');
    else if (error.reason === 'disabled') message('Checkout is paused or the test approval is no longer valid.');
    else if (error.reason === 'limit') message('This order would exceed the test spending limit.');
    else message('Could not verify this request. Recheck with Stripe before starting another order.');
    byId('status').scrollIntoView({block:'nearest'});
  } finally {
    controls.inert = false;
    busy = false;
  }
}

function button(text, action) {
  const element = document.createElement('button');
  element.textContent = text;
  element.onclick = () => run(action);
  return element;
}

function closeQuote() {
  quote = null;
  byId('review').hidden = true;
  byId('shop').hidden = false;
  byId('confirm').disabled = true;
  byId('supply').checked = byId('rights').checked = false;
  byId('review').querySelector('details').open = false;
}

async function choose(pack, orderId = crypto.randomUUID()) {
  const {units,pence} = packs.get(pack);
  const q = await request('quote',{orderId,pack});
  const terms = q.terms;
  check(q.orderId === orderId && q.pack === pack && q.units === units && q.pence === pence &&
    q.currency === 'gbp' && terms?.version === 'UK-01' && terms.earlySupply !== terms.cancelRight &&
    [terms.text,terms.earlySupply,terms.cancelRight].every(s=>typeof s === 'string' && s.trim()));
  closeQuote();
  quote = {pack,orderId,units,pence,currency:'gbp',termsVersion:terms.version};
  byId('total').textContent = st(units)+' · '+price(pence)+' GBP';
  byId('terms').textContent = terms.text;
  byId('earlySupply').textContent = terms.earlySupply;
  byId('cancelRight').textContent = terms.cancelRight;
  byId('shop').hidden = true;
  byId('review').hidden = false;
  message('Review the test order and confirm both choices.');
  requestAnimationFrame(()=>byId('total').focus());
}

const agreed = () => byId('supply').checked && byId('rights').checked;
byId('supply').onchange = byId('rights').onchange = () => { byId('confirm').disabled = !agreed(); };
byId('back').onclick = () => {
  closeQuote();
  message('Choose a pack or check an existing order.');
  byId('packs').firstChild.focus();
};
byId('confirm').onclick = () => run(async()=>{
  check(quote && agreed());
  const confirmation = {...quote,confirmed:true,earlySupply:true,cancelRight:true};
  const {orderId,url} = await request('checkout',{confirmation});
  // Only follow the fresh, bound link returned by the server. Stripe can use an
  // opaque path instead of embedding the Checkout Session ID.
  check(orderId === confirmation.orderId && typeof url === 'string' && url.length <= 8192 &&
    !/[\s\\]/.test(url) && !/cs_live_/i.test(url) &&
    url.startsWith('https://checkout.stripe.com/'));
  const hosted = new URL(url);
  check(hosted.origin === 'https://checkout.stripe.com' && !hosted.username && !hosted.password &&
    hosted.pathname !== '/' && !/cs_live_/i.test(decodeURIComponent(hosted.pathname)));
  message('Opening Stripe test checkout…');
  byId('confirm').disabled = true;
  location.assign(hosted.href);
});

function receipt({orderId,pack,status}) {
  check(uuid(orderId) && packs.has(pack) && statuses.has(status));
  const item = document.createElement('li');
  const ref = document.createElement('small');
  ref.textContent = 'Order '+orderId.slice(0,8);
  item.append(st(packs.get(pack).units)+' · '+statuses.get(status),ref);
  if (status === 'pending') {
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(button('Check status',()=>inspect(orderId)),
      button('Resume',()=>inspect(orderId,'resume',pack)),
      button('Cancel checkout',()=>inspect(orderId,'cancel')));
    item.append(actions);
  }
  return item;
}

async function refresh(action = 'wallet') {
  const {balance,userId,receipts,incomplete} = await request(action);
  check(uuid(userId) && (!buyer || userId === buyer) && Number.isSafeInteger(balance) && balance >= 0 &&
    Array.isArray(receipts));
  const items = receipts.map(receipt);
  buyer = userId;
  closeQuote();
  byId('balance').textContent = st(balance);
  byId('receipts').replaceChildren(...(items.length ? items : ['No test orders yet.']));
  controls.hidden = false;
  if (incomplete) message('Some orders could not be checked. Recheck with Stripe before paying again.');
  else message(action === 'recover' ? 'Recheck complete. See the latest wallet records below.' : 'Test wallet loaded.');
  return receipts;
}

async function inspect(orderId, action = 'status', pack) {
  const data = await request(action === 'cancel' ? 'cancel' : 'status',{orderId});
  check(data.orderId === orderId);
  const orders = await refresh();
  const record = orders.find(r=>r.orderId === orderId);
  // A hosted return or even a successful card payment cannot prove delivery.
  if (record && record.status !== 'pending') return message('Wallet record · '+statuses.get(record.status));
  if (action === 'resume' && record?.pack === pack && ['pending','failed'].includes(data.status))
    return choose(pack,orderId);
  const messages = {
    pending:'Checkout is still open. Resume or cancel it below.',
    failed:'The card was declined. Resume the same order to try again.',
    expired:'This checkout expired. Recheck with Stripe to refresh the wallet.',
    cancelled:'Checkout cancelled. Recheck with Stripe to refresh the wallet.',
    closing:'Cancellation is being checked. Recheck with Stripe.',
    review:'The payment is in review. Do not pay again.',
    paid:'Awaiting wallet confirmation. Recheck with Stripe before trying again.'
  };
  message(Object.hasOwn(messages,data.status) ? messages[data.status] : 'No confirmed receipt for this order.');
}

byId('refresh').onclick = () => run(()=>refresh());
byId('recover').onclick = () => run(()=>refresh('recover'));
window.addEventListener('pageshow',event=>{ if (event.persisted) location.reload(); });
run(async()=>{
  const fragment = location.hash.slice(1);
  history.replaceState(null,'','/');
  check(window.top === window && /^http:\/\/127\.0\.0\.1:\d+$/.test(location.origin));
  if (fragment.startsWith('token=')) {
    sessionStorage.removeItem('tester');
    check(uuid(fragment.slice(6)));
    sessionStorage.setItem('tester',fragment.slice(6));
  }
  token = sessionStorage.getItem('tester');
  check(uuid(token));
  for (const [pack,{units,pence}] of packs) {
    const pick = button(st(units),()=>choose(pack));
    const cost = document.createElement('span');
    cost.textContent = price(pence);
    pick.append(cost);
    byId('packs').append(pick);
  }
  const orders = await refresh();
  const orderId = fragment.match(/^(?:return|back)\/(.+)$/)?.[1];
  if (uuid(orderId) && orders.some(r=>r.orderId === orderId)) await inspect(orderId);
});
