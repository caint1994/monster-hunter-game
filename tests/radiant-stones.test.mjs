import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {cloudTransport, snapshot} from '../cloud-save.mjs';

const source = readFileSync(new URL('../radiant-stones.js',import.meta.url),'utf8');
const player = '10000000-0000-4000-8000-000000000001';
const specimen = {barcode:'5901234123457', level:37, xp:99, name:'Riptalon', nickname:'Fin'};
const slot = 'scanbornLostChartV1';
const claimName = 'scanborn_claim_krakenor_stone';
const guestTicket = 'daf8ce21-8999-4bb3-836b-7a7748fb9d22';
const cleared = {
  stage:4, forged:true, rang:true, shell:true, visited:true, wins:['rivenReef','nella'],
  advice:true, crest:true, message:true,
  fire:{won:true,crown:true}, wood:{victory:true,read:true}, storm:{won:true,reply:'lyra'},
  ice:{won:true,decoded:true}, wind:{won:true,read:true}, iron:{won:true,home:true},
  fen:{won:true,plant:'wood'}, dusk:{won:true,done:true}, star:{won:true,reply:'map'},
  deep:{won:true,done:true}, kiln:{won:true,call:'home',done:true},
  origin:{won:true,lit:['west','east','north'],bridge:true,knocks:3,answer:true,done:true},
  roads:{won:Array.from({length:15},(_,i)=>i)},
  finale:{arrived:true,met:true,seals:['reef','crater','hollow'],open:true,won:true}
};
const victory = {...cleared,finale:{...cleared.finale,knockVersion:1,echoes:5}};

function device() {
  const data = new Map();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}

function node() {
  return {children:[], isConnected:true,
    append(...items){ this.children.push(...items); },
    setAttribute(){},
    addEventListener(name,callback){ this[name]=callback; }
  };
}

function panel(opts={}) {
  const calls = [], installs = [], confirmations = [];
  const monster = {...specimen, ...opts.monster};
  const actions = node();
  const events = {};
  const window = {
    confirm:message=>{confirmations.push(message); return opts.confirm !== false;},
    crypto:{randomUUID:()=>guestTicket},
    addEventListener:(key,fn)=>{events[key]=fn;}
  };
  runInNewContext(source,{window,document:{createElement:node}});
  const client = {auth:{
    getSession:async()=>({data:{session:{access_token:'current-account'}}}),
    getUser:async()=>({data:{user:{id:opts.user || player,email_confirmed_at:opts.unverified?null:'2026-12-01'}}})
  }};
  const transport = cloudTransport(client,token => {
    assert.equal(token,'current-account');
    return {rpc:async(name,args)=>{
      calls.push({name,args});
      if (name === 'scanborn_radiant_stones') return {data:opts.balance ?? 1};
      if (name === claimName) return opts.claim ? opts.claim(args) : {data:{status:'issued',available:true}};
      return {data:opts.receipt ?? {status:'converted',revision:8}};
    }};
  });
  const storage = device();
  storage.setItem('monsterCollection',JSON.stringify([monster]));
  if (opts.story) storage.setItem(slot,JSON.stringify(opts.story));
  if (opts.imported) storage.setItem('scanbornImportedFinaleV1','1');
  const connection = window.ScanbornStones.connect({
    transport, userId:player, storage, guestStorage:opts.guest, isCurrent:()=>opts.current !== false,
    prepare:async()=>({status:opts.sync ?? 'ready',remote:{revision:7,payload:snapshot(storage)}}),
    read:async()=>{
      const payload = snapshot(storage);
      payload.data.monsterCollection = JSON.stringify([{...monster,radiant:opts.radiant ?? true}]);
      if (opts.moved) storage.setItem(slot,'{"stage":2}');
      if (opts.edited) storage.setItem('monsterInventory','{"potion":1}');
      return {revision:opts.revision ?? 8,payload};
    },
    install:remote=>installs.push(remote)
  });
  connection.mount(actions,monster,()=>!opts.busy);
  const [fold] = actions.children;
  const [heading,info,preview,status,use,claim] = fold?.children || [];
  return {fold,heading,info,preview,status,use,claim,calls,confirmations,installs,connection,events,storage,
    awards:()=>calls.filter(c=>c.name===claimName),open:async()=>{fold.open=true;await fold.toggle();}};
}

