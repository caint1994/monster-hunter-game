// The client already stores Honour Coins separately from the collection and
// discovery expansion. A short device receipt coordinates those two writes.
// Never include the receipt in a v45 cloud snapshot, guest transfer or backup.
((root,factory)=>{
  if(typeof module!=="undefined"&&module.exports)module.exports=factory(require("./hc-ledger.js"));
  else if(root?.ScanbornHCLedger)root.ScanbornHCPayment=factory(root.ScanbornHCLedger);
})(typeof window==="undefined"?null:window,ledger=>{
  "use strict";
  const receipt="scanbornHonourPurchaseV1",hc="monsterHunterEconomy";
  const styles="monsterDiscoveryExpansion",roster="monsterCollection";
  const noCredit={trackResearch:false};
  function requireMatch(condition){
    if(!condition)throw Error("The pending Honour Coin purchase no longer matches this save.");
  }
  function proof(storage,note){
    // Never guess at a refund after an ambiguous write. The exact item or
    // every participant's training increment must match a single outcome.
    const left=JSON.parse(note.before);
    requireMatch(typeof note.before==="string"&&Number.isSafeInteger(left)&&left>=0);
    let price,committed;
    if(note.kind==="buy"){
      const item=ledger.items.find(x=>x.id===note.id);
      const value=JSON.parse(storage.getItem(styles))?.hcStyle;
      requireMatch(item&&ledger.valid(value));
      price=item.price;
      committed=!!value?.owned.includes(item.id);
    }else{
      const {ids,stat,points}=note;
      requireMatch(note.kind==="train"&&Array.isArray(ids)&&ids.length>=2&&ids.length<=3&&
        new Set(ids).size===ids.length&&Array.isArray(points)&&points.length===ids.length&&
        ["hp","attack","defence","specialAttack","specialDefence","speed"].includes(stat));
      const monsters=JSON.parse(storage.getItem(roster));
      requireMatch(Array.isArray(monsters));
      const deltas=ids.map((id,i)=>{
        const members=monsters.filter(member=>member?.barcode===id);
        requireMatch(typeof id==="string"&&id&&members.length===1&&!members[0].donated&&!members[0].reserved&&
          Number.isInteger(points[i])&&points[i]>=0&&points[i]<10);
        const actual=members[0].statTraining?.[stat]??0;
        requireMatch(Number.isInteger(actual));
        return actual-points[i];
      });
      requireMatch(deltas.every(n=>n===0)||deltas.every(n=>n===1));
      price=ids.length*ledger.perMember;
      committed=deltas[0]===1;
    }
    requireMatch(left>=price&&note.after===String(left-price));
    return committed;
  }
  function recover(storage,expected){
    const raw=storage.getItem(receipt);
    if(expected!==undefined)requireMatch(expected===raw);
    if(raw==null)return false;
    const note=JSON.parse(raw),committed=proof(storage,note);
    const current=storage.getItem(hc);
    requireMatch(storage.getItem(receipt)===raw);
    if(committed)requireMatch(current===note.after);
    else if(current===note.after)storage.setItem(hc,note.before,noCredit);
    else requireMatch(current===note.before);
    requireMatch(storage.getItem(hc)===(committed?note.after:note.before)&&storage.getItem(receipt)===raw);
    storage.removeItem(receipt);
    return committed;
  }
  function commit(storage,request,balance,remaining,nextRaw,current){
    const {kind,id,ids,stat,before:points}=request;
    const before=storage.getItem(hc),after=String(remaining);
    requireMatch(storage.getItem(receipt)==null&&current()&&JSON.parse(before)===balance);
    const key=kind==="buy"?styles:roster;
    const note=kind==="buy"?{kind,id,before,after}:{kind,ids,points,stat,before,after};
    const raw=JSON.stringify(note);
    // Verify both endpoints before starting so an inconsistent in-memory
    // roster, old uncommitted save or damaged participant cannot be charged.
    requireMatch(!proof(storage,note)&&proof({getItem:k=>k===key?nextRaw:storage.getItem(k)},note));
    if(!current()||storage.getItem(receipt)!=null)return false;
    try{storage.setItem(receipt,raw);}catch{return false;}
    try{
      requireMatch(current()&&storage.getItem(receipt)===raw&&storage.getItem(hc)===before);
      storage.setItem(hc,after,noCredit);
      requireMatch(current()&&storage.getItem(receipt)===raw&&storage.getItem(hc)===after);
      storage.setItem(key,nextRaw,noCredit);
    }catch{ /* Recover only the exact state observed on disk below. */ }
    requireMatch(current());
    return recover(storage,raw);
  }
  return Object.freeze({receipt,recover,commit});
});
