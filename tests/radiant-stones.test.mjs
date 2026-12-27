import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {cloudTransport, snapshot} from '../cloud-save.mjs';

const source = readFileSync(new URL('../radiant-stones.js',import.meta.url),'utf8');
const player = '10000000-0000-4000-8000-000000000001';
const specimen = {barcode:'5901234123457', level:37, xp:99, name:'Riptalon', nickname:'Fin'};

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
  const window = {confirm:message=>{confirmations.push(message); return opts.confirm !== false;}};
  runInNewContext(source,{window,document:{createElement:node}});
  const client = {auth:{
    getSession:async()=>({data:{session:{access_token:'current-account'}}}),
    getUser:async()=>({data:{user:{id:opts.user || player,email_confirmed_at:'2026-12-01'}}})
  }};
  const transport = cloudTransport(client,token => {
    assert.equal(token,'current-account');
    return {rpc:async(name,args)=>{
      calls.push({name,args});
      if (name === 'scanborn_radiant_stones') return {data:opts.balance ?? 1};
      return {data:opts.receipt ?? {status:'converted',revision:8}};
    }};
  });
  const local = new Map([['monsterCollection',JSON.stringify([monster])]]);
  const storage = {getItem:key=>local.get(key) ?? null};
  const connection = window.ScanbornStones.connect({
    transport, userId:player, storage, isCurrent:()=>opts.current !== false,
    prepare:async()=>({status:opts.sync ?? 'ready',remote:{revision:7,payload:snapshot(storage)}}),
    read:async()=>{
      const payload = snapshot(storage);
      payload.data.monsterCollection = JSON.stringify([{...monster,radiant:opts.radiant ?? true}]);
      if (opts.edited) local.set('monsterInventory','{"potion":1}');
      return {revision:opts.revision ?? 8,payload};
    },
    install:remote=>installs.push(remote)
  });
  connection.mount(actions,monster,()=>!opts.busy);
  const [fold] = actions.children;
  const [heading,info,status,use] = fold?.children || [];
  return {fold,heading,info,status,use,calls,confirmations,installs,open:async()=>{fold.open=true;await fold.toggle();}};
}

test('stone sales stay off and an empty account sees scan odds with no redeemable item',async()=>{
  const ui=panel({balance:0});
  assert.equal(panel({monster:{radiant:true}}).fold,undefined);
  assert.equal(panel({monster:{donated:true}}).fold,undefined);
  assert.deepEqual(ui.calls,[]);
  await ui.open();
  assert.match(ui.info.textContent,/1 in 250/);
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
  for(const option of [{edited:true},{revision:7},{radiant:false},{receipt:{status:'no_stones'}},
    {receipt:{status:'converted',revision:7}},{receipt:{status:'invalid',revision:8}}]) {
    const ui=panel(option);
    await ui.open();
    await ui.use.click();
    assert.equal(ui.calls.length,2);
    assert.deepEqual(ui.installs,[]);
  }
});
