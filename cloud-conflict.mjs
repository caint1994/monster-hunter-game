import {SAVE_KEYS} from "./cloud-save.mjs";
function validate(payload){
 if(payload?.format!=="monster-hunter"||payload.version!==45||!payload.data)throw Error("Unsupported save");
 for(const key of SAVE_KEYS){if(!Object.hasOwn(payload.data,key))throw Error("Missing key");const v=payload.data[key];if(v!==null){if(typeof v!=="string")throw Error("Invalid value");JSON.parse(v);}}
 const monsters=JSON.parse(payload.data.monsterCollection||"[]");
 if(!Array.isArray(monsters))throw Error("Invalid collection");
 return monsters.length;
}
export async function prepareConflict({transport,userId,pending}){
 if(pending?.userId!==userId)throw Error("Account mismatch");
 const remote=await transport.read(userId);
 if(!remote)throw Error("Cloud save unavailable");
 const revision=Number(remote.revision);
 if(!Number.isSafeInteger(revision)||revision<1)throw Error("Invalid cloud revision");
 const local=JSON.parse(JSON.stringify(pending.payload)),cloud=JSON.parse(JSON.stringify(remote.payload));
 const localCount=validate(local),cloudCount=validate(cloud);
 const identical=SAVE_KEYS.every(k=>local.data[k]===cloud.data[k]);
 return {identical,localCount,cloudCount,cloudUpdatedAt:remote.updated_at,revision,
  // Planning only. Caller must persist both backups and revalidate pending entry
  // under an exclusive account lock before applying either choice.
  plan(choice,confirmed){
   if(confirmed!==true)return null;
   if(choice!=="local"&&choice!=="cloud")throw Error("Invalid choice");
   return {userId,choice,expectedRevision:revision,selected:JSON.parse(JSON.stringify(choice==="local"?local:cloud)),backup:JSON.parse(JSON.stringify(choice==="local"?cloud:local))};
  }};
}
