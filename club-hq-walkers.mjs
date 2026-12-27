// Plaza walk cycles. All silhouettes use the same anchor between the boots.
// The public membership ID selects a look without reading account or save data.
const hair = [
  "123349 1c5e78 2099a8 79ecdb", "332039 863a33 d9633b ffac51",
  "27203f 55317e 9764cd ecb3ff", "344365 7586ac b2cce7 fffefa",
  "352235 623440 975246 db825e", "683543 b86c37 f2ad48 fff2a1",
  "2b2045 303e72 526aa1 90cdec", "6b2848 ae395e ef6481 ffa799"
];
const skin = [
  "ae5851 eb9d74 ffd8a6", "934645 d37850 fcb573", "753841 b75a42 e7955f",
  "5c3141 8e4943 c06b4e", "9d5261 f6a288 ffe2c1"
];
const coats = {
  social:["16415b 147788 22baba 88ffdc","732c51 d24656 ff9a63 ffd46e"],
  competitive:["671941 b02646 f44b3e ffa350","27285a 314fb8 4c84fb 8edcfc"],
  collectors:["174658 22735f 3cb673 bdf779","633420 b56227 f9a729 fff383"],
  raids:["3f215b 6732ab a655ef e9a4ff","662537 a93245 e65268 ffad95"],
  casual:["194370 117db2 34bad9 96f4f9","8a3d48 cc5553 f88862 ffd594"],
  beginner:["933540 e05d25 ff9437 ffe275","16476b 2e6da4 5e9ae4 b0f5ff"]
};
const trims = ["963048 f24648 ff9e55","0d5878 18baaf 83fff0","9a511e f79922 fff386","63338e ae67eb fdb5f6"];
const packs = ["522b38 aa543b f29e51","18365a 376197 84bccc","2e324a 5d5677 a397ae","49223e 902457 f76372"];
const ink = {
  "#":"#1d1d36", n:"#2c304f", N:"#464e74", m:"#859ab9", M:"#c8dfea", w:"#fffceb",
  R:"#e83d62", f:"#ff94a7", g:"#b4672a", o:"#ffbd43", O:"#fff485", U:"#126687", u:"#1ce9eb", j:"#d7ffff"
};
function costume(id,style) {
  let seed=2166136261;
  for(const ch of id) seed=Math.imul(seed^ch.charCodeAt(0),16777619);
  const choose=list=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return list[(seed>>>16)%list.length];
  };
  const colors={...ink};
  function ramp(keys,values){
    values.split(" ").forEach((v,i)=>{colors[keys[i]]="#"+v});
  }
  ramp("HhlL",choose(hair));
  ramp("rds",choose(skin));
  ramp("AabB",choose(Object.hasOwn(coats,style)?coats[style]:coats.social));
  ramp("Cce",choose(trims));
  ramp("Ppq",choose(packs));
  return {colors,cut:choose(["tousled","tail","crop","bun","bob","curl"]),phase:(seed%3541)/1000};
}

const front = [
  ".....########","...##lllLlllh##","..#lLLLLlllllhh#",".#lLlllllllhllhh#",
  ".#llllhlhlhhhhhh#","#llhlhhHhhlhhhhhH#","#lhhhHhdhHHdhhhhH#","#hhHhdddHHdshHhhH#",
  ".#hHddsssdsssdhH#",".#hds##ssss##sdh#",".#dsw#nssssn#wdd#",".#dss#UssssU#ssd#",
  "..#ddssssssssdd#","...#dsssrssssd#","....#dsddddsd#",".....########"
];
const back = [
  ".....########","...##lllLlllh##","..#lLLLllllllhh#",".#lLllllhlllllhh#",
  ".#lllllhlllhhhlh#","#llllhhllhhhhhllh#","#hlhhllhhhhhhhhhh#","#hllhhhhhHhhhhhhH#",
  ".#hhhhhhHhhhhhhH#",".#hhhhhHhhhhHhhH#",".#hHhhHhhhHhhHhH#",".#HHhhHHhHHhhhHH#",
  "..#HhHHHHHHhhHH#","...#HHHHHHHHHH#","....##HHHHHH##","......######"
];
const profile = [
  ".....########","...##llLLlllh##","..#lLLLllllllhh#",".#lLlllllhhlhlhh#",
  ".#lllhllhhhhllhh#","#llhlhhhhhhhlhhhH#","#lhhhHhhlhhhhhhHH#","#hhHdHdhhHhhhhhHH#",
  ".#ddsssdHhhhhhHH#",".#s##sssdHhdshHH#",".#s#nwssdHhdsHH#","#ss#UsssdHhrhH#",
  ".#dssssssdHHH#",".#sssssddr###","..#dddrrr#","...######"
];
const trousers = [".#nNN#",".#nnN#",".#bba#","#mMNN#","#NNnn#","######"];
const stride = ["..#Nn#","..#Nn#","..#ba#",".#mNn#","#NNnn#","######"];
const longStride = ["...#Nn#","..#Nnn#","..#ba#",".#mNn#","#NNnn#","######"];
const bag = [".####.","#qqqp#","#pOgp#","#pPpP#",".####."];
const scanner = [".####.","#mMMm#","#nUju#","#nuuU#","#Nngn#",".####."];
const pony = ["..###",".#Llh#","#llhhH#","#lhlhH#",".#hhHH#",".#hHh#","#llhH#","#lhHH#","#hhH#",".#hH#","..#H#","...##"];

