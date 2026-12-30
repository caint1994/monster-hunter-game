import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createReceiptDelivery} from '../supabase/functions/_shared/receipt-delivery.mjs';

const id=n=>'20000000-0000-4000-8000-'+String(n).padStart(12,'0');
const migration=await readFile(new URL('../supabase/migrations/20261230171000_purchase_confirmations.sql',
  import.meta.url),'utf8');
const terms=migration.split('$terms$')[1];
const choice=key=>'Yes — '+migration.split("'"+key+"','")[1].split("'")[0];
const document=['SCANBORN · ORDER CONFIRMATION · TEST ONLY','Reference '+id(1),
  'Payment verified 2026-12-30T17:00:01.890123Z','550 ST · GBP £4.99 · One-time card payment',
  'Check Game receipts for current delivery, refund or dispute status.','',
  'Choices agreed 2026-12-30T17:00:00.890123Z',choice('earlySupply'),choice('cancelRight'),'',terms].join('\n');
const message={to:'buyer.test+1@scanborn.invalid',deliveryId:id(2),document};
const counts=values=>({accepted:0,retry:0,review:0,skipped:0,errors:0,...values});
const result=row=>({rows:[row]});
const claim='select scanborn_payments.claim_receipt() as lease';
const read='select scanborn_payments.read_receipt($1) as message';
const finish='select scanborn_payments.finish_receipt($1,$2) as finished';

function queue(messages,{send=()=> 'accepted',complete=()=>true}={}) {
  const attempts=[],completed=[];
  let next=0;
  const db={async query(sql,args) {
    if (sql===claim) return result({lease:next<messages.length?id(100+(next++)):null});
    const i=next-1;
    assert.equal(args[0],id(100+i));
    if (sql===read) return result({message:messages[i]});
    assert.equal(sql,finish);
    completed.push(args);
    return result({finished:complete(i)});
  }};
  const inbox={send(mail,options) {
    attempts.push(mail);
    return send(mail,options);
  }};
  return {db,inbox,attempts,completed};
}

test('receipt worker is inert until started and requires bounded settings and an injected test inbox',()=>{
  const q=queue([message]);
  for (const limit of [0,26,1.2,'5',null]) assert.throws(()=>createReceiptDelivery({...q,limit}));
  for (const timeoutMs of [0,10001,2.5,'50',null]) assert.throws(()=>createReceiptDelivery({...q,timeoutMs}));
  for (const inbox of [null,{}, {send:fetch}]) assert.throws(()=>createReceiptDelivery({...q,inbox}));
  assert.throws(()=>createReceiptDelivery({db:{},inbox:q.inbox}));
  assert.deepEqual(Object.keys(createReceiptDelivery(q)),['tick','watch']);
  assert.deepEqual(q.attempts,[]);
});

test('a tick submits only the original text and fixed subject, one lease at a time',async()=>{
  const messages=Array.from({length:6},(_,i)=>({...message,deliveryId:id(20+i)}));
  const q=queue(messages);
  const {tick}=createReceiptDelivery(q);
  assert.deepEqual(await tick(),counts({accepted:5}));
  assert.deepEqual(await tick(),counts({accepted:1}));
  assert.deepEqual(await tick(),counts());
  assert.deepEqual(q.attempts,messages.map(({deliveryId,to})=>({
    idempotencyKey:deliveryId,to,subject:'Scanborn order confirmation (test only)',text:document
  })));
  assert.deepEqual(q.completed,messages.map((_,i)=>[id(100+i),'accepted']));
});

test('only single synthetic mailboxes and complete UK-01 confirmations can reach the inbox',async()=>{
  const bad=[
    ...['buyer@example.org','a@scanborn.invalid.org','buyer@sub.scanborn.invalid','a..b@scanborn.invalid',
      'buyer@scanborn.invalid\r\nBcc: c@scanborn.invalid','a,b@scanborn.invalid','a'.repeat(65)+'@scanborn.invalid',
      '.@scanborn.invalid','a @scanborn.invalid',[message.to]].map(to=>({...message,to})),
    {...message,deliveryId:'delivery'},{...message,cc:message.to},{...message,document:null},
    ...[document.replace('TEST ONLY','LIVE'),document.replace(id(1),'unknown'),
      document.replace('Payment verified','Payment awaiting'),document.replace('17:00:01','16:59:59'),
      document.replace('12-30','02-30'),document.replace('Choices agreed','Choices omitted'),
      document.replace('Yes —','No —'),document.replace('UK-01','UK-02'),
      document.replace('550 ST','0 ST'),document.replace('You can play','See https://fake.invalid/ or play'),
      document.replace('You can play','Your payment ID is pi_secret. You can play'),
      document.slice(0,600),document+'\n'].map(document=>({...message,document}))
  ];
  const q=queue(bad);
  const {tick}=createReceiptDelivery({...q,limit:25});
  for (let i=0;i<bad.length;i+=25)
    assert.deepEqual(await tick(),counts({review:Math.min(25,bad.length-i)}));
  assert.deepEqual(q.attempts,[]);
  assert.deepEqual(q.completed,bad.map((_,i)=>[id(100+i),'review']));
});

