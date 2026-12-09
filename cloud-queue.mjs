// Staged, not connected to gameplay. Caller must supply account-owned storage.
import {snapshot} from "./cloud-save.mjs";
export function offlineQueue({storage,transport,userId,online=()=>navigator.onLine}){
 if(!/^[0-9a-f-]{36}$/i.test(userId))throw Error("Invalid account");
 const key="mh-cloud-pending:"+userId;
 let busy=false;
 function read(){const raw=storage.getItem(key);return raw===null?null:JSON.parse(raw);}
 function enqueue(accountStorage,revision){
  if(busy)throw Error("Sync in progress");
  if(!Number.isSafeInteger(revision)||revision<1)throw Error("Migration required");
  const prior=read();
  if(prior&&prior.revision!==revision)throw Error("Pending revision mismatch");
  const entry={userId,revision,payload:snapshot(accountStorage)};
  storage.setItem(key,JSON.stringify(entry));
 }
 async function flush(){
  if(busy)return {status:"busy"};
  if(!online())return {status:"offline"};
  busy=true;
  try{
   const raw=storage.getItem(key);
   if(raw===null)return {status:"empty"};
   const entry=JSON.parse(raw);
   if(entry.userId!==userId)throw Error("Account mismatch");
   const remote=await transport.read(userId);
   if(!remote||Number(remote.revision)!==entry.revision)return {status:"conflict"};
   let revision;
   try{revision=await transport.write(userId,entry.payload,entry.revision);}
   catch(error){if(error?.code==="40001")return {status:"conflict"};throw error;}
   if(storage.getItem(key)===raw)storage.removeItem(key);
   return {status:"synced",revision};
  }finally{busy=false;}
 }
 return {enqueue,flush,hasPending:()=>read()!==null};
}