// Recycle the oldest slot on a single small sprite sheet. The FIFO cache
// keeps both the sheet and pose lookups bounded across long visits.
const columns=24,rows=16,capacity=columns*rows;
let sheet,slot=0;
// Paint a pose once at map resolution. Each row is a line of palette keys.
function pose({colors,cut},side,away,step,bob,blink,emote,swing) {
  if(!sheet&&typeof document!=="undefined"){
    sheet=document.createElement("canvas");
    sheet.width=columns*30;
    sheet.height=rows*36;
  }
  const g=sheet?.getContext("2d");
  const sx=slot%columns*30,sy=Math.floor(slot/columns)*36;
  slot=(slot+1)%capacity;
  if(g)g.clearRect(sx,sy,30,36);
  const runs=[];
  function stamp(x,y,rows,reverse=false) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;){
        const start=i,key=row[i++];
        while(row[i]===key)i++;
        if(key===".")continue;
        const dx=x+(reverse?row.length-i:start),dy=y+j;
        if(g){g.fillStyle=colors[key];g.fillRect(sx+dx+15,sy+dy+36,i-start,1)}
        else runs.push([dx,dy,i-start,colors[key]]);
      }
    });
  }
  const cheering=emote==="cheer",wave=emote==="wave",ready=emote==="ready";
  const hop=cheering&&swing?2:0, body=-14-bob-hop, head=body-14;
  const sway=step||swing?1:0;
  // The cape, tied hair and satchel trail the forward foot.
  if(side) {
    stamp(0,body+1,[".#####","#ecccC#","#cccccC#",".#ccCcC#",".#cCccCC#","..#cCcCcC#","..#CeccCe#","...#CeCeC#","....#####"]);
    if(cut==="tail")stamp(4+sway,head+3,pony);
    if(cut==="bob")stamp(2,head+8,[".#####","#lhhhh#","#hhHhh#","#hhHhH#","#hHHhH#","#HhHHH#","#hHHHHH#",".#####H#","......##"]);
  } else {
    stamp(-7,body+1,["..##########","..#ccCccCcc#",".#cccCccCccc#",".#ccCccccCcc#",".#cCCccccCCc#",
      ".#cCccccccCc#","#ecCccccccCce#","#eccccccccCce#","#CeeccccceeeC#",".#CCeeeeCC#.","..#########"]);
    if(cut==="tail"&&!away)stamp(-11,head+4+sway,pony);
    if(cut==="bob"&&!away)for(const dx of [-8,3])stamp(dx,head+9,["#lhh#","#lhH#","#hhH#","#hhH#","#hHH#","#HHH#","####"]);
  }
  if(side) {
    const base=-6-hop;
    if(step<0){
      stamp(-7,base,longStride);
      stamp(0,base-1,["#nN#","#nnN#",".#ab#",".#mNn#",".#Nnn#",".#####"]);
    }else{
      stamp(step?0:-2,base-1,["#Nn#","#Nnn#","#naa#",".#NNn#",".#nnn#",".#####"]);
      stamp(step?-7:-4,base,step?longStride:stride);
    }
    stamp(-5,body,[".########","#cccecccC#","#bbbaaaaA#","#bbaa#aAA#","#baa#bbaA#","#aa#bbaaA#","#ANmaaaAA#","#NbbaaAAA#",".########"]);
    stamp(2,body+1,[".####.","#qqqp#","#pppP#","#pmmn#","#pjuU#","#puUP#","#pPmP#",".####."]);
    stamp(-6,body+4,bag);
  }else{
    for(const dir of [-1,1])stamp(dir===-1?-6:0,-6-(step===dir?2:0)-hop,trousers,dir===1);
    stamp(-6,body,away?[
      ".##########","#eccccccccc#","#ccCccccCcC#","#cbCcCcCCaC#","#caCccCccAC#","#caCccCccAC#","#ccCcCCcCcC#","#ceecccecec#",".#CCCCCCCC#","..########"
    ]:[
      ".##########","#becccccceb#","#bbcecccbaa#","#bbbAomnaaa#","#bbaa#qaaaA#","#bbapPabaaA#","#bapPnnaaaA#","#AnnnognnnA#",".#baA##aaA#","..###..###"
    ]);
    if(away){
      stamp(-4,body+2,[".######.","#qqqqqp#","#pPmmPp#","#pMjjmp#","#pnUuNp#","#pqppqp#","#pPooPP#",".######."]);
    }else{
      stamp(-6,body+5,bag);
      stamp(1,body+2,["cO","on"]);
    }
  }
  // Direction-specific fringe, crown and ears.
  stamp(-9,head,side?profile:away?back:front);
  if(cut==="tousled") {
    stamp(-10,head-2,[".....##.....#","..#..#l#####h#...#","..###llLLlllh####h#","..#lllLLlllhhlhhH#","##lLlllllllhhhhhlh##",".#llhhllhlhhhhhhHH#","..#hhHhhHhhHhHHhh#"]);
    if(!away)stamp(-8,head+5,["lhH.llhH","hH.lhhH","H..hH","...H"]);
  }else if(cut==="bun"){
    stamp(side?2:3,head-2,["..###",".#Lll#","#Llllh#","#lhhhH#",".#hhH#",".#eoc#","..#C#"]);
  }else if(cut==="curl"){
    stamp(-10,head-1,[".....###.####","...##lll#llll##","..#lLLlllhllhlh##",".#llhhlLLlllhhllh#","#lLlllhhllllhlhhhH#","#llhhlhlhhhlhhHhhH#",".#hhllhhhhhHHhhlh#","#lhHhHhhHhHdhHhhHH#",".#hH...H.....hHhh#"]);
  }else if(cut==="tail"&&away){
    stamp(-4,head+5,[".######","#lLLlhh#","#lllhhH#",".#hhHH#",".#eocC#"]);
    stamp(-3+sway,head+9,pony);
  }else if(cut==="bob"&&away){
    stamp(-8,head+9,["#lhhhhhhHhhhHhh#","#lhhhhHhhhhHhHH#","#hhhhhHHhHHhhHH#","#hhhHhHhhhHhHHH#","#hhHHhHHhhHHHHH#","#hHHhHHHHhHHhHH#","##HhHHHHHHHHHH##","..############"]);
  }
  if(!away){
    if(blink||cheering||emote==="heart")stamp(side?-6:-5,head+9,side?["sss","###","sss"]:["sss....sss","###....###","sss....sss"]);
    if(emote==="heart"||cheering||wave){
      if(side)stamp(-7,head+13,["##","Rr"]);
      else stamp(-2,head+12,["r..r","s##s"]);
    }
  }
  // Bronze headset and illuminated lens. Keep its location consistent in profile.
  if(cut==="crop"||cut==="tail"){
    if(away)stamp(-8,head+5,["nnNNNNNNNNNNNNnn","n##############n"]);
    else stamp(side?-9:-7,head+1,side?[".####","#Ooog######","#gjunNNnnnn","#guUn######",".###g"]:[".####....####","#Ooog####Ooog#","#gjuUnnnngjuU#","#guUn#..#guUn#",".###g....###g"]);
  }
  if(side)stamp(1,head+8,[".###.","#mMN#","#Nju#","#nUu#",".#n#"]);
  else if(cut!=="tail")stamp(5,head+7,[".##.","#Oo#","#gu#",".##."]);
  // Arms swing opposite the legs. The scanner travels with its wrist.
  function arm(sign,raised){
    const mirror=sign<0;
    if(raised){
      const dx=mirror?-13:5;
      stamp(dx,body-2,["....###.","...#Nmn.","..#Bbb#.",".#BbaA#.","#BbaA#..","#baA#...",".###...."],mirror);
      stamp(dx+(mirror?2-2*swing:2+2*swing),body-6,[".#.#..","#s#s##","#sssd#","#ssd#.","#Nmn#.",".###.."],mirror);
    }else{
      const dx=side?-3+step*2:sign<0?-9:4;
      const level=body+2-(sign===-step?1:0);
      stamp(dx,level,[".###.","#Bbb#","#bba#","#baA#","#nNn#","#ssd#",".###."],mirror);
    }
  }
  if(side){
    if(cheering||wave){
      stamp(-12-swing,body-6,[".#.#..","#s#s##","#sssd#","#ssd#","#mNn#","#Bbb#",".#ba##","..#bba##","...#baaA##","....#aaA#",".....###"]);
    }else if(ready||emote==="heart"){
      stamp(-9,body+2,[".#######","#ssdBbbb#","#ddnbbaa#",".####aaA#",".....###"]);
      stamp(-10,body,scanner);
      if(!ready)stamp(-9,body+1,["fRfR","RRRR",".RR."]);
    }else{
      arm(1,false);
      stamp(-4+step*2,body+4,scanner);
    }
  }else{
    arm(-1,cheering||wave);
    arm(1,cheering);
    if(!cheering){
      if(!away&&(emote==="heart"||ready)){
        stamp(-7,body+3,[".####....####.","#bbass##ssabb#","#baaaddddaaab#",".###AA##AA###."]);
        stamp(-3,body+1,scanner);
        if(!ready)stamp(-2,body+2,["fRfR","RRRR",".RR."]);
      }else stamp(4,body+4-(step<0?1:0),scanner);
    }
  }
  return g?{sx,sy}:runs;
}

