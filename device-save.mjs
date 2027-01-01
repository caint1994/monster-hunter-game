// A localStorage adapter for large, repetitive JSON records only. The logical
// values (including whitespace, UTF-16 code units and receipt order) never
// change. Cloud requests, exports and comparison guards still see plain v45.
// v1 uses literal units, escaped high units, decimal runs and bounded LZ matches.
// The marker cannot begin valid JSON. Never guess or clear a damaged record.
const marker="~SB1~", threshold=65536, maximum=16*1024*1024;
const largeKeys=new Set(["monsterCollection","monsterDiscoveryExpansion","monsterRewardBarcodes",
  "monsterHunterMissions","monsterHunterRecovery","monsterHunterRecoveryPrevious",
  "monsterFullSavePrevious","monsterCollectionPrevious","cloudBase",
  "cloudConflictBackup","scanborn-guest-recovery-v1","scanbornStoryBattleV1"]);

const crcTable=Uint32Array.from({length:256},(_,i)=>{
  for(let b=0;b<8;b++)i=i&1?(i>>>1)^0xedb88320:i>>>1;
  return i;
});
// Detect accidental damage to either byte of a stored JS code unit.
function checksum(s){
  let c=-1;
  for(let i=0;i<s.length;i++){
    const u=s.charCodeAt(i);
    c=(c>>>8)^crcTable[(c^u)&255];
    c=(c>>>8)^crcTable[(c^(u>>>8))&255];
  }
  return (~c)>>>0;
}

function asString(units){
  let value="";
  // Bounded chunks preserve every UTF-16 unit (including lone surrogates).
  // Avoid materializing a spread iterator for each chunk of a large save.
  for(let i=0;i<units.length;i+=8192)value+=String.fromCharCode.apply(null,units.subarray(i,i+8192));
  return value;
}

function encode(s){
  const n=s.length;
  if(n<threshold||n>maximum)return s;
  // Check at most eight recent candidates in a fixed window. Verify each
  // match with the original units, including on hash collisions.
  const last=new Int32Array(1<<18), previous=new Int32Array(32768), out=new Uint16Array(n);
  let i=0,j=0;
  while(i<n){
    if(j+2>n)return s;
    let start=0,len=0;
    if(i+4<=n){
      const block=s.charCodeAt(i)+(s.charCodeAt(i+1)<<8)+(s.charCodeAt(i+2)<<16)+(s.charCodeAt(i+3)<<24);
      const h=Math.imul(block,0x9e3779b1)>>>14;
      let k=last[h]-1;
      previous[i&32767]=last[h];
      last[h]=i+1;
      for(let d=0;d<8&&k>=0&&i-k<=32767;d++,k=previous[k&32767]-1){
        if(s.charCodeAt(k+len)!==s.charCodeAt(i+len))continue;
        let run=0;
        while(i+run<n&&run<16384&&s.charCodeAt(k+run)===s.charCodeAt(i+run))run++;
        if(run>len){start=k;len=run;}
      }
    }
    // Product and receipt IDs have many short decimal runs. Preserve leading
    // zeroes with separate ranges for three and four digits.
    if(len<7){
      let count=0,digits=0;
      while(count<4&&i+count<n){
        const digit=s.charCodeAt(i+count)-48;
        if(digit<0||digit>9)break;
        count++;digits=digits*10+digit;
      }
      if(count>=3){
        out[j++]=0x4000+(count===4?1000:0)+digits;
        i+=count;
        continue;
      }
    }
    if(len>=4){
      out[j++]=0x8000+len;
      out[j++]=i-start;
      i+=len;
    }else{
      const u=s.charCodeAt(i++);
      if(u<0x4000)out[j++]=u;
      else {out[j++]=0xc100+(u>>>8);out[j++]=0x100+(u&255);}
    }
  }
  return j>n*.8?s:marker+n+"/"+checksum(s)+"/"+asString(out.subarray(0,j));
}

function invalid(){throw Error("Damaged device save. Keep your backup and use Save & Recovery.");}
function decode(raw){
  const head=/^~SB1~(\d{1,8})\/(\d{1,10})\//.exec(raw);
  if(!head||+head[1]>maximum||+head[1]<threshold)invalid();
  const out=new Uint16Array(+head[1]);
  let j=0;
  for(let i=head[0].length;i<raw.length;i++){
    const u=raw.charCodeAt(i);
    if(j>=out.length)invalid();
    if(u<0x4000){out[j++]=u;continue;}
    if(u<0x4000+11000){
      let digits=u-0x4000;
      const count=digits<1000?3:4;
      if(count===4)digits-=1000;
      if(j+count>out.length)invalid();
      for(let p=j+count-1;p>=j;p--){out[p]=48+(digits%10);digits=Math.floor(digits/10);}
      j+=count;
      continue;
    }
    if(++i===raw.length)invalid();
    const v=raw.charCodeAt(i);
    if(u>=0xc140&&u<0xc200&&v>=256&&v<512){
      out[j++]=((u&255)<<8)+(v&255);
      continue;
    }
    const len=u-0x8000;
    if(len<4||len>16384||v<1||v>32767||v>j||j+len>out.length)invalid();
    for(let end=j+len;j<end;j++)out[j]=out[j-v];
  }
  if(j!==out.length)invalid();
  const s=asString(out);
  if(checksum(s)!==+head[2])invalid();
  return s;
}

export function deviceStorage(storage,prefix=""){
  // Read the underlying slot EVERY time so storage events, stale tabs and
  // rollback checks never see stale progress. Cache one value per known key.
  const cache=new Map();
  return {
    getItem(key){
      const raw=storage.getItem(prefix+key);
      if(!largeKeys.has(key)||!raw?.startsWith(marker)){cache.delete(key);return raw;}
      const hit=cache.get(key);
      if(hit?.raw===raw)return hit.value;
      const value=decode(raw);
      cache.set(key,{raw,value});
      return value;
    },
    setItem(key,input){
      const value=String(input);
      let raw=value;
      if(largeKeys.has(key)){
        if(value.startsWith(marker))invalid();
        // Rotation already read and checked the latest checkpoint. Reuse
        // its exact packed bytes only when the caller supplied the same
        // complete plaintext. Always perform the underlying atomic write.
        const hit=cache.get(key==="monsterHunterRecoveryPrevious"?"monsterHunterRecovery":key);
        raw=hit?.value===value?hit.raw:encode(value);
      }
      // One atomic replace. Do not evict another save or mutate cache on quota errors.
      storage.setItem(prefix+key,raw);
      if(raw!==value)cache.set(key,{raw,value});
      else cache.delete(key);
    },
    removeItem(key){
      storage.removeItem(prefix+key);
      cache.delete(key);
    }
  };
}

export const cloudLimit=5*1024*1024;
export function cloudBytes(payload){
  // v45 has two objects, three envelope fields and ten nullable JSON strings.
  // jsonb::text also inserts a space at every colon and separator in these objects.
  return new TextEncoder().encode(JSON.stringify(payload)).length+24;
}

// A probe is deliberately independent of progress, claim and account keys.
// Use a fresh key and remove only that probe. This is a small safety margin,
// not a guarantee against subsequent competing writes or changing quotas.
export function checkScanSpace(storage,bytes=0){
  if(bytes>=cloudLimit-16384)return "cloud";
  const probe="scanbornCapacityProbeV1";
  try{
    const margin=".".repeat(16384),old=storage.getItem(probe);
    if(old!==null&&old!==margin)return "device";
    if(old===margin)storage.removeItem(probe);
    storage.setItem(probe,margin);
    storage.removeItem(probe);
    return null;
  }catch{return "device";}
}