test('skipped recipients and stale completion never count as accepted, unknown responses need review',async()=>{
  const outcomes=['accepted','retry','rejected',{value:'accepted'},message.to,'accepted'];
  const q=queue([null,...outcomes.map((_,i)=>({...message,deliveryId:id(30+i)}))],
    {send:()=>outcomes.shift(),complete:i=>i!==1});
  assert.deepEqual(await createReceiptDelivery({...q,limit:10}).tick(),
    counts({skipped:2,retry:1,review:3,accepted:1}));
  assert.equal(q.attempts.length,6);
  assert.deepEqual(q.completed.map(row=>row[1]),['accepted','retry','review','review','review','accepted']);
});

test('a lost acknowledgement reuses the same inbox key after restart without a second copy',async()=>{
  const copies=new Map();
  const send=mail=>{
    if (copies.has(mail.idempotencyKey)) return 'accepted';
    copies.set(mail.idempotencyKey,mail);
    throw Error('private '+mail.to+mail.text);
  };
  const q=queue([message,message],{send});
  assert.deepEqual(await createReceiptDelivery({...q,limit:1}).tick(),counts({retry:1}));
  assert.deepEqual(await createReceiptDelivery(q).tick(),counts({accepted:1}));
  assert.equal(copies.size,1);
  assert.deepEqual(q.attempts[0],q.attempts[1]);
  assert.deepEqual(q.completed,[[id(100),'retry'],[id(101),'accepted']]);
});

test('a stalled inbox is aborted, another tick cannot overlap and late replies do not settle a retry',async()=>{
  const stalled=Promise.withResolvers();
  let signal;
  const q=queue([message],{send:(_,opts)=>{signal=opts.signal;return stalled.promise;}});
  const {tick}=createReceiptDelivery({...q,timeoutMs:5});
  const running=tick();
  assert.deepEqual(await tick(),{busy:1});
  assert.deepEqual(await running,counts({retry:1}));
  assert.ok(signal.aborted);
  stalled.resolve('accepted');
  assert.deepEqual(await tick(),counts());
  assert.deepEqual(q.completed,[[id(100),'retry']]);
});

test('database errors or malformed responses stop the batch without exposing the receipt or retrying inline',async()=>{
  for (const [stage,fail] of [[claim,()=>result({lease:message.to})],[claim,()=>({rows:[]})],
    [read,()=>{throw Error(document);}], [read,()=>({rows:[{message},{message}]})],
    [finish,()=>{throw Error(message.to);}], [finish,()=>result({finished:'true'})]]) {
    const q=queue([message]);
    const db={query:(sql,args)=>sql===stage?fail():q.db.query(sql,args)};
    assert.deepEqual(await createReceiptDelivery({...q,db}).tick(),counts({errors:1}));
    assert.equal(q.attempts.length,stage===finish?1:0);
    assert.deepEqual(q.completed,[]);
  }
});

test('the rehearsal waits for new orders and stops after its current submission',async()=>{
  const messages=[];
  const controller=new AbortController();
  const q=queue(messages,{send:()=>{controller.abort(); return 'accepted';}});
  const worker=createReceiptDelivery(q);
  for (const ms of [0,99,-1,300001,'30000']) await assert.rejects(worker.watch(controller.signal,ms));
  await assert.rejects(worker.watch(null));
  const stop=setTimeout(()=>controller.abort(),4000);
  try {
    const watching=worker.watch(controller.signal,100);
    assert.deepEqual(await worker.tick(),{busy:1});
    assert.deepEqual(await worker.watch(controller.signal),{busy:1});
    messages.push(message,{...message,deliveryId:id(3)});
    assert.deepEqual(await watching,counts({accepted:1}));
    assert.deepEqual(q.completed,[[id(100),'accepted']]);
    assert.deepEqual(await worker.watch(controller.signal),counts());
    assert.deepEqual(await worker.tick(),counts({accepted:1}));
  } finally { clearTimeout(stop); controller.abort(); }
});

test('the loopback worker pins the complete UK-02 text and both choices independently of UK-01',async()=>{
  const fixture=await readFile(new URL('./verified-sandbox/terms.sql',import.meta.url),'utf8');
  const text=fixture.split('$terms$')[1];
  const sandboxTerms=Object.freeze({version:'UK-02',text,
    earlySupply:choice('earlySupply').slice(6),cancelRight:choice('cancelRight').slice(6)});
  const original=document.replace(terms,text);
  const expected={...message,document:original};
  const legacy=queue([expected]);
  assert.deepEqual(await createReceiptDelivery(legacy).tick(),counts({review:1}));
  const q=queue([message,expected,...[
    original.replace('within 24 hours','within 48 hours'),
    original.replace('these tokens','additional tokens'),
    original.replace('my 14-day right','all rights')
  ].map(document=>({...message,document}))]);
  assert.throws(()=>createReceiptDelivery({...q,sandboxTerms:{...sandboxTerms}}));
  assert.deepEqual(await createReceiptDelivery({...q,sandboxTerms}).tick(),counts({accepted:1,review:4}));
  assert.deepEqual(q.attempts.map(m=>m.text),[original]);
});