const looks=new Map(),poses=new Map();
const steps=[0,1,0,-1];
function remember(cache,key,value,max){
  if(cache.size>=max)cache.delete(cache.keys().next().value);
  cache.set(key,value);
  return value;
}

export function drawSeeker(ctx,{id,style,you,facing,emote},x,y,seconds=0,walking=false){
  const key=String(id)+":"+style;
  const clothes=looks.get(key)??remember(looks,key,costume(String(id),style),64);
  const t=seconds+clothes.phase;
  const side=facing==="left"||facing==="right",away=facing==="up";
  const step=walking?steps[Math.floor(seconds*10)&3]:0;
  const bob=walking?(step?1:0):Math.sin(t*3)>0.65?1:0;
  const blink=seconds>0&&!away&&t%3.54<0.12;
  const swing=emote?Math.floor(t*5)%2:bob;
  const frame=[key,side,away,step,bob,blink,emote,swing].join(":");
  const sprite=poses.get(frame)??remember(poses,frame,pose(clothes,side,away,step,bob,blink,emote,swing),capacity);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.fillStyle="rgba(19,26,59,.32)";
  ctx.fillRect(-8,-3,16,4);ctx.fillRect(-5,-4,10,1);ctx.fillRect(-5,1,10,1);
  if(you){
    for(const dy of [1,0]){
      ctx.fillStyle=dy?"#136572":"#74ffef";
      for(const sign of [-1,1]){
        ctx.fillRect(-5,sign*4+dy,10,1);
        ctx.fillRect(-8,sign*3+dy,3,1);ctx.fillRect(5,sign*3+dy,3,1);
        ctx.fillRect(-10,sign*2+dy,2,1);ctx.fillRect(8,sign*2+dy,2,1);
        ctx.fillRect(sign*10-1,-1+dy,2,3);
      }
    }
  }
  if(facing==="right")ctx.scale(-1,1);
  if(Array.isArray(sprite)){
    for(const [dx,dy,w,color] of sprite){ctx.fillStyle=color;ctx.fillRect(dx,dy,w,1)}
  }else{
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sheet,sprite.sx,sprite.sy,30,36,-15,-36,30,36);
  }
  ctx.restore();
}
