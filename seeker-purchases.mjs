// Account receipts are read-only. Only the tester service can return a hosted
// link, and its orders never enter the game's wallet or its recovery queue.
const catalog = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence])=>({id:"st_"+units,units,pence}));
const packs = new Map(catalog.map(p=>[p.id,p]));
const titles = {
  pending:"Pending", expired:"Expired", delivered:"Delivered", refunded:"Refunded", partial:"Part refunded",
  held:"On hold", lost:"Chargeback", review:"Under review"
};
const testTitles = {pending:"Pending",paid:"Delivered",cancelled:"Cancelled",expired:"Expired",failed:"Failed"};
const uuid = id => typeof id==="string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
const validTime = t => typeof t==="string" && Number.isFinite(Date.parse(t));
const count = n => Number.isSafeInteger(n) && n>=0;
const formatDate = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const tokens = n => n.toLocaleString("en-GB")+" ST";
const price = p => "£"+(p/100).toFixed(2);
const allowed = () => location.origin==="https://scanbornmonsters.com" && window.self===window.top;
function ensure(ok) {
  if (!ok) throw Error("Invalid purchase response");
}

function validOrder(o,test) {
  const pack = packs.get(o?.pack);
  if (!pack || !uuid(o.orderId) || typeof o.status!=="string") return false;
  if (test) return Object.hasOwn(testTitles,o.status);
  return Object.hasOwn(titles,o.status) && o.pence===pack.pence &&
    count(o.removed) && count(o.review) && o.removed+o.review<=pack.units &&
    count(o.refundedPence) && o.refundedPence<=pack.pence && typeof o.requested==="boolean" &&
    (o.status!=="expired" || !o.requested) &&
    (["pending","expired"].includes(o.status) ? o.creditedAt===null && !o.removed && !o.review && !o.refundedPence :
      validTime(o.creditedAt) && !o.requested) &&
    (o.status!=="delivered" || (!o.removed && !o.refundedPence && !o.review));
}

function validPage(rows,test) {
  return Array.isArray(rows) && rows.length<=10 && rows.every(o=>validOrder(o,test) && validTime(o.createdAt)) &&
    new Set(rows.map(o=>o.orderId)).size===rows.length;
}
function validateTest(data,id) {
  ensure(allowed() && count(data?.balance) && validPage(data.history,true) &&
    Array.isArray(data.packs) && data.packs.length===catalog.length &&
    catalog.every(p=>data.packs.some(v=>v.id===p.id && v.units===p.units && v.pence===p.pence)) &&
    (id ? validOrder(data.order,true) && data.order.orderId===id : data.order===null));
  // The sandbox returns timestamps on recent history rows only. Older
  // selected orders are still valid even after they leave the history page.
  const row=id && data.history.find(o=>o.orderId===id);
  if (!row) return data;
  ensure(row.pack===data.order.pack && row.status===data.order.status);
  return {...data,order:row};
}

function hosted(result,id) {
  ensure(allowed() && result?.orderId===id && result.testMode===true && typeof result.url==="string");
  const url = new URL(result.url);
  ensure(url.protocol==="https:" && url.origin==="https://checkout.stripe.com" && !url.username && !url.password &&
    url.pathname!=="/" && !/cs_live_/i.test(decodeURIComponent(url.href)));
  return url.href;
}

function node(tag,text,cls) {
  const e=document.createElement(tag);
  if (text) e.textContent=text;
  if (cls) e.className=cls;
  return e;
}
function button(action,label,handler,cls) {
  const b=node("button",label,cls);
  b.type="button";
  b.dataset.action=action;
  b.onclick=handler;
  return b;
}
function mark(pack) {
  const art=node("span",null,"sp-mark");
  art.setAttribute("aria-hidden","true");
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 100 100");
  const use=document.createElementNS(svg.namespaceURI,"use");
  use.setAttribute("href","#stTokenArt");
  svg.append(use);
  for (let i=0;i<=catalog.indexOf(pack);i++) art.append(svg.cloneNode(true));
  return art;
}
function valueRow(label,value) {
  const row=node("div",null,"sp-line");
  row.append(node("span",label),node("strong",value));
  return row;
}

