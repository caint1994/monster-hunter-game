// Staged transport only: no automatic writes or local restore until migration is tested.
export const SAVE_KEYS=Object.freeze(["monsterCollection","monsterBestiary","monsterInventory","monsterRewardBarcodes","monsterRegionProgress","monsterRegionBossMedals","monsterChampionshipWins","monsterHunterEconomy","monsterHunterMissions","monsterDiscoveryExpansion"]);
export function snapshot(storage){
 const data=Object.fromEntries(SAVE_KEYS.map(key=>[key,storage.getItem(key)]));
 for(const value of Object.values(data))if(value!==null)JSON.parse(value);
 if(data.monsterCollection!==null&&!Array.isArray(JSON.parse(data.monsterCollection)))throw Error("Invalid collection");
 return {format:"monster-hunter",version:45,data};
}
export function cloudTransport(client){
 async function verify(expectedUser){
  const {data,error}=await client.auth.getUser();
  if(error||!data?.user||data.user.id!==expectedUser||!data.user.email_confirmed_at)throw Error("Verified account required");
 }
 return {
  async read(userId){
   await verify(userId);
   const {data,error}=await client.from("player_saves").select("payload,revision,schema_version,updated_at").eq("user_id",userId).maybeSingle();
   if(error)throw error;
   return data;
  },
  async write(userId,payload,revision){
   await verify(userId);
   if(!Number.isSafeInteger(revision)||revision<0)throw Error("Invalid revision");
   if(payload?.format!=="monster-hunter"||payload.version!==45||!payload.data||Object.keys(payload.data).length!==SAVE_KEYS.length)throw Error("Invalid snapshot");
   for(const key of SAVE_KEYS){if(!Object.hasOwn(payload.data,key))throw Error("Missing save key");const value=payload.data[key];if(value!==null){if(typeof value!=="string")throw Error("Invalid save value");JSON.parse(value);}}
   const {data,error}=await client.rpc("write_player_save",{p_payload:payload,p_schema_version:45,p_expected_revision:revision});
   if(error)throw error;
   return data;
  }
 };
}
