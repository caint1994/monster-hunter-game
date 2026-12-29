const byId = id => document.getElementById(id);
const status = byId('status'), refresh = byId('refresh'), retry = byId('retry');
const packs = byId('packs'), tester = byId('tester'), rows = byId('history');
const number = n => n.toLocaleString('en-GB');
const price = p => '£' + (p / 100).toFixed(2);
const date = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const labels = new Map([
  ['pending', 'Pending'], ['paid', 'Paid'], ['failed', 'Failed'],
  ['cancelled', 'Cancelled'], ['expired', 'Expired']
]);
const query = new URLSearchParams(location.search);
let orderId = query.get('order');
let cancelling = query.get('result') === 'cancel';
let client, accountId, busy = false, locked = false, timer, attempt;

function message(text, state = '') {
  status.textContent = text;
  status.dataset.state = state;
}

function lock(text, signIn = false) {
  locked = true;
  clearTimeout(timer);
  tester.hidden = retry.hidden = refresh.hidden = true;
  packs.replaceChildren();
  rows.replaceChildren();
  byId('balance').textContent = '—';
  byId('signin').hidden = !signIn;
  message(text, 'problem');
}

function signInRequired() {
  lock('Sign in with a verified tester account, then reopen this page.', true);
}

function controls() {
  refresh.disabled = retry.disabled = busy;
  for (const button of packs.children) button.disabled = busy || !!attempt;
}

function offerRetry(body, text) {
  retry.hidden = false;
  retry.textContent = text;
  retry.onclick = () => {
    if (busy || locked) return;
    attempt = body;
    request(body);
  };
}

