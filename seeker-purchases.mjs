// Game and test checkouts have separate transports, links and receipts.
// Only a verified game receipt can trigger a game balance refresh.
const catalog = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence])=>({id:"st_"+units,units,pence}));
const packs = new Map(catalog.map(p=>[p.id,p]));
const titles = {
  pending:"Pending", expired:"Expired", delivered:"Delivered", refunded:"Refunded", partial:"Part refunded",
  held:"On hold", lost:"Chargeback", review:"Under review"
};
const testTitles = {pending:"Pending",paid:"Delivered",cancelled:"Cancelled",expired:"Expired",failed:"Failed"};
const refundReasons={
  cancel:"I want to cancel this purchase",
  duplicate:"I was charged twice",
  unauthorised:"I didn’t authorise this payment",
  faulty:"Content is faulty or different from its description",
  other:"Another issue"
};
const refundStages={requested:"Refund request received",reviewing:"Refund request under review",closed:"Refund request closed"};
const validRefund=r => typeof r?.status==="string" && Object.hasOwn(refundStages,r.status) && validTime(r.requestedAt);
const uuid = id => typeof id==="string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
const validTime = t => typeof t==="string" && Number.isFinite(Date.parse(t));
const count = n => Number.isSafeInteger(n) && n>=0;
const formatDate = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const tokens = n => n.toLocaleString("en-GB")+" ST";
const pounds = (p,group=false) => Math.floor(p/100).toLocaleString("en-GB",{useGrouping:group})+"."+String(p%100).padStart(2,"0");
const price = p => "£"+pounds(p,true);
const allowed = () => location.origin==="https://scanbornmonsters.com" && window.self===window.top;
function ensure(ok) {
  if (!ok) throw Error("Invalid purchase response");
}

const fields=[
  {key:"dailyPence",label:"Spend in 24 hours",money:true},
  {key:"monthlyPence",label:"Spend in 30 days",money:true},
  {key:"hourlyOrders",label:"Orders in 1 hour",money:false}
];
const maxLimit=2147483647;
const validLimit=n=>Number.isInteger(n) && n>0 && n<=maxLimit;
function checkedLimits(data) {
  ensure(count(data?.version) && fields.every(({key})=>data[key]===null || validLimit(data[key])));
  return data;
}
function parseLimit(text,money) {
  if (text==="") return null;
  if (!(money ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/).test(text)) return NaN;
  const [whole,fraction=""]=text.split(".");
  // Concatenate decimal digits so e.g. £0.29 is exactly 29 pence.
  return Number(money ? whole+fraction.padEnd(2,"0") : whole);
}
function orderTitle(o,test) {
  if (test) return testTitles[o.status];
  return o.status==="pending" && o.paymentReview===true ? titles.review : titles[o.status];
}