test('new and legacy wins sync only story milestones and collapse duplicate submissions', async()=>{
  for (const record of [cleared,victory]) {
    const story = {...record,name:'local',collection:[specimen],area:'skyvault',
      finale:{...record.finale,tokens:[1,4],rivals:[0],choice:'sea'}};
    const ui=panel({story});
    await Promise.all([ui.connection.checkStory(),ui.connection.checkStory(),ui.open()]);
    await ui.events.online();
    await ui.open();
    assert.equal(ui.connection.status(),'issued');
    assert.deepEqual(JSON.parse(JSON.stringify(ui.awards())),[
      {name:claimName,args:{p_expected_user:player,p_story:record}}
    ]);
    assert.equal(ui.storage.getItem(slot),JSON.stringify(story));
    assert.equal(ui.use.disabled,false);
    assert.deepEqual(ui.installs,[]);
  }
});

test('previews, a loss, an unfinished journey and an invalid session cannot claim',async()=>{
  for (const story of [
    {...victory,preview:true},{...victory,previewMode:true},{...victory,finalePreview:true},
    {...victory,finale:{...victory.finale,won:false}},{...victory,stage:3},{...victory,origin:{done:false}}
  ]) {
    const ui=panel({story,balance:0});
    await ui.open();
    assert.equal(ui.awards().length,0);
    assert.equal(ui.use.hidden,true);
  }
  for (const option of [{user:'someone-else'},{unverified:true},{current:false}]) {
    const ui=panel({...option,story:victory});
    await ui.open();
    assert.deepEqual(ui.calls,[]);
    assert.ok(ui.use.disabled);
  }
});

test('the first saved victory can retry on reconnect without reviving a spent stone',async()=>{
  let attempts=0;
  const ui=panel({balance:0,claim(){
    if (++attempts===1) throw Error('Connection lost');
    return {data:{status:'already_claimed',available:false}};
  }});
  ui.storage.setItem(slot,JSON.stringify(victory));
  await ui.connection.checkStory();
  assert.equal(ui.connection.status(),'retry');
  await ui.events.online();
  await ui.events.online();
  await ui.open();
  assert.equal(ui.awards().length,2);
  assert.equal(ui.connection.status(),'spent');
  assert.match(ui.status.textContent,/used/i);
  assert.ok(ui.use.hidden && ui.use.disabled);
});

test('rejected or malformed Sky Vault receipts never unlock conversion or rewrite progress',async()=>{
  for (const result of [
    {error:Error('denied')}, {data:null}, {data:{status:'invalid',available:true}},
    {data:{status:'issued',available:false}}, {data:{status:'issued',available:1}},
    {data:{status:'ineligible',available:true}}, {data:{status:'ineligible',available:false}}
  ]) {
    const ui=panel({story:victory,balance:0,claim:()=>result});
    await ui.open();
    assert.equal(ui.connection.status(),'retry');
    assert.ok(ui.use.hidden && ui.use.disabled);
    assert.equal(ui.storage.getItem(slot),JSON.stringify(victory));
    assert.deepEqual(ui.installs,[]);
  }
});