function textNode(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function packButton({id, units, pence}, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.pack = id;
  button.setAttribute('aria-label', 'Test checkout for ' + number(units) + ' ST, ' + price(pence));
  const stack = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  stack.setAttribute('viewBox', '0 0 160 100');
  stack.setAttribute('aria-hidden', 'true');
  for (let i = index; i >= 0; i--) {
    const coin = document.createElementNS(stack.namespaceURI, 'use');
    coin.setAttribute('href', '#token');
    coin.setAttribute('x', String(30 + (i - index / 2) * 15));
    stack.append(coin);
  }
  const cost = textNode('span', price(pence));
  cost.className = 'price';
  button.append(stack, textNode('span', number(units) + ' ST'), cost);
  button.onclick = () => {
    if (busy || locked || attempt) return;
    orderId = crypto.randomUUID();
    history.replaceState(null, '', '?order=' + orderId);
    attempt = {action:'checkout', orderId, pack:id};
    request(attempt);
  };
  return button;
}

function display({balance, history:orders, order, packs:catalog}, polls) {
  const units = new Map(catalog.map(p => [p.id, p.units]));
  const valid = o => uuid.test(o.orderId) && units.has(o.pack) && labels.has(o.status);
  if (!Number.isSafeInteger(balance) || balance < 0 || units.size !== 5 || catalog.length !== 5 ||
      !catalog.every(p => p.id === 'st_' + p.units && Number.isSafeInteger(p.units) && p.units > 0 &&
        Number.isSafeInteger(p.pence) && p.pence > 0) ||
      !orders.every(o => valid(o) && Number.isFinite(Date.parse(o.createdAt))) ||
      (order && (order.orderId !== orderId || !valid(order)))) throw Error('Invalid test wallet');

  byId('balance').textContent = number(balance);
  packs.replaceChildren(...catalog.map(packButton));
  rows.replaceChildren();
  if (!orders.length) {
    const empty = textNode('li', 'No test orders yet.');
    empty.className = 'empty';
    rows.append(empty);
  }
  for (const o of orders) {
    const row = document.createElement('li');
    const info = textNode('span', number(units.get(o.pack)) + ' ST');
    info.append(textNode('small', date.format(new Date(o.createdAt)) + ' · #' + o.orderId.slice(0, 8)));
    const state = textNode('b', labels.get(o.status));
    state.dataset.state = o.status;
    row.append(info, state);
    rows.append(row);
  }
  tester.hidden = false;
  retry.hidden = true;
  attempt = null;
  cancelling = false;
  if (orderId) history.replaceState(null, '', '?order=' + orderId);

  // Stripe's return URL is only a lookup hint. Delivery always comes from the server.
  if (!order) {
    message(orderId ? 'Order unavailable for this account. Check your recent test orders.' :
      'Each pack opens Stripe Checkout in test mode.');
  } else if (order.status === 'paid') {
    message(number(units.get(order.pack)) + ' test ST delivered to your sandbox balance.', 'paid');
  } else if (order.status === 'pending') {
    attempt = {action:'checkout', orderId, pack:order.pack};
    offerRetry(attempt, 'Resume checkout');
    message(polls ? 'Payment pending. Checking for confirmation…' :
      'Payment pending. Refresh to check again or resume the same checkout.');
    if (polls) timer = setTimeout(() => check(polls - 1), 2500);
  } else {
    if (order.status === 'failed') offerRetry({action:'checkout', orderId, pack:order.pack}, 'Retry checkout');
    message('Test order ' + order.status + '. No tokens delivered for this order.', 'problem');
  }
}

async function request(body, polls = 0) {
  if (busy || locked) return;
  clearTimeout(timer);
  busy = true;
  controls();
  const checkout = body.action === 'checkout';
  if (checkout) message('Opening Stripe test checkout…');
  try {
    const {data, error} = await client.auth.getSession();
    if (locked) return;
    const session = data?.session;
    if (error || !session?.access_token || session.user?.id !== accountId) return signInRequired();

    const result = await client.functions.invoke('scanborn-stripe-test', {
      body, headers:{Authorization:'Bearer ' + session.access_token}
    });
    if (locked) return;
    if (result.error) throw result.error;
    if (!checkout) return display(result.data, polls);

    // The server verifies the Stripe session and its owner. Bind the response
    // to this tap without assuming Stripe encodes a session ID in the path.
    let url, path;
    try {
      url = new URL(result.data.url);
      path = decodeURIComponent(url.pathname);
    } catch { return lock('Unexpected checkout link. Test checkout is locked.'); }
    if (result.data.testMode !== true || result.data.orderId !== body.orderId ||
        url.protocol !== 'https:' || url.origin !== 'https://checkout.stripe.com' ||
        url.username || url.password || path === '/' || /cs_live_/i.test(path)) {
      return lock('Unexpected checkout link. Test checkout is locked.');
    }
    location.assign(url.href);
    locked = true; // Do not accept another tap during navigation.
  } catch (error) {
    if (locked) return;
    const code = error?.context?.status;
    if (code === 401) return signInRequired();
    if (code === 403 || code === 503) return lock('Test checkout is disabled or this account has no tester access.');
    if (!checkout && code === 404 && orderId && !attempt) {
      // An unknown order must neither cancel nor confirm another account's purchase.
      orderId = null;
      cancelling = false;
      history.replaceState(null, '', location.pathname);
      message('Order unavailable for this account. Refresh to view your test balance.', 'problem');
      return;
    }
    if (checkout && code === 409) {
      retry.hidden = true;
      message('Order already closed. Checking the test balance…');
      timer = setTimeout(() => check(0), 0);
      return;
    }
    if (checkout) offerRetry(body, 'Retry checkout');
    message(code === 429 ? 'Too many requests. Wait a moment before trying again.' :
      checkout ? 'Checkout unavailable. Retry the same order.' :
      cancelling ? 'Couldn’t confirm cancellation. Refresh to retry.' :
      'Couldn’t verify your test balance. Refresh to try again.', 'problem');
  } finally {
    if (!locked) {
      busy = false;
      controls();
    }
  }
}

function check(polls) {
  const body = {action:cancelling ? 'cancel' : 'wallet'};
  if (orderId) body.orderId = orderId;
  return request(body, polls);
}

async function start() {
  if (location.origin !== 'https://scanbornmonsters.com' || window.top !== window.self) {
    return lock('Test checkout is available only on scanbornmonsters.com.');
  }
  // Never process auth callbacks or malformed order references on this page.
  if (location.hash || [...query.keys()].some(k => !['order', 'result'].includes(k) || query.getAll(k).length !== 1) ||
      (query.has('result') && (!orderId || !['success','cancel'].includes(query.get('result')))) ||
      (query.has('order') && !uuid.test(orderId))) return lock('Invalid link. Reopen the test checkout page.');
  try {
    const {createClient} = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
    const {connectCloud} = await import('../cloud-save.mjs?v=20261229-save1');
    const {readAccountSession} = await import('../account-session.mjs?v=137.8.37');
    ({client} = connectCloud(createClient));
    const account = await readAccountSession(client);
    if (account.status === 'unavailable') return lock('Couldn’t verify your account. Reload to try again.');
    if (account.status !== 'signed_in') return signInRequired();
    accountId = account.user.id;
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_OUT' || session?.user?.id !== accountId) signInRequired();
    });
    refresh.hidden = false;
    refresh.onclick = () => check(0);
    await check(6);
  } catch {
    lock('Couldn’t connect to test checkout. Reload to try again.');
  }
}

window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
start();
