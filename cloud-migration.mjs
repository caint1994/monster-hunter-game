import {snapshot} from "./cloud-save.mjs?v=20270101-story9-5f";
export async function prepareMigration(transport,storage,userId){
 const existing=await transport.read(userId);
 if(existing!==null)return {status:"existing-cloud-save"};
 const payload=snapshot(storage,{importingGuest:true});
 if(Object.values(payload.data).every(value=>value===null))return {status:"no-local-save"};
 const fingerprint=JSON.stringify(payload);
 let used=false;
 return {status:"ready",monsterCount:JSON.parse(payload.data.monsterCollection||"[]").length,
 async confirm(confirmed){
  if(confirmed!==true)return {status:"cancelled"};
  if(used)throw Error("Migration already attempted");
  used=true;
  if(JSON.stringify(snapshot(storage,{importingGuest:true}))!==fingerprint)throw Error("Local progress changed; prepare migration again");
  // Revision zero is insert-only; concurrent migration cannot overwrite a cloud save.
  const revision=await transport.write(userId,payload,0);
  const saved=await transport.read(userId);
  if(!saved||Number(saved.revision)!==Number(revision))throw Error("Cloud verification failed; local save retained");
  const same=Object.keys(payload.data).every(k=>saved.payload?.data?.[k]===payload.data[k]);
  if(!same)throw Error("Cloud snapshot mismatch; local save retained");
  return {status:"copied",revision};
 }};
}
