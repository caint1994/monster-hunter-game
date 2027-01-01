import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require = createRequire(new URL('./gifting/package.json', import.meta.url));
const {chromium: playwright} = require('playwright');
const chromium = require('@sparticuz/chromium').default;
const root = new URL('../', import.meta.url);
const accountId = '11111111-1111-4111-8111-111111111111';
const secondId = '22222222-2222-4222-8222-222222222222';
const authKey = 'mh-account-auth-v1';
const resumeKey = 'scanborn-account-resume-v1';
const prefix = 'mh-account:' + accountId + ':';
const saveKeys = [
  'monsterCollection', 'monsterBestiary', 'monsterInventory', 'monsterRewardBarcodes',
  'monsterRegionProgress', 'monsterRegionBossMedals', 'monsterChampionshipWins',
  'monsterHunterEconomy', 'monsterHunterMissions', 'monsterDiscoveryExpansion'
];
const monster = {barcode:'5901234123457',familyId:'fire',level:9,xp:4,attack:26,defence:18,rarity:'Common'};
const remotePayload = {format:'monster-hunter',version:45,data:{
  ...Object.fromEntries(saveKeys.map(key => [key, null])),
  monsterCollection:JSON.stringify([monster]), monsterBestiary:'["Emberfang"]'
}};
const guestCollection = JSON.stringify([{...monster,barcode:'5012340000133',familyId:'water',nickname:'Untouched guest'}]);
let server, browser, origin;

// Only the Supabase SDK boundary is substituted. The actual game boot, account
// page, session helper, migration logic and cloud-save transport execute below.
// The mock SDK stores a synthetic session and cloud row across tab reopenings.
const sdk = `
const authKey='mh-account-auth-v1';
const listeners=new Set();
const config=window.__sessionFixture;
let wallet={balance:config.testBalance||1200,version:1,history:[{kind:'credit',amount:config.testBalance||1200,at:'2026-12-01T10:00:00Z'}],
  owned:[],equipped:{},shards:config.initialShards??0,shardRewards:[],serverTime:new Date().toISOString(),boostUntil:null,
  club:{id:config.secondId,leader:true,owned:[],banner:null},
  rewards:[{id:'weekly',title:'Weekly scan mission',description:'Complete 10 scans.',progress:10,goal:10,amount:25,claimed:false}]};
if(config.goalCheck){
 wallet.feathers=config.goalCheck.feathers;
 window.__goalWallet=()=>structuredClone(wallet);
}
let missingTokenReceipt=null;
let guestStoneTicket=null;
let energyLeft=config.initialEnergy??8;
const readSession=()=>JSON.parse(localStorage.getItem(authKey)||'null');
const mode=()=>localStorage.getItem('__fixture_mode')||'online';
const record=(name,detail={})=>config.record(name,detail);
const unavailable=()=>Object.assign(Error('Network connection interrupted'),{name:'AuthRetryableFetchError',status:0});
const missing=()=>Object.assign(Error('Auth session missing'),{name:'AuthSessionMissingError',status:400});
function emit(event,session){for(const callback of [...listeners]) callback(event,session);}
window.__fixtureEmit=emit;
async function gate(name){
 if(config[name]&&!localStorage.getItem('__fixture_released_'+name)){
  record('waiting_'+name);
  await new Promise(resolve=>{window['__fixtureRelease_'+name]=()=>{localStorage.setItem('__fixture_released_'+name,'1');resolve();};});
 }
}
function refresh(){
 const session=readSession();
 if(!session)return null;
 session.access_token='refreshed-test-token';session.expires_at=Math.floor(Date.now()/1000)+3600;
 localStorage.setItem(authKey,JSON.stringify(session));record('refresh');emit('TOKEN_REFRESHED',session);return session;
}
const auth={
 onAuthStateChange(callback){
  listeners.add(callback);
  queueMicrotask(()=>{
   if(!listeners.has(callback))return;
   const session=readSession();callback('INITIAL_SESSION',session);
   if(config.recovery)callback('PASSWORD_RECOVERY',session);
  });
  return{data:{subscription:{unsubscribe(){listeners.delete(callback);}}}};
 },
 async getSession(){
  record('getSession');await gate('holdSession');
  if(mode()==='offline')return{data:{session:null},error:unavailable()};
  let session=readSession();
  if(session&&session.expires_at<=Math.floor(Date.now()/1000))session=refresh();
  return{data:{session},error:null};
 },
 async getUser(token){
  record('getUser',{token:token||null});
  if(mode()==='offline')return{data:{user:null},error:unavailable()};
  if(config.switchDuringVerification&&!localStorage.getItem('__fixture_switched')){
   localStorage.setItem('__fixture_switched','1');
   const session=readSession();session.user={...session.user,id:config.secondId,email:'second@example.invalid'};
   localStorage.setItem(authKey,JSON.stringify(session));emit('SIGNED_IN',session);
  }
  const session=readSession();
  return session?{data:{user:session.user},error:null}:{data:{user:null},error:missing()};
 },
 async refreshSession(){return{data:{session:refresh()},error:null};},
 async signOut(options){
  record('signOut',options);
  const original=readSession();
  await gate('holdSignOut');
  if(mode()==='logout_failure')return{error:unavailable()};
  const current=readSession();
  // A response for the old token must not delete a newer cross-tab session.
  if(current?.access_token===original?.access_token&&current?.user?.id===original?.user?.id){
   localStorage.removeItem(authKey);emit('SIGNED_OUT',null);
  }
  return{error:null};
 },
 async signInWithPassword(){return{data:{session:readSession()},error:null};},
 async signUp(){return{data:{session:readSession()},error:null};},
 async resetPasswordForEmail(){return{error:null};},
 async updateUser(){record('updateUser');return{data:{user:readSession()?.user},error:null};}
};
window.__fixtureAuth=auth;
export function createClient(url,key,options){
 record('createClient',{anonymous:!!options?.accessToken});
 return{auth,
  functions:{async invoke(name,{body}={}){
   record('invoke',{functionName:name,operation:body?.operation,encounterId:body?.encounterId,turn:body?.turn,action:body?.action,key:body?.key,squad:body?.squad,revision:body?.revision});
   if(name==='scanborn-wild-battle'&&body?.operation==='status'){
    if(config.wildScan&&!localStorage.getItem('__fixture_scan_accepted'))return{data:{allowed:true,encounter:null,battle:null},error:null};
    if(config.wildEncounter){
     if(localStorage.getItem('__fixture_wild_fled'))return{data:{allowed:true,encounter:body.encounterId?{...config.wildEncounter,status:'fled'}:null,battle:null},error:null};
     const battle=JSON.parse(localStorage.getItem('__fixture_wild_battle')||'null')||config.wildBattle||null;
     const receipt=JSON.parse(localStorage.getItem('__fixture_wild_receipt')||'null');
     if(receipt&&!body.encounterId)return{data:{allowed:true,encounter:null,battle:null},error:null};
     return{data:{allowed:true,encounter:receipt?{...config.wildEncounter,status:receipt.outcome}:config.wildEncounter,battle,...(receipt?{receipt}:{})},error:null};
    }
    return{data:{allowed:false,reason:'rollout_disabled'},error:null};
   }
   if(name==='scanborn-wild-battle'&&body?.operation==='start'&&config.wildStart){
    const row=JSON.parse(localStorage.getItem('__fixture_remote'));
    if(body.encounterId!==config.wildEncounter.id||body.revision!==row.revision||JSON.stringify(body.squad)!==JSON.stringify(config.wildStart.squad))return{data:{allowed:false,reason:'invalid_squad'},error:null};
    if(localStorage.getItem('__fixture_wild_battle')||localStorage.getItem('__fixture_wild_fled'))return{data:{allowed:false,reason:'battle_unavailable'},error:null};
    const drop=!localStorage.getItem('__fixture_wild_dropped')&&config.wildStart.dropOnce;
    if(drop)localStorage.setItem('__fixture_wild_dropped','1');
    if(drop==='before')return{data:null,error:unavailable()};
    localStorage.setItem('__fixture_wild_battle',JSON.stringify(config.wildStart.battle));
    if(drop==='after')return{data:null,error:unavailable()};
    return{data:{allowed:true,battle:config.wildStart.battle},error:null};
   }
   const fleeing=body?.operation==='flee'&&config.wildEncounter;
   if(name==='scanborn-wild-battle'&&(fleeing||body?.operation==='settle'&&config.wildSettlement)){
    if(body.encounterId!==config.wildEncounter.id)return{data:{allowed:false,reason:'battle_unavailable'},error:null};
    if(fleeing&&(Object.keys(body).length!==2||config.wildBattle||localStorage.getItem('__fixture_wild_battle')))return{data:{allowed:false,reason:'invalid_request'},error:null};
    const existing=JSON.parse(localStorage.getItem('__fixture_wild_receipt')||'null');
    if(existing)return{data:{allowed:true,receipt:existing},error:null};
    const row=JSON.parse(localStorage.getItem('__fixture_remote'));
    const monsters=JSON.parse(row.payload.data.monsterCollection);
    if(!fleeing)monsters[0].xp+=config.wildSettlement.xp;
    row.payload.data.monsterCollection=JSON.stringify(monsters);
    const expansion={claims:{},equipped:{},eggs:{},skins:{},...JSON.parse(row.payload.data.monsterDiscoveryExpansion||'{}')};
    expansion.resolvedWildEncounters=[...new Set([...(expansion.resolvedWildEncounters||[]),config.wildEncounter.barcode])];
    if(config.wildScan)expansion.scanOrigins={...expansion.scanOrigins,[config.wildEncounter.barcode]:config.wildPhysicalBarcode};
    expansion.pendingWildBarcode=null;
    row.payload.data.monsterDiscoveryExpansion=JSON.stringify(expansion);
    row.revision++;
    localStorage.setItem('__fixture_remote',JSON.stringify(row));
    if(fleeing){
     localStorage.setItem('__fixture_wild_fled','1');
     if(config.dropFleeReply)return{data:null,error:unavailable()};
     return{data:{allowed:true,fled:true,revision:row.revision},error:null};
    }
    const receipt={outcome:'won',revision:row.revision,coins:20,seekerXP:15,monsterXP:[{xp:config.wildSettlement.xp,levels:0}]};
    localStorage.setItem('__fixture_wild_receipt',JSON.stringify(receipt));
    if(config.wildSettlement.loseResponse)return{data:null,error:unavailable()};
    return{data:{allowed:true,receipt},error:null};
   }
   if(name==='scanborn-wild-battle'&&body?.operation==='action'&&config.wildBattle){
    const battle=JSON.parse(localStorage.getItem('__fixture_wild_battle')||'null')||config.wildBattle;
    if(body.encounterId!==config.wildEncounter.id||body.turn!==battle.turn_number||body.action!=='core'||!['guard','physical'].includes(body.key))return{data:{allowed:false,reason:'battle_unavailable'},error:null};
    const guard=body.key==='guard';
    const next={...battle,turn_number:battle.turn_number+1,state:{...battle.state,playerSignal:Math.min(100,battle.state.playerSignal+(guard?30:20)),playerHP:battle.state.playerHP-7,enemyHP:battle.state.enemyHP-(guard?0:8)}};
    if(config.wildForceSwitch&&next.state.playerHP<=0){
     const old=next.state.activeSquadIndex, index=next.state.squad.findIndex((member,i)=>i!==old&&member.hp>0);
     if(index>=0){const squad=next.state.squad.map((member,i)=>i===old?{...member,hp:0}:member),replacement=squad[index];
      Object.assign(next.state,{squad,activeSquadIndex:index,playerSpecies:replacement.species,playerCombat:replacement.combat,playerHP:replacement.hp,playerMaxHP:replacement.maxHP,playerSignal:0});}
    }
    localStorage.setItem('__fixture_wild_battle',JSON.stringify(next));
    return{data:{allowed:true,status:next.status,turn:next.turn_number,state:next.state,action:{enemyFirst:false,playerAction:{allowed:true,move:body.key,damage:guard?0:8},enemyAction:{allowed:true,move:'physical',damage:7}}},error:null};
   }
   throw Error('Unexpected function invocation: '+name);
  }},
  from(name){
   let userId;
   const request={select(){return request;},eq(column,value){userId=value;return request;},
    async maybeSingle(){
     record('readSave',{userId});
     const row=JSON.parse(localStorage.getItem('__fixture_remote')||'null');
     await gate('holdRead');
     if(mode()==='offline'||localStorage.getItem('__fixture_save_fail'))return{data:null,error:unavailable()};
     return{data:userId===config.accountId?row:null,error:null};
    }};
   return request;
  },
  rpc(name,args){
   record('rpc',{rpc:name,args});
   const promise=(async()=>{
    if(name==='scanborn_incubation_days'&&config.eggCheck){
      const day=new Date().toISOString().slice(0,10),previous=new Date(Date.parse(day)-86400000).toISOString().slice(0,10);
      return {data:{day,repeats:[],newProduct:false,qualified:[previous]},error:null};
    }
    if(config.guestKrakenor) {
     if(name==='scanborn_radiant_stones')return{data:guestStoneTicket?1:0,error:null};
     if(name==='scanborn_claim_krakenor_stone') {
      if(args.p_expected_user!==config.accountId||!args.p_story.guest_ticket||!args.p_story.finale.won)return{data:null,error:{code:'invalid'}};
      const replay=guestStoneTicket!==null;
      if(replay&&guestStoneTicket!==args.p_story.guest_ticket)return{data:null,error:{code:'ticket_changed'}};
      guestStoneTicket=args.p_story.guest_ticket;
      if(!replay&&config.loseClaimReply)return{data:null,error:unavailable()};
      return{data:{status:replay?'already_claimed':'issued',available:true},error:null};
     }
    }
    if(config.seekerTokens){
     if(config.goalCheck?.readError&&["scanborn_sovereign_feathers","scanborn_ascension_wallet"].includes(name))
      return{data:null,error:unavailable()};
     if(name==='get_scanner_energy')return{data:{energy:energyLeft,capacity:50,developer:false,next_at:null},error:null};
     if(name==='scanborn_ascend'&&config.ascension){
      const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
      const roster=JSON.parse(remote.payload.data.monsterCollection);
      const m=roster.find(m=>m.barcode===args.p_barcode);
      if(args.p_expected_user!==config.accountId||args.p_action!=='promote'||args.p_from!=='Common'||
         m?.rarity!=='Common'||wallet.shards<10||remote.revision!==args.p_expected_revision)
        return{data:null,error:Error('Ineligible')};
      wallet.shards-=10;
      Object.assign(m,{originalRarity:'Common',rarity:'Uncommon',ascendedAt:new Date().toISOString()});
      remote.payload.data.monsterCollection=JSON.stringify(roster);
      remote.revision++;
      localStorage.setItem('__fixture_remote',JSON.stringify(remote));
      return config.lostAscension ? {data:null,error:unavailable()} :
        {data:{status:'promoted',rarity:m.rarity,revision:remote.revision},error:null};
     }
     if(name==='scanborn_sovereign_feathers')
      return{data:wallet.feathers||0,error:null};
     if(name==='scanborn_use_sovereign_feather'){
      const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
      if(args.p_expected_user!==config.accountId||args.p_expected_revision!==remote.revision)
        return{data:null,error:Error('Stale account')};
      const data=remote.payload.data;
      const roster=JSON.parse(data.monsterCollection);
      if(!wallet.feathers||config.featherUnavailable){
        wallet.feathers=0;
        return{data:{status:'no_feathers',feathers:0,revision:remote.revision},error:null};
      }
      roster.push({barcode:'MYTHICAL-mythaureign',familyId:'mythaureign',name:'Aureign',
        rarity:'Mythical',level:1,xp:0,attack:25,defence:25,power:50,abilityUnlocked:false});
      data.monsterCollection=JSON.stringify(roster);
      data.monsterBestiary=JSON.stringify([...JSON.parse(data.monsterBestiary),'Aureign']);
      remote.revision++;
      wallet.feathers--;
      localStorage.setItem('__fixture_remote',JSON.stringify(remote));
      return{data:{status:'awakened',feathers:wallet.feathers,revision:remote.revision},error:null};
     }
     if(name==='scanborn_ascension_wallet')return{data:structuredClone(wallet),error:null};
     if(name==='scanborn_upgrade_bundle'){
      const {p_item:kind,p_request_id:id,p_options:options,p_expected_revision:revision}=args;
      const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
      const cost={rare3:25,stat3:50,xp3000:25,relic20:400,shard25:225,stone3:2700,sovereign_feather:2500}[kind];
      const walletOnly=kind==='shard25'||kind==='stone3'||kind==='sovereign_feather';
      const result=status=>({data:{...structuredClone(wallet),status,revision:walletOnly?null:remote.revision},error:null});
      if(id===missingTokenReceipt)return result('replayed');
      if(!cost||wallet.balance<cost||args.p_expected_user!==config.accountId||
         args.p_expected_version!==wallet.version||revision!==(walletOnly?null:remote.revision))
        return{data:null,error:Error('Invalid exchange')};
      if(!walletOnly){
        const data=remote.payload.data;
        if(kind==='relic20'){
          const ex=JSON.parse(data.monsterDiscoveryExpansion)||{claims:{},equipped:{},eggs:{},skins:{}};
          for(let i=1;i<=21;i++)ex.claims['ST-'+id+'-'+i]={kind:i===21?'key':'fragment',element:options.element};
          data.monsterDiscoveryExpansion=JSON.stringify(ex);
        }else{
          const inventory=JSON.parse(data.monsterInventory)||{};
          const items=kind==='rare3'?{crystal:3}:kind==='xp3000'?{xp_superior:4}:
           Object.fromEntries(Object.entries(options).map(([key,n])=>['stat_'+key,n]));
          for(const [key,n] of Object.entries(items))if(n)inventory[key]=(inventory[key]||0)+n;
          data.monsterInventory=JSON.stringify(inventory);
        }
        remote.revision++;
        localStorage.setItem('__fixture_remote',JSON.stringify(remote));
      }
      if(kind==='shard25')wallet.shards+=25;
      wallet={...wallet,balance:wallet.balance-cost,version:wallet.version+1,
        bundleHistory:[{kind,amount:-cost,at:wallet.serverTime},...(wallet.bundleHistory||wallet.history)].slice(0,10)};
      if(kind==='sovereign_feather'){wallet.feathers=1;wallet.featherHistory=wallet.bundleHistory;}
      if(config.loseTokenReply&&!missingTokenReceipt){
        missingTokenReceipt=id;
        return{data:null,error:unavailable()};
      }
      return result('spent');
     }
     if(name==='scanborn_refill_scanner'){
      if(args.p_max_price!==50-energyLeft)return{data:null,error:Error('Invalid refill quote')};
      args={...args,p_item:'energy',p_action:'spend',p_club:null};
     }
     if(name==='scanborn_ascension_shop'||name==='scanborn_refill_scanner'){
      if(missingTokenReceipt&&args.p_request_id===missingTokenReceipt)
        return{data:{...structuredClone(wallet),status:'replayed'},error:null};
      const kind=args.p_item, slot=kind.split('_')[0];
      const cost={shard10:100,shard30:250,shard60:450,energy:50-energyLeft,stone:1000,boost:100,scanner:200,border:250,arena:400,banner:300,weekly:-25}[slot];
      const shared=slot==='banner'||kind==='default_banner';
      if(args.p_expected_user!==config.accountId||args.p_expected_version!==wallet.version||
          args.p_club!==(shared?config.secondId:null))return{data:null,error:Error('Invalid wallet')};
      wallet.serverTime=new Date().toISOString();
      if(args.p_action==='equip'){
        const unset=slot==='default';
        if(shared)wallet.club.banner=unset?null:kind;
        else if(unset)delete wallet.equipped[kind.split('_')[1]];
        else wallet.equipped[slot]=kind;
        return{data:{...structuredClone(wallet),status:'equipped'},error:null};
      }
      if(!cost||wallet.balance<cost)return{data:null,error:Error('Invalid token order')};
      if(kind==='energy')energyLeft=50;
      if(kind.startsWith('shard'))wallet.shards+=Number(kind.slice(5));
      if(kind==='boost')wallet.boostUntil=new Date(Date.now()+3599000).toISOString();
      if(kind.includes('_'))(shared?wallet.club:wallet).owned.push(kind);
      if(kind==='weekly')wallet.rewards.find(r=>r.id===kind).claimed=true;
      wallet={...wallet,balance:wallet.balance-cost,version:wallet.version+1,
        history:[{kind:cost<0?'reward':kind,amount:-cost,at:wallet.serverTime},...wallet.history].slice(0,10)};
      if(config.loseTokenReply&&!missingTokenReceipt){
        missingTokenReceipt=args.p_request_id;
        return{data:null,error:unavailable()};
      }
      return{data:{...structuredClone(wallet),status:cost<0?'claimed':'spent'},error:null};
     }
    }
    if(name==='get_scanner_energy'&&(config.wildScan||config.scannerPanels)){
     if(localStorage.getItem('__fixture_energy_fail'))return{data:null,error:unavailable()};
     const energy=localStorage.getItem('__fixture_scan_accepted')?9:localStorage.getItem('__fixture_weekly_claimed')?13:10;
     if(config.holdScannerEnergy&&!localStorage.getItem('__fixture_energy_held')){
      localStorage.setItem('__fixture_energy_held','1');
      await gate('holdScannerEnergy');
     }
     return{data:{energy:config.energyCountdown?3:energy,capacity:config.claimableWeekly?50:10,...(config.energyCountdown?{next_at:new Date(Date.now()+30000).toISOString()}: {})},error:null};
    }
    if(name==='scanner_weekly_challenge'&&config.scannerPanels){
     if(args.p_claim&&config.claimableWeekly)localStorage.setItem('__fixture_weekly_claimed','1');
     return{data:{scans:config.claimableWeekly?5:2,target:5,energy:localStorage.getItem('__fixture_weekly_claimed')?13:10,claimed:!!localStorage.getItem('__fixture_weekly_claimed')},error:null};
    }
    if(name==='verified_battle_weekly_progress'&&config.scannerPanels)return{data:{standard_wins:1,rival_wins:0},error:null};
    if(name==='register_daily_barcode_scan_v3'&&config.wildScan){
     const day=new Date().toISOString().slice(0,10);
     if(args.p_barcode!==config.wildPhysicalBarcode||!args.p_request_id||localStorage.getItem('__fixture_scan_accepted'))return{data:{status:"already_scanned_today",day,replayed:false},error:null};
     if(args.p_local_claimed)return{data:{status:"already_claimed",day,replayed:false},error:null};
     localStorage.setItem('__fixture_scan_accepted','1');
     return{data:{status:"accepted",day,replayed:false,rewardCode:config.wildEncounter.barcode},error:null};
    }
    if(name==='write_player_save'){
     const previous=JSON.parse(localStorage.getItem('__fixture_remote')||'null');
     if((previous?.revision||0)!==args.p_expected_revision)return{data:null,error:{code:'40001',message:'Save conflict'}};
     const row={payload:args.p_payload,revision:args.p_expected_revision+1,schema_version:45,updated_at:new Date().toISOString()};
     localStorage.setItem('__fixture_remote',JSON.stringify(row));return{data:row.revision,error:null};
    }
    if(name==='scanborn_gift_access'){
     await gate('holdDeveloperAccess');
     record('developerAccessResult');
     if(config.developerAccessError)return{data:null,error:unavailable()};
     return{data:config.developerAccess===true,error:null};
    }
    if(name==='scanborn_pending_gifts')return{data:[],error:null};
    if(name==='seeker_arena')return{data:{match:null},error:null};
    if(config.clubVisit){
      if(name==='scanborn_club_war'){
        if(args.p_expected!==config.accountId||args.p_club!==config.clubVisit.state.club.id)return{data:null,error:{code:'42501'}};
        return window.warFixture(args);
      }
      if(name==='scanborn_club_cup'){
        if(args.p_expected!==config.accountId||args.p_club!==config.clubVisit.state.club.id)return{data:null,error:{code:'42501'}};
        return window.cupFixture(args);
      }
      if(name==='scanborn_club_raid'){
        if(args.p_expected!==config.accountId||args.p_club!==config.clubVisit.state.club.id)return{data:null,error:{code:'42501'}};
        return window.raidFixture(args);
      }
      if(name==='scanborn_club_hq'){
        if(args.p_expected!==config.accountId||args.p_club!==config.clubVisit.state.club.id)return{data:null,error:{code:'42501'}};
        return window.visitFixture(args);
      }
      if(name==='hunter_club')return{data:config.clubVisit.legacy,error:null};
      if(name==='scanborn_club_hub'){
        if(args.p_expected!==config.accountId)return{data:null,error:{code:'42501'}};
        if(args.p_action==='browse')return{data:config.clubVisit.listings,error:null};
        if(args.p_action==='read')return{data:structuredClone(config.clubVisit.state),error:null};
        return{data:null,error:{code:'22023'}};
      }
      if(name==='club_boss_hunt'&&window.clubBossFixture)return window.clubBossFixture(args);
      if(name==='club_boss_hunt')return{data:{bossHealth:410,bossMaxHealth:600,yourDamage:85,
        endsAt:config.clubVisit.legacy.endsAt,attempt:null},error:null};
    }
    if(name==='hunter_club')return{data:null,error:null};
    if(name==='club_invite_reward')return{data:null,error:null};
    return{data:null,error:null};
   })();promise.abortSignal=()=>promise;return promise;
  }
 };
}
`;

