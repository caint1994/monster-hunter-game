import {SAVE_KEYS,snapshot} from "./cloud-save.mjs";
export function accountStorage(storage,userId){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId))throw Error("Invalid account");
 const prefix="mh-account:"+userId.toLowerCase()+":";
 return {getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)};
}
export function seedAccount(storage,userId,payload){
 const target=accountStorage(storage,userId);
 if(target.getItem("initialized")!==null||SAVE_KEYS.some(k=>target.getItem(k)!==null))throw Error("Account storage already exists");
 if(payload?.format!=="monster-hunter"||payload.version!==45||!payload.data||Object.keys(payload.data).length!==SAVE_KEYS.length)throw Error("Invalid save");
 for(const k of SAVE_KEYS){if(!Object.hasOwn(payload.data,k))throw Error("Missing key");const v=payload.data[k];if(v!==null){if(typeof v!=="string")throw Error("Invalid value");JSON.parse(v);}}
 if(!Array.isArray(JSON.parse(payload.data.monsterCollection||"[]")))throw Error("Invalid collection");
 try{
 for(const k of SAVE_KEYS)if(payload.data[k]!==null)target.setItem(k,payload.data[k]);
 const copied=snapshot(target);
 if(!SAVE_KEYS.every(k=>copied.data[k]===payload.data[k]))throw Error("Verification failed");
 target.setItem("initialized","1");
 }catch(error){for(const k of SAVE_KEYS)target.removeItem(k);throw error;}
 return target;
}