function validOrder(o,test) {
  const pack = packs.get(o?.pack);
  if (!pack || !uuid(o.orderId) || typeof o.status!=="string") return false;
  if (test) return Object.hasOwn(testTitles,o.status);
  return Object.hasOwn(titles,o.status) && o.pence===pack.pence &&
    count(o.removed) && count(o.review) && o.removed+o.review<=pack.units &&
    count(o.refundedPence) && o.refundedPence<=pack.pence && typeof o.requested==="boolean" &&
    (o.status!=="expired" || !o.requested) &&
    (o.paymentReview===undefined || (o.paymentReview===true && o.status==="pending")) &&
    (o.creditedAt===null ? !o.removed && !o.review && (
      (o.status==="pending" && (!o.refundedPence || (o.paymentReview && o.refundedPence<o.pence))) ||
      (o.status==="expired" && !o.refundedPence) ||
      (o.status==="refunded" && o.refundedPence===o.pence && !o.requested)) :
      !["pending","expired"].includes(o.status) && validTime(o.creditedAt) && !o.requested) &&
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
function gameLink(result,id) {
  ensure(allowed() && result?.orderId===id && (result.testMode===undefined || result.testMode===false) &&
    typeof result.url==="string" && result.url.length<=8192 && !/[\s\\]/.test(result.url));
  const url=new URL(result.url);
  ensure(url.origin==="https://checkout.stripe.com" && url.protocol==="https:" &&
    !url.username && !url.password && /^\/c\/pay\/cs_live_[a-zA-Z0-9]{1,200}$/.test(url.pathname) &&
    result.url.startsWith(url.origin+url.pathname));
  // Stripe owns the fragment. Do not decode or re-encode it.
  return result.url;
}

const ageStates={
  unverified:["Age check","You must be 18 or over to buy Seeker Tokens."],
  pending:["Check in progress","Return here after completing the check in Yoti."],
  waiting:["Check already started","Check the status in the original game tab. You can also cancel here."],
  verified:["Age verified","Purchase access also depends on the shop’s sales settings."],
  expired:["Age check expired","You’ll need a new check before buying Seeker Tokens."],
  revoked:["Approval withdrawn","Purchases are unavailable for this account."],
  declined:["Age not verified","Purchases are unavailable. You can request a review or try a new check after 24 hours."],
  cancelled:["Check cancelled","This check no longer counts towards purchase access."],
  limited:["Checks temporarily paused","Please wait before requesting another check."],
  disabled:["Age checks unavailable","Age checks are currently switched off."],
  error:["Check incomplete","Yoti couldn’t complete this check."]
};
const kwsStates={
  pending:["Check your email","Follow the private link from Epic’s Kids Web Services (KWS). Then return here and tap Check status."],
  cancelled:["Check cancelled","Scanborn won’t accept the result. Ignore any email from KWS for this check."],
  error:["Check incomplete","KWS couldn’t complete this check."]
};
function ageResult(data,action,expectedKws) {
  ensure(allowed() && typeof data?.status==="string" && Object.hasOwn(ageStates,data.status));
  // KWS sends its link by email. Never accept a URL for that flow, even a
  // valid Yoti one, or change providers underneath a consent or status check.
  const kws=Object.hasOwn(data,"provider");
  ensure((!kws || data.provider==="kws") && (expectedKws===undefined || kws===expectedKws));
  const extra=data.status==="verified" ? "until" : !kws && data.status==="pending" && action==="start" ? "url" : null;
  ensure(Object.hasOwn(data,"status") && Object.keys(data).length===(kws?2:1)+(extra?1:0) &&
    (!extra || Object.hasOwn(data,extra)));
  if (extra==="until") {
    ensure(validTime(data.until) && Date.parse(data.until)>Date.now() &&
      new Date(data.until).toISOString()===data.until);
  }
  if (extra==="url") {
    ensure(typeof data.url==="string" && data.url.length<200);
    const url=new URL(data.url);
    const session=url.searchParams.get("sessionId"), sdk=url.searchParams.get("sdkId");
    ensure(uuid(session) && uuid(sdk) &&
      data.url==="https://age.yoti.com/yoti?sessionId="+session+"&sdkId="+sdk);
  }
  return data;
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
function paymentHelp() {
  const help=node("details",null,"sp-purchase-help");
  help.append(node("summary","Payment help or missing receipt"),
    node("p","For cancellations, refunds or other problems, email scanbornmonsters@gmail.com privately. You can still contact us without a receipt. A clear cancellation message is enough."),
    node("p","Include the approximate time, amount and game reference if available. Never send a password, code, card details, payment link or ID."),
    node("p","For an unauthorised payment, contact your card provider immediately too."));
  return help;
}
function choice(type,label) {
  const option=node("label",null,"sp-choice");
  const input=node("input");
  input.type=type;
  input.autocomplete="off";
  option.append(input,node("span",label));
  return option;
}

// Installed only after a positive, account-scoped availability response.
export function offerPacks(details,start) {
  const badge=details.querySelector("summary span"), note=details.querySelector("p");
  const preview=details.querySelector("ul"), list=node("ul",null,"sp-packs");
  const originalBadge=badge.textContent, originalNote=note.textContent;
  for (const pack of catalog) {
    const row=node("li");
    const choice=button("review-pack",null,()=>start(pack.id,choice));
    choice.dataset.pack=pack.id;
    choice.setAttribute("aria-haspopup","dialog");
    choice.setAttribute("aria-label","Review "+tokens(pack.units)+" for "+price(pack.pence));
    choice.append(mark(pack),node("strong",tokens(pack.units)),node("b",price(pack.pence)+"  ›"));
    row.append(choice);
    list.append(row);
  }
  badge.textContent="GBP";
  note.textContent="Choose a pack to review its price before paying on Stripe.";
  preview.replaceWith(list);
  return ()=>{
    badge.textContent=originalBadge;
    note.textContent=originalNote;
    list.replaceWith(preview);
  };
}

export function openPurchases(panel,api,refreshWallet,shop={}) {
  const pendingOrders=shop.pendingOrders ?? new Map();
  let salesEnabled=shop.enabled===true && allowed() && typeof api.purchase==="function";
  const dialog=node("dialog");
  dialog.id="stPurchasesDialog";
  dialog.setAttribute("aria-labelledby","spTitle");
  const title=node("h3",shop.pack?"Buy tokens":"Purchases");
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
  const status=node("p",null,"sp-notice");
  status.setAttribute("role","status");
  status.setAttribute("aria-atomic","true");
  dialog.append(header,tabs,status,body);
  panel.append(dialog);
  let alive=true, busy=false, sandbox=false;
  let access=false, waiting=null, returning=null, ageReturn=false;
  function clearDownload() {
    const link=body.querySelector("a[data-action=save-confirmation]");
    if (link) URL.revokeObjectURL(link.href);
  }
  function dispose() {
    if (!alive) return;
    alive=false;
    document.removeEventListener("visibilitychange",onReturn);
    window.removeEventListener("focus",onReturn);
    window.removeEventListener("pagehide",dispose);
    clearDownload();
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    shop.returnFocus?.();
  }
  function onReturn() {
    if (!alive || document.hidden || busy) return;
    if (ageReturn) void agePage("status",false);
    else if (returning) void orderStatus(returning);
    else if (waiting && sandbox) void testPage(waiting);
  }
  dialog.oncancel=dispose;
  dialog.onclose=dispose;
  window.addEventListener("pagehide",dispose);
  window.addEventListener("focus",onReturn);
  document.addEventListener("visibilitychange",onReturn);
  dialog.showModal();

  function render(...elements) {
    clearDownload();
    body.replaceChildren(...elements);
    body.scrollTop=0;
    if (!elements.length) return;
    // Start each new view at its heading, never at consent or payment.
    // Keep the visible status, totals and instructions associated with it.
    body.removeAttribute("aria-busy");
    const heading=body.querySelector("h4") ?? status;
    if (heading!==status) {
      const notes=[...body.querySelectorAll(".sp-card > strong, .sp-line, .sp-age p, .sp-funds")];
      const detail=body.querySelector(":scope > p:not(:empty)");
      if (detail) notes.push(detail);
      if (notes.length) {
        notes.forEach((note,i)=>{ note.id="spDetail"+i; });
        heading.setAttribute("aria-describedby",notes.map(note=>note.id).join(" "));
      }
    }
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  function mode(isTest) {
    ageReturn=false;
    returning=null;
    sandbox=isTest;
    game.setAttribute("aria-pressed",String(!sandbox));
    test.setAttribute("aria-pressed",String(sandbox));
  }
  function clearAccess() {
    access=false;
    waiting=null;
    tabs.hidden=true;
  }
  async function run(label,operation,retry,retryLabel="Try again") {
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
        button("retry",retryLabel,retry,"sp-primary"),...(sandbox?[]:[paymentHelp()]));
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
      const label=node("b",orderTitle(o,sandbox));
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
    const label=node("strong",orderTitle(o,sandbox));
    label.dataset.state=o.status;
    card.append(mark(pack),label,node("h4",tokens(pack.units)));
    if (validTime(o.createdAt)) card.append(node("small",formatDate.format(new Date(o.createdAt))));
    card.append(valueRow(sandbox?"Test price":"Pack price",price(pack.pence)));
    return card;
  }
  // The file is the server's original snapshot, never a reconstruction from
  // today's terms or the order's changing refund and dispute totals.
  function confirmationFile(o) {
    const file=new Blob([o.confirmation],{type:"text/plain;charset=utf-8"});
    const link=node("a","Save confirmation (.txt)","sp-file");
    link.href=URL.createObjectURL(file);
    link.download="Scanborn-confirmation.txt";
    link.dataset.action="save-confirmation";
    link.onclick=e=>{
      if (!alive || sandbox || !allowed() || !link.isConnected) e.preventDefault();
    };
    return link;
  }
  function refundOptions(o) {
    const reasons=node("fieldset",null,"sp-options");
    reasons.append(node("legend","Choose one reason"));
    const review=button("review-refund","Review request",null,"sp-primary");
    review.disabled=true;
    for (const [value,label] of Object.entries(refundReasons)) {
      const option=choice("radio",label);
      const input=option.querySelector("input");
      input.name="refund-reason";
      input.value=value;
      input.onchange=()=>{ review.disabled=false; };
      reasons.append(option);
    }
    review.onclick=()=>{
      const reason=reasons.querySelector("input:checked")?.value;
      if (!alive || busy || sandbox || !review.isConnected || !Object.hasOwn(refundReasons,reason)) return;
      const send=button("send-refund",reason==="cancel"?"Send cancellation request":"Send refund request",()=>{
        if (send.isConnected && allowed() && !sandbox) void sendRefund(o,reason);
      },"sp-primary");
      const items=[node("h4","Review your request"),receipt(o),reference(o),
        node("p",refundReasons[reason],"sp-warning")];
      if (reason==="unauthorised") items.push(node("p","Contact your card provider immediately too."));
      render(...items,node("p","Send this order and reason privately to Scanborn for review. Sending won’t refund your card or change your tokens."),
        send,button("change-reason","Change reason",()=>refundOptions(o)),
        button("back","Back without sending",()=>gameReceipt(o)),paymentHelp());
    };
    render(node("h4","Request a refund"),receipt(o),node("p","Nothing is sent until you review and confirm."),
      reasons,review,button("back","Back to receipt",()=>gameReceipt(o)),paymentHelp());
  }
  function sendRefund(o,reason) {
    const check=()=>gamePage(null,o.orderId);
    return run("Sending your private request…",async()=>{
      const result=await api.requestRefund(o.orderId,reason);
      if (!alive) return;
      if (result===null) {
        render(node("h4","Request unavailable here"),
          node("p","Check your receipt or contact Scanborn privately for help."),paymentHelp(),
          button("check","Check receipt",check));
        return;
      }
      ensure(validRefund(result));
      // A concurrent payment change may also have affected the receipt.
      // If either reply is lost, the only retry is a read.
      const page=await api.history(null,o.orderId);
      if (!alive) return;
      const item=page?.orders?.[0];
      ensure(validPage(page?.orders,false) && page.orders.length===1 && item.orderId===o.orderId &&
        item.pack===o.pack && validRefund(item.refundRequest));
      gameReceipt(item);
    },check,"Recheck receipt");
  }
  function gameReceipt(o) {
    title.textContent="Purchases";
    const pack=packs.get(o.pack);
    if (o.status!=="pending" && pendingOrders.get(o.pack)===o.orderId) pendingOrders.delete(o.pack);
    const card=receipt(o);
    const copy={
      pending:o.paymentReview===true ? "Payment is being reviewed. Check status later. You don’t need to pay again." :
        o.requested ? "Payment check requested. Refresh later to check for delivery." :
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
    if (allowed() && (o.creditedAt || o.paymentReview || o.status==="refunded") &&
        typeof o.confirmation==="string" && o.confirmation.split("\n")[1]==="Reference "+o.orderId) {
      controls.push(confirmationFile(o),node("p","This file includes your private order reference. Save it on a device you trust.","sp-note"));
    }
    if (validRefund(o.refundRequest)) {
      const {status,requestedAt}=o.refundRequest;
      const request=node("div",null,"sp-request");
      request.append(node("strong",refundStages[status]),
        node("p","Sent "+formatDate.format(new Date(requestedAt))+". Check your receipt for any money refunded. Contact us privately with questions."));
      controls.push(request);
    } else if (o.refundRequest==null && allowed() && typeof api.requestRefund==="function" &&
        o.creditedAt && !o.review && o.refundedPence<o.pence && ["delivered","partial"].includes(o.status)) {
      controls.push(button("refund","Request a refund",()=>refundOptions(o)));
    }
    const tracked=o.status==="pending" && !o.paymentReview && (salesEnabled || pendingOrders.get(o.pack)===o.orderId);
    render(card,node("p",copy[o.status]),...controls,button("check","Check status",()=>tracked ?
      orderStatus({orderId:o.orderId,pack:o.pack}) : gamePage(null,o.orderId)),
      reference(o),paymentHelp(),button("back","All purchases",()=>gamePage()));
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
      const options=node("div",null,"sp-preferences");
      if (allowed() && typeof api.ageCheck==="function") {
        options.append(button("age","Age check",()=>agePage()));
      }
      if (typeof api.limits==="function" && typeof api.saveLimits==="function") {
        options.append(button("limits","Personal limits",()=>limitsPage()));
      }
      if (options.childElementCount) items.push(options);
      if (page.orders.length) items.push(historyRows(page.orders));
      else items.push(node("p","No game purchases yet. You can still earn ST in the shop.","sp-empty"));
      if (page.next) items.push(button("older","Older purchases",()=>gamePage(page.next)));
      if (before) items.push(button("latest","Latest purchases",()=>gamePage()));
      items.push(node("p",(salesEnabled?"":"Real-money sales are disabled. ")+
        "Select a pending order to request a payment check.","sp-note"),paymentHelp());
      render(...items);
    },()=>gamePage(before,id),ask?"Recheck receipt":"Try again");
  }

  // Never infer approval from a callback, a new tab or client-side account data.
  // If a write loses its reply, retry only the status lookup.
  function agePage(action="status",expectedKws) {
    if (!alive || busy || sandbox || !allowed()) return;
    mode(false);
    salesEnabled=false;
    shop.disable?.();
    return run(action==="start"?"Preparing age check…":action==="cancel"?"Cancelling age check…":"Checking age status…",
      async()=>{
        const body=action==="start"?{action,consent:expectedKws?"kws-gb-id-v1":true}:{action};
        const data=ageResult(await api.ageCheck(body),action,expectedKws);
        if (!alive) return;
        if (data.status==="verified") {
          // Only a separate, fresh server availability check may show packs.
          salesEnabled=await shop.recheck?.()===true;
          if (!alive) return;
        }
        showAge(data);
      },()=>agePage("status",expectedKws),"Check age status");
  }
  function ageHelp(kws) {
    const details=node("details",null,"sp-age-help");
    const support=node("a","Contact Scanborn privately ↗");
    support.href="/privacy#privateSupportEmail";
    support.target="_blank";
    support.rel="noopener noreferrer";
    details.append(node("summary","Privacy and help"),
      node("p",kws ?
        "Veriff checks the date of birth on your government ID for KWS and matches the photo to your selfie. Scanborn doesn’t receive your ID, selfie or birth date. Your face isn’t used to estimate your age." :
        "Age Verification provided by Yoti. To set up Digital ID, you may need to show Yoti a photo ID and take a selfie. Scanborn doesn’t receive either or your date of birth."),
      node("p","We use a random reference to match the check to your account. We record attempts and the result to manage purchase access. Approval lasts up to 90 days. Expiry doesn’t delete the record."),
      node("p",kws ?
        "KWS can keep a hashed version of your email and check details in AgeGraph to recognise your result across services. Cancelling in Scanborn won’t delete KWS records." :
        "Yoti normally keeps check results for six months. You can ask about earlier deletion."),
      node("p","Can’t complete the check or think the result is wrong? Ask Scanborn to review it. Give the time and describe the problem. Never send ID, photos, passwords or private links."),
      support);
    return details;
  }
  function showAge({status:state,until,url,provider}) {
    const kws=provider==="kws";
    const [label,note]=kws && kwsStates[state] ? kwsStates[state] : ageStates[state];
    const card=node("div",null,"sp-age");
    card.dataset.ageState=state;
    card.append(node("small","18+  ·  PURCHASES"),node("h4",label),node("p",note));
    if (until) card.append(node("p","Valid until "+formatDate.format(new Date(until))+"."));
    const items=[card,node("p","You can still play and earn ST for free.","sp-note")];
    const pending=state==="pending";
    if (url) {
      const link=node("a","Open Yoti Digital ID ↗","sp-primary");
      link.dataset.action="age-launch";
      link.href=url;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.onclick=e=>{
        if (!alive || busy || sandbox || ageReturn || !link.isConnected || !allowed()) return e.preventDefault();
        ageReturn=true;
      };
      items.push(node("p","Use your own Digital ID. Keep this link private.","sp-note"),link);
    } else if (kws && pending) {
      items.push(node("p","Finish within 15 minutes. Don’t forward the link. Cancelling here stops this check in Scanborn.","sp-note"),ageHelp(true));
    } else if (pending || ["unverified","expired","cancelled","error"].includes(state)) {
      const consent=node("p",kws ?
        "You confirm you’re in the UK and agree to share your account email, country (UK) and language (English) with KWS and your result with Scanborn. No payment is taken." :
        "By continuing, you agree to share your result. No payment is taken.","sp-note");
      consent.id="spAgeConsent";
      const agree=button(pending?"age-resume":"age-start",kws?"Agree and email me":pending?"Agree and reopen link":"Agree and start check",
        ()=>agePage("start",kws),"sp-primary");
      agree.setAttribute("aria-describedby",consent.id);
      items.push(node("p",kws ?
        "Epic’s Kids Web Services (KWS) will email you a link. You may need your photo ID and a matching selfie. Scanborn saves your 18+ result for purchases." :
        "Yoti Digital ID checks your age in a new tab. Scanborn saves your 18+ result for purchase access. We don’t receive your date of birth or ID."),
        ageHelp(kws),consent,agree);
    }
    if (pending || state==="waiting") items.push(button("age-check","Check status",()=>agePage("status",kws)),
      button("age-cancel","Cancel check",()=>agePage("cancel",kws)));
    if (state==="verified" && typeof api.limits==="function" && typeof api.saveLimits==="function") {
      items.push(button("limits","Personal limits",()=>limitsPage()));
    }
    if (url || ["waiting","declined","limited","verified","revoked"].includes(state)) items.push(ageHelp(kws));
    render(...items,button("back","Game receipts",()=>gamePage()));
  }

  async function loadLimits(change) {
    if (change) {
      try {
        const data=checkedLimits(await api.saveLimits(change));
        ensure(data.version>change.version && fields.every(({key})=>data[key]===change[key]));
        return [data,"Personal limits saved."];
      } catch (e) {
        if (e?.code!=="40001" || !alive) throw e;
      }
    }
    return [checkedLimits(await api.limits()),change?
      "Your limits changed elsewhere. We’ve loaded the latest settings. Please review them again.":""];
  }
  function limitsPage(change=null) {
    // An uncertain save is followed by a read. Never silently retry a write.
    return run(change?"Saving personal limits…":"Checking personal limits…",async()=>{
      try {
        const [data,notice]=await loadLimits(change);
        if (alive) editLimits(data,data,notice);
      } catch (e) {
        if (e?.code!=="42501" && e?.context?.status!==403 && e?.status!==403) throw e;
        if (alive) render(node("h4","Personal limits"),
          node("p","Only verified adults can set personal limits. Real-money sales are disabled."),
          button("back","Game receipts",()=>gamePage()));
      }
    },()=>limitsPage(),"Check current limits");
  }
  function editLimits(current,draft,notice="") {
    const form=node("form",null,"sp-limits");
    const inputs=[];
    for (const {key,label,money} of fields) {
      const field=node("label",label+(money?" (£)":""));
      const input=node("input");
      input.name=key;
      input.id="sp-"+key;
      field.htmlFor=input.id;
      input.inputMode=money?"decimal":"numeric";
      input.autocomplete="off";
      input.placeholder="No limit";
      input.value=draft[key]===null?"":money?pounds(draft[key]):String(draft[key]);
      const error=node("span");
      error.id="sp-error-"+key;
      input.setAttribute("aria-describedby",error.id);
      input.oninput=()=>{ input.removeAttribute("aria-invalid"); error.textContent=""; };
      inputs.push({key,money,input,error});
      const group=node("div");
      group.append(field,input,error);
      form.append(group);
    }
    const review=button("review-limits","Review changes",null,"sp-primary");
    review.type="submit";
    const feedback=node("p",notice,"sp-warning");
    feedback.setAttribute("role","status");
    form.append(review);
    form.onsubmit=e=>{
      e.preventDefault();
      const change={version:current.version};
      let invalid;
      for (const {key,money,input,error} of inputs) {
        const value=parseLimit(input.value,money);
        if (value!==null && !validLimit(value)) {
          error.textContent=value>maxLimit ?
            (money?"Enter £21,474,836.47 or less.":"Enter 2,147,483,647 or less.") :
            (money?"Use a positive amount like 12.50 with up to two decimal places.":"Use a whole number of 1 or more.");
          input.setAttribute("aria-invalid","true");
          invalid??=input;
        }
        change[key]=value;
      }
      if (invalid) return invalid.focus();
      if (fields.every(({key})=>current[key]===change[key])) {
        feedback.textContent="No changes to save.";
        feedback.scrollIntoView({block:"nearest"});
        return;
      }
      reviewLimits(current,change);
    };
    render(node("h4","Personal limits"),feedback,
      node("p","Verified adults have no default spending limit. Leave a field blank to remove that limit. Each period rolls forward continuously."),
      form,button("back","Game receipts",()=>gamePage()),
      node("p",(salesEnabled?"":"Real-money sales are disabled. ")+"Test orders are separate.","sp-note"));
  }
  function reviewLimits(current,change) {
    const card=node("div",null,"sp-card sp-limits-review");
    let removing=false;
    for (const {key,label,money} of fields) {
      const display=n=>n===null?"No limit":money?price(n):n.toLocaleString("en-GB");
      const updated=current[key]!==change[key];
      if (updated && change[key]===null) removing=true;
      card.append(valueRow(label,(updated?display(current[key])+" → ":"")+display(change[key])));
    }
    render(node("h4","Review personal limits"),card,
      node("p","Limits include pending orders and gross spend before refunds. They apply to new checkouts. Existing checkout links can’t be cancelled here.","sp-note"),
      node("p",removing?"Saving will remove the limits you cleared.":salesEnabled?"":"Real-money sales are disabled.","sp-warning"),
      button("save-limits",removing?"Confirm removal and save":"Confirm and save limits",()=>limitsPage(change),"sp-primary"),
      button("edit-limits","Edit limits",()=>editLimits(current,change)),
      button("back","Discard changes",()=>gamePage()));
  }

  // The game accepts no success or cancellation data from a return URL.
  // A focus event only requests a fresh status for the bound account order.
  const stages={
    pending:["Payment pending","If you’ve already paid, wait for verification before trying again."],
    awaiting:["Checking delivery","Stripe received your payment. Check again for your tokens. Don’t pay again."],
    review:["Under review","Your payment is being reviewed. You don’t need to pay again."],
    failed:["Payment failed","No delivery confirmed. Check the order or retry with another card."],
    unbound:["Checkout incomplete","Your checkout isn’t ready. Retry the same order."],
    expired:["Checkout expired","This checkout expired without payment."],
    closing:["Checking cancellation","Checkout has closed. Check status again while we verify the final payment. You don’t need to pay again."],
    cancelled:["Order cancelled","Checkout closed without payment. No tokens were delivered."],
    closed:["Order closed","This order is closed. Choose another pack to start a new order."],
    disabled:["Purchases unavailable","Sales are unavailable for this account. You can still view your receipts."],
    limit:["Personal limit reached","This pack would exceed one of your personal limits."],
    unknown:["Checkout unavailable","We couldn’t verify this order. Check your connection and retry the same order."]
  };
  function orderCard(request,stage,label) {
    const pack=packs.get(request.pack);
    const card=node("div",null,"sp-card");
    const heading=node("strong",label);
    heading.dataset.state=stage;
    card.append(mark(pack),heading,node("h4",tokens(pack.units)),valueRow("Total",price(pack.pence)));
    return card;
  }
  function checkButton(request) {
    return button("check","Check status",()=>orderStatus(request));
  }
  function cancelButton(request) {
    return button("cancel","Cancel checkout",()=>orderStatus(request,true));
  }
  function orderResult(request,stage) {
    const {pack,orderId}=request;
    if (["expired","cancelled","closed"].includes(stage) && pendingOrders.get(pack)===orderId) {
      pendingOrders.delete(pack);
    }
    const [label,detail]=stages[stage];
    const actions=[];
    const open=["failed","pending"].includes(stage);
    if (salesEnabled && (open || stage==="unbound" || stage==="unknown")) {
      actions.push(button(open?"resume":"retry",open?"Resume checkout":"Retry same order",
        ()=>quoteOrder(request),"sp-primary"));
    }
    if (open || ["unknown","review","awaiting","closing"].includes(stage) ||
        (pendingOrders.get(pack)===orderId && ["disabled","limit"].includes(stage))) {
      actions.push(checkButton(request));
    }
    if (open) actions.push(cancelButton(request));
    if (stage==="review") actions.push(button("view-receipt","View game receipt",()=>gamePage(null,orderId)));
    if (stage==="awaiting") actions.push(button("recover","Request payment check",()=>gamePage(null,orderId,true)));
    render(orderCard(request,stage==="awaiting"?"pending":stage,label),node("p",detail),...actions,
      reference(request),button("back","Back to shop",dispose));
  }
  function purchaseStep(request,label,operation) {
    if (!alive || busy || !allowed() || sandbox) return;
    returning=null;
    return run(label,async()=>{
      try {
        await operation();
      } catch (e) {
        if (!alive) return;
        if (e?.code==="disabled") {
          salesEnabled=false;
          shop.disable?.();
          orderResult(request,"disabled");
        } else if (e?.code==="limit") orderResult(request,"limit");
        else if (e?.code==="declined") orderResult(request,"failed");
        else orderResult(request,"unknown");
      }
    },()=>orderStatus(request));
  }
  function quoteOrder(request) {
    if (!salesEnabled) return;
    return purchaseStep(request,"Checking the pack price…",async()=>{
      const quote=await api.purchase({action:"quote",...request});
      if (!alive) return;
      const pack=packs.get(request.pack);
      ensure(quote?.orderId===request.orderId && quote.pack===pack.id && quote.units===pack.units &&
        quote.pence===pack.pence && quote.currency==="gbp");
      const terms=quote.terms;
      ensure(terms?.version==="UK-01" && [terms.text,terms.earlySupply,terms.cancelRight].every(
        s=>typeof s==="string" && s.trim().length>0) && terms.earlySupply!==terms.cancelRight);
      const read=node("details",null,"sp-purchase-help");
      read.append(node("summary","Purchase terms · "+terms.version),node("p",terms.text,"sp-terms"));
      // Every quote, including a resumed order, gets fresh, unticked choices.
      // The two declarations are separate from agreeing to an age check.
      const options=node("fieldset",null,"sp-options");
      options.append(node("legend","Delivery and cancellation"));
      const inputs=[["early-supply",terms.earlySupply],["cancel-right",terms.cancelRight]].map(([action,label])=>{
        const option=choice("checkbox",label);
        const input=option.querySelector("input");
        input.dataset.action=action;
        options.append(option);
        return input;
      });
      const agreed=()=>inputs.every(input=>input.checked);
      const confirm=button("confirm-order","Confirm "+price(pack.pence)+" and continue",()=>{
        if (!confirm.isConnected || !agreed()) return;
        void checkout({...request,units:quote.units,pence:quote.pence,currency:quote.currency,confirmed:true,
          termsVersion:terms.version,earlySupply:true,cancelRight:true});
      },"sp-primary");
      confirm.disabled=true;
      for (const input of inputs) input.onchange=()=>{ confirm.disabled=!agreed(); };
      render(orderCard(request,"quote","Review purchase"),
        node("p","One-time purchase for this account. You’ll pay in GBP on Stripe. Tokens arrive after payment verification."),
        node("p","Scanner energy can give random rewards. Energy also returns for free.","sp-note"),
        read,options,node("p","Tick both boxes for immediate delivery or go back without paying. Your rights if something goes wrong still apply.","sp-note"),confirm,
        button("back","Back to shop",dispose));
    });
  }
  function checkout(confirmation) {
    if (!salesEnabled) return;
    const {pack,orderId}=confirmation;
    const request={pack,orderId};
    return purchaseStep(request,"Preparing Stripe Checkout…",async()=>{
      // Keep the original ID even on a lost reply or when the dialog closes.
      pendingOrders.set(pack,orderId);
      const result=await api.purchase({action:"checkout",confirmation});
      if (!alive) return;
      const link=node("a","Open Stripe Checkout","sp-primary");
      link.href=gameLink(result,orderId);
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.dataset.action="launch";
      link.onclick=e=>{
        if (!alive || busy || returning || !link.isConnected || !allowed()) return e.preventDefault();
        returning=request;
      };
      render(orderCard(request,"ready","Ready for payment"),
        node("p","Stripe opens in a new tab. Return here to check delivery."),
        link,checkButton(request),cancelButton(request));
    });
  }
  function orderStatus(request,cancel=false) {
    return purchaseStep(request,cancel?"Cancelling checkout…":"Verifying payment…",async()=>{
      const result=await api.purchase({action:cancel?"cancel":"status",orderId:request.orderId});
      if (!alive) return;
      ensure(result?.orderId===request.orderId &&
        ["pending","failed","cancelled","closing","expired","paid","review","closed","unbound"].includes(result.status));
      if (result.status!=="paid") return orderResult(request,result.status);
      // Stripe capture can precede webhook delivery. An incomplete or delayed
      // receipt must never present a second purchase link.
      let page;
      try { page=await api.history(null,request.orderId); } catch { /* recheck below */ }
      if (!alive) return;
      const o=page?.orders?.[0];
      if (!validPage(page?.orders,false) || page.orders.length!==1 || o.orderId!==request.orderId ||
          o.pack!==request.pack || !o.creditedAt && o.status!=="refunded") {
        return orderResult(request,o?.orderId===request.orderId && o.paymentReview===true?"review":"awaiting");
      }
      gameReceipt(o);
      if (o.creditedAt) void refreshWallet();
    });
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
  function review(pack,id=null) {
    if (!alive || busy || !sandbox || !access) return;
    status.textContent="";
    const card=node("div",null,"sp-card");
    card.append(mark(pack),node("strong",id?"Resume test order":"New test order"),node("h4",tokens(pack.units)),
      valueRow("Test price",price(pack.pence)),valueRow("Real charge","£0.00"));
    const orderId=id??crypto.randomUUID();
    render(card,testNote(),button("prepare","Confirm test checkout",()=>prepare(pack,orderId),"sp-primary"),
      button("back","Back to test packs",()=>testPage()));
  }
  function prepare(pack,id) {
    if (!sandbox || !access || !allowed() || busy || !alive) return;
    const retry=()=>review(pack,id);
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
      link.onclick=e=>{
        if (waiting || busy || !alive || !sandbox || !access) return e.preventDefault();
        waiting=id;
      };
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
    if (pending) actions.push(button("resume","Resume test checkout",()=>review(pack,o.orderId),"sp-primary"),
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
  if (shop.pack) {
    ensure(salesEnabled && packs.has(shop.pack));
    const orderId=pendingOrders.get(shop.pack);
    if (orderId) void orderStatus({pack:shop.pack,orderId});
    else void quoteOrder({pack:shop.pack,orderId:crypto.randomUUID()});
  } else if (allowed() && typeof api.sandbox==="function") {
    void api.sandbox({action:"wallet"}).then(data=>{
      if (!alive) return;
      validateTest(data,null);
      access=true;
      tabs.hidden=false;
    }).catch(()=>{ if (alive) clearAccess(); });
  }
  if (!shop.pack) void gamePage();
  return {close:dispose};
}