before(async () => {
  const allowed = new Set(['index.html','account.html','account-session.mjs','script.js','battle-audio.js','assets/sfx/battle-v2.mp3','game-music.js','style.css','battle-hub.css','battle-hub.js','battle-squad.css','battle-squad.js','collection-ui.css','collection-ui.js','battle-focus.css','weather-effects.css','progression-effects.css','battle-transitions.css','world-effects.css','interface-effects.css','polish-effects.css','discovery-effects.css','seeker-avatar.js','artwork-portraits.js','artwork-loading.js',
    'creature-motion.js','creature-motion.css','creature-motion-profiles.js','seeker-tokens.css','seeker-tokens.js','seeker-styles.css','ascension.css','ascension.js','ascension-session.js',
    'reward-centre.js','reward-centre.css','radiant-stones.js',
    'goal-planner.js','goal-planner.css','seeker-goals.js','seeker-goals.css','seeker-honours.js','seeker-honours.css',
    'device-save.mjs','story-save.mjs','cloud-save.mjs','cloud-autosave.mjs','account-storage.mjs','cloud-migration.mjs','club-invite.mjs',
    'club-war.css','club-war.mjs','club-competition.mjs','club-war.svg','club-cup.css','club-cup.mjs','club-cup.svg','online-battle-view.js',
    'club-raid.css','club-raid-stage.css','club-raid.mjs','club-raid-stage.mjs',
    'seeker-endings.js','seeker-endings.css','seeker-poses.js','assets/seeker/equipment.webp',
    'assets/radiant/lavathan.webp','assets/radiant/portraits/lavathan.webp',
    'assets/stills/riptalon.webp','assets/stills/tremormaw.webp','assets/stills/frosthorn.webp',
    'community-hunt.mjs','hunter-clubs.mjs','club-hub.css','club-hub.mjs','club-progress.mjs','club-talk.mjs','club-art.mjs','club-hq-land.mjs','club-hq-walkers.mjs','club-hq.mjs','club-hq-world.mjs','club-hq.css','club-boss-hunt.mjs','invite-barcode.mjs','wild-battle-client.mjs','wild-battle-panel.mjs','wild-battle-visuals.mjs',
    'scanner-encounter.js','scanner-encounter.css','battle-moves.js','reactions.js','battle-stills.js','battle-remakes.js','roster-still-frames.js','assets/stills/tideclaw.webp','battle-transitions.js','emberfang.js','tideclaw.js','battle-effects.js','polish-effects.js','discovery-effects.js','assets/emberfang/poses.webp','assets/emberfang/bite.webp']);
  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (!allowed.has(file) && !/^assets\/animations\/[a-z]+(?:\.js|\/[a-zA-Z0-9]+\.webp)$/.test(file)
        && !/^assets\/(?:stills|radiant)\/[a-z]+\.webp$/.test(file)
        && !/^assets\/seeker\/end\/[\w-]+\.(?:webp|ttf)$/.test(file) && !/^artwork\/[a-zA-Z0-9_./-]+\.(?:png|webp|avif|svg)$/.test(file) && !/^assets\/seeker\/(?:pieces1|pieces2|faces|wigs|access|gloves)\.webp$/.test(file) && !/^assets\/music\/score-[a-z]+\.mp3$/.test(file)) {
      response.writeHead(404);response.end();return;
    }
    try {
      const bytes = await readFile(new URL(file, root));
      const extension = file.split('.').at(-1);
      response.writeHead(200, {'Content-Type':({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',png:'image/png',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml',mp3:'audio/mpeg',ttf:'font/ttf'})[extension]});
      response.end(bytes);
    } catch { response.writeHead(404);response.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
  browser = await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-gpu']});
});

after(async () => {
  await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});

async function fixtureContext(options = {}) {
  const user = {id:accountId,email:'returning@example.invalid',email_confirmed_at:'2026-12-01T10:00:00Z'};
  const session = {access_token:'test-token',refresh_token:'test-refresh-token',user,
    expires_at:options.expired?1:Math.floor(Date.now()/1000)+3600};
  const payload=structuredClone(remotePayload);
  if(options.goalCheck){
    // Old guest ticket strings in an imported save cannot replace verified balances.
    const featherTokens=Array.from({length:7},(_,n)=>'10000000-0000-4000-8000-00000000000'+n);
    payload.data.monsterInventory=JSON.stringify({crystal:17,potion:4});
    payload.data.monsterDiscoveryExpansion=JSON.stringify({
      claims:{'0299770000512':{kind:'equipment',gear:'fang',tier:2}},equipped:{},eggs:{},skins:{},
      habitats:{fire:5},profile:{name:'Reef',favourite:monster.barcode},featherTokens
    });
  }
  if(options.eggCheck){
    payload.data.monsterRewardBarcodes=JSON.stringify(Array.from({length:23},(_,i)=>String(9300000000000+i)));
    payload.data.monsterDiscoveryExpansion=JSON.stringify({claims:{"0299770000512":{kind:"egg",baseline:1,rewardVersion:2}},
      breeding:{id:"BREED-1788050600123-71",baseline:1,family:"fire",rarity:"Epic",attack:19,defence:18,geneticTrait:"Gifted"},
      equipped:{},eggs:{},skins:{}});
  }
  if(options.roster)payload.data.monsterCollection=JSON.stringify(options.roster);
  if(options.seekerTokens)payload.data.monsterHunterEconomy='73';
  if(options.ascension)payload.data.monsterCollection=JSON.stringify([{...monster,name:'Emberfang',nickname:'Spark',level:20,masteryWins:10}]);
  if(options.seekerProfile)payload.data.monsterDiscoveryExpansion=JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},profile:options.seekerProfile});
  if(options.seekerProgress)payload.data.monsterHunterMissions=JSON.stringify(options.seekerProgress);
  const initial = {
    monsterCollection:guestCollection,
    [authKey]:JSON.stringify(session), [resumeKey]:accountId,
    [prefix+'initialized']:'1', [prefix+'cloudBase']:JSON.stringify({payload,revision:7}),
    ...Object.fromEntries(Object.entries(payload.data).filter(([,value]) => value !== null).map(([key,value]) => [prefix+key,value]))
  };
  if (options.fresh) {
    delete initial[resumeKey];
    for (const key of Object.keys(initial).filter(key => key.startsWith(prefix))) delete initial[key];
  }
  if (options.damagedGuest) initial.scanbornLostChartV1="{";
  if (options.guestKrakenor) initial.scanbornLostChartV1=JSON.stringify({stage:4,origin:{done:true},finale:{won:true}});
  if (options.damagedAccount) {
    initial[prefix+"scanbornLostChartV1"]="{";
    initial[prefix+"scanbornStoryPartyV1"]='{"order":["a"],"hp":[["a",4]]}';
    payload.data.monsterDiscoveryExpansion=JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},storySaveV1:{chart:{stage:3},party:null}});
  }
  if (options.noSession) delete initial[authKey];
  if (options.noPreference) delete initial[resumeKey];
  const context = await browser.newContext({viewport:{width:390,height:844},...(options.seekerProfile||options.mobile?{isMobile:true,hasTouch:true,deviceScaleFactor:3}:{})});
  context.setDefaultTimeout(5000);
  context.setDefaultNavigationTimeout(10000);
  await context.addInitScript(({initial, config, remote}) => {
    if (!localStorage.getItem('__fixture_seeded')) {
      for (const [key,value] of Object.entries(initial)) localStorage.setItem(key,value);
      localStorage.setItem('__fixture_mode',config.mode||'online');
      localStorage.setItem('__fixture_remote',JSON.stringify(remote));
      localStorage.setItem('__fixture_calls','[]');localStorage.setItem('__fixture_writes','[]');
      localStorage.setItem('__fixture_seeded','1');
    }
    const originalSet = Storage.prototype.setItem;
    const originalRemove = Storage.prototype.removeItem;
    const record = (name, detail = {}) => {
      const calls=JSON.parse(localStorage.getItem('__fixture_calls')||'[]');
      calls.push({name,...detail,url:location.href});
      originalSet.call(localStorage,'__fixture_calls',JSON.stringify(calls));
    };
    function write(op,key) {
      if(!String(key).startsWith('__fixture_')){
        const writes=JSON.parse(localStorage.getItem('__fixture_writes')||'[]');
        writes.push({op,key:String(key),url:location.href});
        originalSet.call(localStorage,'__fixture_writes',JSON.stringify(writes));
      }
    }
    Storage.prototype.setItem=function(key,value){if(this===localStorage)write('set',key);return originalSet.call(this,key,value);};
    Storage.prototype.removeItem=function(key){if(this===localStorage)write('remove',key);return originalRemove.call(this,key);};
    window.__sessionFixture={...config,record};
    if(Number.isInteger(config.randomRewardSeed)){
      const realRandom=crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues=values=>{if(values instanceof Uint32Array&&values.length===1){values[0]=config.randomRewardSeed;return values;}return realRandom(values);};
    }
  }, {initial,config:{accountId,secondId,...options},remote:options.noCloud?null:{payload,revision:7,schema_version:45,updated_at:'2026-12-01T10:00:00Z'}});
  await context.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(origin + '/')) {
      // The real rig/effect scripts are required for the secure-wild visual
      // regression only. Keep unrelated session fixtures lightweight.
      if(!options.wildBattle&&/\/(?:battle-moves|reactions|emberfang|tideclaw|battle-effects|polish-effects)\.js(?:\?|$)/.test(url)) return route.abort();
      return route.continue();
    }
    if (url === 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm') {
      return route.fulfill({status:200,contentType:'text/javascript',body:sdk,headers:{'Access-Control-Allow-Origin':'*'}});
    }
    if (url.startsWith('https://unpkg.com/html5-qrcode@')) {
      return route.fulfill({status:200,contentType:'text/javascript',body:'window.Html5QrcodeSupportedFormats={EAN_13:0};window.Html5Qrcode=class{constructor(){}getState(){return 1;}clear(){}async stop(){window.__fixtureCameraStopped=true;}async start(camera,config,onScan){window.__fixtureCameraStopped=false;window.__fixtureScan=onScan;}};'});
    }
    return route.abort();
  });
  const pages = [];
  const newPage = async () => {
    const page = await context.newPage();pages.push(page);
    page.on('dialog', dialog => dialog.dismiss());
    return page;
  };
  return {context,newPage,initial};
}

async function saved(page, keys = [authKey,resumeKey,'monsterCollection',prefix+'monsterCollection',prefix+'initialized']) {
  return page.evaluate(keys => Object.fromEntries(keys.map(key => [key,localStorage.getItem(key)])),keys);
}
async function calls(page) {return page.evaluate(() => JSON.parse(localStorage.getItem('__fixture_calls')||'[]'));}
async function assertNoGuestWrites(page) {
  const writes=await page.evaluate(() => JSON.parse(localStorage.getItem('__fixture_writes')||'[]'));
  assert.deepEqual(writes.filter(write => saveKeys.includes(write.key)), []);
  assert.equal((await saved(page)).monsterCollection,guestCollection);
}
async function waitForAccountGame(page) {
  await page.waitForURL(url => url.pathname === '/' && url.searchParams.get('account') === '1');
  await page.locator('#accountSync:not([hidden])').waitFor();
  await page.waitForFunction(() => typeof window.showSection === 'function');
}

test('reopening the normal game URL restores the same account and never starts a guest save', async () => {
  const {context,newPage}=await fixtureContext();
  try {
    const first=await newPage();await first.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(first);
    await assertNoGuestWrites(first);
    assert.equal((await saved(first))[resumeKey],accountId);
    await first.close();
    const reopened=await newPage();await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    await assertNoGuestWrites(reopened);
    const collection=JSON.parse((await saved(reopened))[prefix+'monsterCollection']);
    assert.ok(collection.some(value=>value.barcode===monster.barcode&&value.level===monster.level));
    assert.equal((await calls(reopened)).filter(call=>call.name==='signOut').length,0);
  } finally {await context.close();}
});

