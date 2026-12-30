// Standalone local rehearsal. No deployment entry point or external database.
// Only the explicit start command may supply a real Stripe sandbox transport.
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createSandboxProvider} from '../../supabase/functions/_shared/stripe-provider.mjs';
import {createSandboxBridge} from '../../supabase/functions/_shared/stripe-wallet.mjs';
import {createSandboxCheckout} from '../../supabase/functions/scanborn-checkout/service.mjs';
import {createSandboxWebhook} from '../../supabase/functions/scanborn-payments-webhook/service.mjs';
import {reply} from '../../supabase/functions/_shared/payment-http.mjs';
import {createReceiptDelivery} from '../../supabase/functions/_shared/receipt-delivery.mjs';
import {openSandboxDatabase} from './database.mjs';

const host='127.0.0.1';
const assets=new Map();
for (const [file,type] of [['index.html','text/html'],['app.mjs','text/javascript'],['style.css','text/css']]) {
  const bytes=await readFile(new URL(file,import.meta.url));
  for (const path of file==='index.html'?['/','/checkout-return']:['/'+file])
    assets.set(path,()=>new Response(bytes,{headers:{'Content-Type':type+'; charset=utf-8'}}));
}

async function readBody(req,limit) {
  const chunks=[];
  let size=0;
  for await (const bytes of req) {
    size+=bytes.length;
    if (size>limit) return null;
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

const uuid=value=>typeof value==='string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);
const reasons=new Set(['cancel','duplicate','unauthorised','faulty','other']);

function testInbox(db) {
  // Keep copies in this process only. A delivery retry may repeat the same
  // handoff, never overwrite an original or create a second copy.
  const byKey=new Map(), byOrder=new Map();
  const inbox={async send({idempotencyKey:key,to,text}) {
    if (to!=='buyer@scanborn.invalid') return 'review';
    const ref=text.split('\n',2)[1].slice('Reference '.length);
    if (byKey.has(key)) return byKey.get(key)===text?'accepted':'review';
    if (byOrder.has(ref)) return 'review';
    byKey.set(key,text);
    byOrder.set(ref,text);
    return 'accepted';
  }};
  const worker=createReceiptDelivery({db:db.delivery,inbox,sandboxTerms:db.terms});
  const stop=new AbortController();
  const done=worker.watch(stop.signal,250);
  return {
    copy(item) {
      const text=byOrder.get(item.orderId);
      return text && text===item.confirmation?text:null;
    },
    count:()=>byOrder.size,
    close:()=>{ stop.abort(); return done; }
  };
}

function routes(origin,token,db,issuer,verifier,signingSecret,inbox) {
  const authenticate=async header=>{
    if (header!=='Bearer '+token) throw new Error('Invalid tester');
    return db.user;
  };
  const checkout=createSandboxCheckout({stripe:issuer,db:db.issuer,authenticate,enabled:true},origin);
  const options={db:db.verifier,stripe:verifier,signingSecret};
  const webhook=createSandboxWebhook(options);
  const bridge=createSandboxBridge(options);
  let recovering;
  async function recover() {
    // Only this one synthetic buyer exists. Include previously settled orders
    // to discover refunds, disputes and review decisions after lost events.
    let after=null, incomplete=false;
    do {
      const page=await bridge.recover({after,limit:25,includeSettled:true});
      if (page.results.some(r=>r.status==='error')) incomplete=true;
      after=page.next;
    } while (after);
    return incomplete;
  }
  return async req=>{
    if (req.headers.host!==new URL(origin).host) return reply({},403);
    if (req.method==='GET' && assets.has(req.url)) return assets.get(req.url)();
    if (req.method!=='POST' || !['/api','/webhook'].includes(req.url)) return reply({},404);
    const hook=req.url==='/webhook';
    if (!hook && (req.headers.origin!==origin || req.headers.authorization!=='Bearer '+token))
      return reply({},403);
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']??'')) return reply({},400);
    const bytes=await readBody(req,hook?262144:2048);
    if (!bytes) return reply({},413);
    const request=new Request(origin+req.url,{method:'POST',body:bytes,headers:req.headers});
    if (hook) return webhook(request);
    let body;
    try { body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)); }
    catch { return reply({},400); }
    if (body?.action==='receipt' || body?.action==='refund') {
      if (body.expectedUser!==db.user.id) return reply({},401);
      const refund=body.action==='refund';
      if (!uuid(body.orderId) || Object.keys(body).length!==(refund?4:3) ||
          (refund && !reasons.has(body.reason))) return reply({},400);
      const item=refund ? await db.refund(body.orderId,body.reason) : await db.receipt(body.orderId);
      return item ? reply({...item,inbox:inbox.copy(item)}) : reply({error:'unavailable'},404);
    }
    if (!['wallet','recover'].includes(body?.action)) return checkout(request);
    if (Object.keys(body).length!==1) return reply({},400);
    if (body.action==='recover') {
      recovering??=recover().finally(()=>{recovering=null;});
      const incomplete=await recovering;
      return reply({...await db.wallet(),incomplete});
    }
    return reply(await db.wallet());
  };
}

export async function startSandbox({issuerKey,verifierKey,signingSecret,request,port=0}) {
  if (typeof request!=='function' || issuerKey===verifierKey ||
      typeof signingSecret!=='string' || !/^whsec_[a-zA-Z0-9]{16,}$/.test(signingSecret) ||
      !Number.isInteger(port) || (port!==0 && (port<1024 || port>65535)))
    throw new Error('Invalid sandbox configuration');
  const issuer=createSandboxProvider({role:'issuer',key:issuerKey,request});
  const verifier=createSandboxProvider({role:'verifier',key:verifierKey,request});
  const db=await openSandboxDatabase();
  const token=randomUUID();
  let handle, inbox;
  const server=createServer({requestTimeout:15000},async(req,res)=>{
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'");
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    try {
      const response=await handle(req);
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      if (!res.headersSent) res.writeHead(503,{'Content-Type':'application/json'});
      res.end('{"error":"unavailable"}');
    }
  });
  async function close() {
    if (server.listening) await new Promise(resolve=>server.close(resolve));
    await inbox?.close();
    await db.close();
  }
  try {
    await new Promise((resolve,reject)=>server.once('error',reject).listen(port,host,resolve));
    const origin='http://'+host+':'+server.address().port;
    inbox=testInbox(db);
    handle=routes(origin,token,db,issuer,verifier,signingSecret,inbox);
    // Local process capabilities only. No review or inbox listing over HTTP.
    return {origin,token,close,review:db.review,deliveryCount:inbox.count};
  } catch (error) {
    await close();
    throw error;
  }
}
