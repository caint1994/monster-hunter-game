// The First Signal. Original WebP and audio bytes, concatenated by scene.
// Offsets are [bank, first byte, length]. Split pages keep downloads bounded
// and share bytes between adjacent panels without decoding unrelated artwork.
const locations={
 "cover":[["bowl-1",0,314701],["bowl-2",0,314701],["bowl-3",0,21016]],
 "opening0":[["bowl-3",21016,293685],["bowl-4",0,314701],["bowl-5",0,314700]],
 "opening1":[["lab-1",0,313746],["lab-2",0,313746],["lab-3",0,313746]],
 "opening2":[["tide-1",0,315392],["tide-2",0,315392],["tide-3",0,315392]],
 "frame2":[["invite-1",0,98660]],
 "bay":[["invite-1",98660,122702]],
 "You_1":[["invite-1",221362,11548],["invite-2",0,40294]],
 "prop:barcode":[["invite-2",40294,50240]],
 "prop:scanner":[["invite-2",90534,42404]],
 "prop:wave":[["invite-2",132938,49238]],
 "You_4":[["invite-2",182176,50734]],
 "skyBrontide":[["arena-1",0,29990]],
 "frame3":[["arena-1",29990,94838]],
 "Riven_4":[["arena-1",124828,50532]],
 "You_0":[["arena-1",175360,39738],["arena-2",0,11294]],
 "Riven_1":[["arena-2",11294,51190]],
 "You_3":[["arena-2",62484,48688]],
 "Riven_0":[["arena-2",111172,51552]],
 "prop:beacon":[["arena-2",162724,52374]],
 "prop:radio":[["quay-1",0,46812]],
 "frame4":[["quay-1",46812,91004]],
 "Amara":[["quay-1",137816,46482]],
 "prop:star":[["quay-1",184298,50840]],
 "sound/coast.wav":[["voice-1",0,144044]],
 "sound/spoon.mp3":[["voice-1",144044,8684]],
 "sound/paper.mp3":[["voice-1",152728,5036]],
 "sound/wave.mp3":[["voice-1",157764,18860]],
 "sound/shell.mp3":[["voice-1",176624,14252]],
 "sound/tick.wav":[["voice-1",190876,8158]],
 "sound/bowl.mp3":[["voice-1",199034,6764]],
 "sound/rustle.mp3":[["voice-1",205798,7916]],
 "sound/scanner.mp3":[["voice-1",213714,5420]],
 "sound/room.wav":[["voice-1",219134,51821],["voice-2",0,92223]],
 "sound/slide.mp3":[["voice-2",92223,4844]],
 "sound/call.mp3":[["voice-2",97067,10220]],
 "sound/clink.mp3":[["voice-2",107287,7916]],
 "sound/latch.mp3":[["voice-2",115203,6188]],
 "sound/ping.mp3":[["voice-2",121391,5228]],
 "sound/double.wav":[["voice-2",126619,33644]],
 "sound/Cindercub.mp3":[["voice-2",160263,10412]],
 "sound/breath.mp3":[["voice-2",170675,7532]],
 "sound/feet.mp3":[["voice-2",178207,17900]],
 "sound/hiss.mp3":[["voice-2",196107,8492]],
 "sound/radio.mp3":[["voice-2",204599,9644]],
 "sound/signal.wav":[["voice-2",214243,10412]],
 "sound/slam.mp3":[["voice-2",224655,6188]],
 "sound/snap.mp3":[["voice-2",230843,5228]],
 "sound/splash.mp3":[["voice-2",236071,10988]],
 "sound/steam.mp3":[["voice-2",247059,15596]],
 "sound/wing.mp3":[["voice-2",262655,8300]]
};
const local={
 "Lyra": "../../assets/story/lyra.webp",
 "Marina": "../../assets/story/marina.webp",
 "Riven": "../../assets/story/riven.webp",
 "Tide": "../../assets/lyra/portrait.webp",
 "mark": "../../artwork/scanborn-wordmark.webp",
 "Body": "../../honour-art/DMSans_400Regular.ttf",
 "Bold": "../../honour-art/DMSans_700Bold.ttf",
 "Comic": "../../assets/seeker/end/BarlowCondensed_700Bold_Italic.ttf"
};
const individual=new Set(["Brontide","Frillure","Galemur","Ginkata","Hypnook","Knockturn","Maplance","Orcaldera","Pangavolt","Phantarc","Rimebell","Sicklecap","Skirmusk","Solotl","Spartant","Spirlock","Tundrum","Wickid","Wreckhelm"]);
const resolve=file=>new URL(file,import.meta.url).href;
export const fonts=['Body','Bold','Comic'].map(name=>[name,resolve(local[name])]);

// Match Scanborn's small, transparent 420px/448px portraits. The reader only
// requests the selected form when its panel enters the chapter.
export function portrait(key,partners){
 if(Object.hasOwn(local,key))return resolve(local[key]);
 const radiant=key.endsWith('+'),name=radiant?key.slice(0,-1):key;
 if(!Object.hasOwn(partners,name))return null;
 const id=name.toLowerCase();
 if(individual.has(name))return resolve('../../artwork/'+id+'/'+id+(radiant?'-radiant':'')+'-thumb.webp');
 return resolve(radiant?'../../assets/radiant/portraits/'+id+'.webp':'../../artwork/roster-thumbs/'+name+'.webp')
}

const banks=new Map();
function bank(id){
 if(banks.has(id))return banks.get(id);
 // Each module holds a single bounded Base64 segment of the original bank.
 // Convert only the banks needed for this page, once per chapter reader.
 const load=import('./'+id+'.js').then(({default:base64})=>{
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64).buffer;
   const raw=atob(base64),out=new Uint8Array(raw.length);
   for(let k=0;k<raw.length;k++)out[k]=raw.charCodeAt(k);
   return out.buffer
 }).catch(err=>{banks.delete(id);throw err});
 banks.set(id,load);
 if(banks.size>9)banks.delete(banks.keys().next().value);
 return load
}
export async function mediaBytes(key){
 if(!Object.hasOwn(locations,key))throw Error('Unknown comic asset');
 const spans=locations[key];
 const chunks=await Promise.all(spans.map(async ([id,from,length])=>new Uint8Array(await bank(id),from,length)));
 const out=new Uint8Array(chunks.reduce((n,chunk)=>n+chunk.length,0));
 let pos=0;
 for(const chunk of chunks){out.set(chunk,pos);pos+=chunk.length}
 return out.buffer
}
export async function artURL(key){
 // Keep decoded art self-contained in the story iframe. WebKit can route
 // blob URLs back through the network layer before a canvas draws them.
 const bytes=new Uint8Array(await mediaBytes(key)),prefix='data:image/webp;base64,';
 if(bytes.toBase64)return prefix+bytes.toBase64();
 // Chunks are multiples of three so only the final one needs padding.
 const parts=[];
 for(let i=0;i<bytes.length;i+=6144)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+6144))));
 return prefix+parts.join('')
}
export const lyraURL=()=>artURL('frame2');
export const coverURL=()=>artURL('cover');