test('an expired persisted token refreshes before reopening account play', async () => {
  const {context,newPage}=await fixtureContext({expired:true});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const state=await saved(page);
    assert.equal(JSON.parse(state[authKey]).access_token,'refreshed-test-token');
    assert.ok((await calls(page)).some(call=>call.name==='getUser'&&call.token==='refreshed-test-token'));
    assert.equal((await calls(page)).filter(call=>call.name==='refresh').length,1);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('an existing account save resumes before a new resume preference has been created', async () => {
  const {context,newPage}=await fixtureContext({noPreference:true});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    assert.equal((await saved(page))[resumeKey],accountId);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('no guest gameplay writes occur while a remembered session is still being checked', async () => {
  const {context,newPage}=await fixtureContext({holdSession:true});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdSession==='function');
    assert.equal(await page.evaluate(()=>typeof window.showSection),'undefined');
    await assertNoGuestWrites(page);
    assert.equal((await page.evaluate(()=>JSON.parse(localStorage.getItem('__fixture_writes')||'[]'))).length,0);
    await page.evaluate(()=>window.__fixtureRelease_holdSession());await waitForAccountGame(page);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('explicit guest URL bypasses remembered account authentication', async () => {
  for (const query of ['?guest=1&account=1#type=monster']) {
    const {context,newPage,initial}=await fixtureContext({mode:'offline'});
    try {
      const page=await newPage();await page.goto(origin+'/'+query,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>typeof window.showSection==='function');
      const currentUrl=new URL(page.url());assert.equal(currentUrl.search+currentUrl.hash,query);
      assert.equal((await calls(page)).filter(call=>['getSession','getUser','signOut'].includes(call.name)).length,0);
      const state=await saved(page);
      assert.equal(state[authKey],initial[authKey]);assert.equal(state[resumeKey],accountId);
      assert.equal(state[prefix+'monsterCollection'],initial[prefix+'monsterCollection']);
      if(query.includes('test=1'))await assertNoGuestWrites(page);
    } finally {await context.close();}
  }
});

test('public test query never bypasses remembered account authentication', async () => {
  const {context,newPage}=await fixtureContext({mode:'offline'});
  try {
    const page=await newPage();
    await page.goto(origin+'/?test=1#type=monster',{waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname==='/account.html');
    assert.equal((await saved(page))[resumeKey],accountId);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('first account entry still requires the existing guest-migration decision', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,noCloud:true});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.locator('#playAccount:not([hidden])').waitFor();
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal((await saved(page))[resumeKey],null);
    await assertNoGuestWrites(page);
    await page.click('#playAccount a');
    await page.waitForFunction(()=>/cancelled|retained/i.test(document.querySelector('#accountStatus').textContent));
    assert.equal(new URL(page.url()).pathname,'/account.html');
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal((await calls(page)).filter(call=>call.name==='rpc'&&call.rpc==='write_player_save').length,0);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('an interrupted connection shows retry without discarding login or saved progress', async () => {
  const {context,newPage,initial}=await fixtureContext({mode:'offline'});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.locator('#retryConnection:not([hidden])').waitFor();
    assert.equal(await page.locator('#accountForm').isVisible(),false);
    const state=await saved(page);
    for(const key of [authKey,resumeKey,prefix+'monsterCollection'])assert.equal(state[key],initial[key]);
    assert.equal((await calls(page)).filter(call=>call.name==='signOut').length,0);
    await assertNoGuestWrites(page);
    await page.evaluate(()=>localStorage.setItem('__fixture_mode','online'));
    await page.click('#retryConnection');
    await page.locator('#playAccount:not([hidden])').waitFor();
    assert.equal(await page.locator('#retryConnection').isVisible(),false);
    assert.equal((await saved(page))[authKey],initial[authKey]);
  } finally {await context.close();}
});

test('successful manual signout removes the resume preference but keeps account and guest saves', async () => {
  const {context,newPage,initial}=await fixtureContext();
  try {
    const page=await newPage();await page.goto(origin+'/account.html');
    await page.locator('#logout:not([hidden])').waitFor();await page.click('#logout');
    await page.locator('#accountForm:not([hidden])').waitFor();
    const state=await saved(page);
    assert.equal(state[authKey],null);assert.equal(state[resumeKey],null);
    assert.equal(state[prefix+'monsterCollection'],initial[prefix+'monsterCollection']);
    assert.equal(state.monsterCollection,guestCollection);
    const signout=(await calls(page)).find(call=>call.name==='signOut');assert.equal(signout.scope,'local');
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('failed signout preserves the authenticated session and resume preference', async () => {
  const {context,newPage,initial}=await fixtureContext({mode:'logout_failure'});
  try {
    const page=await newPage();await page.goto(origin+'/account.html');
    await page.locator('#logout:not([hidden])').waitFor();await page.click('#logout');
    await page.waitForFunction(()=>/failed|connection/i.test(document.querySelector('#accountStatus').textContent));
    const state=await saved(page);
    for(const key of [authKey,resumeKey,prefix+'monsterCollection'])assert.equal(state[key],initial[key]);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('a late successful logout cannot clear a newer account selected in another tab', async () => {
  const {context,newPage}=await fixtureContext({holdSignOut:true});
  try {
    const page=await newPage();await page.goto(origin+'/account.html');
    await page.locator('#logout:not([hidden])').waitFor();await page.click('#logout');
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdSignOut==='function');
    await page.evaluate(({authKey,resumeKey,secondId})=>{
      const session=JSON.parse(localStorage.getItem(authKey));
      session.access_token='new-account-token';
      session.user={...session.user,id:secondId,email:'second@example.invalid'};
      localStorage.setItem(authKey,JSON.stringify(session));
      localStorage.setItem(resumeKey,secondId);
      window.__fixtureEmit('SIGNED_IN',session);
      window.__fixtureRelease_holdSignOut();
    },{authKey,resumeKey,secondId});
    await page.locator('#playAccount:not([hidden])').waitFor();
    const state=await saved(page);
    assert.equal(state[resumeKey],secondId);
    assert.equal(JSON.parse(state[authKey]).user.id,secondId);
    assert.equal(await page.locator('#accountForm').isVisible(),false);
    assert.match(await page.locator('#accountStatus').innerText(),/Signed in/);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('a late logout error cannot replace a newer password recovery screen', async () => {
  const {context,newPage}=await fixtureContext({holdSignOut:true,mode:'logout_failure'});
  try {
    const page=await newPage();await page.goto(origin+'/account.html');
    await page.locator('#logout:not([hidden])').waitFor();await page.click('#logout');
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdSignOut==='function');
    await page.evaluate(({authKey,resumeKey,accountId})=>{
      const session=JSON.parse(localStorage.getItem(authKey));
      session.access_token='new-recovery-token';
      localStorage.setItem(authKey,JSON.stringify(session));
      localStorage.setItem(resumeKey,accountId);
      window.__fixtureEmit('PASSWORD_RECOVERY',session);
      window.__fixtureRelease_holdSignOut();
    },{authKey,resumeKey,accountId});
    await page.locator('#resetForm:not([hidden])').waitFor();
    await page.waitForFunction(()=>!document.querySelector('#logout').disabled);
    assert.equal(await page.locator('#playAccount').isVisible(),false);
    assert.equal(await page.locator('#accountStatus').innerText(),'Choose a new password.');
    const state=await saved(page);
    assert.equal(state[resumeKey],accountId);
    assert.equal(JSON.parse(state[authKey]).access_token,'new-recovery-token');
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('recovery callbacks reach the password form instead of automatically resuming play', async () => {
  const {context,newPage}=await fixtureContext({recovery:true});
  try {
    const page=await newPage();await page.goto(origin+'/?guest=1&type=recovery#access_token=fake-recovery-token&type=recovery',{waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.locator('#resetForm:not([hidden])').waitFor();
    assert.equal(await page.locator('#playAccount').isVisible(),false);
    assert.equal(await page.locator('#openGifts').isVisible(),false);
    await assertNoGuestWrites(page);
    assert.equal((await calls(page)).filter(call=>call.name==='rpc').length,0);
  } finally {await context.close();}
});

test('automatic resume preserves invite and game destination query parameters', async () => {
  const {context,newPage}=await fixtureContext();
  try {
    const page=await newPage();await page.goto(origin+'/?invite=ABCDEF123456&clubs=1&hunt=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const url=new URL(page.url());
    assert.equal(url.searchParams.get('invite'),'ABCDEF123456');assert.equal(url.searchParams.get('clubs'),'1');assert.equal(url.searchParams.get('hunt'),'1');
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('account switching during verification does not load either account as guest progress', async () => {
  const {context,newPage,initial}=await fixtureContext({switchDuringVerification:true});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.waitForFunction(()=>document.querySelector('#accountStatus').textContent!=='Connecting…');
    assert.equal((await saved(page))[prefix+'monsterCollection'],initial[prefix+'monsterCollection']);
    assert.equal(await page.evaluate(id=>localStorage.getItem('mh-account:'+id+':initialized'),secondId),null);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('signout while the cloud save is loading prevents late account initialization', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdRead:true});
  try {
    const page=await newPage();await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdRead==='function');
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal(await page.evaluate(()=>typeof window.showSection),'undefined');
    await assertNoGuestWrites(page);
    await page.evaluate(async()=>{
      await window.__fixtureAuth.signOut({scope:'local'});
      window.__fixtureRelease_holdRead();
    });
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.locator('#accountForm:not([hidden])').waitFor();
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal((await saved(page))[resumeKey],null);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});


test('ordinary account play is ready while developer permission is still pending', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdDeveloperAccess:true,developerAccess:true});
  try {
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdDeveloperAccess==='function');
    await waitForAccountGame(page);
    assert.equal((await saved(page))[prefix+'initialized'],'1');
    assert.ok((await calls(page)).some(call=>call.name==='readSave'&&call.userId===accountId));
    assert.equal(await page.getByRole('link',{name:'DEVELOPER TEST',exact:true}).count(),0);
    await assertNoGuestWrites(page);
    await page.evaluate(()=>window.__fixtureRelease_holdDeveloperAccess());
    await page.getByRole('link',{name:'DEVELOPER TEST',exact:true}).waitFor({state:'attached'});
    assert.equal(await page.getByRole('link',{name:'DEVELOPER TEST',exact:true}).getAttribute('href'),'index.html?account=1&devtest=1');
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('developer permission failure leaves normal account play ready and developer controls absent', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdDeveloperAccess:true,developerAccessError:true});
  try {
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdDeveloperAccess==='function');
    await waitForAccountGame(page);
    await page.evaluate(()=>window.__fixtureRelease_holdDeveloperAccess());
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')||'[]').some(call=>call.name==='developerAccessResult'));
    assert.equal(await page.getByRole('link',{name:'DEVELOPER TEST',exact:true}).count(),0);
    assert.equal(await page.getByRole('button',{name:'Run developer battle security test'}).count(),0);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('signout during deferred developer permission never exposes late developer controls', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdDeveloperAccess:true,developerAccess:true});
  try {
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdDeveloperAccess==='function');
    await waitForAccountGame(page);
    await page.evaluate(async()=>{
      await window.__fixtureAuth.signOut({scope:'local'});
      window.__fixtureRelease_holdDeveloperAccess();
    });
    await page.waitForURL(url=>url.pathname==='/account.html');
    await page.locator('#accountForm:not([hidden])').waitFor();
    assert.equal(await page.getByRole('link',{name:'DEVELOPER TEST',exact:true}).count(),0);
    assert.equal((await saved(page))[resumeKey],null);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('explicit developer mode waits for verified permission before opening a save and rejects denial', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdDeveloperAccess:true});
  try {
    const page=await newPage();
    await page.goto(origin+'/?account=1&devtest=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdDeveloperAccess==='function');
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal(await page.evaluate(()=>typeof window.showSection),'undefined');
    assert.equal((await calls(page)).filter(call=>call.name==='readSave').length,0);
    await assertNoGuestWrites(page);
    await page.evaluate(()=>window.__fixtureRelease_holdDeveloperAccess());
    await page.waitForURL(url=>url.pathname==='/index.html'&&url.searchParams.get('account')==='1'&&!url.searchParams.has('devtest'));
    await page.locator('#accountSync:not([hidden])').waitFor();
    await page.waitForFunction(()=>typeof window.showSection==='function');
    assert.equal(await page.getByRole('link',{name:'EXIT DEVELOPER TEST',exact:true}).count(),0);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('authorized developer mode becomes available only once verified permission arrives', async () => {
  const {context,newPage}=await fixtureContext({fresh:true,holdDeveloperAccess:true,developerAccess:true});
  try {
    const page=await newPage();
    await page.goto(origin+'/?account=1&devtest=1',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdDeveloperAccess==='function');
    assert.equal((await saved(page))[prefix+'initialized'],null);
    assert.equal(await page.evaluate(()=>typeof window.showSection),'undefined');
    assert.equal(await page.getByRole('link',{name:'EXIT DEVELOPER TEST',exact:true}).count(),0);
    await page.evaluate(()=>window.__fixtureRelease_holdDeveloperAccess());
    await waitForAccountGame(page);
    await page.getByRole('link',{name:'EXIT DEVELOPER TEST',exact:true}).waitFor({state:'attached'});
    assert.equal((await saved(page))[prefix+'initialized'],'1');
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('a pending secure wild encounter resumes on reopening and blocks scanner navigation', async () => {
  const encounter={id:'11111111-aaaa-4111-8111-111111111111',barcode:'5901234123458',status:'pending'};
  const {context,newPage}=await fixtureContext({wildEncounter:encounter});
  try {
    for(let i=0;i<2;i++){
      const page=await newPage();
      await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
      await waitForAccountGame(page);
      const panel=page.locator('#secureWildBattlePanel');
      await panel.waitFor({state:'visible'});
      assert.match(await panel.innerText(),/Choose your squad before starting/);
      await page.evaluate(()=>window.showSection('scannerSection'));
      assert.equal(await page.locator('#scannerSection').isVisible(),false);
      assert.equal(await page.locator('#battleSection').isVisible(),true);
      const beforeRefresh=(await calls(page)).filter(c=>c.name==='invoke'&&c.functionName==='scanborn-wild-battle'&&c.operation==='status').length;
      assert.ok(beforeRefresh>=1);
      await panel.getByRole('button',{name:'Refresh encounter'}).click();
      await page.waitForFunction(count=>JSON.parse(localStorage.getItem('__fixture_calls')||'[]').filter(c=>c.name==='invoke'&&c.functionName==='scanborn-wild-battle'&&c.operation==='status').length===count+1,beforeRefresh);
      const refresh=(await calls(page)).filter(c=>c.name==='invoke'&&c.functionName==='scanborn-wild-battle').at(-1);
      assert.equal(refresh.encounterId,encounter.id);
      await panel.getByRole('button',{name:'Refresh encounter'}).waitFor({state:'visible'});
      await assertNoGuestWrites(page);
      assert.equal((await calls(page)).filter(c=>c.name==='invoke'&&c.operation!=='status').length,0);
      await page.close();
    }
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.locator('#secureWildBattlePanel').waitFor({state:'visible'});
    assert.ok((await calls(page)).filter(c=>c.name==='invoke'&&c.operation==='status').length>=3);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});


test('secure wild forced replacement shows the defeated rig before the authoritative reserve enters', async () => {
  const encounter={id:'33333333-aaaa-4333-8333-333333333333',barcode:'5901234123458',status:'pending'};
  const first={species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:['physical'],role:'attacker'};
  const reserve={species:'Tideclaw',familyId:'water',level:9,rarity:'Common',moves:['physical'],role:'attacker'};
  const battle={status:'active',turn_number:4,state:{phase:'player_action',playerSpecies:first.species,enemySpecies:reserve.species,
    playerCombat:first,enemyCombat:reserve,playerHP:7,playerMaxHP:100,enemyHP:65,enemyMaxHP:100,playerSignal:10,enemySignal:20,
    activeSquadIndex:0,squad:[{species:first.species,hp:7,maxHP:100,combat:first},{species:reserve.species,hp:80,maxHP:100,combat:reserve}],battleItemStock:{},overload:{charge:0,used:false}}};
  const {context,newPage}=await fixtureContext({wildEncounter:encounter,wildBattle:battle,wildForceSwitch:true});
  try {
    const page=await newPage();page.setDefaultTimeout(20000);await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const panel=page.locator('#secureWildBattlePanel'), guard=panel.getByRole('button',{name:'Guard • +30 Signal'});
    await panel.getByText('Turn 4',{exact:true}).waitFor();
    await page.evaluate(()=>{window.__oldRig=document.querySelector('#playerBattleMonster .battle-artwork');window.__defeatAt=0;
      const finish=window.scanbornReactions.finish;
      window.scanbornReactions.finish=function(winner,loser){if(!winner&&loser===window.__oldRig)window.__defeatAt=performance.now();return finish.call(this,winner,loser);};});
    await guard.click();
    await panel.getByText('0 / 100 HP',{exact:true}).waitFor();
    assert.equal(await guard.isDisabled(),true);
    assert.ok(await page.evaluate(()=>window.__defeatAt>0&&window.__oldRig===document.querySelector('#playerBattleMonster .battle-artwork')));
    await page.waitForTimeout(2000);
    assert.ok(await page.evaluate(()=>window.__oldRig===document.querySelector('#playerBattleMonster .battle-artwork')));
    assert.equal(await guard.isDisabled(),true);
    await panel.getByText('80 / 100 HP',{exact:true}).waitFor();
    assert.equal(await guard.isDisabled(),true);
    await page.waitForFunction(()=>!document.querySelector('.secure-wild-actions button').disabled);
    assert.ok(await page.evaluate(()=>performance.now()-window.__defeatAt>=4300&&window.__oldRig!==document.querySelector('#playerBattleMonster .battle-artwork')));
    assert.ok(await panel.getByText('Turn 5',{exact:true}).isVisible());
  }finally{await context.close();}
});

test('an active secure wild battle restores the server turn and applies the next server snapshot', async () => {
  const encounter={id:'22222222-aaaa-4222-8222-222222222222',barcode:'5901234123458',status:'pending'};
  const battle={status:'active',turn_number:4,state:{
    phase:'player_action',playerSpecies:'Emberfang',enemySpecies:'Tideclaw',
    playerCombat:{species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:['physical'],role:'attacker'},
    enemyCombat:{species:'Tideclaw',familyId:'water',level:9,rarity:'Common'},
    playerHP:80,playerMaxHP:100,enemyHP:65,enemyMaxHP:100,playerSignal:10,enemySignal:20,
    activeSquadIndex:0,squad:[{species:'Emberfang',hp:80,maxHP:100}],battleItemStock:{},overload:{charge:0,used:false}
  }};
  const {context,newPage}=await fixtureContext({wildEncounter:encounter,wildBattle:battle});
  try {
    const page=await newPage();page.setDefaultTimeout(15000);await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const panel=page.locator('#secureWildBattlePanel');
    await panel.getByText('Turn 4',{exact:true}).waitFor();
    assert.equal(await page.locator('#battleArena').isVisible(),true);
    assert.equal(await page.locator('#battleArena').getAttribute('data-secure-wild'),'true');
    assert.equal(await page.locator('#battleArena #secureWildBattlePanel .battle-stage-3d').count(),1);
    assert.equal(await page.locator('#battleControls').isVisible(),false);
    assert.equal(await page.locator('#battleControls').evaluate(el=>el.inert),true);
    const playerArt=panel.locator('#playerBattleMonster .battle-artwork');
    const enemyArt=panel.locator('#enemyBattleMonster .battle-artwork');
    assert.equal(await playerArt.getAttribute('data-battle-side'),'player');
    assert.equal(await enemyArt.getAttribute('data-battle-side'),'enemy');
    assert.equal(await playerArt.getAttribute('data-pose'),'left');
    assert.equal(await enemyArt.getAttribute('data-pose'),'left');
    assert.equal(await panel.locator('.polish-aura').count(),0);
    assert.equal(await panel.locator('.polish-arena').count(),1);
    await panel.locator('[data-battle-control="switch"]').click();
    const activeChoice=panel.locator(".battle-switch-card").first();
    assert.match(await activeChoice.locator(".battle-switch-summary").textContent(),/80\/100 HP/);
    assert.equal(await activeChoice.isDisabled(),true);
    await panel.getByRole("button",{name:"Close switch menu"}).click();
    assert.equal(await panel.locator('#battleControls').isVisible(),false);
    assert.equal(await panel.locator('#battleControls').evaluate(el=>el.inert),true);
    const compact=await page.evaluate(()=>{
      const rect=e=>e.getBoundingClientRect();
      return {overload:rect(document.querySelector(".secure-overload")).bottom,player:rect(document.querySelector("#playerBattleMonster")).top,
        enemy:rect(document.querySelector("#enemyBattleMonster")).top,actions:rect(document.querySelector(".secure-wild-actions")).bottom,
        height:innerHeight,scroll:scrollY};
    });
    assert.ok(compact.overload<Math.min(compact.player,compact.enemy)&&compact.actions<=compact.height&&compact.scroll===0,JSON.stringify(compact));
    await panel.locator(".secure-overload summary").click();
    await panel.getByRole("button",{name:"Monster ultimate · Signature Surge — Cinderheart Rush",exact:true}).waitFor({state:"visible"});
    assert.equal(await panel.getByRole("button",{name:"Monster ultimate · Signature Surge — Cinderheart Rush",exact:true}).isDisabled(),true);
    await panel.locator(".secure-overload summary").click();

    await playerArt.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>['player','enemy'].every(side=>{
      const art=document.querySelector('#'+side+'BattleMonster .battle-artwork');
      const pose=art?.querySelector('canvas.battle-still-layer[data-remake="true"][data-pose]');
      return art?.querySelector('img')?.style.visibility==='hidden'&&pose?.style.visibility==='visible';
    }),null,{timeout:20000});
    const facings=await page.evaluate(()=>['player','enemy'].map(side=>{
      const art=document.querySelector('#'+side+'BattleMonster .battle-artwork');
      const pose=art.querySelector('canvas.battle-still-layer[data-remake="true"][data-pose]');
      return new DOMMatrix(getComputedStyle(pose).transform).a;
    }));
    assert.ok(facings[0]<0,'player rig faces towards the enemy');
    assert.ok(facings[1]>0,'enemy rig faces towards the player');
    await page.evaluate(()=>{
      window.__wildPlayerArt=document.querySelector('#playerBattleMonster .battle-artwork');
      window.__wildVisualCalls=[];window.__wildVisualTimes=[];
      const original=window.scanbornMoves.play;
      window.scanbornMoves.play=function(target,source,title,...rest){
        window.__wildVisualCalls.push([target.id,source.id,title]);
        window.__wildVisualTimes.push(performance.now());
        return original.call(this,target,source,title,...rest);
      };
      const hit=window.scanbornReactions.hit;
      window.scanbornReactions.hit=function(target,...rest){
        window.__wildVisualCalls.push(['hit',target.id]);
        return hit.call(this,target,...rest);
      };
    });
    await panel.getByRole('button',{name:'Guard • +30 Signal'}).click();
    await page.waitForFunction(()=>window.__wildVisualTimes.length===1);
    assert.equal(await panel.getByRole('button',{name:'Guard • +30 Signal'}).isDisabled(),true);
    assert.ok(await panel.getByText('80 / 100 HP',{exact:true}).isVisible(),"the previous snapshot stays visible while actions play");
    await panel.getByText('Turn 5',{exact:true}).waitFor();
    const gaps=await page.evaluate(()=>({between:window.__wildVisualTimes[1]-window.__wildVisualTimes[0],after:performance.now()-window.__wildVisualTimes[1]}));
    assert.ok(gaps.between>=1700,"the enemy action waits for the first animation");
    assert.ok(gaps.after>=1700,"the last animation completes before controls unlock");
    assert.ok(await panel.getByText('73 / 100 HP',{exact:true}).isVisible());
    assert.ok(await panel.getByText('40 / 100',{exact:true}).isVisible());
    assert.equal(await page.evaluate(()=>window.__wildPlayerArt===document.querySelector('#playerBattleMonster .battle-artwork')),true);
    await page.waitForFunction(()=>window.__wildVisualCalls.some(c=>c[0]==='playerBattleMonster'&&c[1]==='enemyBattleMonster')&&window.__wildVisualCalls.some(c=>c[0]==='hit'&&c[1]==='playerBattleMonster'));
    assert.ok(await page.evaluate(()=>window.__wildVisualCalls.some(c=>c[0]==='playerBattleMonster'&&c[1]==='playerBattleMonster'&&c[2]==='Guard')));
    const actions=(await calls(page)).filter(c=>c.name==='invoke'&&c.operation==='action');
    assert.equal(actions.length,1);assert.equal(actions[0].turn,4);assert.equal(actions[0].encounterId,encounter.id);assert.equal(actions[0].key,'guard');
    await page.evaluate(()=>window.__wildVisualCalls=[]);
    await panel.getByRole('button',{name:'EMBER BITE',exact:true}).click();
    await panel.getByText('Turn 6',{exact:true}).waitFor();
    assert.ok(await panel.getByText('57 / 100 HP',{exact:true}).isVisible());
    const hpColor=await panel.locator("#enemyHealthBar").evaluate(e=>e.style.background);
    const enemyPercent=await panel.locator("#enemyHealthBar").evaluate(e=>parseFloat(e.style.width));
    assert.equal(hpColor,enemyPercent<=25?"rgb(239, 68, 68)":enemyPercent<=50?"rgb(251, 191, 36)":"rgb(34, 197, 94)");
    await page.waitForFunction(()=>window.__wildVisualCalls.some(c=>c[0]==='enemyBattleMonster'&&c[1]==='playerBattleMonster')&&window.__wildVisualCalls.some(c=>c[0]==='hit'&&c[1]==='enemyBattleMonster')&&window.__wildVisualCalls.some(c=>c[0]==='playerBattleMonster'&&c[1]==='enemyBattleMonster'));
    await assertNoGuestWrites(page);await page.close();
    const reopened=await newPage();reopened.setDefaultTimeout(15000);await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    await reopened.locator('#secureWildBattlePanel').getByText('Turn 6',{exact:true}).waitFor();
    assert.equal((await calls(reopened)).filter(c=>c.name==='invoke'&&c.operation==='action').length,2);
    await assertNoGuestWrites(reopened);
  } finally {await context.close();}
});


test('lost victory settlement response recovers the receipt and loads awarded progress without a second settlement', async () => {
  const encounter={id:'33333333-aaaa-4333-8333-333333333333',barcode:'5901234123458',status:'pending'};
  const battle={status:'won',turn_number:7,state:{
    phase:'complete',playerSpecies:'Emberfang',enemySpecies:'Tideclaw',
    playerCombat:{species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:[],role:'attacker'},
    enemyCombat:{species:'Tideclaw',familyId:'water',level:9,rarity:'Common'},
    playerHP:35,playerMaxHP:100,enemyHP:0,enemyMaxHP:100,playerSignal:10,enemySignal:20,
    activeSquadIndex:0,squad:[{species:'Emberfang',hp:35,maxHP:100}],battleItemStock:{},overload:{charge:0,used:false}
  }};
  const {context,newPage}=await fixtureContext({wildEncounter:encounter,wildBattle:battle,wildSettlement:{xp:12,loseResponse:true}});
  try {
    const page=await newPage();page.setDefaultTimeout(15000);await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const panel=page.locator('#secureWildBattlePanel');
    await panel.getByText('Battle complete. Secure reward settlement is pending.',{exact:true}).waitFor();
    assert.equal(await page.locator('script[src^="assets/animations/"],script[src^="emberfang.js"],script[src^="tideclaw.js"]').count(),0,'settlement recovery does not reload old battle rigs');
    await panel.getByRole('button',{name:'Retry settlement'}).click();
    await panel.getByText('Connection interrupted. Refresh battle before retrying.',{exact:true}).waitFor();
    assert.equal(await panel.getByRole('button',{name:'Retry settlement'}).isDisabled(),true);
    assert.equal(JSON.parse((await saved(page))[prefix+'monsterCollection'])[0].xp,monster.xp);
    await panel.getByRole('button',{name:'Refresh battle'}).click();
    await panel.getByText('Victory!',{exact:true}).waitFor();
    assert.ok(await panel.getByText('20 Honour Coins • 15 Seeker XP',{exact:true}).isVisible());
    assert.ok(await panel.getByText('Monster XP: +12 • Levels gained: 0',{exact:true}).isVisible());
    await panel.getByRole('button',{name:'Load settled account progress'}).click();
    await page.waitForFunction(({prefix,xp,barcode})=>{
      const m=JSON.parse(localStorage.getItem(prefix+'monsterCollection')||'[]');
      const ex=JSON.parse(localStorage.getItem(prefix+'monsterDiscoveryExpansion')||'{}');
      return m[0]?.xp===xp&&ex.resolvedWildEncounters?.includes(barcode)&&typeof window.showSection==='function'&&!document.querySelector('#secureWildBattlePanel');
    },{prefix,xp:monster.xp+12,barcode:encounter.barcode});
    assert.equal((await calls(page)).filter(c=>c.name==='invoke'&&c.operation==='settle').length,1);
    await assertNoGuestWrites(page);
    await page.close();
    const reopened=await newPage();reopened.setDefaultTimeout(15000);await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    assert.equal(JSON.parse((await saved(reopened))[prefix+'monsterCollection'])[0].xp,monster.xp+12);
    assert.equal((await calls(reopened)).filter(c=>c.name==='invoke'&&c.operation==='settle').length,1);
    await assertNoGuestWrites(reopened);
  } finally {await context.close();}
});


test('selecting a squad starts the pending encounter using owned barcodes and the current cloud revision', async () => {
  const encounter={id:'44444444-aaaa-4444-8444-444444444444',barcode:'5901234123458',status:'pending'};
  const battle={status:'active',turn_number:1,state:{
    phase:'player_action',playerSpecies:'Emberfang',enemySpecies:'Tideclaw',
    playerCombat:{species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:[],role:'attacker'},
    enemyCombat:{species:'Tideclaw',familyId:'water',level:9,rarity:'Common'},
    playerHP:100,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,playerSignal:0,enemySignal:0,
    activeSquadIndex:0,squad:[{species:'Emberfang',hp:100,maxHP:100}],battleItemStock:{},overload:{charge:0,used:false}
  }};
  const {context,newPage}=await fixtureContext({wildEncounter:encounter,wildStart:{squad:[monster.barcode],battle}});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const panel=page.locator('#secureWildBattlePanel');
    await panel.getByText('Choose your squad before starting.',{exact:true}).waitFor();
    await page.locator('#battleMonsterSelect').getByRole('button',{name:'SELECT SCANBORN',exact:true}).click();
    await page.getByRole('button',{name:/^START BATTLE WITH /}).click();
    await panel.getByText('Turn 1',{exact:true}).waitFor();
    assert.equal(await page.locator('#battleArena').isVisible(),true);
    assert.equal(await page.locator('#battleArena').getAttribute('data-secure-wild'),'true');
    assert.equal(await page.locator('#battleArena #secureWildBattlePanel .battle-stage-3d').count(),1);
    assert.equal(await page.locator('#battleControls').isVisible(),false);
    assert.equal(await page.locator('#battleControls').evaluate(el=>el.inert),true);
    const requests=(await calls(page)).filter(c=>c.name==='invoke'&&c.operation==='start');
    assert.equal(requests.length,1);assert.equal(requests[0].encounterId,encounter.id);
    assert.deepEqual(requests[0].squad,[monster.barcode]);assert.equal(requests[0].revision,7);
    await assertNoGuestWrites(page);
    await page.close();
    const reopened=await newPage();await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    await reopened.locator('#secureWildBattlePanel').getByText('Turn 1',{exact:true}).waitFor();
    assert.equal((await calls(reopened)).filter(c=>c.name==='invoke'&&c.operation==='start').length,1);
  } finally {await context.close();}
});


// This receipt draws a Common Psionyx in both roster v5 and v6. Reproduce the three slots
// from the mobile squad screen with the real account and encounter clients.
const psionyx={id:'44444444-aaaa-4444-8444-444444444445',barcode:'0299773984369',status:'pending'};
const wildRoster=[
  {...monster,name:'Smokewraith',familyId:'smoke',level:63},
  {...monster,barcode:'MYTHICAL-mythfire',name:'Lavathan',familyId:'mythfire',rarity:'Mythical',level:67},
  {...monster,barcode:'5901234123464',name:'Thundermaw',familyId:'electric',level:60}
];
async function openPsionyx(newPage){
  const page=await newPage();
  page.setDefaultTimeout(15000);
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await waitForAccountGame(page);
  await page.locator('#secureWildBattlePanel').waitFor();
  assert.match(await page.locator('#squadBonus').innerText(),/Psionyx/);
  return page;
}
const wildRequests=async page=>(await calls(page)).filter(c=>c.name==='invoke'&&c.functionName==='scanborn-wild-battle');
async function inViewport(locator){
  await locator.waitFor({state:'visible'});
  // The section transition temporarily makes the fixed footer relative to
  // the animated container. Wait for it to settle without scrolling to it.
  await locator.page().waitForFunction(el=>{
    const rect=el.getBoundingClientRect();
    return rect.height>0&&rect.top>=0&&rect.bottom<=innerHeight&&rect.left>=0&&rect.right<=innerWidth;
  },await locator.elementHandle(),{timeout:3000});
}

for(const dropFleeReply of [false,true])test('mobile wild Psionyx can run without a squad and stays resolved after reload'+(dropFleeReply?' with a lost reply':''), async () => {
  const {context,newPage}=await fixtureContext({mobile:true,roster:wildRoster,wildEncounter:psionyx,dropFleeReply});
  try {
    const page=await openPsionyx(newPage);
    const run=page.locator('#runWildButton');
    assert.equal(await page.locator('#startBattleButton').isDisabled(),true);
    await inViewport(run);
    await run.tap(); // Default fixture handler dismisses confirmation.
    assert.deepEqual((await wildRequests(page)).filter(c=>c.operation!=='status'),[]);
    page.removeAllListeners('dialog');
    let confirmation;
    page.once('dialog',async dialog=>{confirmation=dialog.type();await dialog.accept();});
    await run.tap();
    assert.equal(confirmation,'confirm');
    await page.waitForFunction(({prefix,barcode})=>{
      const expansion=JSON.parse(localStorage.getItem(prefix+'monsterDiscoveryExpansion')||'{}');
      return expansion.resolvedWildEncounters?.includes(barcode)&&typeof window.showSection==='function'&&!document.querySelector('#secureWildBattlePanel');
    },{prefix,barcode:psionyx.barcode});
    await page.reload({waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.locator('#homeSection').waitFor({state:'visible'});
    await page.evaluate(()=>window.showSection('scannerSection'));
    await page.locator('#scannerSection').waitFor({state:'visible'});
    const requests=await wildRequests(page);
    assert.deepEqual(requests.filter(c=>c.operation!=='status').map(c=>[c.operation,c.encounterId]),[['flee',psionyx.id]]);
    if(dropFleeReply)assert.ok(requests.some(c=>c.operation==='status'&&c.encounterId===psionyx.id));
    const storage=await saved(page,['__fixture_remote','__fixture_wild_battle',prefix+'monsterCollection']);
    const cloud=JSON.parse(storage.__fixture_remote).payload.data;
    assert.equal(storage.__fixture_wild_battle,null);
    assert.deepEqual(JSON.parse(cloud.monsterDiscoveryExpansion).resolvedWildEncounters,[psionyx.barcode]);
    for(const roster of [cloud.monsterCollection,storage[prefix+'monsterCollection']])
      assert.deepEqual(JSON.parse(roster).map(m=>m.xp),wildRoster.map(m=>m.xp));
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

for(const dropOnce of ['before','after'])test('mobile wild Psionyx recovers a lost Start response '+dropOnce+' server commit', async () => {
  const battle={status:'active',turn_number:1,state:{
    phase:'player_action',playerSpecies:'Smokewraith',enemySpecies:'Psionyx',
    playerCombat:{...wildRoster[0],species:'Smokewraith',moves:[],role:'disruptor'},
    enemyCombat:{species:'Psionyx',familyId:'cosmic',level:63,rarity:'Common'},
    playerHP:100,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,playerSignal:0,enemySignal:0,
    activeSquadIndex:0,squad:wildRoster.map(m=>({species:m.name,hp:100,maxHP:100})),battleItemStock:{},overload:{charge:0,used:false}
  }};
  const squad=wildRoster.map(m=>m.barcode);
  const {context,newPage}=await fixtureContext({mobile:true,roster:wildRoster,wildEncounter:psionyx,wildStart:{squad,battle,dropOnce}});
  try {
    const page=await openPsionyx(newPage);
    for(const member of wildRoster)await page.locator('#battleMonsterSelect .battle-select-card').filter({hasText:member.name}).getByRole('button',{name:'SELECT SCANBORN'}).tap();
    const start=page.locator('#startBattleButton'),run=page.locator('#runWildButton');
    assert.match(await start.innerText(),/SMOKEWRAITH/);
    await inViewport(start);
    await inViewport(run);
    await start.tap();
    if(dropOnce==='before'){
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')).some(c=>c.operation==='status'&&c.encounterId)&&!document.querySelector('#startBattleButton').disabled);
      const message=page.locator('#wildSetupStatus');
      await inViewport(message);
      assert.ok((await message.innerText()).trim());
      assert.equal(await run.isEnabled(),true);
      assert.equal((await wildRequests(page)).filter(c=>c.operation==='start').length,1);
      await start.tap();
    }
    await page.locator('#secureWildBattlePanel').getByText('Turn 1',{exact:true}).waitFor();
    assert.equal(await run.isVisible(),false);
    const requests=(await wildRequests(page)).filter(c=>c.encounterId===psionyx.id);
    assert.deepEqual(requests.map(c=>c.operation),dropOnce==='before'?['start','status','start']:['start','status']);
    assert.deepEqual(requests[0].squad,squad);
    await assertNoGuestWrites(page);
  } finally {await context.close();}
});

test('an accepted camera barcode opens the mandatory server encounter and starts a secure battle', async () => {
  const physicalBarcode='5901234123464';
  const encounter={id:'55555555-aaaa-4555-8555-555555555555',barcode:'0299770000147',status:'pending'};
  const battle={status:'active',turn_number:1,state:{
    phase:'player_action',playerSpecies:'Emberfang',enemySpecies:'Tideclaw',
    playerCombat:{species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:[],role:'attacker'},
    enemyCombat:{species:'Tideclaw',familyId:'water',level:9,rarity:'Common'},
    playerHP:100,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,playerSignal:0,enemySignal:0,
    activeSquadIndex:0,squad:[{species:'Emberfang',hp:100,maxHP:100}],battleItemStock:{},overload:{charge:0,used:false}
  }};
  const {context,newPage}=await fixtureContext({wildScan:true,wildPhysicalBarcode:physicalBarcode,wildEncounter:encounter,wildStart:{squad:[monster.barcode],battle}});
  try {
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')||'[]').some(c=>c.name==='invoke'&&c.operation==='status'));
    await page.evaluate(()=>window.showSection('scannerSection'));
    await page.locator('#startButton').click();
    await page.waitForFunction(()=>typeof window.__fixtureScan==='function');
    await page.evaluate(async barcode=>{await window.__fixtureScan(barcode,{result:{format:{formatName:'EAN_13'}}});},physicalBarcode);
    const reveal=page.locator('#scannerRevealDialog');
    await reveal.waitFor({state:'visible'});
    await reveal.locator('.scan-warning').waitFor({state:'visible'});
    assert.equal(await reveal.locator('#monsterPanel').isVisible(),false);
    assert.equal(await reveal.locator('#scannerRevealNext').isEnabled(),false);
    assert.equal(await page.evaluate(()=>window.__fixtureCameraStopped),true);
    await reveal.locator('.scan-warning').waitFor({state:'detached'});
    assert.ok(await reveal.locator('#monsterPanel .creature-artwork img').isVisible());
    assert.match(await reveal.locator('#monsterPanel h2').innerText(),/challenges you!/);
    assert.equal(await page.evaluate(()=>document.getElementById('scannerRevealDialog').matches(':modal')),true);
    assert.equal(await page.evaluate(()=>window.__fixtureCameraStopped),true);
    assert.equal(await page.locator('#battleSection').isVisible(),false);
    await page.keyboard.press('Escape');
    assert.equal(await reveal.isVisible(),true,'encounter reveal requires Next');
    await page.evaluate(()=>window.showSection('homeSection'));
    assert.equal(await reveal.isVisible(),true,'navigation cannot interrupt a confirmed discovery');
    await reveal.getByRole('button',{name:'Next',exact:true}).click();
    assert.equal(await reveal.isVisible(),false);
    const panel=page.locator('#secureWildBattlePanel');
    await panel.getByText('Choose your squad before starting.',{exact:true}).waitFor();
    assert.equal(await page.locator('#scannerSection').isVisible(),false);
    assert.equal(await page.evaluate(()=>window.__fixtureCameraStopped),true);
    const scans=(await calls(page)).filter(c=>c.name==='rpc'&&c.rpc==='register_daily_barcode_scan_v3');
    assert.equal(scans.length,1);assert.equal(scans[0].args.p_barcode,physicalBarcode);
    const localExpansion=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+"monsterDiscoveryExpansion");
    assert.equal(localExpansion?.scanOrigins?.[encounter.barcode],undefined,"server-owned wild origin must wait for authoritative settlement");
    const journal=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.endsWith("scanbornRecentDiscoveriesV1")).map(k=>[k,localStorage.getItem(k)]));
    assert.equal(journal.length,1);assert.match(journal[0][0],/^mh-account:/);assert.equal(JSON.parse(journal[0][1])[0].kind,"encounter");assert.ok(!journal[0][1].includes(encounter.barcode));assert.ok(!journal[0][1].includes(physicalBarcode));
    await page.evaluate(()=>window.showSection('scannerSection'));
    assert.equal(await page.locator('#scannerSection').isVisible(),false);
    await page.locator('#battleMonsterSelect').getByRole('button',{name:'SELECT SCANBORN',exact:true}).click();
    await page.getByRole('button',{name:/^START BATTLE WITH /}).click();
    await panel.getByText('Turn 1',{exact:true}).waitFor();
    const starts=(await calls(page)).filter(c=>c.name==='invoke'&&c.operation==='start');
    assert.equal(starts.length,1);assert.equal(starts[0].encounterId,encounter.id);
    const remote=await page.evaluate(()=>JSON.parse(localStorage.getItem('__fixture_remote')));
    assert.equal(starts[0].revision,remote.revision);
    assert.equal(JSON.parse(remote.payload.data.monsterCollection).length,1);
    // Secure encounters pause account autosave; the server owns the encounter and receipt.
    assert.equal(remote.payload.data.monsterDiscoveryExpansion,null);
    await assertNoGuestWrites(page);
    await page.close();
    const reopened=await newPage();await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    await reopened.locator('#secureWildBattlePanel').getByText('Turn 1',{exact:true}).waitFor();
    assert.equal((await calls(reopened)).filter(c=>c.name==='rpc'&&c.rpc==='register_daily_barcode_scan_v3').length,1);
    assert.equal((await calls(reopened)).filter(c=>c.name==='invoke'&&c.operation==='start').length,1);
    await assertNoGuestWrites(reopened);
  } finally {await context.close();}
});



test("Seeker V4 is the only creator, fits phone widths and persists through account reopen", {timeout:60000}, async()=>{
  const appearance={skin:"#d99a70",hair:"#171923",eyes:"#3279a8",style:"side sweep",body:"athletic",outfitStyle:"trail vest",outfit:"#43865c",trousers:"#34435a",boots:"#694a36",accessory:"headband",accessoryColour:"teal"};
  const original={name:"Mobile Seeker",favourite:monster.barcode,appearance,cosmetic:"Rookie Hunter"};
  const {context,newPage}=await fixtureContext({seekerProfile:original});
  const openProfile=async(page)=>{
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    await page.locator('#moreSection [data-section="profileSection"]').click();
    await page.locator('#profileSection .seeker-avatar-stage').waitFor();
  };
  const canvasSelector='#profileSection .seeker-avatar-stage .seeker-raster-avatar canvas';
  async function rendered(page,selector=canvasSelector){
    await page.waitForFunction(sel=>{
      const c=document.querySelector(sel);return !!c&&c.width===380&&c.height===900&&c.getContext("2d").getImageData(190,300,1,1).data[3]>40;
    },selector,{timeout:15000});
    return page.locator(selector).evaluate(c=>c.toDataURL());
  }
  const detail=page=>page.locator('#profileSection .seeker-layered-controls');
  const tab=async(page,name)=>detail(page).getByRole('tab',{name,exact:true}).click();
  const choice=(page,name)=>detail(page).getByRole('combobox',{name,exact:true});
  const select=async(page,name,label)=>choice(page,name).selectOption({label});
  const profile=async(page)=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).profile,prefix+'monsterDiscoveryExpansion');
  const remoteProfile=async(page,enabled)=>{
    await page.waitForFunction(enabled=>{
      const row=JSON.parse(localStorage.getItem('__fixture_remote')||'null');
      const ext=JSON.parse(row?.payload?.data?.monsterDiscoveryExpansion||'{}');
      return ext.profile?.avatarV4?.enabled===enabled;
    },enabled,{timeout:20000});
    return page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('__fixture_remote')).payload.data.monsterDiscoveryExpansion).profile);
  };
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    await openProfile(page);
    const first=await rendered(page);
    assert.equal(await page.locator('#profileSection .seeker-avatar-stage svg').count(),0);
    assert.equal(await page.getByRole('button',{name:'Use detailed anime avatar'}).count(),0);
    assert.equal(await page.getByRole('button',{name:'Switch to classic avatar'}).count(),0);
    assert.equal(await page.getByText('UNLOCKABLE SEEKER OUTFITS',{exact:true}).count(),0);
    assert.equal((await profile(page)).avatarV4,undefined,"Existing profiles are displayed in V4 without a silent save");
    await select(page,'Character base','Feminine');
    await select(page,'Hairstyle','High ponytail');
    await select(page,'Hair colour','Silver');
    await select(page,'Skin tone','Warm tan');
    await select(page,'Eye colour','Green');
    await tab(page,'Clothing');
    await select(page,'Jacket','Dune Ranger');
    await select(page,'Trousers','Urban Tracker');
    await select(page,'Boots','Trail Scout');
    await tab(page,'Accessories');
    await select(page,'Headwear','Goggles');
    await select(page,'Neckwear','Scarf');
    await select(page,'Wrist accessory','Rift Scanner');
    await select(page,'Waist accessory','Pouch');
    await select(page,'Gloves','Fingerless gloves');
    await page.waitForFunction(({selector,first})=>document.querySelector(selector)?.toDataURL()!==first,{selector:canvasSelector,first});
    assert.notEqual(await rendered(page),first,"Real artwork pixels change");
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:844});
      for(const category of ['Appearance','Clothing','Accessories']){
        await tab(page,category);
        const layout=await detail(page).evaluate(el=>{
          const box=el.getBoundingClientRect(),panel=el.querySelector('[role="tabpanel"]:not([hidden])');
          return {width:window.innerWidth,left:box.left,right:box.right,controls:[...panel.querySelectorAll('select')].map(s=>{const r=s.getBoundingClientRect();return {l:r.left,r:r.right,h:r.height,font:Number.parseFloat(getComputedStyle(s).fontSize)};})};
        });
        assert.ok(layout.left>=-1&&layout.right<=layout.width+1,"Creator must fit "+width+"px");
        assert.ok(layout.controls.length>=3&&layout.controls.every(x=>x.l>=-1&&x.r<=layout.width+1&&x.h>=44&&x.font>=16),"All selects fit and have touch-sized controls at "+width+"px");
      }
    }
    const expected={sex:1,hair:3,hairColor:4,skinColor:3,eyeColor:2,jacket:4,trousers:2,boots:1,headgear:"goggles",neck:"scarf",wrist:"scanner",waist:"pouch",gloves:"fingerless"};
    await page.locator('#profileSection').getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    const stored=await remoteProfile(page,true);
    assert.deepEqual(stored.avatarV4.choices,expected);
    assert.deepEqual(stored.appearance,appearance);
    assert.equal(stored.cosmetic,original.cosmetic);
    assert.equal(stored.favourite,original.favourite);
    await assertNoGuestWrites(page);
    const collection=JSON.parse((await saved(page))[prefix+'monsterCollection']);
    assert.ok(collection.some(m=>m.barcode===monster.barcode&&m.level===monster.level));
    await page.close();
    const reopened=await newPage();await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
    await reopened.locator('#mainGameNav [data-section="homeSection"]').click();
    await rendered(reopened,'#homeHunterIdentity .seeker-raster-avatar canvas');
    await openProfile(reopened);
    assert.deepEqual((await profile(reopened)).avatarV4.choices,expected);
    assert.equal(await choice(reopened,'Character base').inputValue(),'1');
    await tab(reopened,'Clothing');assert.equal(await choice(reopened,'Jacket').inputValue(),'4');
    assert.equal(await reopened.getByRole('button',{name:'Switch to classic avatar'}).count(),0);
    assert.equal(await reopened.locator('#profileSection .seeker-avatar-stage svg').count(),0);
    assert.deepEqual((await profile(reopened)).appearance,appearance);
    assert.deepEqual((await profile(reopened)).avatarV4.choices,expected);
    await assertNoGuestWrites(reopened);
  }finally{await context.close();}
});


test("A previously disabled V4 profile reopens its existing V4 character without a classic choice", {timeout:45000}, async()=>{
  const appearance={skin:"#d99a70",hair:"#171923",eyes:"#3279a8",style:"side sweep",body:"athletic",outfitStyle:"trail vest",outfit:"#43865c",trousers:"#34435a",boots:"#694a36",accessory:"headband",accessoryColour:"teal"};
  const choices={sex:1,hair:4,hairColor:5,skinColor:3,eyeColor:2,jacket:3,trousers:5,boots:1,headgear:"goggles",neck:"scarf",wrist:"scanner",waist:"pouch",gloves:"fingerless"};
  const original={name:"Existing Seeker",favourite:monster.barcode,appearance,cosmetic:"Rival Vanguard",avatarV4:{version:1,enabled:false,choices}};
  const {context,newPage}=await fixtureContext({seekerProfile:original});
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    await page.locator('#mainGameNav [data-section="homeSection"]').click();
    await page.locator('#homeHunterIdentity .seeker-raster-avatar canvas').waitFor({timeout:15000});
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    await page.locator('#moreSection [data-section="profileSection"]').click();
    const detail=page.locator('#profileSection .seeker-layered-controls');
    await page.locator('#profileSection .seeker-raster-avatar canvas').waitFor({timeout:15000});
    assert.equal(await detail.getByRole('combobox',{name:'Character base',exact:true}).inputValue(),'1');
    assert.equal(await detail.getByRole('combobox',{name:'Hairstyle',exact:true}).inputValue(),'4');
    await detail.getByRole('tab',{name:'Clothing'}).click();
    assert.equal(await detail.getByRole('combobox',{name:'Jacket',exact:true}).inputValue(),'3');
    assert.equal(await page.getByRole('button',{name:'Switch to classic avatar'}).count(),0);
    await page.locator('#profileSection').getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    await page.waitForFunction(()=>{const row=JSON.parse(localStorage.getItem('__fixture_remote')||'null');return JSON.parse(row?.payload?.data?.monsterDiscoveryExpansion||'{}').profile?.avatarV4?.enabled===true;},null,{timeout:20000});
    const stored=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('__fixture_remote')).payload.data.monsterDiscoveryExpansion).profile);
    assert.deepEqual(stored.avatarV4.choices,choices);
    assert.deepEqual(stored.appearance,appearance);
    assert.equal(stored.cosmetic,original.cosmetic);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Full-screen V4 creator fits compact and modern iPhones, preserves its canvas and saves without duplicate controls", {timeout:90000}, async()=>{
  const original={name:"iPhone Seeker",favourite:monster.barcode,appearance:{style:"spiky"},cosmetic:"Rookie Hunter"};
  const {context,newPage}=await fixtureContext({seekerProfile:original});
  const openProfile=async(page)=>{
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    await page.locator('#moreSection [data-section="profileSection"]').click();
  };
  const dialogSelector='.seeker-focus-dialog[open]';
  const canvasSelector='#profileSection .seeker-avatar-stage canvas';
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);await openProfile(page);
    await page.waitForFunction(sel=>document.querySelector(sel)?.getContext('2d').getImageData(190,300,1,1).data[3]>40,canvasSelector,{timeout:15000});
    await page.evaluate(sel=>{window.__originalSeekerCanvas=document.querySelector(sel);},canvasSelector);
    await page.getByRole('button',{name:'Full-screen editor',exact:true}).click();
    const dialog=page.locator(dialogSelector);await dialog.waitFor();
    assert.equal(await dialog.getByRole('button',{name:'SAVE PROFILE',exact:true}).count(),1);
    assert.equal(await page.locator('#profileSection .seeker-layered-controls').count(),1);
    assert.equal(await page.locator(canvasSelector).count(),1);
    assert.equal(await dialog.locator(".seeker-avatar-stage canvas").evaluate(c=>c===window.__originalSeekerCanvas),true);
    const choice=(name)=>dialog.getByRole('combobox',{name,exact:true});
    await choice('Character base').selectOption({label:'Feminine'});
    await choice('Hairstyle').selectOption({label:'High ponytail'});
    await choice('Hair colour').selectOption({label:'Silver'});
    await dialog.getByRole('tab',{name:'Clothing',exact:true}).click();
    await choice('Jacket').selectOption({label:'Dune Ranger'});
    await choice('Trousers').selectOption({label:'Urban Tracker'});
    await choice('Boots').selectOption({label:'Trail Scout'});
    await dialog.getByRole('tab',{name:'Accessories',exact:true}).click();
    await choice('Gloves').selectOption({label:'Fingerless gloves'});
    await choice('Headwear').selectOption({label:'Goggles'});
    await page.waitForFunction(sel=>document.querySelector(sel)===window.__originalSeekerCanvas,canvasSelector);
    // The header, full-body preview and save action never scroll out of the visible
    // dialog; only the option panel scrolls at compact screen heights.
    for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[844,390]]){
      await page.setViewportSize({width,height});
      for(const category of ['Appearance','Clothing','Accessories']){
        await dialog.getByRole('tab',{name:category,exact:true}).click();
        const dimensions=await dialog.evaluate(d=>{
          const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
          const panel=d.querySelector('[role="tabpanel"]:not([hidden])');
          return {viewport:{w:innerWidth,h:innerHeight},dialog:box(d),header:box(d.querySelector('.seeker-focus-header')),stage:box(d.querySelector('.seeker-avatar-stage')),
            canvas:box(d.querySelector('canvas')),tabs:box(d.querySelector('.seeker-editor-tabs')),panel:box(panel),panelScroll:panel.scrollHeight,panelClient:panel.clientHeight,
            save:box(d.querySelector('.seeker-save-area button')),controls:[...panel.querySelectorAll('select')].map(s=>({...box(s),font:parseFloat(getComputedStyle(s).fontSize)}))};
        });
        const {viewport,stage,canvas,tabs,panel,save,header,controls}=dimensions;
        const within=(b)=>b.x>=-1&&b.y>=-1&&b.right<=viewport.w+1&&b.bottom<=viewport.h+1;
        assert.ok([dimensions.dialog,stage,canvas,tabs,panel,save,header].every(within),JSON.stringify({width,height,category,dimensions}));
        assert.ok(stage.height>=100&&canvas.height>=90&&panel.height>=40&&save.height>=44,JSON.stringify({width,height,category,dimensions}));
        assert.ok(controls.length>=3&&controls.every(c=>c.x>=-1&&c.right<=viewport.w+1&&c.height>=44&&c.font>=16),JSON.stringify({width,height,category,dimensions}));
        assert.ok(canvas.y>=stage.y-1&&canvas.bottom<=stage.bottom+1,"Avatar must be fully visible");
        assert.ok(panel.bottom<=save.y+1,"Options cannot overlap Save");
        if(dimensions.panelScroll>dimensions.panelClient+1){
          await dialog.locator('[role="tabpanel"]:not([hidden]) select').last().scrollIntoViewIfNeeded();
          const visible=await dialog.locator('[role="tabpanel"]:not([hidden]) select').last().evaluate(s=>{
            const r=s.getBoundingClientRect(),p=s.closest('[role="tabpanel"]').getBoundingClientRect();return r.bottom<=p.bottom+1&&r.top>=p.top-1;
          });
          assert.ok(visible,"Last option can be scrolled completely into view");
        }
      }
    }
    await page.setViewportSize({width:390,height:844});
    await dialog.getByRole('button',{name:'Back',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.locator(canvasSelector).evaluate(c=>c===window.__originalSeekerCanvas),true);
    assert.equal(await page.locator('#profileSection .seeker-layered-controls').count(),1);
    assert.equal(JSON.parse((await saved(page,[prefix+'monsterDiscoveryExpansion']))[prefix+'monsterDiscoveryExpansion']).profile.avatarV4,undefined,"Back does not save automatically");
    await page.getByRole('button',{name:'Full-screen editor',exact:true}).click();
    await dialog.waitFor();await dialog.getByRole('tab',{name:'Clothing',exact:true}).click();
    assert.equal(await choice('Jacket').inputValue(),'4');
    await dialog.getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(()=>{const row=JSON.parse(localStorage.getItem('__fixture_remote')||'null');return JSON.parse(row?.payload?.data?.monsterDiscoveryExpansion||'{}').profile?.avatarV4?.choices?.jacket===4;},null,{timeout:20000});
    const stored=JSON.parse((await saved(page,[prefix+'monsterDiscoveryExpansion']))[prefix+'monsterDiscoveryExpansion']).profile;
    assert.deepEqual([stored.avatarV4.choices.sex,stored.avatarV4.choices.hair,stored.avatarV4.choices.jacket,stored.avatarV4.choices.trousers,stored.avatarV4.choices.boots,stored.avatarV4.choices.gloves],[1,3,4,2,1,"fingerless"]);
    assert.equal(stored.name,original.name);assert.equal(stored.favourite,original.favourite);assert.deepEqual(stored.appearance,original.appearance);
    assert.ok(JSON.parse((await saved(page))[prefix+'monsterCollection']).some(m=>m.barcode===monster.barcode&&m.level===monster.level));
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("A new Seeker can enter their name and save directly from full-screen mode", {timeout:45000}, async()=>{
  const {context,newPage}=await fixtureContext({seekerProfile:{name:"",favourite:""}});
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    await page.locator('#moreSection [data-section="profileSection"]').click();
    await page.getByRole('button',{name:'Full-screen editor',exact:true}).click();
    const dialog=page.locator('.seeker-focus-dialog[open]');await dialog.waitFor();
    const name=dialog.getByRole('textbox',{name:'Seeker name',exact:true});
    await name.waitFor();
    await dialog.getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    await dialog.getByText('Enter a seeker name.',{exact:true}).waitFor();
    await name.fill('First iPhone Seeker');
    await dialog.getByRole('combobox',{name:'Character base',exact:true}).selectOption({label:'Feminine'});
    await dialog.getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(()=>{const row=JSON.parse(localStorage.getItem('__fixture_remote')||'null');return JSON.parse(row?.payload?.data?.monsterDiscoveryExpansion||'{}').profile?.name==="First iPhone Seeker";},null,{timeout:20000});
    const stored=JSON.parse((await saved(page,[prefix+'monsterDiscoveryExpansion']))[prefix+'monsterDiscoveryExpansion']).profile;
    assert.equal(stored.name,"First iPhone Seeker");assert.equal(stored.avatarV4.choices.sex,1);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Home Seeker card gives one-tap access, accurate rank rewards and current V4 artwork on phone screens", {timeout:90000}, async()=>{
  const original={name:"Returning Mobile Seeker",favourite:monster.barcode,appearance:{style:"spiky"},cosmetic:"Rookie Hunter",avatarV4:{version:1,enabled:true,choices:{sex:0,jacket:0}}};
  const progress={day:new Date().toISOString().slice(0,10),scans:0,wins:0,evolutions:0,claimed:[],lifetimeWins:1,achievements:[],seekerXP:150,seekerClaimedRank:1};
  const {context,newPage}=await fixtureContext({seekerProfile:original,seekerProgress:progress});
  const homeCanvas='#homeHunterIdentity canvas';
  const home=page=>page.locator('#homeHunterIdentity');
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    await home(page).waitFor();
    await home(page).getByText(original.name,{exact:true}).waitFor();
    await home(page).getByText('Rank 2 · Rookie Seeker',{exact:true}).waitFor();
    await home(page).getByText('50 / 125 EXP',{exact:true}).waitFor();
    await home(page).getByText('1 rank reward ready',{exact:true}).waitFor();
    assert.equal(await home(page).locator('progress').evaluate(p=>p.value),50);
    assert.equal(await home(page).locator('progress').evaluate(p=>p.max),125);
    assert.equal(await home(page).evaluate(e=>!!(e.compareDocumentPosition(document.getElementById('homeScanner'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
    await page.waitForFunction(sel=>document.querySelector(sel)?.getContext('2d').getImageData(190,300,1,1).data[3]>40,homeCanvas,{timeout:15000});
    const first=await page.locator(homeCanvas).evaluate(c=>Array.from(c.getContext('2d').getImageData(190,300,1,1).data));
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:844});
      const layout=await home(page).evaluate(e=>{
        const box=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height};};
        return {viewport:innerWidth,card:box(e),canvas:box(e.querySelector('canvas')),button:box(e.querySelector('button'))};
      });
      assert.ok([layout.card,layout.canvas,layout.button].every(b=>b.left>=-1&&b.right<=layout.viewport+1),JSON.stringify(layout));
      assert.ok(layout.button.height>=44&&layout.button.bottom<=layout.card.bottom+1,"Profile shortcut remains large and inside the card");
    }
    await page.setViewportSize({width:390,height:844});
    await home(page).getByRole('button',{name:'View Seeker profile',exact:true}).click();
    await page.locator('#profileSection').waitFor();
    await page.getByRole('button',{name:'‹ Back to Home',exact:true}).waitFor();
    // Navigation must not claim a rank or modify the saved character.
    const key=prefix+'monsterDiscoveryExpansion';
    assert.equal(JSON.parse((await saved(page,[key]))[key]).profile.name,original.name);
    await page.locator('#profileSection').getByRole('button',{name:/^Claim Rank 2/}).click();
    const missionKey=prefix+'monsterHunterMissions';
    assert.equal(JSON.parse((await saved(page,[missionKey]))[missionKey]).seekerClaimedRank,2);
    await page.locator('#secondaryBackButton').click();
    await home(page).waitFor();
    assert.equal(await home(page).locator('.seeker-home-rewards').count(),0);
    await home(page).getByRole('button',{name:'View Seeker profile',exact:true}).click();
    await page.locator('#profileSection').getByRole('textbox',{name:'Seeker name',exact:true}).fill('Updated Seeker');
    await page.locator('#profileSection').getByRole('button',{name:'Full-screen editor',exact:true}).click();
    const dialog=page.locator('.seeker-focus-dialog[open]');await dialog.waitFor();
    await dialog.getByRole('combobox',{name:'Character base',exact:true}).selectOption({label:'Feminine'});
    await dialog.getByRole('tab',{name:'Clothing',exact:true}).click();
    await dialog.getByRole('combobox',{name:'Jacket',exact:true}).selectOption({label:'Frost Expedition'});
    await dialog.getByRole('button',{name:'SAVE PROFILE',exact:true}).click();
    await page.getByText('Profile saved.',{exact:true}).waitFor();
    const committed=JSON.parse((await saved(page,[key]))[key]).profile;
    assert.deepEqual([committed.avatarV4.choices.sex,committed.avatarV4.choices.jacket],[1,3]);
    const expected=await page.evaluate(async choices=>{
      const api=window.ScanbornSeekerAvatar;await api.loadAssets();const c=document.createElement('canvas');api.renderAvatar(c,choices);
      return Array.from(c.getContext('2d').getImageData(190,300,1,1).data);
    },committed.avatarV4.choices);
    assert.notDeepEqual(expected,first,"The committed appearance has different torso artwork");
    await page.locator('#secondaryBackButton').click();
    await home(page).getByText('Updated Seeker',{exact:true}).waitFor();
    await page.waitForFunction(({sel,expected})=>{const c=document.querySelector(sel);return !!c&&Array.from(c.getContext('2d').getImageData(190,300,1,1).data).every((channel,i)=>channel===expected[i]);},{sel:homeCanvas,expected},{timeout:15000});
    const updated=await page.locator(homeCanvas).evaluate(c=>c.toDataURL());
    await page.locator('#mainGameNav [data-section="battleSection"]').click();
    await page.locator('#arenaModeButton').click();
    await page.locator('.squad-seeker-details summary').click();
    const battle=page.locator('#battleHunterIdentity');await battle.waitFor();
    await battle.getByText('Updated Seeker',{exact:true}).waitFor();
    await page.waitForFunction(expected=>document.querySelector('#battleHunterIdentity canvas')?.toDataURL()===expected,updated,{timeout:15000});
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    const profileShortcut=page.locator('#moreSection [data-section="profileSection"]');
    assert.equal(await profileShortcut.count(),1,"More has one unambiguous profile shortcut");
    assert.equal(await profileShortcut.isVisible(),true,"More profile shortcut does not require expanding the menu");
    await profileShortcut.click();
    await page.getByRole('button',{name:'‹ Back to menu',exact:true}).waitFor();
    assert.equal(await page.locator('#profileSection').getByRole('textbox',{name:'Seeker name',exact:true}).inputValue(),'Updated Seeker');
    await page.waitForFunction(()=>{const r=JSON.parse(localStorage.getItem('__fixture_remote')||'null');return JSON.parse(r?.payload?.data?.monsterDiscoveryExpansion||'{}').profile?.name==='Updated Seeker';},null,{timeout:20000});
    const stored=JSON.parse((await saved(page,[key]))[key]).profile;
    assert.deepEqual([stored.name,stored.avatarV4.choices.sex,stored.avatarV4.choices.jacket],['Updated Seeker',1,3]);
    assert.equal(stored.favourite,original.favourite);
    assert.equal(JSON.parse((await saved(page,[missionKey]))[missionKey]).seekerClaimedRank,2);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Seeker onboarding remains optional and the profile is available directly from More after dismissal", {timeout:45000}, async()=>{
  const {context,newPage}=await fixtureContext({seekerProfile:{name:"",favourite:""}});
  try{
    const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    const welcome=page.locator('#hunterWelcome');await welcome.waitFor();
    assert.equal(await welcome.evaluate(e=>!!(e.compareDocumentPosition(document.getElementById('homeScanner'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
    assert.equal(await page.locator('#homeHunterIdentity').isVisible(),false);
    await welcome.getByRole('button',{name:'MAYBE LATER',exact:true}).click();
    await welcome.waitFor({state:'detached'});
    await page.reload({waitUntil:'domcontentloaded'});await waitForAccountGame(page);
    assert.equal(await page.locator('#hunterWelcome').count(),0);
    await page.locator('#mainGameNav [data-section="moreSection"]').click();
    await page.locator('#moreSection [data-section="profileSection"]').click();
    await page.locator('#profileSection').getByRole('button',{name:'Full-screen editor',exact:true}).waitFor();
    assert.equal(await page.locator('#profileSection').getByRole('textbox',{name:'Seeker name',exact:true}).inputValue(),'');
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

async function openBundles(newPage,entry) {
  const page=await newPage();
  await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
  await waitForAccountGame(page);
  await page.evaluate(tab=>showSection('marketplaceSection',tab),entry);
  if(!entry)await page.locator('#stShowUpgrades').click();
  await page.locator('[data-st-family="rare"]').waitFor();
  assert.equal(await page.getAttribute('#stShowUpgrades','aria-pressed'),'true');
  return page;
}

async function reviewMarketPack(page,item) {
  await page.locator('[data-st-size="'+item+'"]').click();
  await page.locator('[data-st-bundle="'+item+'"]').click();
}

test("Bundles support repeat mobile exchanges, custom stats and relics, with real-money sales off",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,testBalance:3500,mobile:true});
  try{
    const page=await openBundles(newPage);
    const choose=item=>reviewMarketPack(page,item);
    const buy=async amount=>{
      await page.locator('#stAccept').click();
      await page.locator('#stBalance').filter({hasText:amount+' ST'}).waitFor();
      assert.equal(await page.locator('#stReload').isVisible(),false);
    };
    const market=page.locator('#marketplaceSection');
    assert.equal(await market.locator('[data-st-family]').count(),6);
    const sizes=await market.locator('[data-st-size]').evaluateAll(buttons=>buttons.map(b=>b.dataset.stSize));
    assert.equal(sizes.length,26);
    assert.equal(new Set(sizes).size,26);
    assert.equal(await market.locator('#stPacks :is(button, a, form, input, iframe), [data-st-pack], #stBuyStone, form, a[href*="checkout"]').count(),0);
    assert.match(await market.locator('#stPacks').textContent(),/Real-money purchases are disabled/);
    const copy=await market.textContent();
    assert.match(copy,/Real-money purchases are disabled/);
    assert.doesNotMatch(copy,/£|\bGBP\b|\btoken packs\b/i);
    assert.equal(await market.getByRole('button',{name:/buy (seeker )?tokens|checkout|buy ST\b/i}).count(),0);
    assert.ok(await market.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.ok(await page.locator('#stPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await choose('rare3');
    assert.equal(await page.textContent('#stRemaining'),'3,500 ST → 3,475 ST');
    await page.locator('#stCancel').click();
    const orders=async()=>(await calls(page)).filter(c=>c.rpc==='scanborn_upgrade_bundle').map(c=>c.args);
    assert.equal((await orders()).length,0);
    await choose('rare3');await buy('3,475');
    await choose('rare3');await buy('3,450');
    await page.click('#stShowTraining');
    await choose('stat3');
    assert.ok(await page.isDisabled('#stAccept'));
    await page.locator('#stSplit').click();
    assert.ok(await page.isEnabled('#stAccept'));
    await page.locator('#stClear').click();
    assert.ok(await page.isDisabled('#stAccept'));
    for(const stat of ['hp','hp','speed'])await page.locator('[data-st-add="'+stat+'"]').click();
    await buy('3,400');
    const prism=market.locator('[data-offer="prism"]');
    assert.match(await prism.locator('option[value="hp"]').textContent(),/\(2\)/);
    assert.match(await prism.locator('option[value="speed"]').textContent(),/\(1\)/);
    await choose('xp3000');await buy('3,375');
    await page.click('#stShowUpgrades');
    await choose('relic20');await page.selectOption('#stElement','3');await buy('2,975');
    await choose('shard25');await buy('2,750');
    await page.click('#stShowSpecial');
    await choose('stone3');await buy('50');
    assert.ok(await page.locator('[data-st-bundle="stone3"]').isDisabled());
    const ordersSent=await orders();
    assert.equal(new Set(ordersSent.map(o=>o.p_request_id)).size,7);
    // Startup can persist normalised progress before the first order.
    const base=ordersSent[0].p_expected_revision;
    assert.ok(base>=7);
    assert.deepEqual(ordersSent.map(o=>o.p_expected_revision),[base,base+1,base+2,base+3,base+4,null,null]);
    const state=await saved(page,['cloudBase','monsterInventory','monsterDiscoveryExpansion','monsterHunterEconomy'].map(k=>prefix+k));
    assert.equal(state[prefix+'monsterHunterEconomy'],'73');
    assert.equal(JSON.parse(state[prefix+'cloudBase']).revision,base+5);
    assert.deepEqual(JSON.parse(state[prefix+'monsterInventory']),{crystal:6,stat_hp:2,stat_speed:1,xp_superior:4});
    const claims=Object.values(JSON.parse(state[prefix+'monsterDiscoveryExpansion']).claims);
    assert.equal(claims.filter(c=>c.element===3&&c.kind==='fragment').length,20);
    assert.equal(claims.filter(c=>c.element===3&&c.kind==='key').length,1);
    await page.evaluate(()=>showSection('inventorySection'));
    await page.locator('#inventoryList .inventory-card').filter({hasText:'RARE CRYSTAL'}).filter({hasText:'OWNED: 6'}).waitFor();
    await page.locator('#inventoryMoreToggle').click();
    await page.locator('[data-inventory-category="relic"]').click();
    const electric=page.locator('#expansionInventory .inventory-card').filter({hasText:'Electric relic'});
    await electric.getByRole('button',{name:'ASSEMBLE RELIC'}).click();
    const after=JSON.parse((await saved(page,[prefix+'monsterDiscoveryExpansion']))[prefix+'monsterDiscoveryExpansion']);
    assert.ok(Object.values(after.claims).some(c=>c.kind==='equipment'&&c.gear==='orb'&&c.tier===4));
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Bundles recover a lost reply with the original request and one debit",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,testBalance:25,loseTokenReply:true});
  try{
    const page=await openBundles(newPage,'bundles');
    await reviewMarketPack(page,'rare3');
    await page.locator('#stAccept').click();
    await page.locator('#stRetry').waitFor();
    assert.ok(await page.locator('[data-st-bundle="rare3"]').isDisabled());
    // An unresolved inventory grant also blocks HC changes on another category.
    await page.click('#stShowSupplies');
    assert.ok(await page.locator('#marketSupplies').evaluate(panel=>panel.inert));
    await page.locator('#marketplaceList article:visible button').first().evaluate(button=>button.click());
    assert.equal((await saved(page,[prefix+'monsterHunterEconomy']))[prefix+'monsterHunterEconomy'],'73');
    await page.locator('#stRetry').click();
    await page.locator('#stMessage').filter({hasText:'Original purchase confirmed'}).waitFor();
    assert.equal(await page.locator('#marketSupplies').evaluate(panel=>panel.inert),false);
    assert.equal(await page.textContent('#stBalance'),'0 ST');
    const requests=(await calls(page)).filter(c=>c.rpc==='scanborn_upgrade_bundle');
    assert.equal(requests.length,2);
    assert.deepEqual(requests[0].args,requests[1].args);
    assert.deepEqual(JSON.parse((await saved(page,[prefix+'monsterInventory']))[prefix+'monsterInventory']),{crystal:3});
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

for(const denied of [false,true]) test('Sovereign Feather on mobile '+(denied?'does not add Aureign when the server reports no Feathers':'costs 2,500 ST and summons Standard Aureign from Mythical Awakening'),async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,mobile:true,testBalance:7000,featherUnavailable:denied});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const orders=async rpc=>(await calls(page)).filter(c=>c.rpc===rpc).map(c=>c.args);
    await page.evaluate(()=>showSection('marketplaceSection','tokens'));
    assert.equal(await page.getAttribute('#stShowSpecial','aria-pressed'),'true');
    await page.locator('#stBalance').filter({hasText:'7,000 ST'}).waitFor();
    await page.click('#stBuyFeather');
    assert.equal(await page.textContent('#stRemaining'),'7,000 ST → 4,500 ST');
    assert.equal(await page.textContent('#stPrompt'),'Sovereign Feather');
    assert.deepEqual(await orders('scanborn_upgrade_bundle'),[]);
    await page.click('#stAccept');
    await page.locator('#stBalance').filter({hasText:'4,500 ST'}).waitFor();
    const sent=await orders('scanborn_upgrade_bundle');
    assert.equal(sent.length,1);
    assert.match(sent[0].p_request_id,/^[0-9a-f-]{36}$/i);
    assert.deepEqual(sent[0],{p_item:'sovereign_feather',p_options:{},p_expected_user:accountId,
      p_expected_revision:null,p_expected_version:1,p_request_id:sent[0].p_request_id});
    assert.ok(await page.isDisabled('#stBuyFeather'));
    assert.match(await page.textContent('#stFeatherState'),/Mythical Awakening/);
    await page.evaluate(()=>showSection('inventorySection'));
    await page.click('#inventoryMoreToggle');
    await page.click('[data-inventory-category="essence"]');
    const use=page.locator('#sovereignAwakening button');
    await use.filter({hasText:'AWAKEN AUREIGN'}).waitFor();
    const counts=await orders('scanborn_sovereign_feathers');
    assert.ok(counts.length);
    for(const args of counts)assert.deepEqual(args,{p_expected_user:accountId});
    const before=JSON.parse((await saved(page,['__fixture_remote'])).__fixture_remote);
    assert.equal(JSON.parse(before.payload.data.monsterCollection).length,1);
    // The default fixture listener cancels confirmation. A cancellation
    // must leave the item available and send no awakening RPC.
    await use.click();
    assert.deepEqual(await orders('scanborn_use_sovereign_feather'),[]);
    assert.ok(await use.isEnabled());
    page.removeAllListeners('dialog');
    page.once('dialog',dialog=>dialog.accept());
    await use.click();
    if(denied){
      await use.filter({hasText:'0 Sovereign Feathers'}).waitFor();
      assert.ok(await use.isDisabled());
    }else{
      const reveal=page.getByRole('dialog',{name:'Mythical awakened'});
      await reveal.waitFor();
      assert.match(await reveal.textContent(),/Aureign/i);
      await reveal.locator('button').click();
      await use.filter({hasText:'AWAKENED'}).waitFor();
      assert.ok(await use.isDisabled());
    }
    const attempts=await orders('scanborn_use_sovereign_feather');
    assert.equal(attempts.length,1);
    // The normal save synchronisation may advance the revision before the RPC.
    const revision=attempts[0].p_expected_revision;
    assert.ok(Number.isSafeInteger(revision)&&revision>=before.revision);
    assert.deepEqual(attempts[0],{p_expected_user:accountId,p_expected_revision:revision});
    const row=await saved(page,['__fixture_remote',prefix+'monsterCollection',prefix+'monsterBestiary']);
    const remote=JSON.parse(row.__fixture_remote);
    const local=JSON.parse(row[prefix+'monsterCollection']);
    assert.deepEqual(local,JSON.parse(remote.payload.data.monsterCollection));
    assert.equal(local.length,denied?1:2);
    assert.equal(local[0].barcode,monster.barcode);
    assert.equal(JSON.parse(row[prefix+'monsterBestiary']).includes('Aureign'),!denied);
    if(!denied){
      assert.equal(local[1].name,'Aureign');
      assert.equal(local[1].familyId,'mythaureign');
      assert.equal(local[1].rarity,'Mythical');
      assert.equal(local[1].barcode,'MYTHICAL-mythaureign');
      assert.ok(!local[1].radiant);
    }
    await page.evaluate(()=>showSection('collectionSection'));
    await page.locator('#collectionList').waitFor();
    assert.equal((await page.textContent('#collectionList')).includes('Aureign'),!denied);
    if(!denied){
      await page.evaluate(()=>showSection('marketplaceSection','tokens'));
      await page.locator('#stFeatherState').filter({hasText:'Aureign awakened'}).waitFor();
      assert.ok(await page.isDisabled('#stBuyFeather'));
      assert.equal((await orders('scanborn_upgrade_bundle')).length,1);
    }
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Seeker Tokens on a verified account require confirmation, refill energy and preserve Honour Coins",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const spends=async()=>(await calls(page)).filter(c=>c.rpc==='scanborn_ascension_shop'||c.rpc==='scanborn_refill_scanner');
    const expectBalance=text=>page.locator('#stBalance').filter({hasText:text}).waitFor();
    await page.evaluate(()=>document.getElementById('homeEnergyRefresh').click());
    await page.waitForFunction(()=>document.getElementById('homeEnergyStatus').textContent.includes('8/50'));
    await page.evaluate(()=>showSection('marketplaceSection'));
    await page.locator('#stShowSpecial').click();
    await expectBalance('1,200 ST');
    const reads=(await calls(page)).filter(c=>c.rpc==='scanborn_ascension_wallet');
    assert.ok(reads.length);
    for(const read of reads)assert.deepEqual(read.args,{p_expected_user:accountId});

    const dialog=page.locator('#stConfirm');
    assert.equal(await page.getAttribute('[data-st-size="stone"]','aria-pressed'),'true');
    await reviewMarketPack(page,'stone');
    await dialog.waitFor();
    await page.locator('#stCancel').click();
    await dialog.waitFor({state:'hidden'});
    await expectBalance('1,200 ST');
    await page.click('#stShowSupplies');
    await page.locator('#stBuyEnergy').click();
    await dialog.waitFor();
    assert.equal(await page.textContent('#stAccept'),'Spend 42 ST');
    assert.equal((await spends()).length,0);
    await page.locator('#stAccept').click();
    await expectBalance('1,158 ST');
    await page.waitForFunction(()=>document.getElementById('homeEnergyStatus').textContent.includes('50/50'));
    const orders=await spends();
    assert.equal(orders.length,1);
    const {p_request_id,...order}=orders[0].args;
    assert.match(p_request_id,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i);
    assert.deepEqual(order,{p_expected_user:accountId,p_expected_version:1,p_max_price:42});
    assert.match(await page.locator('#marketplaceSection .hunter-balance').textContent(),/73 HC/);
    assert.equal((await saved(page,[prefix+'monsterHunterEconomy']))[prefix+'monsterHunterEconomy'],'73');

    await page.locator('#stBuyEnergy').click();
    await page.locator('#stMessage').filter({hasText:'already full'}).waitFor();
    assert.equal((await spends()).length,1);
    await page.click('#stShowSpecial');
    await reviewMarketPack(page,'stone');
    await dialog.waitFor();
    await page.evaluate(async()=>{
      const confirmButton=document.getElementById('stAccept');
      await window.__fixtureAuth.signOut({scope:'local'});
      confirmButton.click();
    });
    await page.waitForURL(url=>url.pathname==='/account.html');
    assert.equal((await spends()).length,1,'A pending order must expire on sign-out');
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Seeker Tokens can refill one missing energy with just one ST",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,testBalance:1,initialEnergy:49});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.evaluate(()=>showSection('marketplaceSection'));
    assert.equal(await page.getAttribute('#stShowSupplies','aria-pressed'),'true');
    await page.locator('#stBuyEnergy').click();
    await page.locator('#stAccept').filter({hasText:'Spend 1 ST'}).click();
    await page.locator('#stBalance').filter({hasText:'0 ST'}).waitFor();
    assert.equal(await page.textContent('#stMessage'),'Scanner refilled for 1 ST.');
    assert.equal(await page.locator('#stBuyEnergy').isDisabled(),true);
  }finally{await context.close();}
});

test("Seeker Tokens earn, boost, apply and reset each style without touching account or guest currency",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,testBalance:2600});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.evaluate(()=>showSection('marketplaceSection','tokens'));
    await page.click('#stShowEarn');
    const claim=page.locator('[data-st-reward="weekly"]');
    await claim.click();
    await claim.filter({hasText:'Claimed'}).waitFor();
    assert.equal(await claim.isDisabled(),true);
    assert.equal(await page.textContent('#stBalance'),'2,625 ST');
    await page.click('#stShowTraining');
    for (const [sku,label,price] of [['boost30m','30 minutes',60],['boost','1 hour',100],
                                    ['boost3h','3 hours',250],['boost24h','24 hours',500]]) {
      await page.locator('[data-st-boost="'+sku+'"]').click();
      assert.equal(await page.textContent('#stPrompt'),'EXP Booster · '+label);
      assert.equal(await page.textContent('#stAccept'),'Spend '+price+' ST');
      assert.match(await page.textContent('#stExplanation'),/wild training/);
      await page.click('#stCancel');
    }
    await page.click('#stBuyBooster');
    await page.click('#stAccept');
    await page.locator('#stBoostLeft').filter({hasText:'59:'}).waitFor();
    assert.equal(await page.isDisabled('#stBuyBooster'),true);
    assert.equal(await page.locator('[data-st-boost]:disabled').count(),4);
    await page.click('#stShowStyles');
    for(const item of ['scanner_aurora','border_tide','arena_sky','banner_dawn']){
      const button=page.locator('[data-st-item="'+item+'"]');
      await button.click();
      if(item==='banner_dawn')assert.match(await page.textContent('#stExplanation'),/club/i);
      await page.click('#stAccept');
      await button.filter({hasText:'Equip'}).click();
      const slot=item.split('_')[0];
      await page.waitForFunction(({slot,item})=>document.documentElement.getAttribute('data-st-'+slot)===item,{slot,item});
      await button.filter({hasText:'Reset'}).click();
      await page.waitForFunction(slot=>!document.documentElement.hasAttribute('data-st-'+slot),slot);
    }
    assert.equal(await page.textContent('#stBalance'),'1,375 ST');
    assert.equal((await calls(page)).filter(c=>c.rpc==='scanborn_ascension_shop'&&c.args.p_action==='spend').length,5);
    assert.equal((await saved(page,[prefix+'monsterHunterEconomy']))[prefix+'monsterHunterEconomy'],'73');
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

for (const radiant of [false,true]) test("Krakenor guest reward on mobile · "+(radiant?"all Radiant with lost claim reply":"fresh profile"),async()=>{
  const {context,newPage,initial}=await fixtureContext({mobile:true,seekerTokens:true,guestKrakenor:true,loseClaimReply:radiant,roster:[{...monster,radiant}]});
  try{
    const page=await newPage();
    page.removeAllListeners('dialog');
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.locator('#homeRewardsHeading').click();
    await page.locator('#rewardKrakenor button').click();
    const panel=page.locator((radiant?'#homeRewardCentre':'#collectionProfile')+' .radiant-stone-panel[open]');
    await panel.waitFor();
    if(!radiant){
      assert.match(await page.locator('#collectionProfile [aria-selected=true]').innerText(),/Progression/i);
      assert.match(await panel.innerText(),/Market → Special/);
      assert.match(await panel.innerText(),/Permanent Radiant form.*\+3%.*\+5%/);
    }
    const claim=panel.getByRole('button',{name:'Claim guest Krakenor reward'});
    await claim.click();
    if(radiant){
      await panel.getByRole('status').filter({hasText:/can only be claimed once/}).waitFor();
      await claim.click();
    }
    await panel.getByRole('status').filter({hasText:'1 stone available'}).waitFor();
    assert.ok(!await claim.isVisible());
    assert.equal(await panel.getByRole('button',{name:'Use 1 Radiant Stone'}).isVisible(),!radiant);
    const requests=await calls(page);
    assert.ok(!requests.some(c=>c.rpc==='scanborn_use_radiant_stone'));
    const claims=requests.filter(c=>c.rpc==='scanborn_claim_krakenor_stone');
    assert.equal(claims.length,radiant?2:1);
    assert.equal(new Set(claims.map(c=>c.args.p_story.guest_ticket)).size,1);
    const local=await saved(page,['scanbornLostChartV1','monsterCollection',prefix+'scanbornLostChartV1']);
    assert.equal(local.scanbornLostChartV1,initial.scanbornLostChartV1);
    assert.equal(local.monsterCollection,guestCollection);
    assert.equal(local[prefix+'scanbornLostChartV1'],null);
  }finally{await context.close();}
});

test("Aureign displays its Mythical origin and maximum rarity with no Legendary path",async()=>{
  const roster=[{...monster,barcode:'MYTHICAL-mythaureign',familyId:'mythaureign',name:'Aureign',rarity:'Mythical'}];
  const {context,newPage}=await fixtureContext({mobile:true,seekerTokens:true,roster});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.evaluate(()=>showSection('collectionSection'));
    await page.locator('#collectionList .monster-card').first().getByRole('button',{name:'View details'}).click();
    const open=page.locator('#ascensionOpen');
    assert.match(await open.innerText(),/Max rarity/i);
    assert.doesNotMatch(await open.innerText(),/Guardian/);
    await open.click();
    const details=await page.locator('#ascensionDialog').innerText();
    assert.match(details,/Sovereign Feather/);
    assert.doesNotMatch(details,/Path to Legendary|Earn shards|Sign in|Guardian/);
  }finally{await context.close();}
});

test("Ascension spends shop-only shards once and recovers a lost promotion reply on mobile",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,ascension:true,lostAscension:true});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const open=async()=>{
      await page.evaluate(()=>showSection("collectionSection"));
      await page.locator("#collectionList .monster-card").first().getByRole("button",{name:"View details"}).click();
      await page.click("#ascensionOpen");
    };
    await open();
    await page.locator("#ascensionBalance").filter({hasText:/^0$/}).waitFor();
    assert.equal(await page.isDisabled("#ascensionReview"),true);
    await page.click("#ascensionShop");
    await page.locator('[data-st-family="shard"]').waitFor();
    assert.equal(await page.getAttribute('#stShowUpgrades','aria-pressed'),'true');
    assert.equal(await page.locator('[data-st-family="shard"] [data-st-size]').count(),7);
    await page.click('#stShowShards');
    assert.ok(await page.locator('#stShards').isVisible());
    assert.equal(await page.locator('[data-st-family="shard"]').isVisible(),false);
    await page.click('#stShardShop');
    assert.ok(await page.locator('[data-st-family="shard"] [data-st-size][aria-pressed="true"]').evaluate(b=>b===document.activeElement));
    assert.equal((await calls(page)).filter(c=>c.rpc==='scanborn_ascension_shop').length,0);
    for(const [id,amount] of [['shard10',10],['shard30',40],['shard60',100]]){
      await reviewMarketPack(page,id);
      await page.click('#stAccept');
      await page.locator('#stShardBalance').filter({hasText:amount+' owned'}).waitFor();
    }
    assert.equal(await page.textContent("#stBalance"),"400 ST");
    await open();
    await page.click('#ascensionReview');await page.click('#ascensionConfirm');
    await page.click('#ascensionContinue');
    await page.click('#ascensionOpen');
    await page.locator('#ascensionBalance').filter({hasText:/^90$/}).waitFor();
    assert.equal(await page.isDisabled('#ascensionReview'),true);
    const [member]=JSON.parse((await saved(page))[prefix+'monsterCollection']);
    assert.equal(member.rarity,'Uncommon');
    assert.equal(member.originalRarity,'Common');
    assert.equal(member.nickname,'Spark');
    assert.equal((await calls(page)).filter(c=>c.rpc==='scanborn_ascend').length,1);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Seeker Tokens retry a lost stone reply with the original confirmation and a single debit",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,loseTokenReply:true});
  try{
    const page=await newPage();
    await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.evaluate(()=>showSection('marketplaceSection'));
    await page.locator('#stShowSpecial').click();
    await reviewMarketPack(page,'stone');
    assert.equal(await page.locator('#stRemaining').textContent(),'1,200 ST → 200 ST');
    await page.locator('#stAccept').click();
    await page.locator('#stRetry').waitFor();
    assert.equal(await page.locator('[data-st-bundle="stone"]').isDisabled(),true);
    assert.equal(await page.locator('#stBuyEnergy').isDisabled(),true);
    assert.equal(await page.locator('#stBalance').textContent(),'— ST');
    await page.locator('#stRetry').click();
    await page.locator('#stMessage').filter({hasText:'Radiant Stone added'}).waitFor();
    assert.equal(await page.locator('#stBalance').textContent(),'200 ST');
    assert.equal(await page.locator('#stRetry').isVisible(),false);
    assert.equal(await page.locator('[data-st-bundle="stone"]').isDisabled(),true);
    assert.equal(await page.locator('#stBuyEnergy').isEnabled(),true);
    const requests=(await calls(page)).filter(c=>c.rpc==='scanborn_ascension_shop');
    assert.equal(requests.length,2);
    assert.deepEqual(requests[0].args,requests[1].args);
    await page.locator('#stHistory summary').click();
    assert.deepEqual(await page.locator('#stRows b').allTextContents(),['-1,000 ST','+1,200 ST']);
    assert.equal((await saved(page,[prefix+'monsterHunterEconomy']))[prefix+'monsterHunterEconomy'],'73');
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("scanner panel polling only runs on the visible scanner and refreshes on foreground return",async()=>{
  const {context,newPage}=await fixtureContext({scannerPanels:true});
  await context.addInitScript(()=>{
    const original=window.setInterval;
    window.setInterval=function(callback,delay,...args){
      if(callback.name==="refreshVisibleScannerPanels")window.__scannerPanelPoll=callback;
      return original.call(this,callback,delay,...args);
    };
  });
  try{
    const page=await newPage();await page.goto(origin+"/",{waitUntil:"domcontentloaded"});await waitForAccountGame(page);
    await page.waitForFunction(()=>typeof window.__scannerPanelPoll==="function"&&document.querySelector("#homeSection").style.display==="block");
    const rpcNames=["get_scanner_energy","scanner_weekly_challenge","verified_battle_weekly_progress"];
    const counts=async()=>{const rows=await calls(page);return rpcNames.map(rpc=>rows.filter(c=>c.name==="rpc"&&c.rpc===rpc).length);};
    const waitForCounts=expected=>page.waitForFunction(({rpcNames,expected})=>{
      const rows=JSON.parse(localStorage.getItem("__fixture_calls")||"[]");
      return rpcNames.every((rpc,i)=>rows.filter(c=>c.name==="rpc"&&c.rpc===rpc).length>=expected[i]);
    },{rpcNames,expected});
    assert.deepEqual(await counts(),[0,0,0]);
    await page.evaluate(()=>window.__scannerPanelPoll());
    assert.deepEqual(await counts(),[0,0,0]);
    await page.evaluate(()=>showSection("scannerSection"));
    await page.waitForFunction(()=>document.querySelector("#scannerEnergyStatus").textContent.includes("10/10"));
    await waitForCounts([1,1,1]);
    assert.deepEqual(await counts(),[1,1,1]);
    await page.evaluate(()=>window.__scannerPanelPoll());
    await waitForCounts([2,2,1]);
    assert.deepEqual(await counts(),[2,2,1]);
    await page.evaluate(()=>{
      Object.defineProperty(document,"hidden",{configurable:true,value:true});
      document.dispatchEvent(new Event("visibilitychange"));
      window.__scannerPanelPoll();
    });
    assert.deepEqual(await counts(),[2,2,1]);
    await page.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await waitForCounts([3,3,2]);
    assert.deepEqual(await counts(),[3,3,2]);
    await page.evaluate(()=>{showSection("homeSection");window.__scannerPanelPoll();});
    assert.deepEqual(await counts(),[3,3,2]);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("slow scanner entry reads are coalesced; a fresh weekly claim wins over a stale energy response",async()=>{
  const {context,newPage}=await fixtureContext({scannerPanels:true,claimableWeekly:true,holdScannerEnergy:true});
  await context.addInitScript(()=>{
    const original=window.setInterval;
    window.setInterval=function(callback,delay,...args){
      if(callback.name==="refreshVisibleScannerPanels")window.__scannerPanelPoll=callback;
      return original.call(this,callback,delay,...args);
    };
  });
  try {
    const page=await newPage();await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});await waitForAccountGame(page);
    await page.waitForFunction(()=>typeof window.__scannerPanelPoll==="function"&&document.querySelector("#homeSection").style.display==="block");
    await page.evaluate(()=>showSection("scannerSection"));
    await page.waitForFunction(()=>typeof window.__fixtureRelease_holdScannerEnergy==="function");
    const claim=page.getByRole("button",{name:"Claim +3 Energy",exact:true});
    await claim.waitFor({state:"visible"});
    const countEnergy=async()=>(await calls(page)).filter(c=>c.name==="rpc"&&c.rpc==="get_scanner_energy").length;
    assert.equal(await countEnergy(),1);
    await page.evaluate(()=>{for(let i=0;i<5;i++)window.__scannerPanelPoll();showSection("homeSection");showSection("scannerSection");});
    assert.equal(await countEnergy(),1);
    await claim.click();
    await page.waitForFunction(()=>document.getElementById("scannerEnergyStatus").textContent.includes("13/50"));
    assert.equal(await countEnergy(),2);
    assert.equal((await calls(page)).filter(c=>c.name==="rpc"&&c.rpc==="scanner_weekly_challenge"&&c.args.p_claim).length,1);
    await page.evaluate(async()=>{window.__fixtureRelease_holdScannerEnergy();await new Promise(resolve=>setTimeout(resolve,150));});
    assert.match(await page.locator("#scannerEnergyStatus").innerText(),/13\/50/);
    assert.equal(await claim.isVisible(),false);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("account startup uses one cloud module URL and one account-storage module URL",async()=>{
  const {context,newPage}=await fixtureContext();
  try{
    const page=await newPage(),requests=[];
    page.on("request",r=>requests.push(r.url()));
    await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
    await waitForAccountGame(page);
    await page.waitForFunction(()=>document.querySelector("#homeSection").style.display==="block");
    for(const name of ["cloud-save.mjs","account-storage.mjs"]){
      const matches=requests.filter(url=>new URL(url).pathname==="/"+name);
      assert.equal(matches.length,1,name+" must be shared by the game, Arena and save dependencies");
    }
    assert.equal(requests.filter(url=>url.includes("html5-qrcode@")).length,0,"Decoder is not downloaded for account Home");
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("scanner decoder loads only on entry, retries after failure, and never starts a camera after leaving during download",async()=>{
  const {context,newPage}=await fixtureContext();
  let requests=0,release;
  const gate=new Promise(resolve=>{release=resolve;});
  await context.route("**/html5-qrcode@*/html5-qrcode.min.js",async route=>{
    requests++;
    if(requests===1)return route.abort();
    await gate;
    return route.fulfill({status:200,contentType:"text/javascript",body:
      "window.Html5QrcodeSupportedFormats={EAN_13:0};window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){window.__fixtureCameraStopped=true;}async start(camera,config,onScan){window.__fixtureCameraStarts=(window.__fixtureCameraStarts||0)+1;window.__fixtureCameraStopped=false;window.__fixtureScan=onScan;}};"});
  });
  try{
    const page=await newPage();
    await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
    await waitForAccountGame(page);
    await page.waitForFunction(()=>document.querySelector("#homeSection").style.display==="block");
    assert.equal(requests,0);
    const failure=page.waitForEvent("requestfailed",{predicate:req=>req.url().includes("html5-qrcode@")});
    await page.evaluate(()=>showSection("scannerSection"));
    await failure;
    // Wait for the script's onerror handler to remove the failed element.
    await page.waitForFunction(()=>![...document.scripts].some(s=>s.src.includes("html5-qrcode@")));
    assert.equal(requests,1);
    const second=page.waitForRequest(req=>req.url().includes("html5-qrcode@"));
    await page.locator("#startButton").click();
    await second;
    assert.equal(requests,2);
    await page.evaluate(()=>showSection("homeSection"));
    assert.equal(await page.locator("#homeSection").isVisible(),true);
    assert.equal(await page.evaluate(()=>window.__fixtureCameraStarts||0),0);
    release();
    await page.waitForFunction(()=>typeof Html5Qrcode!=="undefined");
    await page.evaluate(()=>showSection("scannerSection"));
    await page.waitForFunction(()=>!document.querySelector("#startButton").disabled);
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>window.__fixtureCameraStarts===1);
    assert.equal(requests,2,"First successful decoder load is reused");
    await page.evaluate(()=>showSection("homeSection"));
    await page.waitForFunction(()=>window.__fixtureCameraStopped===true);
    await assertNoGuestWrites(page);
  }finally{release();await context.close();}
});

test("energy countdown is display-only, updates visibly and makes no extra RPCs",async()=>{
  const {context,newPage}=await fixtureContext({scannerPanels:true,energyCountdown:true});
  try{
    const page=await newPage();await page.goto(origin+"/",{waitUntil:"domcontentloaded"});await waitForAccountGame(page);
    await page.evaluate(()=>showSection("scannerSection"));
    const status=page.locator("#scannerEnergyStatus");
    await page.waitForFunction(()=>document.getElementById("scannerEnergyStatus").textContent.includes("3/10"));
    const first=await status.textContent();assert.match(first,/3\/10.*\+1 in 0m \d+s/);
    assert.equal(await page.locator("#scannerEnergyProgress").evaluate(el=>el.value),3);
    const energyCalls=async()=>(await calls(page)).filter(c=>c.name==="rpc"&&c.rpc==="get_scanner_energy").length;
    const count=await energyCalls();
    await page.waitForFunction(first=>document.getElementById("scannerEnergyStatus").textContent!==first,first);
    assert.match(await status.textContent(),/3\/10/);assert.equal(await energyCalls(),count);
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("interrupted cloud sync can retry from Save & Recovery without modifying guest progress", {timeout:45000}, async()=>{
 const {context,newPage}=await fixtureContext();
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById("accountSyncStatus").textContent==="Cloud saved");
  await page.evaluate(()=>localStorage.setItem("__fixture_mode","offline"));
  await page.evaluate(()=>window.showSection("collectionSection"));
  await page.locator("#collectionList .monster-card").first().getByRole("button",{name:"View details"}).click();
  await page.locator("#collectionProfile").getByRole("textbox",{name:"Scanborn nickname"}).fill("Saved on device");
  await page.locator("#collectionProfile").getByRole("button",{name:"SAVE NICKNAME"}).click();
  await page.waitForFunction(()=>document.getElementById("accountSyncStatus").textContent.includes("Cloud sync unavailable"));
  const state=await page.evaluate(prefix=>({
    local:JSON.parse(localStorage.getItem(prefix+"monsterCollection")),
    remote:JSON.parse(JSON.parse(localStorage.getItem("__fixture_remote")).payload.data.monsterCollection),
    checkpoint:JSON.parse(localStorage.getItem(prefix+"monsterHunterRecovery")),
    guestCheckpoint:localStorage.getItem("monsterHunterRecovery")
  }),prefix);
  assert.equal(state.local[0].nickname,"Saved on device");
  assert.notEqual(state.remote[0].nickname,"Saved on device");
  assert.equal(JSON.parse(state.checkpoint.data.monsterCollection)[0].nickname,"Saved on device");
  assert.equal(state.guestCheckpoint,null);
  await page.evaluate(()=>window.showSection("settingsSection"));
  assert.match(await page.locator("#recoveryCloudStatus").textContent(),/Cloud sync unavailable/);
  await page.evaluate(()=>localStorage.setItem("__fixture_mode","online"));
  await page.locator("#retryCloudSave").click();
  await page.waitForFunction(()=>document.getElementById("accountSyncStatus").textContent==="Cloud saved");
  assert.equal(await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem("__fixture_remote")).payload.data.monsterCollection)[0].nickname),"Saved on device");
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("Home energy check is explicit, coalesced, and reuses last confirmed scanner balance without background reads",async()=>{
 const {context,newPage}=await fixtureContext({scannerPanels:true,energyCountdown:true,holdScannerEnergy:true});
 try{
  const page=await newPage();await page.goto(origin+"/",{waitUntil:"domcontentloaded"});await waitForAccountGame(page);
  const button=page.locator("#homeEnergyRefresh"),status=page.locator("#homeEnergyStatus");
  await button.waitFor({state:"visible"});
  const countEnergy=async()=>(await calls(page)).filter(c=>c.name==="rpc"&&c.rpc==="get_scanner_energy").length;
  assert.equal(await countEnergy(),0);
  await button.click();
  await page.waitForFunction(()=>typeof window.__fixtureRelease_holdScannerEnergy==="function");
  assert.equal(await button.isDisabled(),true);
  await page.evaluate(()=>{document.getElementById("homeEnergyRefresh").click();document.dispatchEvent(new Event("visibilitychange"));});
  assert.equal(await countEnergy(),1);
  await page.evaluate(()=>window.__fixtureRelease_holdScannerEnergy());
  await page.waitForFunction(()=>document.getElementById("homeEnergyStatus").textContent.includes("3/10 at last check"));
  assert.match(await status.innerText(),/Next charge expected.*Verified/);
  await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
  assert.equal(await countEnergy(),1);
  await page.evaluate(()=>showSection("scannerSection"));
  await page.waitForFunction(()=>document.getElementById("scannerEnergyStatus").textContent.includes("3/10"));
  assert.equal(await countEnergy(),2);
  await page.evaluate(()=>showSection("homeSection"));
  assert.match(await status.innerText(),/3\/10 at last check/);
  assert.equal(await countEnergy(),2);
  await page.evaluate(()=>localStorage.setItem("__fixture_energy_fail","1"));
  await button.click();
  await page.waitForFunction(()=>document.getElementById("homeEnergyStatus").textContent.includes("Energy check failed"));
  assert.doesNotMatch(await status.innerText(),/3\/10/,"A failed read must not present the previous balance as current");
  assert.equal(await countEnergy(),3);
  await page.evaluate(()=>localStorage.removeItem("__fixture_energy_fail"));
  await button.click();
  await page.waitForFunction(()=>document.getElementById("homeEnergyStatus").textContent.includes("3/10 at last check"));
  assert.equal(await countEnergy(),4);
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("authenticated developer camera scan acknowledges capped material without real account writes or repeat rewards",async()=>{
 const {context,newPage}=await fixtureContext({developerAccess:true,scannerPanels:true,randomRewardSeed:37});
 const barcode="9900000000141";
 try{
  const page=await newPage();await page.goto(origin+"/?account=1&devtest=1",{waitUntil:"domcontentloaded"});await waitForAccountGame(page);
  await page.getByRole("link",{name:"EXIT DEVELOPER TEST",exact:true}).waitFor({state:"attached"});
  const before=await page.evaluate(()=>localStorage.getItem("__fixture_remote"));
  async function scan(){
    await page.evaluate(()=>showSection("scannerSection"));
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>typeof window.__fixtureScan==="function"&&document.getElementById("stopButton").hidden===false);
    await page.evaluate(async code=>{await window.__fixtureScan(code,{result:{format:{formatName:"EAN_13"}}});window.__fixtureScan=null;},barcode);
  }
  await scan();
  const reveal=page.locator("#scannerRevealDialog");
  await reveal.waitFor({state:"visible"});
  assert.ok(await reveal.locator(".scanborn-discovery-icon").isVisible(),"show the scanned material even in capped developer mode");
  assert.match(await reveal.locator("#monsterPanel p").first().innerText(),/RARE CRYSTAL/);
  await reveal.getByRole("button",{name:"Next",exact:true}).click();
  await page.locator("#scannerRewardTitle").getByText("Test discovery recorded",{exact:true}).waitFor();
  assert.match(await page.locator("#status").innerText(),/capped supplies remain at 9,999/);
  assert.match(await page.locator("#scannerRewardDetails").innerText(),/Already at test inventory cap: RARE CRYSTAL/);
  await scan();await page.locator("#scannerRewardTitle").getByText("Already scanned today",{exact:true}).waitFor();
  assert.equal(await reveal.isVisible(),false,"rejected scans do not open a discovery reveal");
  const rows=await calls(page);assert.equal(rows.filter(c=>c.name==="rpc"&&c.rpc==="register_daily_barcode_scan_v3").length,0);
  assert.equal(await page.evaluate(()=>localStorage.getItem("__fixture_remote")),before);
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});


test("scanner retry after cloud sync fails does not spend energy and still shows the full-screen encounter",async()=>{
 const physicalBarcode='5901234123464';
 const encounter={id:'55555555-aaaa-4555-8555-555555555555',barcode:'0299770000147',status:'pending'};
 const {context,newPage}=await fixtureContext({wildScan:true,wildPhysicalBarcode:physicalBarcode,wildEncounter:encounter});
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')||'[]').some(c=>c.name==='invoke'&&c.operation==='status'));
  await page.evaluate(()=>window.showSection('scannerSection'));
  await page.locator('#startButton').click();
  await page.waitForFunction(()=>typeof window.__fixtureScan==='function');
  await page.evaluate(()=>localStorage.setItem('__fixture_save_fail','1'));
  await page.evaluate(async barcode=>{await window.__fixtureScan(barcode,{result:{format:{formatName:'EAN_13'}}});},physicalBarcode);
  await page.locator('#scannerRewardTitle').getByText('Cloud sync not ready',{exact:true}).waitFor();
  assert.match(await page.locator('#scannerRewardDetails').innerText(),/No Scanner Energy was used/);
  assert.equal(await page.locator('#scannerRevealDialog').isVisible(),false);
  assert.equal((await calls(page)).filter(c=>c.name==='rpc'&&c.rpc==='register_daily_barcode_scan_v3').length,0);
  assert.equal(await page.evaluate(()=>window.__fixtureCameraStopped),true);
  await page.evaluate(()=>localStorage.removeItem('__fixture_save_fail'));
  await page.getByRole('button',{name:'Retry sync and scan',exact:true}).click();
  const reveal=page.locator('#scannerRevealDialog');await reveal.waitFor({state:'visible'});
  assert.equal((await calls(page)).filter(c=>c.name==='rpc'&&c.rpc==='register_daily_barcode_scan_v3').length,1);
  await reveal.getByRole('button',{name:'Next',exact:true}).click();
  await page.locator('#secureWildBattlePanel').getByText('Choose your squad before starting.',{exact:true}).waitFor();
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("a harmless cloud revision and JSON formatting change is reconciled automatically before a secure scan",async()=>{
 const physicalBarcode='5901234123464';
 const encounter={id:'55555555-aaaa-4555-8555-555555555555',barcode:'0299770000147',status:'pending'};
 const {context,newPage}=await fixtureContext({wildScan:true,wildPhysicalBarcode:physicalBarcode,wildEncounter:encounter});
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  await page.evaluate(()=>window.showSection('scannerSection'));
  await page.locator('#startButton').click();
  await page.waitForFunction(()=>typeof window.__fixtureScan==='function');
  const originalRevision=await page.evaluate(key=>{
   const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
   const base=JSON.parse(localStorage.getItem(key+'cloudBase'));
   if(remote.revision!==base.revision)throw Error('fixture not synchronized');
   // Revision changed, but its actual inventory/collection state stayed the same.
   const collection=JSON.parse(remote.payload.data.monsterCollection);
   remote.payload.data.monsterCollection=JSON.stringify(collection.map(m=>Object.fromEntries(Object.entries(m).reverse())),null,2);
   remote.revision++;localStorage.setItem('__fixture_remote',JSON.stringify(remote));
   // Legitimate device-side progress after the shared baseline.
   localStorage.setItem(key+'monsterHunterEconomy','37');
   return remote.revision;
  },prefix);
  await page.evaluate(async barcode=>{await window.__fixtureScan(barcode,{result:{format:{formatName:'EAN_13'}}});},physicalBarcode);
  const reveal=page.locator('#scannerRevealDialog');await reveal.waitFor({state:'visible'});
  assert.equal((await calls(page)).filter(c=>c.name==='rpc'&&c.rpc==='register_daily_barcode_scan_v3').length,1);
  const remote=await page.evaluate(()=>JSON.parse(localStorage.getItem('__fixture_remote')));
  assert.equal(remote.revision,originalRevision+1);
  assert.equal(remote.payload.data.monsterHunterEconomy,'37');
  assert.equal(await page.locator('#useCloudSave').isVisible(),false);
  assert.equal(await page.locator('#useDeviceSave').isVisible(),false);
  await reveal.getByRole('button',{name:'Next',exact:true}).click();
  await page.locator('#secureWildBattlePanel').getByText('Choose your squad before starting.',{exact:true}).waitFor();
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("genuinely different gameplay saves are shown side by side in Save & Recovery without overwriting either",async()=>{
 const {context,newPage}=await fixtureContext();
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  const revision=await page.evaluate(key=>{
   const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
   remote.payload.data.monsterHunterEconomy='50';remote.revision++;
   localStorage.setItem('__fixture_remote',JSON.stringify(remote));
   localStorage.setItem(key+'monsterHunterEconomy','37');
   window.showSection('settingsSection');
   return remote.revision;
  },prefix);
  await page.locator('#retryCloudSave').click();
  await page.locator('#recoverySaveComparison').waitFor({state:'visible'});
  assert.match(await page.locator('#recoveryDeviceSummary').innerText(),/37 HC/);
  assert.match(await page.locator('#recoveryRemoteSummary').innerText(),/50 HC/);
  assert.equal(await page.locator('#recoveryUseCloud').isVisible(),true);
  assert.equal(await page.locator('#recoveryUseDevice').isVisible(),true);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key+'monsterHunterEconomy'),prefix),'37');
  const remote=await page.evaluate(()=>JSON.parse(localStorage.getItem('__fixture_remote')));
  assert.equal(remote.payload.data.monsterHunterEconomy,'50');
  assert.equal(remote.revision,revision);
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("newer cloud-only progress refreshes automatically at an idle mobile screen on reconnect",async()=>{
 const {context,newPage}=await fixtureContext();
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  await page.evaluate(()=>{
    window.showSection('homeSection');
    const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
    remote.payload.data.monsterHunterEconomy='73';remote.revision++;
    localStorage.setItem('__fixture_remote',JSON.stringify(remote));
    window.dispatchEvent(new Event('online'));
  });
  await page.waitForFunction(key=>localStorage.getItem(key+'monsterHunterEconomy')==='73'&&!!localStorage.getItem(key+'cloudConflictBackup'),prefix);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  assert.equal(await page.locator('#useCloudSave').isVisible(),false);
  assert.equal(await page.locator('#useDeviceSave').isVisible(),false);
  assert.match(await page.locator('.hunter-balance').first().innerText(),/73 HC/);
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test('secure random encounter settles once and automatically restores progress after closing before loading rewards', async () => {
 const physicalBarcode='5901234123464';
 const encounter={id:'77777777-aaaa-4777-8777-777777777777',barcode:'0299770000147',status:'pending'};
 const battle={status:'won',turn_number:7,state:{
  phase:'complete',playerSpecies:'Emberfang',enemySpecies:'Tideclaw',
  playerCombat:{species:'Emberfang',familyId:'fire',level:9,rarity:'Common',moves:[],role:'attacker'},
  enemyCombat:{species:'Tideclaw',familyId:'water',level:9,rarity:'Common'},
  playerHP:35,playerMaxHP:100,enemyHP:0,enemyMaxHP:100,playerSignal:10,enemySignal:20,
  activeSquadIndex:0,squad:[{species:'Emberfang',hp:35,maxHP:100}],battleItemStock:{},overload:{charge:0,used:false}
 }};
 const {context,newPage}=await fixtureContext({wildScan:true,wildPhysicalBarcode:physicalBarcode,wildEncounter:encounter,wildBattle:battle,wildSettlement:{xp:12,loseResponse:true}});
 try{
  const page=await newPage();page.setDefaultTimeout(15000);
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().enabled),true);
  await page.locator('#mainGameNav').getByRole('button',{name:'MORE',exact:true}).click();
  await page.waitForFunction(()=>window.ScanbornMusic.status().playing==='home');
  await page.evaluate(()=>window.showSection('scannerSection'));await page.waitForFunction(()=>window.ScanbornMusic.status().playing==='scanner');await page.locator('#startButton').click();
  await page.waitForFunction(()=>typeof window.__fixtureScan==='function');
  await page.evaluate(async barcode=>{await window.__fixtureScan(barcode,{result:{format:{formatName:'EAN_13'}}});},physicalBarcode);
  const reveal=page.locator('#scannerRevealDialog');await reveal.waitFor({state:'visible'});
  await page.waitForFunction(()=>window.ScanbornMusic.status().playing==='wild');
  const before=JSON.parse((await saved(page,[prefix+'monsterDiscoveryExpansion']))[prefix+'monsterDiscoveryExpansion']||'{}');
  assert.equal(before.scanOrigins?.[encounter.barcode],undefined,'pending secure encounter must not diverge from the cloud baseline');
  await reveal.getByRole('button',{name:'Next',exact:true}).click();
  const panel=page.locator('#secureWildBattlePanel');
  await panel.getByText('Battle complete. Secure reward settlement is pending.',{exact:true}).waitFor();
  await panel.getByRole('button',{name:'Retry settlement'}).click();
  await panel.getByText('Connection interrupted. Refresh battle before retrying.',{exact:true}).waitFor();
  await page.close();
  const reopened=await newPage();reopened.setDefaultTimeout(15000);
  await reopened.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(reopened);
  await reopened.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  const after=await saved(reopened,[prefix+'monsterCollection',prefix+'monsterDiscoveryExpansion']);
  assert.equal(JSON.parse(after[prefix+'monsterCollection'])[0].xp,monster.xp+12);
  const expansion=JSON.parse(after[prefix+'monsterDiscoveryExpansion']);
  assert.equal(expansion.scanOrigins[encounter.barcode],physicalBarcode);
  assert.deepEqual(expansion.resolvedWildEncounters,[encounter.barcode]);
  assert.equal((await calls(reopened)).filter(c=>c.name==='invoke'&&c.operation==='settle').length,1);
  assert.equal(await reopened.evaluate(()=>window.ScanbornMusic.status().enabled),true);
  await reopened.evaluate(()=>window.showSection('scannerSection'));await reopened.locator('#startButton').click();
  await reopened.waitForFunction(()=>window.ScanbornMusic.status().playing==='scanner');
  await reopened.waitForFunction(()=>typeof window.__fixtureScan==='function');
  await reopened.evaluate(async barcode=>{await window.__fixtureScan(barcode,{result:{format:{formatName:'EAN_13'}}});},physicalBarcode);
  await reopened.locator('#scannerRewardTitle').getByText('Already scanned today',{exact:true}).waitFor();
  assert.equal(await reopened.locator('#useCloudSave').isVisible(),false);
  assert.equal(await reopened.locator('#useDeviceSave').isVisible(),false);
  await assertNoGuestWrites(reopened);
 }finally{await context.close();}
});


test('native final action keeps battlefield position and rigs until result motion finishes', async () => {
  // Inject a test-only knockout trigger into the real app's existing closure.
  // No production debug API or live-account actions are introduced.
  const {context,newPage}=await fixtureContext({seekerProfile:{name:'Final motion fixture',favourite:''}});
  try {
    const page=await newPage();
    page.setDefaultTimeout(15000);
    await page.route(/\/script\.js(?:\?|$)/,async route=>{
      const code=await readFile(new URL('../script.js',import.meta.url),'utf8');
      const marker='function openGameStart() {';
      assert.ok(code.includes(marker));
      await route.fulfill({contentType:'text/javascript',body:code.replace(marker,
        'window.__fixtureFinalKO=()=>{currentBattle.enemyHP=0;updateBattleHealth();finishBattle(true,"Fixture victory");};\n'+marker)});
    });
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.evaluate(()=>window.showSection('battleSection'));
    await page.locator('#arenaModeButton').click();
    await page.locator('#battleMonsterSelect').getByRole('button',{name:'SELECT SCANBORN',exact:true}).click();
    await page.getByRole('button',{name:/^START BATTLE WITH /}).click();
    await page.locator('#battleArena .battle-stage-3d').waitFor();
    await page.evaluate(()=>{
      const stage=document.querySelector('#battleArena .battle-stage-3d');
      window.__finalStageTop=stage.getBoundingClientRect().top;
      window.__finalEnemyRig=document.querySelector('#enemyBattleMonster .battle-artwork');
      window.__fixtureFinalKO();
    });
    const check=()=>page.evaluate(()=>{
      const stage=document.querySelector('#battleArena .battle-stage-3d');
      return Math.abs(stage.getBoundingClientRect().top-window.__finalStageTop)<1&&
        window.__finalEnemyRig===document.querySelector('#enemyBattleMonster .battle-artwork')&&
        !document.getElementById('overloadPanel').hidden&&!document.getElementById('fieldMenu').hidden&&
        !document.getElementById('turnTactics').hidden&&document.getElementById('battleUtility').inert;
    });
    assert.ok(await check(),'Final hit must not collapse the upper controls');
    assert.equal(await page.locator('#battleResult').isVisible(),false);
    await page.waitForTimeout(2300);
    assert.ok(await check(),'Defeat motion must keep its original stage and enemy artwork');
    assert.equal(await page.locator('#battleResult').isVisible(),false);
    await page.locator('#battleResult').waitFor({state:'visible'});
    assert.ok(await check(),'Completed result must retain the upper battlefield position');
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test('Signed-in club visits share the account, keep invite codes private and support discovery without leaving',async()=>{
  const joinedAt='2026-12-01T10:00:00Z';
  const members=[
    {id:'m1',name:'Sora',leader:true,you:false,count:7,style:'collectors',favourite:'Tideclaw',joinedAt},
    {id:'m2',name:'Vale',leader:false,you:true,count:3,style:'social',favourite:'Stormvex',joinedAt}
  ];
  const club={id:'hall',name:'Starfall Seekers',publicName:'Wave Raiders A73E',count:2,capacity:30,emblem:'wave',style:'raids',language:'en',hours:'18',mode:'open'};
  const legacy={name:club.name,inviteCode:'TESTCODE',members,count:10,goal:20,endsAt:new Date(Date.now()+86400000).toISOString(),activity:[]};
  const state={club,members,requests:[],announcement:'goal',poll:null,
    messages:[{id:'post',author:'m1',phrase:'welcome',createdAt:new Date().toISOString(),target:'m2',reactions:{heart:1}}]};
  const listings={club:null,directory:[{...club,name:'Sun Collectors 7319',emblem:'sun',style:'collectors',request:'none'}],more:false};
  const {context,newPage}=await fixtureContext({clubVisit:{state,legacy,listings}});
  try{
    const page=await newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const root=page.locator('#hunterClubsSection');
    const tap=name=>root.getByRole('button',{name,exact:true}).click();
    await root.getByText('@Vale',{exact:true}).waitFor();
    assert.equal(await root.locator('#hunterClubCode').isVisible(),false);
    await tap('Hunts');
    await root.getByText('Shared boss health: 410 / 600').waitFor();
    await tap('Club');
    await tap('Browse clubs');
    await root.getByText('Sun Collectors 7319').waitFor();
    assert.equal(await root.getByRole('button',{name:/^Join/}).count(),0);
    assert.equal(await root.locator('#hunterClubCode').isVisible(),false);
    await tap('‹ Back to my club');
    assert.equal(await root.locator('#hunterClubCode').inputValue(),'TESTCODE');
    const hub=(await calls(page)).filter(c=>c.rpc==='scanborn_club_hub');
    assert.ok(hub.every(c=>c.args.p_expected===accountId));
    assert.deepEqual(hub.find(c=>c.args.p_action==='browse').args.p_payload,{club:'hall'});
    assert.deepEqual(errors,[]);
    await assertNoGuestWrites(page);
  }finally{await context.close()}
});

test('Club HQ is opt-in, shows verified visitors and exits cleanly on revoked access', {timeout:45000},async()=>{
  const joinedAt='2026-12-01T10:00:00Z';
  const members=[
    {id:'m1',name:'Sora',leader:true,you:false,count:7,style:'collectors',favourite:'Tideclaw',joinedAt},
    {id:'m2',name:'Vale',leader:false,you:true,count:3,style:'social',favourite:'Stormvex',joinedAt},
    {id:'m3',name:'Ivy',leader:false,you:false,count:2,style:'casual',favourite:'Emberfang',joinedAt}
  ];
  const club={id:'hall',name:'Starfall Seekers',count:3,capacity:30,emblem:'wave',style:'raids',language:'en',hours:'18',mode:'open'};
  const legacy={name:club.name,inviteCode:'TESTCODE',members,count:12,goal:20,endsAt:new Date(Date.now()+86400000).toISOString(),activity:[]};
  const state={club,members,requests:[],messages:[],announcement:'goal',poll:null};
  const {context,newPage}=await fixtureContext({clubVisit:{state,legacy}});
  const visits=[],errors=[];
  let denied=false;
  try{
    const page=await newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.exposeFunction('visitFixture',p=>{
      visits.push(p);
      if(denied)return {error:{code:'42501'}};
      if(p.p_action==='leave')return {data:{players:[]}};
      return {data:{players:members.map((m,i)=>({...m,x:m.you?p.p_x:i===0?14:21,y:m.you?p.p_y:i===0?18:17,facing:m.you?p.p_facing:'down',emote:m.you?p.p_emote:null}))}};
    });
    await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const hq=page.locator('#clubHQ'),button=name=>page.getByRole('button',{name,exact:true});
    const enter=async()=>{
      await button('Enter Club HQ').click();
      await hq.getByText('3 here',{exact:true}).waitFor();
    };
    await button('Enter Club HQ').waitFor();
    const before=await saved(page);
    assert.equal(visits.length,0);
    await enter();
    assert.equal(visits[0].p_action,'enter');
    assert.equal(visits[0].p_expected,accountId);
    assert.ok(!((await hq.innerText()).includes('TESTCODE')));
    await button('Wave').click();
    await hq.getByText(/Wave sent/).waitFor();
    assert.equal(visits.at(-1).p_emote,'wave');
    // Continuous steering along the long east path must share a position
    // before the visitor stops walking, even on low frame-rate phones.
    await page.keyboard.down('ArrowRight');
    try{
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')).some(
        x=>x.rpc==='scanborn_club_hq'&&x.args.p_action==='sync'&&x.args.p_x>14&&x.args.p_x<30));
    }finally{await page.keyboard.up('ArrowRight')}
    await button('Seekers here').click();
    await button('View Sora').click();
    await hq.getByText('Tideclaw').waitFor();
    await button('Close panel').click();
    await page.setViewportSize({width:320,height:568});
    await button('HQ map').click();
    assert.equal(await hq.locator('.hq-locations button').count(),9);
    assert.ok(await hq.evaluate(d=>d.clientWidth>=d.scrollWidth&&d.clientHeight>=d.scrollHeight));
    await button('Walk to Raid Portal').click();
    await hq.getByRole('heading',{name:'Raid Portal'}).waitFor({timeout:14000});
    await button('View boss hunt').click();
    await page.getByText('Shared boss health: 410 / 600').waitFor();
    assert.equal(await hq.count(),0);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('__fixture_calls')).some(x=>x.rpc==='scanborn_club_hq'&&x.args.p_action==='leave'));
    assert.ok(visits.some(v=>v.p_x===27&&v.p_y===10));
    assert.ok(visits.every((p,i)=>p.p_seq===i&&p.p_session===visits[0].p_session));
    await button('Board').click();await enter();
    assert.notEqual(visits.at(-1).p_session,visits[0].p_session);
    denied=true;await button('Ready').click();
    await page.getByText(/Club access could not be verified/).waitFor();
    assert.equal(await hq.count(),0);
    assert.equal(await page.locator('#hunterClubCode').inputValue(),'');
    assert.deepEqual(await saved(page),before);
    assert.deepEqual(errors,[]);
    await assertNoGuestWrites(page);
  }finally{await context.close()}
});

test('Club progress shows collective missions, island upgrades and weekly records without entering HQ or writing saves', {timeout:45000},async()=>{
  const joinedAt='2026-12-01T10:00:00Z',endsAt=new Date(Date.now()+86400000).toISOString();
  const members=[
    {id:'m1',name:'Sora',leader:true,you:false,count:9,style:'collectors',favourite:'Tideclaw',joinedAt},
    {id:'m2',name:'Vale',leader:false,you:true,count:3,style:'social',favourite:'Stormvex',joinedAt}
  ];
  const club={id:'hall',name:'Starfall Seekers',count:2,capacity:30,emblem:'wave',style:'raids',language:'en',hours:'18',mode:'open'};
  const legacy={name:club.name,inviteCode:'TESTCODE',members,count:12,goal:10,endsAt,activity:[]};
  const progress={level:5,xp:288,weekXp:88,scans:12,damage:190,endsAt,weeks:2,goals:2,wins:1,bestScans:25,
    history:[{endsAt:new Date(Date.parse(endsAt)-7*86400000).toISOString(),scans:25,damage:600,xp:200}],
    missions:[['scans',3,10,true],['scans',10,20,true],['scans',25,20,false],['damage',180,15,true],['damage',600,25,false]]
      .map(([kind,target,bonus,complete])=>({kind,target,bonus,complete}))};
  const state={club,members,requests:[],messages:[],announcement:null,poll:null,progress};
  const {context,newPage}=await fixtureContext({clubVisit:{state,legacy}});
  const errors=[],visits=[];
  try{
    const page=await newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.exposeFunction('visitFixture',p=>{
      visits.push(p);
      return {data:{players:members.map((m,i)=>({...m,x:m.you?p.p_x:21,y:m.you?p.p_y:17,facing:'down'}))}};
    });
    await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const button=name=>page.getByRole('button',{name,exact:true}),panel=page.locator('.cp-page');
    await button('Club progress').waitFor();
    const before=await saved(page);
    await button('Club progress').click();
    assert.equal(await panel.locator('.cp-done').count(),3);
    assert.match(await panel.innerText(),/12 scanned · 3 from you/);
    assert.match(await panel.innerText(),/Scan a barcode that rewards a Scanborn/);
    assert.match(await panel.innerText(),/410 damage to go/);
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:width===320?568:844});
      for(const tab of ['Missions','Records','Upgrades']){
        await button(tab).click();
        assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.getBoundingClientRect().right<=window.innerWidth));
        if(tab==='Records')assert.match(await panel.innerText(),/Abyssalord defeated/);
      }
    }
    assert.equal(await panel.locator('.cp-trail button').count(),9);
    assert.equal(await panel.getByText('Harbour lights',{exact:true}).count(),2);
    assert.equal(await button('Enter HQ and visit').count(),0);
    await button('Level 10 · Crown fountain').click();
    assert.ok(await button('Next upgrade').isDisabled());
    await button('Level 2 · Plaza inlay').click();
    assert.ok(await button('Previous upgrade').isDisabled());
    await button('Next upgrade').click();
    await button('Previous upgrade').click();
    await page.waitForFunction(()=>document.querySelector('.cp-art')?.getContext('2d').getImageData(12,10,1,1).data[3]>0);
    assert.equal(visits.length,0);
    await button('Enter HQ and visit').click();
    const hq=page.locator('#clubHQ');
    await hq.getByRole('heading',{name:'Club Plaza'}).waitFor({timeout:12000});
    await hq.getByText(/Plaza inlay unlocked/).waitFor();
    assert.equal(visits[0].p_action,'enter');
    await button('Weekly missions').click();
    await button('View boss hunt').click();
    await page.getByText('Shared boss health: 410 / 600').waitFor();
    await button('Club progress').click();
    await page.evaluate(()=>{
      const p=window.__sessionFixture.clubVisit.state.progress;
      p.level=10;p.xp=1200;p.scans=25;p.damage=600;p.weekXp=200;
      p.missions.forEach(m=>m.complete=true);
    });
    await page.locator('#hunterClubRefresh').click();
    await panel.getByText('All nine HQ upgrades unlocked').waitFor();
    assert.match(await page.locator('#clubFeedback').innerText(),/Club level 10 reached! Crown fountain/);
    assert.equal(await panel.locator('.cp-done').count(),5);
    await button('Board').click();
    await page.getByText('All missions complete',{exact:false}).waitFor();
    await page.evaluate(()=>delete window.__sessionFixture.clubVisit.state.progress);
    await page.locator('#hunterClubRefresh').click();
    await button('Club progress').waitFor({state:'detached'});
    await button('Enter Club HQ').waitFor();
    assert.deepEqual(await saved(page),before);
    assert.deepEqual(errors,[]);
    await assertNoGuestWrites(page);
  }finally{await context.close()}
});

test('Boss hunt plays a solo Seeker defeat once after a confirmed knockout', {timeout:30000},async()=>{
  const joinedAt='2026-12-01T10:00:00Z',endsAt='2026-12-28T00:00:00Z';
  const members=[{id:'m1',name:'Vale',leader:true,you:true,count:3,style:'social',favourite:'Stormvex',joinedAt}];
  const club={id:'hall',name:'Starfall Seekers',count:1,capacity:30,emblem:'wave',style:'raids',language:'en',hours:'18',mode:'open'};
  const legacy={name:club.name,inviteCode:'TESTCODE',members,count:3,goal:10,endsAt,activity:[]};
  const state={club,members,requests:[],messages:[],announcement:null,poll:null};
  const seekerProfile={name:'Vale',avatarV4:{version:1,choices:{sex:0,hair:3,hairColor:2,jacket:1}}};
  const {context,newPage}=await fixtureContext({clubVisit:{state,legacy},seekerProfile});
  const fight={bossHealth:410,bossMaxHealth:600,yourDamage:85,endsAt,nextAttemptAt:endsAt,
    attempt:{id:'daily',health:6,turns:4,charge:1,damage:85,lastDamage:18}};
  const turns=[],errors=[];
  try{
    const page=await newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.exposeFunction('clubBossFixture',p=>{
      if(p.p_action==='move'){
        turns.push(p);
        fight.bossHealth-=18;fight.yourDamage+=18;
        Object.assign(fight.attempt,{health:0,turns:5,damage:103});
      }
      return {data:fight,error:null};
    });
    await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    await page.getByRole('button',{name:'Hunts',exact:true}).click();
    const attack=page.locator('#clubBossAttack');
    await attack.click();
    assert.equal(await page.locator('#pair-end').count(),0);
    await page.locator('canvas#pair-end[data-outcome="lost"][data-rival="false"]').waitFor({timeout:9000});
    assert.ok(await attack.isDisabled());
    await page.locator('#clubBossStatus').getByText(/Today’s battle is complete/).waitFor({timeout:9000});
    assert.equal(await page.locator('#pair-end').count(),0);
    await page.locator('#clubBossRefresh').click();
    await page.getByText('Shared boss health: 392 / 600').waitFor();
    assert.equal(await page.locator('#pair-end').count(),0);
    assert.equal(turns.length,1);
    assert.equal(turns[0].p_expected_turn,4);
    assert.deepEqual(errors,[]);
    await assertNoGuestWrites(page);
  }finally{await context.close()}
});

test('Weekend raid shares turns, recovers a lost response and keeps practice separate from the live club', {timeout:45000},async()=>{
  const joinedAt='2026-12-01T10:00:00Z',endsAt='2026-12-28T00:00:00Z';
  const members=[
    {id:'m1',name:'Sora',leader:true,you:false,count:9,style:'collectors',favourite:'Tideclaw',joinedAt},
    {id:'m2',name:'Vale',leader:false,you:true,count:3,style:'social',favourite:'Stormvex',joinedAt}
  ];
  const club={id:'hall',name:'Starfall Seekers',count:2,capacity:30,emblem:'wave',style:'raids',language:'en',hours:'18',mode:'open'};
  const legacy={name:club.name,inviteCode:'TESTCODE',members,count:12,goal:10,endsAt,activity:[]};
  const state={club,members,requests:[],messages:[],announcement:null,poll:null};
  const {context,newPage}=await fixtureContext({clubVisit:{state,legacy}});
  const errors=[],events=[];
  let denied=false,disconnected=false;
  const fight={event:'2026-12-25',startsAt:'2026-12-25T00:00:00Z',endsAt,nextAt:'2027-01-01T00:00:00Z',
    now:'2026-12-26T08:00:00Z',open:true,locked:false,maxHp:113334,hp:109534,phase:1,weak:'aqua',
    rally:3,ward:0,participants:1,applied:false,hit:0,taken:0,
    me:{step:0,attempt:1,turn:1,health:100,charge:0,damage:0,support:0},
    members:[{id:'m1',name:'Sora',you:false,damage:3800,support:1,step:2,lastMove:'rally'}],
    history:[{event:'2026-12-18',won:true,damage:47600,support:7,step:19}]};
  try{
    const page=await newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.exposeFunction('raidFixture',p=>{
      events.push(p);
      if(denied)return {error:{code:'42501'}};
      if(p.p_action==='read')return {data:fight};
      if(p.p_step!==fight.me.step||p.p_event!==fight.event)return {data:fight};
      const ward=p.p_move==='ward',hit=ward?0:5300;
      fight.hp-=hit;
      if(ward){fight.ward+=3;fight.me.support++}
      else{fight.ward--;fight.rally--;fight.me.damage+=hit}
      fight.me.step++;fight.me.turn++;fight.me.charge++;fight.participants=2;
      fight.members=[{id:'m2',name:'Vale',you:true,...fight.me,lastMove:p.p_move},fight.members.at(-1)];
      if(disconnected)return {error:{code:'network'}};
      return {data:{...fight,applied:true,hit}};
    });
    await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
    await waitForAccountGame(page);
    const btn=name=>page.getByRole('button',{name,exact:true}),raid=page.locator('#clubRaid');
    await btn('Open weekend raid').waitFor();
    const before=await saved(page);
    assert.equal(events.length,0);
    await btn('Open weekend raid').click();
    await btn('Aqua').waitFor();
    assert.equal(events[0].p_expected,accountId);
    assert.equal(events[0].p_action,'read');
    assert.equal(events[0].p_club,club.id);
    assert.ok(await btn('Surge').isDisabled());
    assert.equal(await raid.locator('canvas').count(),1);
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:width===320?568:844});
      for(const tab of ['Team','Honours','Guide','Battle']){
        await btn(tab).click();
        assert.ok(await raid.locator('.cr-content').evaluate(el=>el.scrollWidth<=el.clientWidth));
        if(tab==='Battle')assert.ok(await btn('Surge').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
        if(tab==='Team')assert.match(await raid.innerText(),/Sora/);
        if(tab==='Honours')assert.match(await raid.innerText(),/47,600 damage/);
      }
    }
    await btn('Ward').click();
    await raid.getByText('Ward ×3',{exact:true}).waitFor();
    assert.equal(events.find(e=>e.p_action==='move').p_step,0);
    disconnected=true;
    await btn('Aqua').click();
    await btn('Reconnect').waitFor();
    assert.equal(await raid.getByText('Sora').count(),0);
    disconnected=false;
    await btn('Reconnect').click();
    await raid.getByText(/104,234 \/ 113,334/).waitFor();
    assert.equal(events.filter(e=>e.p_action==='move').length,2);
    assert.ok(await btn('Surge').isEnabled());
    fight.hp=0;fight.weak='frost';fight.phase=3;
    await btn('Refresh raid').click();
    const reaction=raid.locator('canvas#pair-end[data-outcome="won"][data-rival="false"]');
    await reaction.waitFor({timeout:9000});
    assert.ok(await reaction.evaluate(el=>document.elementFromPoint(innerWidth/2,innerHeight/2)===el));
    assert.equal(await raid.getByText('Lavathan defeated!',{exact:true}).isVisible(),false);
    await raid.getByText('Lavathan defeated!',{exact:true}).waitFor({timeout:9000});
    assert.equal(await page.locator('#pair-end').count(),0);
    await btn('View honours').click();
    assert.match(await raid.innerText(),/2 \/ 4/);
    await btn('Leave raid').click();
    fight.hp=5500;fight.open=false;
    await btn('Hunts').click();
    await btn('Open weekend raid').click();
    await btn('Practice fight').click();
    await btn('Aqua').click();
    await raid.getByText(/14,200 \/ 18,000/).waitFor();
    assert.equal(events.filter(e=>e.p_action==='move').length,2);
    await btn('End practice').click();
    await raid.getByText(/5,500 \/ 113,334/).waitFor();
    denied=true;
    await btn('Refresh raid').click();
    await page.getByText(/Club access could not be verified/).waitFor();
    assert.equal(await raid.count(),0);
    assert.equal(await page.locator('#hunterClubCode').inputValue(),'');
    assert.deepEqual(await saved(page),before);
    assert.deepEqual(errors,[]);
    await assertNoGuestWrites(page);
  }finally{await context.close()}
});

test('Club Cup uses saved squads, resumes a lost turn and returns from the Arena to trophies', {timeout:90000},async()=>{
  const {withCup}=await import('./cup-fixture.mjs');
  await withCup(async({a,b,cup,at,hub,club})=>{
    const {context,newPage}=await fixtureContext({clubVisit:{state:await hub(a),legacy:await club(a,'read')}});
    const page=await newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const week='2026-12-28';
    const gate='Open Club Cup';
    await cup(b,'enter',{week,ids:['moss']});
    const btn=name=>page.getByRole('button',{name,exact:true});
    const panel=page.locator('#clubCup');
    let lost=true,denied=false,steps=0;
    await page.exposeFunction('cupFixture',async p=>{
      if(denied)return {error:{code:'42501'}};
      assert.equal(p.p_expected,accountId);
      const data=await cup(a,p.p_action,p.p_arg,p.p_club);
      if(p.p_action==='move'){
        steps++;
        if(lost){lost=false;return {error:{code:'network'}}}
      }
      return {data};
    });
    try{
      await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
      await waitForAccountGame(page);
      await btn(gate).click();
      await btn('Choose your squad').click();
      await panel.getByRole('button',{name:/Emberfang/}).click();
      await panel.getByRole('button',{name:/Tideclaw/}).click();
      await btn('Review squad').click();
      await btn('Register squad').click();
      await btn('Challenge Sora').waitFor();
      for(const width of [320,390,430]){
        await page.setViewportSize({width,height:width===320?568:844});
        for(const tab of ['Draw','Ranks','Trophies','Cup']){
          await panel.getByRole('button',{name:tab,exact:true}).click();
          assert.ok(await panel.locator('.cc-body').evaluate(el=>el.scrollWidth<=el.clientWidth));
        }
      }
      await btn('Challenge Sora').click();
      await btn('Pause').click();
      await btn('Resume battle').click();
      await page.locator('#attackButton').click();
      await btn('Reconnect').click();
      await btn('Challenge Sora').waitFor();
      assert.equal(steps,1);
      assert.equal((await cup(a)).history.length,1);
      at('2026-12-30T11:00:00Z');
      await btn('Refresh tournament').click();
      await panel.getByRole('button',{name:'Draw',exact:true}).click();
      await btn('Play tournament match').click();
      await btn('Pause').click();
      await btn('Resume battle').waitFor();
      await panel.getByRole('button',{name:'Draw',exact:true}).click();
      await btn('Resume battle').click();
      await page.locator('#attackButton').click();
      await btn('Return to Cup').click({timeout:24000});
      await panel.getByText('Victory',{exact:true}).waitFor();
      assert.equal(steps,2);
      at('2026-12-31T11:00:00Z');
      await btn('Refresh tournament').click();
      await panel.getByText('Winner',{exact:true}).waitFor();
      await btn('Trophies').click();
      assert.match(await panel.innerText(),/Vale/);
      await btn('Ranks').click();
      await btn('All time').click();
      assert.match(await panel.innerText(),/1 trophy/);
      denied=true;
      await btn('Refresh tournament').click();
      await panel.waitFor({state:'detached'});
      await assertNoGuestWrites(page);
      assert.deepEqual(errors,[]);
    }finally{await context.close()}
  });
});

test('War Room at HQ supports defence, scouting, native combat, recovery and championship honours', {timeout:180000},async()=>{
  const {withCup}=await import('./cup-fixture.mjs');
  await withCup(async({a,b,room,at,as,hub,club,accounts,sql,save})=>{
    await sql(await readFile(new URL('../supabase/migrations/20261228003000_club_championships.sql',import.meta.url),'utf8'));
    const [c,d]=await accounts(2);
    const {inviteCode}=await club(c,'create','Moon Hall','Rowan');
    await club(d,'join',inviteCode,'Mira');
    for(const u of [c,d])await save(u);
    const rivals=(await hub(c)).club.id;
    const war=(u,action='read',arg={})=>as(u,'select public.scanborn_club_war($1,$2,$3,$4) result',
      [u,u===c||u===d?rivals:room,action,arg]);
    const week='2026-12-28';
    for(const [u,ids] of [[b,['prism']],[c,['moss']],[d,['tide']]])await war(u,'enter',{week,ids});
    const {context,newPage}=await fixtureContext({clubVisit:{state:await hub(a),legacy:await club(a,'read')}});
    const page=await newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const btn=(label,root=page)=>root.getByRole('button',{name:label,exact:true});
    const panel=page.locator('#clubWar'),hq=page.locator('#clubHQ');
    const click=(label,root=panel)=>btn(label,root).click();
    let drop=true,denied=false;
    await page.exposeFunction('visitFixture',async p=>({data:await as(a,'select public.scanborn_club_hq($1,$2,$3,$4,$5,$6,$7,$8,$9) result',
      [a,room,p.p_session,p.p_action,p.p_seq,p.p_x,p.p_y,p.p_facing,p.p_emote])}));
    await page.exposeFunction('warFixture',async p=>{
      if(denied)return {error:{code:'42501'}};
      const data=await war(a,p.p_action,p.p_arg);
      if(drop&&p.p_action==='attack'){drop=false;return {error:{code:'network'}}}
      return {data};
    });
    try{
      await page.goto(origin+'/?account=1&clubs=1',{waitUntil:'domcontentloaded'});
      await waitForAccountGame(page);
      await btn('Enter Club HQ').click();
      await click('HQ map',hq);
      await click('Walk to War Room',hq);
      await btn('Open War Room',hq).click({timeout:18000});
      await click('Choose defence squad');
      for(const n of ['Lavathan','Prismwing','Frosthorn'])await panel.getByRole('button',{name:new RegExp(n)}).click();
      await click('Review squad');
      await click('Register defence');
      await panel.getByText('Your squad',{exact:true}).waitFor();
      at('2026-12-30T10:15:00Z');
      await click('Refresh championship');
      const target=(await war(a)).targets.find(p=>p.team[0].name==='Mossback');
      await click('Inspect '+target.name);
      assert.ok(!(await panel.innerText()).includes('Moon Hall'));
      await click('Attack '+target.name+' · 1/3');
      await click('Reconnect');
      await click('Resume attack');
      assert.equal((await war(a)).used,1);
      assert.equal(await page.locator('#battleItemsButton').isVisible(),false);
      await btn('Pause').click();
      await click('Resume attack');
      const attack=page.locator('#attackButton');
      for(let turn=0;turn<35;turn++){
        const state=await war(a);
        const swap=state.match?.actions.find(x=>x.available&&x.replacement);
        if(swap)await page.locator('#squadSwitchPanel [data-pvp-action="'+swap.id+'"]').click({timeout:18000});
        else await attack.click({timeout:18000});
        await page.waitForFunction(()=>document.getElementById('pvpExitBattle').disabled===false&&document.getElementById('battleArena').getAttribute('aria-busy')!=='true',null,{timeout:25000});
        if(!(await war(a)).match)break;
      }
      await btn('Return to War Room').click({timeout:20000});
      await panel.getByText('2 attacks left',{exact:true}).waitFor();
      await panel.getByText('+3 stars',{exact:true}).waitFor();
      assert.equal((await war(a)).home.stars,3);
      for(const width of [320,390,430]){
        await page.setViewportSize({width,height:width===320?568:844});
        for(const tab of ['Battle','Club','League','Honours']){
          await click(tab);
          assert.ok(await panel.locator('.cc-body').evaluate(el=>el.scrollWidth<=el.clientWidth));
        }
      }
      at('2027-01-25T10:00:00Z');
      await click('Refresh championship');
      await click('Honours');
      await panel.getByText('Season 1 champion',{exact:true}).waitFor();
      await click('Leave War Room');
      await btn('Open War Room').click();
      // Revoke access on a refresh of a loaded room. The initial request
      // may still be in flight when the navigation click resolves.
      await btn('Choose defence squad',panel).waitFor();
      assert.equal(await panel.getAttribute('aria-busy'),'false');
      denied=true;
      await click('Refresh championship');
      await panel.waitFor({state:'detached'});
      await assertNoGuestWrites(page);
      assert.deepEqual(errors,[]);
    }finally{await context.close()}
  });
});

test("equal counts in Save & Recovery still show differing items, training and personal bests on mobile",async()=>{
 const {context,newPage}=await fixtureContext({mobile:true});
 try{
  const page=await newPage();await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await waitForAccountGame(page);
  await page.waitForFunction(()=>document.getElementById('accountSyncStatus')?.textContent==='Cloud saved');
  const revision=await page.evaluate(key=>{
   const remote=JSON.parse(localStorage.getItem('__fixture_remote'));
   const [first]=JSON.parse(remote.payload.data.monsterCollection);
   function roster(attack,ms){return JSON.stringify([{...first,name:'Emberfang',nickname:'PrivatePartner',statTraining:{attack},trainingBests:{speed:{0:{score:5,ms}}}}])}
   remote.payload.data.monsterCollection=roster(1,16500);
   const story=(area,hp)=>({chart:{stage:4,area},party:{order:[first.barcode],hp:[[first.barcode,hp]]}});
   const expansion=JSON.parse(remote.payload.data.monsterDiscoveryExpansion||'{}');
   remote.payload.data.monsterDiscoveryExpansion=JSON.stringify({...expansion,storySaveV1:story('coast',4)});
   const local=story('cove',9);
   localStorage.setItem(key+'scanbornLostChartV1',JSON.stringify(local.chart));
   localStorage.setItem(key+'scanbornStoryPartyV1',JSON.stringify(local.party));
   remote.payload.data.monsterInventory='{"stat_attack":4,"stat_speed":1}';
   remote.revision++;
   localStorage.setItem('__fixture_remote',JSON.stringify(remote));
   localStorage.setItem(key+'monsterCollection',roster(2,15753));
   localStorage.setItem(key+'monsterInventory','{"stat_attack":3,"stat_speed":2}');
   window.showSection('settingsSection');
   return remote.revision;
  },prefix);
  await page.locator('#retryCloudSave').tap();
  const review=page.locator('#recoverySaveComparison');await review.waitFor({state:'visible'});
  const device=await page.locator('#recoveryDeviceSummary').innerText();
  const cloud=await page.locator('#recoveryRemoteSummary').innerText();
  assert.match(device,/2 training points/);assert.match(device,/15\.753 s/);assert.match(device,/POWER CRYSTAL ×3/);
  assert.match(cloud,/1 training point/);assert.match(cloud,/16\.500 s/);assert.match(cloud,/POWER CRYSTAL ×4/);
  assert.doesNotMatch(await review.textContent(),/PrivatePartner|5901234123457/);
  assert.match(device,/Attack \+2%/);assert.match(cloud,/Attack \+1%/);
  assert.match(device,/Brinebell Cove/);assert.match(cloud,/Tidal Coast/);
  assert.match(device,/Emberfang 9 HP/);assert.match(cloud,/Emberfang 4 HP/);
  assert.equal(await review.evaluate(el=>document.documentElement.scrollWidth<=innerWidth+1&&
   [...el.querySelectorAll(".recovery-status-grid, .recovery-status-grid p")].every(node=>node.scrollWidth<=node.clientWidth+1)),true);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.__fixture_remote).revision),revision);
  await assertNoGuestWrites(page);
 }finally{await context.close();}
});

test("a damaged guest save does not prevent a verified account opening after confirmation",async()=>{
 const {context}=await fixtureContext({fresh:true,mobile:true,damagedGuest:true});
 try{
   const page=await context.newPage(),messages=[],errors=[];
   page.on('dialog',dialog=>{messages.push(dialog.message());dialog.accept()});
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/account.html',{waitUntil:'domcontentloaded'});
   await page.locator('#playAccount:not([hidden])').waitFor();
   await page.click('#playAccount a');
   await waitForAccountGame(page);
   assert.equal(await page.evaluate(()=>localStorage.getItem('scanbornLostChartV1')),"{");
   assert.match(messages.join(' '),/guest save could not be verified/);
   await assertNoGuestWrites(page);
   assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("repairing a damaged local Story map restores account entry after preserving existing files",async()=>{
 const {context}=await fixtureContext({mobile:true,damagedAccount:true});
 try{
   const page=await context.newPage(),messages=[],errors=[];
   page.on('dialog',dialog=>{messages.push(dialog.message());dialog.accept()});
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
   await waitForAccountGame(page);
   assert.equal(await page.evaluate(prefix=>localStorage.getItem(prefix+'scanbornLostChartV1'),prefix),'{"stage":3}');
   assert.equal(await page.evaluate(prefix=>localStorage.getItem(prefix+'scanbornStoryPartyV1'),prefix),'{"order":["a"],"hp":[["a",4]]}');
   assert.equal(await page.evaluate(prefix=>Object.keys(localStorage).some(k=>k.startsWith(prefix+'scanbornStoryRecoveryV1-')),prefix),true);
   assert.match(messages.join(' '),/Restore Story map/);
   await assertNoGuestWrites(page);
   assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("a second mobile browser restores the account checkpoint, team order and exact HP from the synced row alone",async()=>{
 const partner={...monster,barcode:"5901234123464",familyId:"water",name:"Tideclaw"};
 const team={order:[partner.barcode,monster.barcode],hp:[[partner.barcode,7],[monster.barcode,0]]};
 const chart={stage:2,area:"city",lit:[0,2]};
 const sender=await fixtureContext({mobile:true,roster:[monster,partner]});
 let row;
 try{
   const page=await sender.newPage();
   await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
   await waitForAccountGame(page);
   await page.waitForFunction(()=>document.getElementById("accountSyncStatus").textContent==="Cloud saved");
   await page.evaluate(({prefix,chart,team})=>{
     localStorage.setItem(prefix+"scanbornLostChartV1",JSON.stringify(chart));
     localStorage.setItem(prefix+"scanbornStoryPartyV1",JSON.stringify(team));
     window.showSection("settingsSection");
   },{prefix,chart,team});
   await page.locator("#retryCloudSave").tap();
   await page.waitForFunction(()=>!!JSON.parse(JSON.parse(localStorage.__fixture_remote).payload.data.monsterDiscoveryExpansion)?.storySaveV1);
   row=await page.evaluate(()=>JSON.parse(localStorage.__fixture_remote));
   assert.deepEqual(JSON.parse(row.payload.data.monsterDiscoveryExpansion).storySaveV1,{chart,party:team});
   await assertNoGuestWrites(page);
 }finally{await sender.context.close();}
 const receiver=await fixtureContext({mobile:true,fresh:true});
 try{
   const page=await receiver.newPage();
   // Only the mock server row crosses browser contexts. No device keys are copied.
   await page.goto(origin+"/style.css");
   const keys=[prefix+"scanbornLostChartV1",prefix+"scanbornStoryPartyV1"];
   assert.deepEqual(Object.values(await saved(page,keys)),[null,null]);
   await page.evaluate(row=>localStorage.setItem("__fixture_remote",JSON.stringify(row)),row);
   await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
   await waitForAccountGame(page);
   await page.waitForFunction(()=>document.getElementById("accountSyncStatus").textContent==="Cloud saved");
   assert.deepEqual(Object.values(await saved(page,keys)).map(value=>JSON.parse(value)),[chart,team]);
   assert.equal(await page.locator("#useCloudSave").isVisible(),false);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.__fixture_remote).revision),row.revision);
   await assertNoGuestWrites(page);
 }finally{await receiver.context.close();}
});

for(const masteryWins of [149,150])test("Phase 5D Epic checklist at "+masteryWins+" wins reads shards without spending or starting a trial",async()=>{
 const roster=[{...monster,rarity:'Epic',level:100,xp:0,masteryWins,statTraining:{hp:10,attack:10,defence:10}}];
 const {context,newPage}=await fixtureContext({mobile:true,seekerTokens:true,initialShards:150,roster});
 try{
   const page=await newPage();
   await page.goto(origin+'/?account=1',{waitUntil:'domcontentloaded'});
   await waitForAccountGame(page);
   await page.evaluate(()=>showSection('collectionSection'));
   const original=await saved(page);
   await page.locator('#collectionList .monster-card').first().getByRole('button',{name:'View details'}).click();
   await page.getByRole('tab',{name:'Progression'}).click();
   const profile=page.locator('#collectionProfile');
   await profile.locator('.growth-goals div').filter({hasText:'Ascension Shards'}).filter({hasText:'150 / 150'}).waitFor();
   assert.match(await profile.locator('.growth-goals').innerText(),/Inseparable/);
   assert.match(await profile.locator('.growth-hint').innerText(),masteryWins===149?/Win 1 more battle /:/Ready for the solo Legendary Trial/);
   assert.equal(await profile.getByRole('button',{name:'Use EXP'}).count(),0);
   await profile.getByRole('button',{name:'Review Ascension'}).click();
   await page.locator('#ascensionBalance').filter({hasText:/^150$/}).waitFor();
   assert.equal(await page.isDisabled('#ascensionReview'),masteryWins===149);
   assert.deepEqual(await saved(page),original);
   assert.ok(!(await calls(page)).some(c=>/ascend|begin.*trial|shop_action/.test(c.rpc||'')));
 }finally{await context.close();}
});

test("account capacity display survives a damaged optional backup and preserves the guest slot",async()=>{
  const {context,newPage}=await fixtureContext({mobile:true});
  try{
    const key=prefix+"cloudConflictBackup";
    await context.addInitScript(key=>localStorage.setItem(key,"~SB1~200000/0/broken"),key);
    const page=await newPage();
    await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
    await waitForAccountGame(page);
    await page.waitForFunction(()=>document.querySelector("#homeSection").style.display==="block");
    await page.evaluate(()=>showSection("settingsSection"));
    await page.locator("#saveCapacityStatus").waitFor();
    assert.match(await page.locator("#saveCapacityStatus").textContent(),/Estimated cloud save size \d+\.\d{2} of 5 MiB/);
    assert.equal(await page.locator("#downloadConflictBackup").isDisabled(),true);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),"~SB1~200000/0/broken");
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});

test("Phase 5F.3 account egg credit syncs once and survives reopening with no local scanner journal",async()=>{
  const {context,newPage}=await fixtureContext({eggCheck:true,mobile:true});
  try{
    const key=prefix+"monsterDiscoveryExpansion";
    for(const pass of [1,2]){
      const page=await newPage();page.setDefaultTimeout(15000);
      await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
      await waitForAccountGame(page);
      await page.waitForFunction(()=>document.getElementById("rewardEggs")?.textContent.includes("2 eggs are ready"));
      await page.waitForFunction(pass=>{
        const cloud=JSON.parse(localStorage.__fixture_remote);
        return JSON.parse(cloud.payload.data.monsterDiscoveryExpansion).eggCredits&&
          JSON.parse(localStorage.__fixture_calls).filter(c=>c.rpc==="scanborn_incubation_days").length>=pass;
      },pass);
      const local=JSON.parse((await saved(page,[key]))[key]);
      const remote=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.__fixture_remote).payload.data.monsterDiscoveryExpansion));
      assert.deepEqual(remote.eggCredits,local.eggCredits);
      assert.deepEqual(Object.values(local.eggCredits).map(c=>c.points),[1,1]);
      assert.equal((await calls(page)).filter(c=>c.rpc==="scanborn_incubation_days").length,pass);
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),prefix+"monsterHunterDailyScans"),null);
      await assertNoGuestWrites(page);await page.close();
    }
  }finally{await context.close();}
});

for(const goalCheck of [
  {awakened:false,feathers:4,spare:3,shards:127},
  {awakened:true,feathers:5,spare:5,shards:157}
])test("Phase 5F.4 signed-in Seeker Goals reads balances without spending "+(goalCheck.awakened?"after awakening":"and reserves Aureign's first Feather"),async()=>{
  const {awakened,shards,spare}=goalCheck;
  const roster=[{...monster,rarity:"Epic",level:100,xp:0,masteryWins:150,statTraining:{hp:10,attack:10,defence:10}}];
  if(awakened)roster.push({barcode:"MYTHICAL-mythaureign",familyId:"mythaureign",name:"Aureign",
    rarity:"Mythical",level:1,xp:0,attack:25,defence:25,power:50,abilityUnlocked:false});
  const {context,newPage}=await fixtureContext({mobile:true,seekerTokens:true,initialShards:shards,roster,goalCheck});
  try{
    const page=await newPage(),errors=[];
    page.setDefaultTimeout(15000);
    page.on("pageerror",error=>errors.push(error.message));
    await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
    await waitForAccountGame(page);
    await page.waitForFunction(()=>document.getElementById("accountSyncStatus")?.textContent==="Cloud saved");
    const persisted=async()=>({
      slots:await saved(page,[...saveKeys.map(key=>prefix+key),"__fixture_remote"]),
      wallet:await page.evaluate(()=>window.__goalWallet())
    });
    const before=await persisted();
    assert.equal(before.wallet.feathers,goalCheck.feathers);
    assert.equal(before.wallet.shards,shards);
    const goals=page.locator("#seekerGoals[open]");
    const select=tab=>goals.locator('nav [data-page="'+tab+'"]').click();
    const fits=async()=>assert.ok(await goals.evaluate(dialog=>dialog.scrollWidth<=dialog.clientWidth+1));
    const close=async()=>{
      await goals.getByRole("button",{name:"Close Seeker Goals"}).click();
      await goals.waitFor({state:"hidden"});
    };
    await page.locator("#seekerGoalsButton").click();
    await goals.locator(".sg-hero-detail").filter({hasText:shards+" / 150 shards"}).waitFor();
    await goals.locator('[data-kind="honours"]').filter({hasText:spare+" spare Feathers"}).waitFor();
    await fits();
    assert.deepEqual(await persisted(),before);
    await select("trial");
    const cost=goals.locator(".gp-cost");
    assert.ok((await cost.innerText()).includes(shards+" / 150"));
    assert.match(await cost.innerText(),shards<150?/23 more shards needed in total/:/7 left after victory/);
    await fits();
    await select("crystals");await fits();
    await select("routes");await fits();
    await select("honours");await fits();
    const detail=await goals.locator(".sh-detail").filter({hasText:"Sovereign Feather"}).innerText();
    assert.ok(detail.includes(spare+" spare Sovereign Feathers"));
    assert.equal(detail.includes("first Feather is reserved for Aureign"),!awakened);
    const options=goals.locator(".sh-grid-plume button");
    assert.deepEqual(await options.evaluateAll(items=>items.map(item=>item.dataset.unlocked==="true")),[true,true,awakened]);
    // A locked preview stays illustrative. An unlocked preview requires an explicit save.
    await options.last().click();
    assert.equal(await goals.locator(".sh-actions .sg-primary").isDisabled(),!awakened);
    await close();
    assert.deepEqual(await persisted(),before);
    const records=await calls(page);
    for(const name of ["scanborn_ascension_wallet","scanborn_sovereign_feathers"]){
      const reads=records.filter(row=>row.rpc===name);
      assert.ok(reads.length,"missing balance check "+name);
      for(const read of reads)assert.deepEqual(read.args,{p_expected_user:accountId});
    }
    const changes=["scanborn_ascend","scanborn_use_sovereign_feather","scanborn_upgrade_bundle",
      "scanborn_ascension_shop","scanborn_refill_scanner","register_daily_barcode_scan_v3"];
    assert.deepEqual(records.filter(row=>changes.includes(row.rpc)),[]);
    await assertNoGuestWrites(page);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Phase 5F.4 signed-in Seeker Goals never replaces failed wallet reads with guest tickets or prior balances",async()=>{
  const {context,newPage}=await fixtureContext({seekerTokens:true,initialShards:275,mobile:true,goalCheck:{feathers:6}});
  try{
    const page=await newPage();page.setDefaultTimeout(15000);
    await page.goto(origin+"/?account=1",{waitUntil:"domcontentloaded"});
    await waitForAccountGame(page);
    await page.waitForFunction(()=>document.getElementById("accountSyncStatus")?.textContent==="Cloud saved");
    const keys=[...saveKeys.map(k=>prefix+k),"__fixture_remote"];
    const before=await saved(page,keys),wallet=await page.evaluate(()=>window.__goalWallet());
    const goals=page.locator("#seekerGoals[open]");
    for(const denied of [false,true,false]){
      await page.evaluate(denied=>{window.__sessionFixture.goalCheck.readError=denied;},denied);
      await page.locator("#seekerGoalsButton").click();
      if(denied)await goals.locator(".sg-status").filter({hasText:/Reconnect/}).waitFor();
      else await goals.locator(".sg-hero-detail").filter({hasText:"275 / 260 shards"}).waitFor();
      await goals.locator('nav [data-page="trial"]').click();
      const text=await goals.locator(".gp-cost").innerText();
      assert.equal(text.includes("275 / 260"),!denied);
      if(denied)assert.match(text,/Reconnect to verify/);
      await goals.locator('nav [data-page="honours"]').click();
      const plumes=goals.locator(".sh-grid-plume button");
      assert.equal(await plumes.count(),3);
      assert.deepEqual(await plumes.evaluateAll(items=>items.map(item=>item.dataset.unlocked==="true")),Array(3).fill(!denied));
      if(denied){
        await plumes.last().click();
        assert.ok(await goals.locator(".sh-actions .sg-primary").isDisabled());
        assert.match(await goals.locator(".sh-message").innerText(),/Verify Feather balance/);
      }
      await goals.getByRole("button",{name:"Close Seeker Goals"}).click();
      await page.locator("#seekerGoals").waitFor({state:"detached"});
      assert.deepEqual(await saved(page,keys),before);
      assert.deepEqual(await page.evaluate(()=>window.__goalWallet()),wallet);
    }
    await assertNoGuestWrites(page);
  }finally{await context.close();}
});
