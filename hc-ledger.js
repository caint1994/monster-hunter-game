// Shared by Scanborn and the isolated preview. All amounts are whole Honour Coins.
// execute is pure. The caller commits its result once, after confirmation or a drill pass.
((root,build)=>{
  const api=build();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.ScanbornHCLedger=api;
})(typeof window==="undefined"?null:window,()=>{
  "use strict";
  const prices={
    frame:[2000,6500,15000,30000],title:[1000,3000,8000,15000],badge:[1500,4500,10000,20000],
    habitat:[3500,10000,22000,45000],summon:[4000,12000,25000,60000],victory:[4000,12000,25000,70000]
  };
  const items=Object.freeze(Object.entries(prices).flatMap(([slot,tiers])=>
    tiers.map((price,i)=>Object.freeze({id:slot+(i+1),slot,price}))));
  const catalogue=new Map(items.map(item=>[item.id,item]));
  const perMember=500;
  const stats=["hp","attack","defence","specialAttack","specialDefence","speed"];
  const perMonster=slot=>slot==="summon"||slot==="victory";
  const object=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
  const validKey=id=>typeof id==="string"&&!!id.trim()&&id.length<=128&&
    !Object.hasOwn(Object.prototype,id)&&id!=="prototype"&&!/[\x00-\x1F]/.test(id);
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const plain=()=>({owned:[],equipped:{},effects:{}});
  function valid(style){
    if(style===undefined)return true; // Existing saves do not need a migration.
    if(!object(style)||Object.keys(style).some(k=>!["owned","equipped","effects"].includes(k)))return false;
    const {owned,equipped,effects}=style;
    if(!Array.isArray(owned)||owned.length>items.length||new Set(owned).size!==owned.length||
       !owned.every(id=>catalogue.has(id)))return false;
    const ok=(value,local)=>object(value)&&Object.entries(value).every(([key,id])=>
      Object.hasOwn(prices,key)&&perMonster(key)===local&&
      (id===""||owned.includes(id)&&catalogue.get(id)?.slot===key));
    return ok(equipped,false)&&object(effects)&&Object.entries(effects).every(([id,value])=>validKey(id)&&ok(value,true));
  }
  function canTrain(member,stat){
    if(!member||member.busy||member.reserved||member.donated||!validKey(member.id)||
       !integer(member.level)||member.level<3||member.level>100||!stats.includes(stat)||!object(member.stats))return false;
    if(Object.keys(member.stats).some(k=>!stats.includes(k)))return false;
    const points=stats.map(key=>Object.hasOwn(member.stats,key)?member.stats[key]:0);
    return points.every(v=>integer(v)&&v<=10)&&(member.stats[stat]??0)<10&&
      points.reduce((sum,p)=>sum+p,0)<Math.min(30,Math.floor(member.level/3));
  }
  function execute(state,request){
    const fail=message=>({ok:false,state,message});
    const done=(changes,message)=>({ok:true,state:{...state,...changes},message});
    if(!object(state)||!integer(state.coins)||!Array.isArray(state.monsters)||!object(request))
      return fail("Progress unavailable. Check your save and try again.");
    const {owned,equipped,effects}=state;
    if(!valid({owned,equipped,effects}))return fail("Check your saved styles before continuing.");
    function find(id){
      if(!validKey(id))return null;
      const found=state.monsters.filter(m=>m?.id===id);
      return found.length===1?found[0]:null;
    }
    const {kind,id,target,ids,stat}=request;
    if(kind==="train"){
      if(!Array.isArray(ids)||ids.length<2||ids.length>3||new Set(ids).size!==ids.length||
         ![...ids].every(code=>canTrain(find(code),stat)))return fail("Choose two or three available Scanborn with room to train that stat.");
      // Compare the actual pre-drill allocation. A double tap or a response
      // from an old drill cannot spend a second time, even after reload.
      if(!Array.isArray(request.before)||request.before.length!==ids.length||
         ids.some((code,i)=>request.before[i]!== (find(code).stats[stat]??0)))
        return fail("Training changed. Start another drill.");
      const cost=ids.length*perMember;
      if(state.coins<cost)return fail("Not enough Honour Coins for this squad.");
      const monsters=state.monsters.map(m=>ids.includes(m.id)
        ?{...m,stats:{...m.stats,[stat]:(m.stats[stat]??0)+1}}:m);
      return done({monsters,coins:state.coins-cost},"Each squad member gained one training point.");
    }
    if(kind!=="buy"&&kind!=="equip")return fail("Unknown action.");
    const reset=id===""&&kind==="equip",item=catalogue.get(id),slot=reset?request.slot:item?.slot;
    if(!Object.hasOwn(prices,slot)||typeof slot!=="string"||(!reset&&!item)||
       (request.slot!==undefined&&request.slot!==slot))return fail("Select a valid style.");
    const buy=kind==="buy";
    if(!reset&&(buy===owned.includes(id)))return fail(buy?"Already owned. Equip this style for free.":"Unlock this style before equipping it.");
    const cost=buy?item.price:0;
    if(state.coins<cost)return fail("Not enough Honour Coins.");
    const changes={coins:state.coins-cost};
    if(buy)changes.owned=[...owned,id];
    if(perMonster(slot)){
      const member=find(target);
      if(!member||member.busy||member.reserved||member.donated)return fail("Select an available Scanborn.");
      const all={...effects},look={...all[target]};
      if(reset)delete look[slot];else look[slot]=id;
      if(Object.keys(look).length)all[target]=look;else delete all[target];
      changes.effects=all;
    }else{
      const next={...equipped};
      if(reset)delete next[slot];else next[slot]=id;
      changes.equipped=next;
    }
    return done(changes,buy?"Purchased and equipped.":reset?"Original style restored.":"Style equipped.");
  }
  return Object.freeze({items,perMember,plain,valid,canTrain,execute});
});