export function openPurchases(panel,api,refreshWallet) {
  const dialog=node("dialog");
  dialog.id="stPurchasesDialog";
  dialog.setAttribute("aria-labelledby","spTitle");
  const title=node("h3","Purchases");
  title.id="spTitle";
  const header=node("header");
  const heading=node("div");
  heading.append(node("small","SEEKER TOKENS"),title);
  const close=button("close","×",dispose);
  close.setAttribute("aria-label","Close purchases");
  header.append(heading,close);
  const tabs=node("div",null,"sp-tabs");
  const game=button("game-tab","Game receipts",()=>gamePage());
  const test=button("test-tab","Test checkout",()=>testPage());
  tabs.append(game,test);
  tabs.hidden=true;
  const body=node("div",null,"sp-body");
  body.tabIndex=-1;
  const status=node("p",null,"sp-notice");
  status.setAttribute("role","status");
  dialog.append(header,tabs,status,body);
  panel.append(dialog);
  let alive=true, busy=false, sandbox=false;
  let access=false, waiting=null;
  function dispose() {
    if (!alive) return;
    alive=false;
    document.removeEventListener("visibilitychange",onReturn);
    window.removeEventListener("pagehide",dispose);
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    dialog.remove();
  }
  function onReturn() {
    if (!document.hidden && waiting && sandbox && !busy) void testPage(waiting);
  }
  dialog.oncancel=dispose;
  dialog.onclose=dispose;
  window.addEventListener("pagehide",dispose);
  document.addEventListener("visibilitychange",onReturn);
  dialog.showModal();

  function render(...elements) {
    body.replaceChildren(...elements);
    body.scrollTop=0;
    if (!dialog.contains(document.activeElement)) body.focus({preventScroll:true});
  }
  function mode(isTest) {
    sandbox=isTest;
    game.setAttribute("aria-pressed",String(!sandbox));
    test.setAttribute("aria-pressed",String(sandbox));
  }
  function clearAccess() {
    access=false;
    waiting=null;
    tabs.hidden=true;
  }
  async function run(label,operation,retry) {
    if (busy || !alive) return;
    busy=game.disabled=test.disabled=true;
    status.textContent=label;
    body.setAttribute("aria-busy","true");
    render();
    try {
      await operation();
      if (alive) status.textContent="";
    } catch (e) {
      if (!alive) return;
      const denied=[401,403,503].includes(e?.context?.status) || e?.code==="42501";
      if (denied) clearAccess();
      status.textContent=denied ? "Access unavailable. Check your account." :
        "Couldn’t verify this request. Check your connection and try again.";
      render(denied ? button("back","Game receipts",()=>gamePage()) :
        button("retry","Try again",retry,"sp-primary"));
    } finally {
      if (alive) {
        busy=game.disabled=test.disabled=false;
        body.removeAttribute("aria-busy");
      }
    }
  }
  function historyRows(rows) {
    const list=node("div",null,"sp-list");
    for (const o of rows) {
      const pack=packs.get(o.pack);
      const row=button("receipt",null,()=>sandbox?testPage(o.orderId):gamePage(null,o.orderId),"sp-row");
      row.dataset.order=o.orderId;
      const desc=node("span",tokens(pack.units)+" · "+price(pack.pence));
      desc.append(node("small",formatDate.format(new Date(o.createdAt))));
      const label=node("b",(sandbox?testTitles:titles)[o.status]);
      label.dataset.state=o.status;
      row.append(desc,label);
      list.append(row);
    }
    return list;
  }
  function section(text,refresh) {
    const bar=node("div",null,"sp-bar");
    bar.append(node("h4",text),button("refresh","Refresh",refresh));
    return bar;
  }
  function reference(o) {
    const ref=node("div",null,"sp-ref");
    ref.append(node("span","Order reference"),node("code",o.orderId));
    return ref;
  }
  function receipt(o) {
    const pack=packs.get(o.pack);
    const card=node("div",null,"sp-card");
    const label=node("strong",(sandbox?testTitles:titles)[o.status]);
    label.dataset.state=o.status;
    card.append(mark(pack),label,node("h4",tokens(pack.units)));
    if (validTime(o.createdAt)) card.append(node("small",formatDate.format(new Date(o.createdAt))));
    card.append(valueRow(sandbox?"Test price":"Pack price",price(pack.pence)));
    return card;
  }
  function gameReceipt(o) {
    const pack=packs.get(o.pack);
    const card=receipt(o);
    const copy={
      pending:o.requested ? "Payment check requested. Refresh later to check for delivery." :
        "Waiting for verification. If you’ve paid, request a check before trying again.",
      expired:"Checkout expired without payment. No ST were delivered.",
      delivered:tokens(pack.units)+" delivered to your Seeker Token wallet.",
      refunded:"The full pack price was refunded.",
      partial:"Part of this payment was refunded.",
      held:"Tokens are on hold while the dispute is reviewed.",
      lost:"A chargeback reversed all or part of this payment.",
      review:"This payment needs review. Your wallet won’t go below zero."
    };
    if (o.refundedPence) card.append(valueRow("Refunded",price(o.refundedPence)));
    if (o.removed) card.append(valueRow("Deducted or held",tokens(o.removed)));
    if (o.review) card.append(valueRow("Under review",tokens(o.review)));
    const controls=[];
    if (o.status==="pending" && !o.requested) {
      controls.push(button("recover","Request payment check",()=>gamePage(null,o.orderId,true),"sp-primary"));
    }
    render(card,node("p",copy[o.status]),...controls,button("check","Check status",()=>gamePage(null,o.orderId)),
      reference(o),button("back","All purchases",()=>gamePage()));
  }
  function gamePage(before=null,id=null,ask=false) {
    if (busy || !alive) return;
    mode(false);
    return run(ask?"Requesting verification…":"Checking game receipts…",async()=>{
      if (ask) await api.request(id);
      if (!alive) return;
      const page=await api.history(before,id);
      if (!alive) return;
      ensure(validPage(page.orders,false) && (page.next===null ||
        (uuid(page.next) && page.next===page.orders.at(-1)?.orderId && page.next!==before)));
      if (id) {
        ensure(page.orders.length===1 && page.orders[0].orderId===id);
        gameReceipt(page.orders[0]);
        if (page.orders[0].creditedAt) void refreshWallet();
        return;
      }
      const items=[section("Purchase history",()=>gamePage())];
      if (page.orders.length) items.push(historyRows(page.orders));
      else items.push(node("p","No game purchases yet. You can still earn ST in the shop.","sp-empty"));
      if (page.next) items.push(button("older","Older purchases",()=>gamePage(page.next)));
      if (before) items.push(button("latest","Latest purchases",()=>gamePage()));
      items.push(node("p","Real-money sales are disabled. Select a pending order to request a payment check.","sp-note"));
      render(...items);
    },()=>gamePage(before,id));
  }

  function testNote() {
    return node("p","Test cards only. Test ST stay in the sandbox and can’t be spent in the game.","sp-warning");
  }
  function sandboxList(data) {
    const list=node("div",null,"sp-list");
    for (const pack of catalog) {
      const row=button("choose",null,()=>review(pack),"sp-row sp-pack");
      row.dataset.pack=pack.id;
      row.append(mark(pack),node("strong",tokens(pack.units)),node("b",price(pack.pence)+"  ›"));
      list.append(row);
    }
    const heading=node("div",null,"sp-funds");
    heading.append(node("span","Test balance"),node("strong",tokens(data.balance)));
    const recent=data.history.length ? historyRows(data.history) : node("p","No test orders yet.");
    render(heading,testNote(),section("Choose a test pack",()=>testPage()),list,node("h4","Recent test orders"),recent);
  }
  function review(pack) {
    const card=node("div",null,"sp-card");
    card.append(mark(pack),node("strong","Test order"),node("h4",tokens(pack.units)),
      valueRow("Test price",price(pack.pence)),valueRow("Real charge","£0.00"));
    const id=crypto.randomUUID();
    render(card,testNote(),button("prepare","Prepare test checkout",()=>prepare(pack,id),"sp-primary"),
      button("back","Back to test packs",()=>testPage()));
  }
  function prepare(pack,id) {
    if (!access || !allowed() || busy || !alive) return;
    const retry=()=>prepare(pack,id);
    return run("Preparing test checkout…",async()=>{
      let result;
      try {
        result=await api.sandbox({action:"checkout",orderId:id,pack:pack.id});
      } catch (e) {
        if (e?.context?.status!==409) throw e;
        if (alive) await testLookup(id);
        return;
      }
      if (!alive) return;
      const link=node("a","Open Stripe test checkout ↗","sp-primary");
      link.href=hosted(result,id);
      link.dataset.action="launch";
      link.rel="noopener noreferrer";
      link.target="_blank";
      link.onclick=()=>{ waiting=id; };
      render(node("h4",tokens(pack.units)+" · "+price(pack.pence)),testNote(),link,
        node("p","Stripe opens in a new tab. Return here to check delivery."),
        button("check","Check status",()=>testPage(id)));
    },retry);
  }
  function testReceipt(data) {
    const o=data.order, pack=packs.get(o.pack);
    const actions=[];
    const pending=["pending","failed"].includes(o.status);
    const detail=o.status==="paid" ? tokens(pack.units)+" delivered to your test balance." :
      pending ? "No delivery confirmed. Check again or resume this same test order." :
      "This test order is closed. No ST delivered.";
    if (pending) actions.push(button("resume","Resume test checkout",()=>prepare(pack,o.orderId),"sp-primary"),
      button("check","Check status",()=>testPage(o.orderId)),
      button("cancel","Cancel test order",()=>testPage(o.orderId,true)));
    const card=receipt(o);
    card.append(valueRow("Test balance",tokens(data.balance)));
    render(card,testNote(),node("p",detail),...actions,reference(o),button("back","All test orders",()=>testPage()));
  }
  async function testLookup(id,cancel=false) {
    const body={action:cancel?"cancel":"wallet"};
    if (id) body.orderId=id;
    const data=validateTest(await api.sandbox(body),id);
    if (!alive) return;
    waiting=null;
    if (id) testReceipt(data);
    else sandboxList(data);
  }
  function testPage(id=null,cancel=false) {
    if (busy || !alive || !access) return;
    mode(true);
    return run("Verifying test balance…",()=>testLookup(id,cancel),()=>testPage(id));
  }

  // A fresh, allowlisted wallet response is the only way to reveal test tools.
  // Separately load account receipts so a sandbox outage cannot hide them.
  if (allowed()) {
    void api.sandbox({action:"wallet"}).then(data=>{
      if (!alive) return;
      validateTest(data,null);
      access=true;
      tabs.hidden=false;
    }).catch(()=>{ if (alive) clearAccess(); });
  }
  void gamePage();
  return {close:dispose};
}