test('guest import needs consent, preserves both saves and reuses its one ticket after network loss',async()=>{
  const guest=device();
  guest.setItem(slot,JSON.stringify(victory));
  const opts={story:{stage:1},guest,confirm:false,balance:0,claim:()=>({error:Error('offline')})};
  const ui=panel(opts);
  await ui.open();
  assert.equal(ui.claim.hidden,false);
  await ui.claim.click();
  assert.equal(ui.confirmations.length,1);
  assert.equal(ui.awards().length,0);
  assert.equal(guest.getItem('scanbornKrakenorGuestTicketV1'),null);
  opts.confirm=true;
  await Promise.all([ui.claim.click(),ui.claim.click()]);
  assert.equal(ui.awards().length,1);
  assert.equal(ui.connection.status(),'retry');
  assert.equal(ui.claim.hidden,false);
  assert.equal(guest.getItem('scanbornKrakenorGuestTicketV1'),guestTicket);
  opts.claim=()=>({data:{status:'issued',available:true}});
  opts.balance=1;
  await ui.claim.click();
  assert.deepEqual(ui.awards().map(c=>c.args.p_story.guest_ticket),[guestTicket,guestTicket]);
  assert.equal(ui.connection.status(),'issued');
  assert.equal(ui.claim.hidden,true);
  assert.equal(ui.use.disabled,false);
  assert.equal(guest.getItem(slot),JSON.stringify(victory));
  assert.equal(ui.storage.getItem(slot),JSON.stringify(opts.story));
  const reopened=panel({guest});
  await reopened.open();
  assert.equal(reopened.claim.hidden,true);
  assert.equal(reopened.awards().length,0);
});

test('an empty wallet shows earned and token routes, odds and permanent effects without enabling conversion',async()=>{
  const ui=panel({balance:0});
  assert.equal(panel({monster:{radiant:true}}).fold,undefined);
  assert.equal(panel({monster:{donated:true}}).fold,undefined);
  assert.deepEqual(ui.calls,[]);
  await ui.open();
  assert.match(ui.info.textContent,/1 in 250/);
  assert.match(ui.info.textContent,/Krakenor.*Seeker Tokens.*Market → Special/);
  assert.match(ui.preview.textContent,/Mythicals.*Permanent Radiant form.*\+3%.*\+5%.*progress are kept/);
  assert.match(ui.status.textContent,/0 stones/);
  assert.ok(ui.use.hidden && ui.use.disabled);
  await ui.use.click();
  assert.equal(ui.calls.length,1);
  assert.deepEqual(ui.confirmations,[]);
});

test('only a confirmed request on a synced, verified account can convert one monster',async()=>{
  const wrongAccount=panel({user:'someone-else'});
  await wrongAccount.open();
  assert.deepEqual(wrongAccount.calls,[]);
  for(const option of [{confirm:false},{sync:'offline'},{busy:true},{balance:-1}]) {
    const ui=panel(option);
    await ui.open();
    await ui.use.click();
    assert.equal(ui.calls.length,1);
    assert.deepEqual(ui.installs,[]);
  }
  const ui=panel();
  await ui.open();
  await Promise.all([ui.use.click(),ui.use.click()]);
  assert.match(ui.confirmations[0],/Fin/);
  assert.deepEqual(ui.calls,[
    {name:'scanborn_radiant_stones',args:{p_expected_user:player}},
    {name:'scanborn_use_radiant_stone',args:{p_expected_user:player,p_barcode:specimen.barcode,p_expected_revision:7}}
  ]);
  assert.equal(ui.installs.length,1);
  assert.deepEqual(JSON.parse(ui.installs[0].payload.data.monsterCollection),[{...specimen,radiant:true}]);
});

test('failed or stale receipts and unsynced progress never replace local state',async()=>{
  for(const option of [{edited:true},{moved:true},{revision:7},{radiant:false},{receipt:{status:'no_stones'}},
    {receipt:{status:'converted',revision:7}},{receipt:{status:'invalid',revision:8}}]) {
    const ui=panel(option);
    await ui.open();
    await ui.use.click();
    assert.equal(ui.calls.length,2);
    assert.deepEqual(ui.installs,[]);
  }
});

test('imported finale progress alone never claims a new account stone',async()=>{
  const ui=panel({story:victory,imported:true});
  await ui.connection.checkStory();
  await ui.open();
  assert.deepEqual(ui.awards(),[]);
});
