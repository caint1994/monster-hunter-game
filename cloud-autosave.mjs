import {SAVE_KEYS,snapshot} from "./cloud-save.mjs";
export function autosave({storage,transport,userId,online=()=>navigator.onLine,status=()=>{}}){
 let busy=false,stopped=false;
 const equal=(a,b)=>a?.format===b?.format&&a?.version===b?.version&&SAVE_KEYS.every(k=>a?.data?.[k]===b?.data?.[k]);
 return {stop(){stopped=true;},async flush(){
 if(busy||stopped)return;
 if(!online()){status("Offline • progress kept locally");return;}
 busy=true;
 try{
 const local=snapshot(storage);
 const remote=await transport.read(userId);
 if(stopped)return;
 if(!remote||!Number.isSafeInteger(remote.revision)||remote.revision<1)throw Error("Cloud save unavailable");
 if(equal(local,remote.payload)){storage.setItem("cloudBaseRevision",String(remote.revision));status("Cloud saved");return;}
 const base=Number(storage.getItem("cloudBaseRevision"));
 if(base!==remote.revision){status("Save conflict • local progress retained");return;}
 status("Saving to cloud…");
 await transport.write(userId,local,base);
 const confirmed=await transport.read(userId);
 if(confirmed?.revision!==base+1||!equal(local,confirmed.payload)){status("Save conflict • local progress retained");return;}
 storage.setItem("cloudBaseRevision",String(confirmed.revision));
 status("Cloud saved");
 }catch(e){status(e?.code==="40001"?"Save conflict • local progress retained":"Cloud unavailable • local progress retained");}
 finally{busy=false;}
 }};
}
