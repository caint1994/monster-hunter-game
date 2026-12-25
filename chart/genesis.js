
// ── buildings.js ──
// Genesis City architecture. Logical pixels are snapped at both edges so the
// same assets can also be stamped on a smaller map without hairline seams.
function drawBuilding(ctx, kind, x, y, w, h) {
  const tower = kind === 'lighthouse', big = kind === 'lab' || kind === 'arena';
  const W = tower ? 48 : big ? 96 : 64, H = tower || big ? 80 : 56;
  const sx = (w || W) / W, sy = (h || H) / H;
  const ink = '#303051', trim = '#5b5671', slate = '#75809a', silver = '#b8c6cc';
  const sun = '#fffbdc', pearl = '#f0e5bb', sand = '#d7b688', shade = '#9e8391';
  const marine = '#254866', deep = '#28718b', sea = '#42b6c3', ice = '#90e8e3';
  const gold = '#f7b643', light = '#ffec85', copper = '#b2643a';
  const r = (a,b,i,j,color) => {
    const left = Math.round(a*sx), top = Math.round(b*sy);
    ctx.fillStyle = color;
    ctx.fillRect(x+left, y+top, Math.round((a+i)*sx)-left, Math.round((b+j)*sy)-top);
  };
  function cut(a,b,i,j,k,color) {
    r(a,b+k,i,j-2*k,color);
    for (let z=0; z<k; z++) {
      r(a+k-z,b+z,i-2*(k-z),1,color);
      r(a+k-z,b+j-1-z,i-2*(k-z),1,color);
    }
  }
  function oval(cx,cy,rx,ry,color) {
    for(let t=-ry;t<=ry;t++){
      const half = Math.round(rx*Math.sqrt(1-(t/(ry+.35))**2));
      r(cx-half,cy+t,2*half+1,1,color);
    }
  }
  function glass(a,b,i,j) {
    r(a-1,b-1,i+2,j+2,ink);
    r(a,b,i,j,deep);
    r(a,b+2,i,j-2,sea);
    r(a,b+j-3,i,3,deep);
    for(let n=2; n<j-1 && n<i; n++){
      r(a+i-1-n,b+n,2,1,ice);
      if (n<i-4) r(a+i-5-n,b+n,1,1,ice);
    }
    r(a,b+1,i,1,ice);
    r(a+1,b+1,2,1,sun);
  }
  function steps(cx,base,width) {
    r(cx-width/2-2,base-5,width+4,5,trim);
    for(let i=0;i<2;i++){
      r(cx-width/2-i,base-5+i*2,width+2*i,1,sun);
      r(cx-width/2-i,base-4+i*2,width+2*i,1,i ? silver : sand);
    }
  }
  function shrub(cx,base,flower) {
    r(cx-4,base-4,9,4,ink); r(cx-3,base-3,7,2,copper);
    r(cx-2,base-3,3,2,'#f6a267');
    oval(cx,base-6,5,4,'#235c55');
    oval(cx-1,base-7,4,3,'#45a258');
    r(cx-3,base-9,3,2,'#97d956'); r(cx,base-8,2,1,'#bde466');
    r(cx+2,base-6,2,2,flower); r(cx-2,base-6,1,1,sun);
  }
  // Offset rows of glazed clay shingles. The bottom two rows catch less light.
  function tileRoof(a,b,width,rows,colors) {
    const [edge,low,mid,hi,shine] = colors;
    for(let n=0;n<rows;n++){
      const left=a+(rows-1-n)*2, i=width-4*(rows-1-n), top=b+n*4;
      r(left,top,i,5,ink);
      r(left+1,top,i-2,4,edge);
      r(left+2,top+1,i-4,3,n===rows-1?low:mid);
      r(left+2,top+1,i-4,1,n===rows-1?mid:hi);
      for(let j=3+4*(n%2); j<i-4;j+=8) {
        r(left+j,top+1,1,3,low);
        r(left+j+1,top+1,3,1,n>rows-3?hi:shine);
        r(left+j+1,top+2,1,1,hi);
      }
      r(left+1,top,2,3,hi); r(left+i-4,top+1,3,3,low);
    }
    const inset=(rows-1)*2;
    r(a+inset,b-2,width-inset*2,4,ink);
    r(a+inset+1,b-1,width-inset*2-2,2,mid);
    r(a+inset+1,b-1,width-inset*2-4,1,shine);
    r(a+1,b+rows*4,width-2,2,ink);
  }
  function porch(a) {
    r(a,48,12,24,trim); r(a+1,48,10,22,pearl);
    r(a+1,48,2,22,sun); r(a+9,48,2,22,sand);
    r(a+2,53,8,12,shade); r(a+2,53,7,11,silver);
    glass(a+3,54,5,9);
    r(a,67,12,4,trim); r(a+1,67,10,3,slate); r(a+1,67,9,1,silver);
  }
  const previous = ctx.fillStyle;
  cut(3,H-15,W-4,13,4,'rgba(28,60,68,.27)');
  if(kind==='lab'){
    // Sunlit observatory, scalloped wings, scan-gate lintel.
    cut(4,34,88,39,4,ink); cut(6,37,84,34,3,slate);
    r(7,50,82,17,pearl); r(7,50,82,4,sand);
    for(const side of [8,67]){
      glass(side,54,21,10);
      for(const dx of [6,14]){
        r(side+dx,54,2,10,marine); r(side+dx,54,1,10,pearl);
      }
      r(side-1,65,23,2,sun); r(side-1,68,23,1,silver);
    }
    for (const a of [13,73]) {
      r(a+4,12,2,13,ink);r(a+3,11,4,3,ink);r(a+4,11,2,2,'#ff7662');
      cut(a,17,10,13,2,ink); r(a+1,19,8,9,silver);r(a+1,18,6,2,sun);
      r(a+2,21,2,6,sun);r(a+7,21,2,6,slate);
    }
    cut(0,24,96,27,8,ink);
    cut(1,25,94,24,7,marine);
    cut(2,25,92,20,7,'#278a91');
    cut(3,26,89,15,6,'#4dc6b2');
    r(10,26,74,2,ice);r(5,31,86,2,'#339b9b');
    r(2,39,92,2,'#27748c');
    for (const a of [6,70]) {
      cut(a,33,20,10,2,marine);
      r(a+2,34,16,7,deep);
      for(const dx of [3,7,11,15]){r(a+dx,34,2,7,sea);r(a+dx,34,2,2,ice);}
      r(a,43,20,2,'#7ee0cb');
    }
    r(3,46,90,2,pearl);r(6,46,84,1,sun);
    // Layered glass dome with radial spars.
    oval(47,21,22,21,ink); oval(47,21,21,20,deep);
    oval(46,19,19,18,sea); oval(44,16,15,14,ice);
    for(let n=0;n<21;n++){
      const d=Math.round(Math.sqrt(1-((20-n)/21)**2)*11);
      r(46-d,n+1,2,1,deep);r(48+d,n+1,2,1,marine);
      r(47-d,n+1,1,1,pearl);r(48+d,n+1,1,1,silver);
    }
    r(46,2,3,21,marine);r(46,2,2,21,sun);
    r(36,6,3,2,sun);r(34,8,2,3,sun);r(32,11,2,3,sun);
    r(41,8,2,4,sun);r(40,9,4,2,sun);
    cut(23,20,50,12,3,ink);cut(24,21,48,8,2,pearl);
    r(26,21,44,2,sun);r(26,26,44,3,slate);
    for(let a=29;a<69;a+=6)r(a,26,3,2,marine);
    cut(26,29,44,16,4,ink);cut(27,30,42,13,3,'#328e94');
    r(30,30,36,2,ice);
    cut(28,42,40,32,3,ink);r(29,44,38,27,slate);
    porch(28);porch(56);
    r(39,48,18,27,ink);glass(41,53,14,20);r(47,53,2,20,marine);
    r(42,55,12,2,ice);r(41,67,14,2,marine);r(47,61,2,3,sun);
    cut(27,35,42,17,4,ink);cut(28,36,40,13,3,pearl);
    r(30,37,36,3,sun);r(29,46,38,2,sand);
    for (const a of [31,60]) {r(a,41,5,4,deep);r(a,41,5,2,ice);}
    cut(36,33,24,17,2,marine);r(38,35,20,12,sun);
    for(const [a,i] of [[40,2],[43,1],[46,3],[50,1],[52,2],[55,1]])r(a,37,i,8,marine);
    steps(48,80,20); shrub(12,74,light);shrub(83,74,light);
  } else if(kind==='arena') {
    // Tall floodlights, terraced stadium roof and championship crest.
    for (const a of [3,77]) {
      r(a+6,6,4,27,ink);r(a+7,6,1,27,silver);
      cut(a,0,16,13,2,ink);cut(a+1,1,14,10,1,slate);
      for (const u of [2,6,10])for(const v of [2,6]){
        r(a+u,v,3,3,light);r(a+u,v,3,2,sun);
      }
    }
    cut(4,30,88,44,6,ink);cut(6,40,84,32,4,trim);
    r(7,46,82,20,sand); r(7,50,82,16,pearl); r(7,66,82,3,slate);
    for (const a of [8,68]) {
      r(a,49,20,15,shade);
      for (const dx of [2,8,14]) {glass(a+dx,51,4,11);}
      r(a-1,63,22,2,sun);r(a,66,20,1,silver);
    }
    const red=['#8d394c','#b33e4c','#df5248','#f88354','#ffbd69'];
    tileRoof(0,17,96,7,red);
    // gold ridge and wing stripes
    cut(21,10,54,12,4,ink);cut(23,11,50,8,3,red[1]);
    r(26,11,44,2,red[4]); r(26,15,44,3,red[2]);
    for(let n=0;n<7;n++){
      for(const a of [27-n*2,62+n*2]){
        r(a,18+4*n,7,4,red[0]);r(a+1,18+4*n,5,3,gold);r(a+1,18+4*n,5,1,light);
      }
    }
    r(2,44,92,2,red[0]);r(4,44,88,1,gold);
    cut(22,35,52,40,4,ink);r(24,39,48,32,trim);
    for(const a of [23,61]){
      r(a,46,12,26,ink);r(a+1,47,10,23,pearl);r(a+9,47,2,23,shade);
      r(a+2,48,7,14,red[0]);r(a+2,48,7,11,red[2]);
      r(a+4,60,3,4,red[0]); r(a+4,51,3,5,light);
      r(a,68,12,5,ink);r(a+1,68,10,4,slate); r(a+1,68,10,1,silver);
    }
    cut(33,44,30,31,6,ink);cut(35,46,26,29,5,slate);
    cut(37,48,22,27,4,ink);r(37,67,22,8,marine);
    r(40,53,16,14,'#552e4c');r(42,55,12,12,'#281e3b');
    for(const a of [38,56])r(a,55,2,10,gold);
    r(37,69,22,2,trim);r(37,73,22,2,slate);
    cut(18,35,60,12,3,ink);cut(19,36,58,9,2,red[0]);
    r(21,36,54,2,red[3]);r(20,43,56,2,gold);
    for(const a of [22,27,65,70])r(a,39,4,2,sun);
    for(let i=0;i<4;i++){
      const a=33+i*2, width=30-4*i, b=21+i*2;
      const color=[ink,gold,red[0],red[2]][i];
      r(a,b,width,15-i*2,color);
      for(let j=0;j<width/2;j++)r(a+j,36+j,width-2*j,1,color);
    }
    r(35,23,26,2,light);
    r(39,28,1,5,red[3]); r(40,28,5,1,red[3]);
    r(55,29,1,7,red[1]); r(54,36,1,2,red[1]);
    for (let n=-7;n<=7;n++) {
      const d=[8,5,3,2,1,1,0,0][Math.abs(n)];
      r(48-d,35+n,2*d+1,1,n<1?sun:light);
    }
    steps(48,80,28);
    shrub(11,74,'#ff9954');shrub(84,74,'#ff9954');
  } else if (tower) {
    // Harbour beacon. The shaft widens toward the base in two-pixel tiers.
    cut(4,68,40,10,3,ink);cut(5,69,38,7,2,slate);r(8,70,30,2,silver);
    for(let n=0;n<40;n++){
      const k=11+Math.floor(n/10), red=n<7||n>=21&&n<31;
      r(23-k,32+n,2*k+2,1,ink);
      r(24-k,32+n,2*k,1,red?'#af344a':shade);
      r(24-k,32+n,2*k-4,1,red?'#df5147':pearl);
      r(25-k,32+n,k,1,red?'#fc7651':sun);
    }
    for (const b of [40,54]){
      cut(19,b,8,8,2,ink);cut(20,b+1,6,6,2,marine);
      r(21,b+2,3,3,ice);
    }
    cut(17,62,14,13,3,trim);r(19,64,10,10,ink);steps(24,80,16);
    r(12,14,24,17,ink); r(14,15,20,13,copper); r(16,16,15,10,gold);
    r(18,17,11,8,light);r(21,17,5,8,sun);
    for(const a of [17,29])r(a,15,2,12,trim);
    r(22,0,3,9,ink);r(23,0,1,5,gold);
    for(let n=0;n<6;n++){
      r(19-2*n,4+2*n,10+4*n,2,ink);
      r(21-2*n,5+2*n,6+4*n,2,'#bf3a43');
      r(21-2*n,5+2*n,4+2*n,1,'#ff9861');
    }
    r(7,15,34,2,ink);r(9,15,30,1,gold);
    r(5,24,38,2,ink);
    for(let a=5;a<=41;a+=6)r(a,25,2,6,ink);
    cut(4,30,40,6,2,ink);r(6,30,36,2,silver);r(7,30,27,1,sun);
  } else {
    const shop = kind==='shop';
    cut(4,19,56,33,3,ink); r(6,23,52,26,sand);
    r(7,29,48,17,pearl);r(8,30,45,14,sun);
    for(const a of [7,21,41,55])r(a,26,2,22,copper);
    for(const a of [11,44]){glass(a,31,9,10);r(a+4,31,1,10,marine);r(a,35,9,1,marine);}
    cut(24,28,16,23,3,ink);cut(25,29,14,21,3,copper);
    cut(27,31,10,18,2,'#945549');r(28,33,2,15,'#bc724e');
    glass(29,33,6,5);r(34,41,2,2,light);
    steps(32,56,16);
    if(shop){
      tileRoof(1,6,62,5,['#93404b','#cd633f','#ee9640','#ffc557','#ffeb95']);
      cut(21,0,22,17,4,ink);cut(22,1,20,15,3,'#2a7469');
      oval(32,8,6,6,copper);oval(32,7,5,5,gold);r(30,3,4,1,light);
      r(31,5,2,5,copper);r(29,7,6,1,copper);
      r(3,18,58,11,ink);
      for(let n=0;n<9;n++){
        const a=5+6*n;
        r(a,19,6,8,n%2?sun:'#f06047');r(a,19,6,2,n%2?pearl:'#ff9770');
        cut(a,25,6,6,1,ink);cut(a,25,6,5,1,n%2?sand:'#c04340');
        r(a+1,26,4,1,n%2?sun:'#f7764d');
      }
      for(const a of [5,45]){
        r(a,41,14,11,ink);r(a+1,42,12,9,copper);
        r(a+1,44,12,2,sand);r(a+1,48,12,2,sand);
        for(let n=0;n<3;n++){
          const cx=a+3+n*4,b=41-(n%2);
          oval(cx,b,2,2,a===5?'#a83843':'#327756');
          r(cx-1,b-2,3,4,a===5?'#f45041':'#8dd44f');
          r(cx-1,b-1,1,1,light);r(cx,b-3,2,1,'#2e7955');
        }
      }
    } else {
      r(44,0,9,17,ink);r(45,2,7,12,copper);r(46,2,3,12,sand);
      r(43,0,11,4,ink);r(44,1,9,2,shade);
      tileRoof(0,6,64,5,['#473963','#654481','#855caa','#a77dcc','#d0ace0']);
      for(let n=0;n<6;n++){
        r(29-2*n,10+2*n,6+4*n,2,ink);
        r(31-2*n,10+2*n,2+4*n,2,sand);
        if(n)r(32-2*n,11+2*n,4*n,2,sun);
      }
      r(23,22,18,5,pearl);r(22,26,20,2,ink);glass(28,18,8,6);r(31,18,2,6,marine);
      for(const a of [9,42]){
        r(a,41,13,5,copper); r(a+1,40,11,3,'#448655');r(a+1,43,11,1,sand);
        for(const dx of [2,6,9])r(a+dx,39,2,2,dx===6?gold:'#ff6892');
      }
      shrub(6,52,light);shrub(57,52,light);
    }
  }
  ctx.fillStyle = previous;
}
;

// ── cast.js ──
/* Genesis City • hand-pixelled Seeker, residents and companions.
   Anchors are the centre of the feet, or the point below a flying companion.
   Pose runs are compiled lazily so no image downloads are needed on a walk. */
var drawActor = (() => {
  const base = {
    "#":"#222139", n:"#343452", N:"#51537a", v:"#8c96ae", m:"#c7d8e7",
    w:"#fffcf0", s:"#ffdda7", d:"#f5af7b", r:"#c57560", i:"#389dad",
    g:"#d2813b", o:"#ffcf63", O:"#fff4a6", U:"#17748c", u:"#45dfe4", c:"#b8fff1"
  };
  // Four values in each ramp, from shadow to sunlight.
  const schemes = {
    rowan:["34213d 844530 c86533 ffa14e","144146 177260 39b070 b9f272",{i:"#fbc447"}],
    mira:["192750 365796 589bee c0effe","284072 3185ad 5de6d9 d0fff1",{i:"#ff8d6d"}],
    flint:["3a2535 844035 d95735 ffbe57","662643 b33244 f57135 ffdb77",{i:"#ffdb8a"}],
    nova:["29214f 70419f ac78e2 e2bcff","372454 59388d 9663e6 f1a4ff",{i:"#6feff8"}],
    anvil:["48253a 974037 eb945a f9d594","613547 995038 d48239 ffb759",{s:"#f1af6a",d:"#c16c48"}],
    iona:["30344d 696392 cbc2ba fff1cc","6c2343 b33b32 eb7d35 f7d976",{i:"#a2e4de",s:"#e3a270",d:"#ac5240"}],
    sora:["301e41 704345 c96547 ffad67","14345f 1f6890 26b5bc 9bf3ed",{i:"#377894",s:"#e79664",d:"#bb5646"}],
    eira:["423667 60569c c2bdef efffff","134164 177994 56cbb3 c4ffe5",{i:"#367597",s:"#f9c485",d:"#d88a66"}],
    pippa:["623549 ae5545 e98657 ffc27e","5c315a a93d5b ea5550 ffb088",{i:"#2d816c"}],
    juno:["102441 224b79 4982a1 90e5eb","833829 c3632b f5aa34 ffe28d",{i:"#40abde",s:"#ffcf91",d:"#d89568"}],
    terra:["453035 94523c d59756 ffe3a0","133d38 227254 64ac57 d5df65",{i:"#80d793"}],
    cinder:["671f39 a73334 ee5936 ffaa3b","332039 693249 b3423a f0a746",{i:"#ef8629"}],
    hero:["163953 166078 24939b 73d9c3","9e3e36 df572c ff922f ffd365"],
    lyra:["512b39 84402f bc6644 eaa152","75688b b0aac2 e3e3f0 fffaf3",{i:"#54914a"}],
    riven:["62516f 9a8ba8 d2c9df fff0e3","811e3d c33141 f1544c ff9276",{i:"#d69028",s:"#ffc992",d:"#e79b71"}],
    marina:["232955 334480 4b70a5 93cdeb","263458 3a5c9b 4f9ed2 92e4ec",{i:"#3296ce"}],
    merchant:["59324c 8f4861 c26f5b f6a35f","12595a 118c6e 40bd7d 8be5a2",{s:"#eca56c",d:"#c87856",r:"#8d4946",i:"#af6140"}],
    neighbour:["67353b ac4937 e77f41 ffc06e","6d3464 af447c e16b94 ffaac2",{i:"#62a665"}],
    sailor:["383459 585777 9594a6 d6ced3","32467a 436894 75a6c8 b9e4ef",{s:"#db935e",d:"#bb644a",r:"#924341",i:"#30556a"}],
    tideclaw:["084a68 087884 29ada2 83f3d8","183569 2456a4 499cdd 9adcfb",{i:"#24d9ed"}],
    emberfang:["4c1c3a 982338 d72d35 ff6a3f","39243e 573754 895275 b97e8e",{i:"#ffc72d"}]
  };
  const palettes = {};
  for (const [name,[hair,cloth,accent]] of Object.entries(schemes)) {
    const ramp = (hair+" "+cloth).split(" ");
    const colors = palettes[name] = Object.assign({},base,accent);
    [..."HhlLAabB"].forEach((key,j)=>colors[key]="#"+ramp[j]);
  }

  // Draw direction-specific bases and costume details onto a little opaque pixel ledger.
  function compose(kind,dir,step,blink,wing){
    const dots = new Map();
    function put(x,y,ink){
      if (ink!==".") dots.set((y+32)*64+x+32,ink);
    }
    function stamp(x,y,rows){
      rows.forEach((row,j)=>{for(let k=0;k<row.length;k++)put(x+k,y+j,row[k]);});
    }
    const side = dir==="left" || dir==="right", back = dir==="up";
    const lift=step===0 ? 0 : -1;
    if(kind==="tideclaw"){
      const y=-18+lift;
      const tail = step===2 ? 1:0;
      stamp(2,y+6+tail,[
        "......###",
        ".....#Llh#",
        ".......#l#",
        ".......#h#",
        "......#lh#",
        "..####lhH#",
        ".#hlllhH#",
        "#hllhhH#",
        "#hhHH##",
        ".####"
      ]);
      for(const k of [-1,1]){
        stamp(k===-1 ? -5 : 0, -4 - ((step===1 && k===1 || step===2 && k===-1)?1:0),
           ["..#hH#",".#llh#","#LhH#","####"]);
      }
      stamp(-6,y+7,side?[
        "...######",
        "..#dswlhl#",
        "..#swwhhH#",
        ".#dswhlhH#",
        "#oAabbohH#",
        "#og#BbaA#",
        ".###swlh#",
        "...#dhhH#"
      ]:back?[
        "..########",
        ".#hllllllh#",
        "#LhlllhhlhH#",
        "#o#lhhhhl#o#",
        "#a#BLLBbA#a#",
        ".#bAaaAabA#",
        "..#hlhhhl#",
        "..#hh##hh#"
      ]:[
        "..########",
        ".#hdswwdlh#",
        "#lhwswswhlh#",
        "#o#dwwsdh#o#",
        "#a#Bbbbba#a#",
        ".#L#aaAA#L#",
        "..#hdsdhh#",
        "..#hh##hh#"
      ]);
      stamp(-7,y,side?[
        ".....###..##",
        "...##LLl##lh#",
        "..#Llllhh#oH#",
        ".#lllhhhhhhh#",
        ".#lh##lLhlhH##",
        "..#wi#wswhllH#",
        "###swwwwhhH##",
        "#nssssswwhH#",
        ".##dddswH##",
        "...####s#"
      ]:back?[
        ".###......###",
        "#llh######lhl#",
        "#hh#LLlllh#hh#",
        ".#lLlllllhhh#",
        "#LllhhhhhhhhH#",
        "#llhhhhhhhhhH#",
        ".#hhhhhhhhhH#",
        "..#hHHHHHHH#",
        "...########"
      ]:[
        ".###......###",
        "#lhH######hlh#",
        "#ld#LLlllh#dl#",
        ".#Lllllllhhh#",
        "#ll##Lllh##hh#",
        "#hswi#hh#iwsH#",
        "#hswwsssswwsh#",
        ".#wsss##sssw#",
        "..#dswsswsd#",
        "...########"
      ]);
      if(blink)stamp(side?-4:-5,y+5,side?["##s","sss"]:["###....###","sss....sss"]);
    }else if(kind==="emberfang"){
      const y=-21+(wing?1:0);
      const membrane=wing?[
        ".....####",
        "...##aaAA#",
        "..#aallllA#",
        ".#alLLlllAH#",
        "#a###LllhhA#",
        "##..#LhhHH#",
        ".....#hH##",
        "......##"
      ]:[
        "......####",
        "....##abbA#",
        "...#balllA#",
        "..#ballhH#",
        ".#aLlhHh#",
        ".#a###Ll#",
        ".##..#L#",
        "......#"
      ];
      for(const k of [-1,1]){
        for(let j=0;j<membrane.length;j++){
          const row=membrane[j];
          for(let b=0;b<row.length;b++)put(k<0 ? -3-b : 2+b,y+(wing?8+j:10-j),row[b]);
        }
      }
      stamp(-5,y+9,[
        "..######",
        ".#assssa#",
        "#awdswwaa#",
        "#aaHssHaa#",
        ".#aAaaAa#",
        "..#a##a#",
        ".#oo##oo#",
        ".###..###"
      ]);
      stamp(-7,y,side?[
        ".....#.....#",
        "....#l#...#l#",
        "...#llh###lh#",
        "..#Lllhhllh#",
        ".#LlLllhhllh##",
        ".#lh#Lllllhl#",
        ".#hi##swshhH#",
        "###wswswhHlH#",
        "#nA#sswswhH#",
        ".#w##ssshH#",
        "..#..#wws#",
        "......###"
      ]:back?[
        "..#........#",
        ".#l#......#l#",
        ".#hl######lh#",
        "..#LLlllhhl#",
        "..#Llllhllh#",
        ".#llhhhlhhhH#",
        "#llhhllhhlhhH#",
        ".#lhhhhlhhhH#",
        ".#hHHhhhhhHH#",
        "..##HHHHHH##",
        "....######"
      ]:[
        "..#........#",
        ".#l#......#l#",
        ".#hl######lh#",
        ".#lhLllhllhl#",
        ".#hllLllhllH#",
        "..#s#lllh#s#",
        ".#wi##hh##iw#",
        "#lhssw##wsshH#",
        ".#hws#HH#swH#",
        "..#wwsHHsww#",
        "...#swssws#",
        "....#....#"
      ]);
      if(blink)stamp(side?-5:-4,y+6,side?["###"]:["##....##"]);
    }else{
      const y=-25+lift;
      const pony=kind==="mira"||kind==="nova"||kind==="marina"||kind==="lyra"||kind==="neighbour";
      // Tied hair sits behind the jacket in profile. It swings opposite the lead foot.
      if(pony && !back){
        const x=side ? 3 : -10;
        stamp(x,y+2,[
          "...###",
          ".##llh#",
          "#lLllhh#",
          "#lhhHH#",
          ".#hHhh#",
          ".##hlh#",
          ".#hlhh#",
          "#lLhhH#",
          "#lhhH#",
          ".#lhH#",
          ".#hHH#",
          "#hlhH#",
          "#lhH#",
          ".##h#",
          "..##"
        ]);
        if(kind==="marina")stamp(x+(step===1?1:0),y+12,[
          "..#blh#","..#ahh#",".#bLhH#","#buahH#","##cbh#","..##L#","...##"
        ]);
      }
      if(side){
        stamp(step?0:-1,step===1?-7:-6,["#N##","#nn#","#nn##","#nNn#","#bnn#","####"]);
        stamp(step?-6:-4,step===2?-7:-6,["..#N##","..#Nn#","..#nn#",".#obn#","#Nnnn#","######"]);
      }else{
        for(const l of [true,false]){
          const raised=step===(l?1:2);
          stamp(l?-5:0,-6-(raised?2:0),[".#Nn#",".#Nn#",".#vn#","#oNn#","#Nnn#","#####"]);
        }
      }
      if(side){
        stamp(-5,y+13,[
          ".#######",
          "#bbaaaAA#",
          "#a#bbbaA#",
          "#n#bbaaA#",
          "#n#aagaA#",
          "#o#AaaaA#",
          "#n#AaaAA#",
          ".#######"
        ]);
        if(kind==="hero"||kind==="riven"||kind==="merchant"){
          stamp(2,y+13,[
            ".####",
            "#vmmn#",
            "#nNNN#",
            "#ncuU#",
            "#nuUU#",
            "#nNNn#",
            ".####"
          ]);
        }
        stamp(step===2?-4:step===1?-1:-3,y+14,[
          ".###",
          "#Bbb#",
          "#bba#",
          "#aaA#",
          "#gnA#",
          "#sd#",
          ".##"
        ]);
      }else{
        stamp(-5,y+12,back?[
          ".########.",
          "#bbBbbbbA#",
          "#baaaaaaA#",
          "#baaaaaaA#",
          "#baaaaaaA#",
          "#baaaaaaA#",
          "#aaAAAAAA#",
          "#baaaaaaA#",
          ".########."
        ]:[
          ".########.",
          "#bbBssBba#",
          "#bbnwwnab#",
          "#baNnnNaa#",
          "#baNnnnaa#",
          "#baNonnaa#",
          "#ba#og#aa#",
          "#aaNnnnaA#",
          ".########."
        ]);
        if(back && (kind==="hero"||kind==="merchant"||kind==="riven")){
          stamp(-4,y+12,[
            ".######.",
            "#vNNNNn#",
            "#NNmmNn#",
            "#N#cu#n#",
            "#N#uU#n#",
            "#nNnnNn#",
            "#nnNNnn#",
            ".######."
          ]);
        }
        for(const left of [true,false]){
          const raised=step===(left?2:1);
          stamp(left?-7:3,y+14-(raised?1:0),[
            ".##.",
            "#Bb#",
            "#ba#",
            "#aA#",
            "#AN#",
            "#sd#",
            ".##."
          ]);
        }
        if(!back){
          if(kind==="hero")stamp(-4,y+14,["BbcUubba","bbAomaba","aba#naaa","boo#nabA","abbgbaaA","AAAgAAA#"]);
          if(kind==="lyra")stamp(1,y+15,[".####","#Uucu#","#UcUU#","#uuU#",".###"]);
          if(kind==="marina")stamp(-4,y+13,["wmbOubmw","wmnunnmw","mvnnnnvm","mvnnnnvm","mvnognvm"]);
          if(kind==="sailor")stamp(-4,y+14,["wmwaawmw","bbaAabbb","wwwawwmm","bbbAbbbb","mmmmmmmm"]);
          if(kind==="riven")stamp(-6,y+12,["#ba#....#ab#","#Bba#..#abB#",".#baA##Aab#.",".NnaaAAaanN.",".n#vnoonv#n."]);
          if(kind==="merchant")stamp(-3,y+14,["o....g","gOoogA","ghhhgA","gogggA","gohhgA","ggggAA"]);
          if(kind==="neighbour")stamp(-3,y+14,["wOOOOw","mwwwwm","bwmmwb",".mmmm."]);
        }
      }
      const spiky=kind==="rowan"||kind==="flint"||kind==="hero"||kind==="riven";
      const head = side?[
        ".....######",
        "...##llllhh##",
        "..#lLLllllhhh#",
        ".#lLllllllllhh#",
        ".#llllllhhhhhh#",
        "#llhhlhhhHhhhHH#",
        ".#hddhHdhHshhh#",
        ".#d##ssdHsdhHH#",
        ".#sw#sssdrrHH#",
        "#ssi#sssdhhH#",
        ".#dssssdrr##",
        ".#ssssdrr#",
        "..#dddrr#",
        "...#####"
      ]:back?[
        ".....######",
        "...##llllhh##",
        "..#lLlllllhhh#",
        ".#lLLLLlllllhh#",
        ".#llllllllllhh#",
        "#lllhlllhhhhhhh#",
        "#hlhhhhhhhhhhhH#",
        "#HhhhhhHhhhhhHH#",
        ".#hhhhhhhhhHHH#",
        ".#hhhHhhHHhhhH#",
        "..#hHHhHHHhHH#",
        "...#HHHHHHHH#",
        "....#H####H#",
        ".....######"
      ]:[
        ".....######",
        "...##llllhh##",
        "..#lLLLlllhhh#",
        ".#lLllllllllhh#",
        ".#llllllhhhhhh#",
        "#lllhhhshdhhhhh#",
        "#hlhdhsddsdhhHH#",
        ".#hd##ssss##dh#",
        ".#hsw#ssss#wsh#",
        ".#dsi#ssss#isd#",
        "..#dssssssssd#",
        "...#dssrrssd#",
        "....#dddddd#",
        ".....######"
      ];
      stamp(-8,y,head);
      if(blink&&!back){
        stamp(side?-5:-4,y+7,side?["ss","ss","##"]:["ss....ss","ss....ss","##....##"]);
      }
      if(spiky){
        stamp(-9,y-1,[
          "......#....#",
          "..#..#l####h#..#",
          "..###llLlllh###h#",
          "..#hlLLLlllhhlh#",
          "##lllLlllhllhhlh##",
          ".#hlhlllhhhhHHhhh#",
          "..#HhhlhHhhH.HhH#"
        ]);
        if(side){
          stamp(5,y+5,["hhH##","HHh#","hhH##","HhhH#","HH##"]);
          stamp(-9,y+4,[".#lllh","##llhH","#hh#H#",".##"]);
        }else if(!back){
          stamp(-6,y+5,["lhH.lhH...lH","hH.lhH.....H","...hH"]);
          if(kind==="riven")stamp(4,y+9,["r.",".r",".r"]);
        }
      }
      if(kind==="lyra"){
        if(side)stamp(-9,y+1,[".######","#oOmwg#","#gUucg#","#gUUn#",".#gg#"]);
        else if(!back)stamp(-7,y,[
          ".####....####",
          "#oOogg##goOog#",
          "#gcuUgnggcuUg#",
          "#gUUNg##gUUNg#",
          ".#ggg#..#ggg#"
        ]);
      }
      if(kind==="marina"||kind==="neighbour"){
        if(!back){
          stamp(side?0:-8,y+3,[
            "...#lhl",
            ".#lhlhH",
            "#lLhhH",
            "#LhhH",
            "#lhH",
            "#hH"
          ]);
          stamp(side?1:-8,y+3,kind==="marina"?["..w..","m.O.m",".wuw.","..m..","..u.."]:["bb.bb","bBOBb","bb.bb"]);
          if(kind==="marina")put(side?2:-6,y+10,"u");
        }
      }
      if(kind==="sailor"||kind==="mira"||kind==="rowan"||kind==="merchant"){
        const sailor=kind==="sailor"||kind==="mira";
        stamp(-8,y,sailor?[
          "...##########",
          "..#wwwwwwwwwm#",
          ".#wwwwwwwwwwmm#",
          ".#vmmmoogmmmmm#",
          ".#NaAAggAAAaan#",
          ".##nnnnnnnnnn##",
          "...##########"
        ]:[
          "....########",
          "...#OOOOoooo#",
          "..#OOOOooooog#",
          "..#Ooooooooog#",
          "..#aaaaaAAaaA#",
          ".#OOOOooooooog#",
          "#Oooooooooooogg#",
          ".##############"
        ]);
        if(side)stamp(-10,y+5,[".#######",sailor?"#nnnnnnn":"#Ooooooo",".######"]);
        if(sailor&&!back)stamp(side?-7:-5,y+10,side?["lllHH","shhhH","hhhH"]:["hhllLLllhh","hhHdssdHhh",".HHhhhhHH.","..HHHHHH.."]);
      }
      if(pony&&back){
        stamp(-4,y+3,[
          ".######",
          "#lLLllh#",
          "#lllhhh#",
          ".#hhHH#",
          ".#goOg#",
          ".#lhhh#",
          "#lLllhh#",
          "#lllhhH#",
          "#lhhhHH#",
          "#hhHhhH#",
          ".#hllhH#",
          ".#llhh#",
          "..#hhH#",
          "..#hH#",
          "...##"
        ]);
        if(kind==="marina")stamp(-2,y+12,["lhLlh#","hhlhH#","hLlH#","lLhH#","uLlH#","cuLh#",".cuH#","..##"]);
      }
    }
    const colors=palettes[kind];
    const runs=[];
    let prev=null;
    for(const key of Array.from(dots.keys()).sort((a,b)=>a-b)){
      const x=(key%64)-32, y=Math.floor(key/64)-32, color=colors[dots.get(key)];
      if(prev && prev[3]===color && prev[1]===y && prev[0]+prev[2]===x)prev[2]++;
      else runs.push(prev=[x,y,1,color]);
    }
    return runs;
  }
  const cache=new Map();
  return function drawActor(ctx,kind,x,y,dir="down",step=0,t=0){
    if(!Object.hasOwn(palettes,kind))kind="neighbour";
    const flying=kind==="emberfang";
    const wing=flying&&Math.floor(t/210)%2===1;
    const blink=t>0&&(t+kind.charCodeAt(0)*37)%3470<115;
    const pose=(step|0)%3;
    const key=kind+"-"+(dir==="right"?"left":dir)+"-"+pose+Number(wing)+Number(blink);
    if(!cache.has(key))cache.set(key,compose(kind,dir,pose,blink,wing));
    const left=Math.round(x),ground=Math.round(y),flip=dir==="right";
    const old=ctx.fillStyle;
    ctx.fillStyle="rgba(25,31,59,.28)";
    ctx.fillRect(left-5,ground-3,10,1);
    ctx.fillRect(left-7,ground-2,14,2);
    ctx.fillRect(left-5,ground,10,1);
    for(const [dx,dy,w,color] of cache.get(key)){
      ctx.fillStyle=color;
      ctx.fillRect(left+(flip?-dx-w:dx),ground+dy,w,1);
    }
    ctx.fillStyle=old;
  };
})();
;

// ── shore.js ──
'use strict';
// Bake a narrow, stepped shelf around the walkable coast. Movement and pier
// access still use the town's tile mask, independent of all painted details.
function drawShore(c,water,W,H){
 const r=pencil(c),rand=prng(51061),w=W*16,h=H*16;
 const pond=(x,y)=>x<190 && y<310;
 // Find the closest bank in pixels so bands turn naturally around corners.
 const near=new Uint16Array(w*h).fill(4096);
 function bank(x0,y0,x1,y1){
  for(let y=Math.max(y0-49,0);y<=Math.min(y1+49,h-1);y++){
   const v=Math.max(0,y0-y,y-y1);
   for(let x=Math.max(x0-49,0);x<=Math.min(x1+49,w-1);x++){
    const u=Math.max(0,x0-x,x-x1),d=u*u+v*v,i=y*w+x;
    if(near[i]>d)near[i]=d;
   }
  }
 }
 for(let b=0;b<H;b++)for(let a=0;a<W;a++){
  const x=16*a,y=16*b,s=water(a,b);
  if(a>0&&s!==water(a-1,b))bank(x,y,x,y+15);
  if(b>0&&s!==water(a,b-1))bank(x,y,x+15,y);
 }
 const xs=[],ys=[];
 for(let x=0;x<w;x++)xs[x]=Math.sin(x*.105)+.63*Math.sin(x*.27)+.35*Math.sin(x*.51);
 for(let y=0;y<h;y++)ys[y]=Math.cos(y*.136)+.67*Math.sin(y*.34)+.27*Math.sin(y*.61);
 const sea=['#fadc98','#fff1bc','#e1fff1','#a2f1d7','#77e5cf','#56d3cd','#40c5cb','#3bb6ca','#32adca','#309fc7'];
 const lake=['#bf9e64','#9d8862','#498d79','#6bba93','#60c79e','#52c6b2','#43b7ab','#3ab1a9','#379ea9','#2c929c'];
 for(let y=0;y<h;y++){
  let last='',from=0;
  for(let x=0;x<=w;x++){
   let color='';
   if(x<w){
    const a=x>>4,b=y>>4,d=Math.sqrt(near[y*w+x]),l=pond(x,y);
    if(water(a,b)){
     const v=xs[x]+ys[y],f=d+v*.85,n=d+v*1.9;
     const i=f<.35 ? 0 : f<1.75 ? 1 : f<3.3 ? 2 : f<4.65 ? 3 : f<6.5 ? 4 :
       n<10 ? 5 : n<14.5 ? 6 : n<22 ? 7 : n<32 ? 8 : 9;
     color=(l?lake:sea)[i];
    }else if(d<6){
     const edge=d+xs[x]*.6+ys[y]*.5;
     if(l){
      color=edge<2?'#927856':edge<3?'#cbac70':edge<4?'#ebcd8d':'';
     }else if(edge<3) color=edge<1.5?'#f5ce86':'#ffdf97';
    }
   }
   if(color!==last){
    if(last)r(from,y,x-from,1,last);
    from=x;last=color;
   }
  }
 }
 // Fine wave crests and small refractions. Sparse, with a quieter pond.
 for(let i=0;i<3500;i++){
  const x=2+Math.floor(rand()*(w-4)),y=1+Math.floor(rand()*(h-2));
  if(!water(x>>4,y>>4))continue;
  const d=Math.sqrt(near[y*w+x]),l=pond(x,y);
  if(d<5){if(!l)r(x,y,2,1,'#f7fff0');continue}
  if(l&&rand()<.48)continue;
  const long=rand(),len=2+Math.floor(long*long*6);
  const col=rand()>.36?(l?'#97f5d46b':d<12?'#d2fae1':'#8be4ed99'):(l?'#126f8377':'#166fa969');
  r(x,y,len,1,col);
  if(long>.92){
   r(x+len-2,y-1,4,1,col);r(x-2,y+1,3,1,col);
   if(!l&&rand()>.5)r(x+2,y+1,4,1,'#288fbe88');
  }
 }
 function pebble(x,y){
  r(x-2,y+1,5,1,'#ba9561');r(x-1,y,3,1,'#ffeeb6')
 }
 function shell(x,y){
  r(x-3,y+1,7,2,'#c79a68');r(x-2,y-2,5,4,'#db7857');r(x-3,y-1,7,2,'#ffb987');
  r(x-2,y-2,4,1,'#fff3cf');r(x-1,y-1,1,2,'#ffe3bc');r(x+2,y-1,1,2,'#ffe3bc');
  r(x,y+1,2,1,'#ffdbb3');
 }
 function star(x,y){
  r(x-3,y+2,7,1,'#cf9466');r(x-4,y-1,9,2,'#d77047');r(x-1,y-4,2,6,'#f9874f');
  for(let s of [-1,1]){r(x+s*2-1,y,2,2,'#f98a4f');r(x+s*3-1,y+2,2,1,'#da7449')}
  r(x-1,y-2,1,2,'#ffd78d');r(x+1,y-1,2,1,'#ffd78d')
 }
 function reed(x,y,cat){
  r(x-4,y-1,10,3,'#8e855977');
  for(let k=-2;k<=2;k++){
   const s=4+Math.floor(rand()*5);
   r(x+k,y-s,2,s,'#478a58');r(x+2*k,y-s-2,2,3,'#70b961');r(x+2*k,y-s-3,1,2,'#afdb76');
  }
  if(cat)for(let k of [-2,2]){
   const b=k<0?14:11;r(x+k,y-b,1,b-2,'#30664c');r(x+k-1,y-b,3,5,'#804b34');r(x+k-1,y-b,2,3,'#cd8751');
  }
 }
 for(const [x,y] of [[59,172],[65,174],[137,172],[144,181],[145,191],[63,267],[73,273],[130,273],[140,273],[153,261],[53,251]])reed(x,y,true);
 for(const [x,y] of [[563,110],[568,129],[555,180],[562,244],[564,350],[565,369],[550,419],[534,452],[546,503],[525,521],[465,497],[363,518],[256,519],[86,537]])reed(x,y,false);
 for(const [x,y] of [[567,150],[567,255],[565,389],[551,438],[532,500],[454,506],[381,500],[249,520],[107,536]])shell(x,y);
 for(const [x,y] of [[569,221],[567,336],[550,470],[518,534],[337,521],[77,537]])star(x,y);
 for(let i=0;i<190;i++){
  const x=15+Math.floor(rand()*(w-24)),y=12+Math.floor(rand()*(h-20));
  if(!water(x>>4,y>>4)&&near[y*w+x]>25&&near[y*w+x]<144)pebble(x,y)
 }
 function ripple(x,y){
  r(x-7,y,5,1,'#a5efe8');r(x-2,y+1,7,1,'#6acee1');r(x+3,y,5,1,'#e2fce5');
 }
 function rock(x,y,m){
  const stone=['#234c65','#386679','#587b89','#7d989c','#aabbb2','#c8d6b6'];
  function band(dx,dy,w,h,i){r(x+dx*m,y+dy*m,w*m,h*m,stone[i])}
  r(x-6*m,y-1,13*m,3*m,'#206d9a85');r(x-4*m,y+2*m,10*m,m,'#236f9c55');
  r(x-6*m,y-1,12*m,2,'#95e5df');
  band(-5,-3,10,3,0);band(-4,-5,8,3,0);band(-2,-6,4,1,0);
  band(-4,-3,8,2,1);band(-3,-5,6,2,2);band(-3,-3,4,2,2);band(-2,-5,4,2,3);
  band(-2,-5,3,1,4);band(-3,-4,2,1,5);band(-4,-3,1,1,3);band(2,-3,2,1,2);
  r(x-5*m,y,4*m,1,'#e0fae9');r(x+m,y+1,4*m,1,'#9ef3e0')
 }
 function gull(x,y){
  r(x,y,1,2,'#f7aa54');r(x+2,y,1,2,'#eb8546');
  r(x-3,y-3,8,3,'#bfd2d0');r(x-5,y-4,8,2,'#f8f9df');
  r(x-5,y-4,3,2,'#344965');r(x-2,y-3,4,2,'#98b3bc');
  r(x+2,y-6,4,5,'#fffded');r(x+4,y-5,1,1,'#283854');r(x+6,y-4,2,1,'#ffb053')
 }
 for(const [x,y,size,k] of [[634,54,1,0],[689,187,2,1],[613,402,2,2],[700,519,1,1],[415,564,2,0],[34,572,2,2],[175,530,2,1]]){
  if(k===1)rock(x-10,y-3,1);
  rock(x,y,size);
  if(k!==2)rock(x+6*size,y+4,1);
  if(k!==1)rock(x-8,y+7,1);
  if(k===2)gull(x+1,y-12);
  ripple(x+16,y+8)
 }
 rock(79,186,1);rock(135,246,1);
 // Moored dock shadow and concentrated turquoise shallows under the jetty.
 r(576,320,94,6,'#20678e99');r(579,326,84,2,'#296e9566');
 for(let k=0;k<7;k++)r(580+k*13,320,5,4+Math.floor(rand()*6),'#21526f66');
 for(let x=583;x<672;x+=25)ripple(x,332+Math.round(ys[x%h]));
}
function drawFerry(c,t,underway=false){
 const r=pencil(c),time=Number(t)||0,phase=time/590,bob=Math.round(Math.sin(phase)*1.25);
 const x=702,y=310+bob,ink='#223957',shadow='#344c6b',white='#fff9d9',red='#df4c3b',orange='#ff8850',dark='#923855';
 function box(a,b,w,h,col){r(x+a,y+b,w,h,col)}
 // Shimmering reflection, mooring line and wake.
 for(let i=0;i<8;i++){
  const shift=Math.round(Math.sin(i*1.14+phase)*1.7);
  box(-21+i+shift,1+i*2,41-2*i,2,['#12618d','#156892','#196b9366','#1c729a88','#28769888','#2881b377','#23739b55','#2080ae55'][i]);
  if(i%2)box(-12+shift,1+i*2,14+i,1,'#7dd4dc55')
 }
 if(!underway)for(let i=0;i<11;i++)r(665+i,311+Math.round((bob-9)*i/11),2,1,'#684d4a');
 // Hull in perspective. Rounded bow, gold boot stripe and white rub rail.
 box(-27,-15,56,7,ink);box(-26,-8,52,4,ink);box(-24,-4,47,3,ink);box(-21,-1,40,2,ink);
 box(-25,-11,49,6,dark);box(-23,-5,44,3,dark);box(-24,-11,47,5,red);box(-21,-6,41,2,red);
 box(-24,-7,45,1,'#ffc86c');box(21,-8,3,1,'#ffce7a');box(-20,-2,38,1,'#693450');
 box(-25,-13,52,3,white);box(-24,-10,48,1,'#e7a763');box(22,-11,4,2,white);
 for(let p of [-21,-15,-9,9,15]){box(p,-13,3,3,ink);box(p,-13,2,1,'#528195')}
 // Stern railing, twin bollards and cabin stack.
 for(let p of [-24,-20,17,22,26])box(p,-20,2,6,ink);
 box(-25,-20,10,2,shadow);box(16,-20,12,2,shadow);
 box(-25,-20,10,1,white);box(16,-20,12,1,white);
 box(-15,-34,7,12,ink);box(-14,-32,5,9,red);box(-14,-31,5,3,white);box(-16,-35,9,3,ink);box(-15,-35,6,1,'#7b8b96');
 // Pilot house with bevelled front and sunlit glass.
 box(-18,-25,35,11,ink);box(-16,-28,31,4,ink);
 box(-16,-25,31,10,'#e7c28a');box(-15,-26,27,10,white);
 box(-16,-16,31,1,'#bf7952');
 for(let p of [-13,-6,1,8]){
  box(p,-24,6,7,ink);box(p+1,-23,4,5,'#297998');box(p+1,-23,4,2,'#65d5dd');
  box(p+1,-23,2,2,'#b6ffeb');box(p+3,-21,2,1,'#99e4de')
 }
 box(-20,-29,38,4,ink);box(-16,-31,30,3,ink);box(-18,-28,34,2,'#e19337');box(-15,-30,28,3,'#ffcc57');box(-13,-30,18,1,'#fff3a5');
 box(-4,-34,12,3,ink);box(-3,-34,10,2,'#fbf1cc');
 box(-1,-36,5,2,shadow);box(0,-37,3,2,'#72e9e7');
 // Mast and fluttering pennant.
 box(4,-48,2,15,ink);box(3,-49,4,2,'#efb548');
 for(let i=0;i<12;i++){
  const sway=Math.round(Math.sin(phase*2-i*.6)),d=i>8?1:0;
  box(6+i,-47+sway+d,1,7-d*2,dark);box(6+i,-47+sway+d,1,5-d*2,red);
  if(i<10)box(6+i,-46+sway,1,1,orange);
  if(i>1&&i<6)box(6+i,-44+sway,1,2,white);
 }
 // Bright lifebuoy hanging in the centre of the hull.
 box(-6,-14,12,8,ink);box(-4,-16,8,12,ink);
 box(-5,-13,10,6,white);box(-3,-15,6,10,white);
 box(-3,-13,6,6,orange);box(-2,-12,4,4,ink);
 box(-5,-11,3,2,red);box(2,-11,3,2,red);box(-1,-15,2,3,red);box(-1,-8,2,3,red);
 for(let i=0;i<5;i++){
  const dx=Math.round(Math.cos(phase*1.75+i*2.4)*2);
  box(-25+i*11+dx,i%2,6,1,'#b6ffef');
  box(-26+i*11+dx,2+i%2,4,1,'#6cdeeb')
 }
}
;

// ── scenery.js ──
'use strict';
// Logical art grid is 16px. Static terrain is baked once per room.
const T=16;
const cityBuildings=[
 {kind:'lab',name:'Genesis Lab',x:17,y:15,w:96,h:80},
 {kind:'arena',name:'Arena',x:27,y:15,w:96,h:80},
 {kind:'home',name:'Cottage',x:16,y:27,w:64,h:56},
 {kind:'shop',name:'Market',x:27,y:27,w:64,h:56},
 {kind:'lighthouse',name:'Lighthouse',x:33,y:14,w:48,h:80},
 {kind:'clinic',name:'Healing Centre',x:11,y:16,w:80,h:64,quay:true},
 {kind:'postoffice',name:'Post Office',x:51,y:13,w:80,h:64,quay:true},
 {kind:'cafe',name:'Sunrise Café',x:62,y:13,w:80,h:64,quay:true},
 {kind:'museum',name:'Tide Museum',x:64,y:28,w:112,h:80,quay:true},
];
const towers=[{x:22,y:6,name:'North lookout'},{x:6,y:18,name:'Lily pond'},{x:32,y:28,name:'South beach'}];
function px(x){return Math.round(x*16+8)}
function py(y){return Math.round(y*16+12)}
function prng(n){return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)}
function pencil(c){
 return function(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
}
function tileCanvas(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 return cv;
}
function leaves(c,x,y,size,seed,variant=0){
 const r=pencil(c),rnd=prng(seed),p=[
 ['#234954','#236456','#28815c','#40a35f','#78c867','#b7df77'],
 ['#234657','#235a59','#237864','#329665','#5ebc68','#9cdb6a'],
 ['#364956','#356453','#508b52','#78ad4d','#acd65c','#d0e474']
 ][variant];
 function tuft(cx,cy,s,b){
  for(let j=-s;j<=s;j+=2){
   let v=Math.round(Math.sqrt(s*s-j*j)*1.18)+Math.floor(rnd()*2);
   r(cx-v,cy+j,2*v+1,2,p[j<-s*.3?b+2:j<s*.34?b+1:b]);
  }
  for(let i=0;i<s;i++){
   let u=cx+Math.floor(rnd()*s*1.5-s*.85),v=cy-Math.floor(rnd()*s*.8);
   r(u,v,2+Math.floor(rnd()*3),2,p[b+2]);r(u+1,v-1,2,1,p[Math.min(5,b+3)]);
  }
 }
 r(x-size+2,y-3,size*2,5,'#375f515c');r(x-size+6,y-5,size*2-3,6,'#26514780');
 if(size>=12){
  r(x-4,y-11,8,12,'#443944');r(x-2,y-8,4,8,'#956044');r(x-1,y-8,2,7,'#c69153');
  r(x-6,y-1,12,2,'#4a4640');r(x-4,y-2,3,2,'#a57144');
  const k=size-1;
  tuft(x,y-17,k,0);tuft(x-7,y-13,7,1);tuft(x+7,y-14,7,1);
  tuft(x+5,y-22,8,2);tuft(x-5,y-21,8,2);tuft(x,y-28,7,3);tuft(x-2,y-15,6,2);
 }else tuft(x,y-5,size,2)
}
function flower(c,x,y,k){
 const r=pencil(c);
 r(x,y+1,2,4,'#3d9152');r(x-2,y+2,2,2,'#5da444');r(x+2,y+1,2,2,'#318762');
 r(x-2,y-1,6,2,['#d85b57','#d68b4a','#8867c5'][k]);r(x-1,y,4,2,'#548c55');
 r(x-1,y-3,4,4,['#ff8171','#ffffdd','#e5a6f8'][k]);r(x,y-2,2,2,'#ffe775');
}
function fence(c,x,y){
 const r=pencil(c);
 r(x,y-4,16,5,'#45755777');r(x,y-9,16,7,'#965b42');r(x,y-8,16,4,'#efb66e');r(x,y-8,16,1,'#ffe498');
 r(x+4,y-13,7,14,'#774d44');r(x+5,y-12,4,11,'#d7955d');r(x+5,y-12,4,3,'#ffe5a0');r(x+6,y-6,2,2,'#9c6748');
}
function lantern(c,x,y){
 const r=pencil(c);
 r(x-4,y-1,10,3,'#97684180');r(x-3,y-4,7,5,'#334258');r(x-1,y-19,3,17,'#28394e');
 r(x,y-18,1,15,'#617990');r(x-4,y-25,9,10,'#29344e');r(x-3,y-23,7,6,'#e7884a');
 r(x-2,y-23,5,5,'#ffe69a');r(x-1,y-23,2,4,'#ffffdb');r(x-5,y-25,11,2,'#20334d');
 r(x-3,y-27,7,2,'#406681');r(x-1,y-29,3,2,'#2e4058')
}
function clockFountain(c,x,y,t){
 const r=pencil(c);
 function oval(w,h,off,col){
  for(let j=-h;j<=h;j++){
   const a=Math.round(w*Math.sqrt(1-j*j/(h*h)));r(x-a,y+off+j,2*a+1,1,col)
  }
 }
 oval(23,12,1,'#a17e64');oval(22,12,-2,'#8495a2');oval(22,12,-5,'#fff2ca');oval(19,10,-5,'#aac4bd');oval(17,8,-5,'#3286a1');oval(16,7,-4,'#69dfdf');
 for(let k=-16;k<=16;k+=8)r(x+k,y+Math.floor(5-k*k/70),1,4,'#62758a');
 oval(7,4,-6,'#558690');r(x-4,y-23,9,17,'#517284');r(x-3,y-23,4,16,'#fff2c6');
 oval(10,5,-19,'#677987');oval(10,5,-21,'#fbe7b5');oval(8,3,-21,'#44bace');
 const b=Math.round(Math.sin(t/410)*2);
 for(let j=-8;j<=8;j++) {
   let v=Math.floor((9-Math.abs(j))*.69);
   r(x-v,y-33+j+b,2*v+1,1,'#1a6983');r(x-v+1,y-33+j+b,v,1,'#a7fff4')
 }
 r(x-1,y-38+b,2,8,'#fffce3');
 for(let s of [-1,1])for(let a=0;a<3;a++){
  let f=(t/760+a/3)%1;r(x+s*(7+f*5),y-21+15*f*f,2,3,'#f1ffff')
 }
}
function drawBeacon(c,x,y,t,on){
 const r=pencil(c),b=Math.round(Math.sin(t/320)*2);
 r(x-9,y-3,19,5,'#34545868');r(x-7,y-6,15,7,'#374559');r(x-5,y-10,11,8,'#718096');r(x-3,y-9,6,6,'#99bfc3');
 r(x-7,y-13,15,5,'#2e4b60');r(x-5,y-12,11,2,on?'#68fff2':'#ffbc60');
 for(let i=-7;i<=7;i++){let n=Math.floor((7-Math.abs(i))*.68);r(x-n,y-22+b+i,2*n+1,1,on?'#23778b':'#a95142');r(x-n,y-22+b+i,n+1,1,on?'#68e8d5':'#ffcf65')}
 r(x-1,y-25+b,2,5,'#ffffd7');r(x+7,y-24-b,1,5,'#fff');r(x+5,y-22-b,5,1,'#fff')
}
function buildTown(){
 const W=76,H=42,cv=tileCanvas(W*T,H*T),c=cv.getContext('2d'),r=pencil(c),rnd=prng(2008);
 const blocked=new Set(),decor=[],surf=[],key=(x,y)=>x+','+y;
 function block(x,y,w=1,h=1){for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)blocked.add(key(a,b))}
 const inside=(x,y,a,b,d,e)=>x>=a&&x<=d&&y>=b&&y<=e;
 function water(x,y){
   if(x>=46)return !quay.land(x,y);
   return x>=[36,36,36,35,36,36,36,35,34,35,34,33,33][Math.min(12,Math.floor(Math.max(y,0)/3))]||
     y>=33+Math.floor(1.6*Math.sin(x*.43)) || ((x-6)**2*.8+(y-13)**2<13);
 }
 function road(x,y){
   return quay.paved(x,y)||inside(x,y,5,17,36,19)||inside(x,y,21,6,23,30)||inside(x,y,16,14,18,18)||inside(x,y,26,14,28,18)||
   inside(x,y,19,14,25,20)||inside(x,y,15,26,17,29)||inside(x,y,26,26,28,29)||inside(x,y,14,28,32,29)||
   inside(x,y,32,14,33,19)||inside(x,y,11,18,12,29)||inside(x,y,11,28,16,29)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=x*T,v=y*T;
  if(water(x,y)){
   block(x,y);
   let edge=[[1,0],[-1,0],[0,-1],[0,1]].some(([a,b])=>!water(x+a,y+b));
   r(u,v,16,16,edge?'#57cccf':y<18&&x<16?'#379ea9':'#309fc7');
   for(let i=0;i<4;i++)r(u+rnd()*10,v+rnd()*14,Math.floor(2+rnd()*5),1,rnd()<.5?'#368eb655':'#92ebee75');
   if(rnd()<.45)surf.push([u+rnd()*9,v+rnd()*12,rnd()*6]);continue;
  }
  let beach=water(x+1,y)||water(x-1,y)||water(x,y-1)||water(x,y+1);
  const track=road(x,y),stone=inside(x,y,19,14,25,20)||quay.square(x,y);
  let col=stone?'#f0d294':track?'#ebc483':beach?'#f7da94':rnd()<.55?'#8bcb65':'#8ece67';
  r(u,v,T,T,col);
  if(stone){
    for(let j=0;j<16;j+=8){r(u,v+j,16,1,'#dfba80');r(u+((v+j)%16?8:0),v+j,1,8,'#dfba80');r(u+((v+j)%16?10:2),v+j+1,5,1,'#ffe2a9')}
  }else if(track || beach){
    for(let i=0;i<8;i++)r(u+rnd()*13,v+rnd()*15,2,1,rnd()<.45?'#ce9b6199':'#fff3b0aa');
  }else{
   for(let i=0;i<9;i++)r(u+rnd()*14,v+rnd()*15,2,1,rnd()<.55?'#6ab859':'#a4d56b');
   let l=u+3+rnd()*10,m=v+4+rnd()*9;r(l,m,3,1,'#6bb354');r(l-1,m-2,1,2,'#69ad51');r(l+2,m-3,1,3,'#6aae54');
   if(rnd()<.105)flower(c,l,m,1)
  }
  if(track)for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(!road(x+dx,y+dy)&&!water(x+dx,y+dy)){
      let sx=u+(dx===1?14:0),sy=v+(dy===1?14:0);
      r(sx,sy,dx?2:16,dy?2:16,'#c09465');r(sx,sy,dx?1:16,dy?1:16,'#fbe3a6');
    }
  }
 }
 drawShore(c,water,W,H);
 // Timber pier and bollards.
 for(let x=35;x<=41;x++)for(let y=17;y<=19;y++){
  blocked.delete(key(x,y));const a=x*16,b=y*16;
  r(a,b,16,16,'#795242');
  for(let j=0;j<16;j+=8){r(a+j,b,7,16,rnd()<.5?'#c78654':'#d79a61');r(a+j,b,1,16,'#ffd58c');r(a+j+3,b+2,1,7,'#96563e77');r(a+j+2,b+13,2,1,'#754531')}
  if(y===17||y===19){let v=b+(y===17?0:12);r(a,v,16,4,'#825343');r(a,v,16,1,'#ffe2a2');if(x%2){r(a,v-7,7,12,'#6b4941');r(a+1,v-7,5,11,'#ad7550');r(a,v-7,7,4,'#ffe2a2')}}
 }
 function tree(x,y){
  if(water(x,y)||road(x,y)||inside(x,y,9,11,13,16))return;
  block(x,y);
  leaves(c,px(x)+rnd()*4-2,py(y)+rnd()*5-3,13,Math.floor(rnd()*9999),rnd()<.2?2:rnd()<.5?1:0)
 }
 for(let y=0;y<33;y++)for(let x=0;x<36;x++){
  if(y<5||x<3||(x>10&&x<32&&y<9&&(x<20||x>24))||inside(x,y,3,21,9,31)||inside(x,y,4,5,9,8)||
   inside(x,y,12,9,13,14)||inside(x,y,30,21,31,25)||inside(x,y,19,22,20,26)||inside(x,y,24,23,24,26)||
   inside(x,y,11,22,13,26)||inside(x,y,10,10,10,15)||inside(x,y,3,30,18,31)||inside(x,y,26,30,30,31)||inside(x,y,29,6,33,8))tree(x,y)
 }
 for(let [a,b,l] of [[12,16,4],[19,16,1],[25,16,1],[29,16,3],[13,21,6],[26,21,5],[13,27,2],[29,27,2],[23,30,3],[6,20,3],[24,9,5],[15,9,6]]){
   for(let x=a;x<a+l;x++){block(x,b);fence(c,x*16,py(b));for(let i=0;i<3;i++)flower(c,x*16+3+i*5,py(b)-2+rnd()*4,i%2)}
 }
 for(let [a,b] of [[15,15],[19,15],[25,15],[29,15],[14,22],[17,22],[27,22],[29,22],[10,20],[5,17],[30,26],[13,14],[31,15],[20,11],[24,11],[18,26],[24,28],[7,16],[19,27],[23,31],[32,20],[34,16]]){
  if(!water(a,b)&&!road(a,b)){block(a,b);leaves(c,px(a),py(b),7,b*a,1)}
 }
 for(let [a,b] of [[15,16],[29,16],[20,20],[24,20],[20,12],[24,12],[34,17],[34,19],[8,17],[14,27],[29,27],[24,8],[20,8]]){
  block(a,b);lantern(c,px(a),py(b))
 }
 quay.paintCity(c,blocked,water,road);
 for(let b of cityBuildings){
  const u=px(b.x)-b.w/2,v=b.y*16-b.h;
  r(u+6,v+b.h-6,b.w-3,10,'#25435755');if(b.quay)quay.facade(c,b.kind,u,v,b.w,b.h);
  else drawBuilding(c,b.kind,u,v,b.w,b.h);
  block(b.x-Math.floor(b.w/32),Math.floor(v/16),2*Math.floor(b.w/32)+1,Math.ceil(b.h/16));
  blocked.delete(key(b.x,b.y))
 }
 for(let [a,b] of [[22,6],[6,18],[32,28]]){block(a,b);decor.push({x:a,y:b,type:'beacon'})}
 // Leave both narrow paths around the plaza fountain open.
 blocked.delete("20,14");blocked.delete("24,14");
 block(21,15,3,2);decor.push({x:22,y:16,type:'fountain'});
 for(let x=20;x<=24;x++){block(x,5);fence(c,x*16,py(5))}
 for(let i=0;i<21;i++) {
  let x=px(4)+rnd()*52,y=py(11)+rnd()*60;
  r(x,y,8,4,'#247a68');r(x+1,y-1,6,4,'#83c862');r(x+1,y,3,1,'#c6e578');if(i%4===0)flower(c,x+3,y-2,2);
 }
 return {W,H,cv,blocked,decor,surf}
}
;

// ── rooms.js ──
// Room artwork and collision footprints share the same 16 px grid.
function buildRoom(kind) {
  const W=15,H=13,cv=tileCanvas(W*T,H*T),r=pencil(cv.getContext('2d'));
  const blocked=new Set();
  const lab=kind==='lab',arena=kind==='arena',shop=kind==='shop';
  const ink='#2a3049', slate='#59617a', cream='#fff1c5', gold='#efac44', lemon='#ffdc71';
  const brown='#8a5444', wood='#bd754d', tan='#dfa564', silver='#bbd8d6';
  const jade='#236e75',teal='#3faba4',ice='#86eff0',red='#bd4850',coral='#fa7450';
  const shadow='#38234546',pine='#23634f',leaf='#42a659',lime='#9ad352';
  const [low,mid,high,lit] = quay.palette(kind) || (kind==='inn'?['#12566c','#1a8690','#58c0b9','#fff2b3']:kind==='forge'?['#543f5b','#9d4351','#e17b4c','#ffdf83']:lab ? [jade,'#408597','#6bbaba',ice]:
    arena ? ['#62344a',red,'#eb6351','#ffbe67']:
    shop ? ['#954841','#c76641','#f79c48','#fff29d']:
    ['#563974','#82558d','#bd81b6','#ffd1bd']);
  function block(x,y,w=1,h=1){
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)blocked.add(i+','+j);
  }
  function panel(x,y,w,h,bg,outline=ink){
    r(x+2,y,w-4,h,outline);r(x,y+2,w,h-4,outline);
    r(x+1,y+1,w-2,h-2,bg);
  }
  function disc(x,y,a,b,col){
    for(let i=-b;i<=b;i++){
      const d=Math.round(a*Math.sqrt(1-i*i/(b+.25)**2));
      r(x-d,y+i,d*2+1,1,col);
    }
  }
  function sparkle(x,y,c){
    r(x-1,y-3,3,7,c);r(x-3,y-1,7,3,c);r(x,y,1,1,cream);
  }
  function station(i,j,width,depth,top=tan,front=wood) {
    block(i,j,width,depth);
    const a=i*T,b=j*T,w=width*T,h=depth*T;
    r(a+2,b+2,w-1,h+2,shadow);
    panel(a,b-4,w,h+4,front);
    r(a+2,b+h-5,w-4,4,shadow);
    r(a+1,b-3,w-2,h-4,top);
    r(a+2,b-3,w-4,1,cream);r(a+1,b+h-7,w-2,2,ink);
    for(let t=0;t<width;t++)r(a+5+16*t,b+h-5,6,1,cream);
  }
  function plant(i,j){
    block(i,j);
    const x=px(i),y=py(j);
    disc(x,y+1,8,2,shadow);panel(x-6,y-8,13,11,wood);
    r(x-4,y-4,4,5,tan);r(x-7,y-7,15,3,brown);r(x-6,y-7,13,1,cream);
    for(const [dx,dy] of [[0,-18],[-5,-15],[5,-14],[0,-11]]){
      disc(x+dx,y+dy,4,5,pine);disc(x+dx,y+dy-1,3,4,leaf);
      r(x+dx-2,y+dy-3,3,2,lime);r(x+dx-2,y+dy-1,1,1,lime);
    }
  }
  function rug(a,b,w,h){
    panel(a+1,b+2,w,h,shadow,shadow);panel(a,b,w,h,mid,low);
    r(a+2,b+2,w-4,h-4,lit);r(a+3,b+3,w-6,h-6,high);
    r(a+5,b+5,w-10,h-10,mid);
    for(let n=7;n<w-6;n+=5){r(a+n,b-1,2,1,lit);r(a+n,b+h,2,1,lit);}
  }
  function shelves(a,b,w,goods){
    panel(a,b,w,35,brown);r(a+2,b+3,w-4,30,'#643f43');
    for(let k=0;k<3;k++){
      const y=b+11+k*10;
      for(let x=a+4;x<a+w-5;x+=5){
        const n=(x*11+k*29)%13;
        const color=[ice,coral,lemon,'#df92b6','#9dd583',cream][n%6];
        const ht=5+n%4;
        if(goods){
          r(x+1,y-7,2,3,cream);r(x,y-5,4,5,color);r(x+1,y-4,2,2,cream);
        }else{
          r(x,y-ht,4,ht,color);r(x,y-ht,1,ht,shadow);r(x,y-ht+1,4,1,cream);
        }
      }
      r(a+1,y,w-2,3,wood);r(a+1,y,w-2,1,tan);
    }
    r(a+1,b+1,w-2,2,tan);r(a+2,b+1,w-4,1,cream);
  }
  function windowBay(a,b,w){
    panel(a,b,w,28,wood);r(a+3,b+3,w-6,22,'#7bbfe2');
    r(a+3,b+13,w-6,12,'#abe4dc');
    for(let j=0;j<6;j++){
      r(a+10-j,b+5+j,5,1,'#cdf6e9');r(a+w-12-j,b+8+j,2,1,'#d5fffa');
    }
    for(let i=5;i<w-4;i+=5)disc(a+i,b+21,3,2+(i%4),leaf);
    r(a+3,b+22,w-6,3,lime);
    r(a+3,b+13,w-6,2,cream);r(a+w/2-1,b+3,2,22,cream);
    r(a-2,b+26,w+4,3,brown);r(a-1,b+26,w+2,1,cream);
    for(const x of [a-2,a+w-5]){
      r(x,b,7,24,low);r(x+1,b,5,21,high);r(x+3,b+1,2,20,mid);
      r(x,b+14,7,2,gold);
    }
    r(a-3,b-1,w+6,2,brown);
  }
  block(0,0,15,3);block(0,3,1,9);block(14,3,1,9);block(0,12,15,1);
  // Rear wall faces south. The side walls and threshold appear in plan.
  r(0,0,240,208,ink);
  r(7,5,226,42,lab?'#a6d3d5':arena?'#57627c':'#f1c78c');
  for(let x=16;x<224;x+=16){
    r(x,7,1,37,shadow);r(x+1,7,2,36,'#fffdd425');
    r(x+4,8,8,1,'#ffffff33');
  }
  r(9,37,222,10,low);r(9,37,222,2,high);r(9,44,222,2,ink);
  for(let y=48;y<192;y+=16)for(let x=16;x<224;x+=16){
    const alt=((x+y)/16)%2;
    if(lab||shop){
      r(x,y,16,16,lab?'#79a4b1':'#ce9667');
      r(x+1,y+1,15,15,lab?(alt?'#b8d9d9':'#b1d2d5'):(alt?'#f8d79d':'#e9be82'));
      r(x+2,y+1,14,1,'#fffff585');r(x+1,y+2,1,13,'#ffffff50');
      if(((x+3*y)/16)%7===0)r(x+3,y+4,3,1,'#fffde57a');
    }else{
      for(const dy of [0,8]){
        const v=(x/16+y/16+dy/2)%5;
        r(x,y+dy,16,8,arena?'#905546':'#b27a58');
        r(x,y+dy+1,16,7,arena?['#d08e57','#cc8557','#d58c55'][v%3]:['#e4ac70','#ebb87c','#e9b371'][v%3]);
        r(x+v,y+dy+2,6,1,'#fff2b749');
        if(v%3===0)r(x+dy,y+dy,1,8,shadow);
      }
    }
  }
  r(16,48,208,4,shadow);r(16,52,4,139,shadow);r(221,48,3,144,shadow);
  for(const x of [2,225]){
    r(x,3,13,201,low);r(x+1,4,9,198,mid);r(x+1,4,3,198,high);
    for(let y=7;y<200;y+=24){r(x,y,13,3,ink);r(x+1,y+1,11,1,lit);}
  }
  for(const x of [0,136]){
    r(x,192,104,16,ink);r(x+2,193,100,11,low);r(x+2,194,100,6,mid);
    r(x+3,194,98,2,high);
  }
  r(104,192,32,16,low);r(109,192,22,16,ink);
  for(const y of [193,198,203])r(110,y,20,2,slate);
  if(quay.palette(kind)){
    quay.interior(cv.getContext('2d'),kind,{block,station,shelves,windowBay,panel,rug,plant})
  }else if(lab){
    // Sensor wall and twin cryogenic tanks.
    panel(78,4,84,38,slate);panel(81,6,78,31,'#173d63');
    for(let z=0;z<9;z++)r(85+8*z,8,1,26,'#205173');
    for(let z=0;z<5;z++)r(83,9+6*z,74,1,'#205173');
    disc(120,21,13,13,jade);disc(120,21,12,12,teal);disc(120,21,10,10,ice);
    for(const k of [-6,6])r(120+k,14,1,15,teal);
    for(const k of [-5,0,5])r(110,21+k,20,1,teal);
    for(let j=0;j<8;j++)r(85+8*j,31-j*2,8,1,cream);
    sparkle(126,15,cream);
    for(const a of [87,138])for(let j=0;j<3;j++)r(a,11+3*j,10-j*3,1,ice);
    for(const a of [24,174]){
      panel(a,9,42,31,jade);
      for(let i=0;i<4;i++)r(a+5,14+6*i,32,2,teal);
      for(let i=0;i<2;i++){
        const x=a+3+i*20;
        panel(x,6,16,37,slate);r(x+2,10,12,27,'#2e5078');
        r(x+3,11,10,24,i?teal:'#6572ba');
        for(let j=-6;j<=6;j++){
          let k=Math.round((6-Math.abs(j))*.6);
          r(x+8-k,24+j,k*2+1,1,i?ice:'#dda5fa');r(x+8-k,24+j,1,1,cream);
        }
        r(x+4,12,1,17,'#ffffff99');r(x+4,8,8,1,silver);r(x+3,39,10,2,ice);
      }
    }
    for(let a of [2,10]){
      station(a,6,3,2,silver,slate);block(a,5,3);
      const x=a*T;
      panel(x+5,81,38,21,ink);r(x+7,83,34,16,'#1e637c');
      for(let j=0;j<14;j++)r(x+9+j*2,96-(j*5%9),1,2+(j*5%9),ice);
      r(x+22,103,4,4,slate);r(x+15,106,18,2,ink);
      panel(x+11,110,26,8,slate);
      for(const b of [112,115])for(let j=0;j<7;j++)r(x+14+j*3,b,2,1,cream);
      r(x+39,111,4,5,teal);
      for(const z of [0,1,2])r(x+3+3*z,124,2,1,ice);
    }
    for(const a of [2,12]){plant(a,3);plant(a,10);}
    for(const x of [86,151]){
      r(x,49,3,109,'#5f99ac');r(x,50,1,108,ice);
      for(let y=60;y<155;y+=32)r(x-1,y,5,5,silver);
    }
    disc(120,120,24,16,'#78b2b7');disc(120,120,22,14,'#d8ede3');
    disc(120,120,20,12,'#87c9c6');
    for(const [dx,w] of [[-12,2],[-8,1],[-5,4],[1,2],[5,1],[9,3]])r(120+dx,115,w,11,jade);
  } else if(kind==='forge'){
    shelves(15,8,56,true);shelves(169,8,56,true);
    panel(84,4,72,40,slate);panel(89,8,62,35,ink);
    for(let j=0;j<20;j++){
      let a=11+j%6;
      r(91+j*3,39-a,3,a,coral);r(91+j*3,43-a,3,a-4,gold);r(91+j*3,38,3,4,lemon);
    }
    for(const a of [2,10]){
      station(a,6,3,2,slate,brown);
      const x=16*a;
      for(let j=0;j<4;j++){
       let u=x+9+9*j;r(u-1,100,3,13,brown);r(u-4,96,9,7,ink);r(u-4,97,9,4,silver);r(u,97,3,4,gold)
      }
      station(a,9,3,1,silver,slate);
      for(let n=0;n<3;n++){disc(x+8+n*15,145,6,4,ink);disc(x+8+n*15,143,5,4,n%2?ice:gold)}
    }
    rug(90,101,60,53);
    for(let j=-12;j<=12;j++)r(120-Math.abs(j),118+j,Math.abs(j)*2+1,1,lit);
    r(108,132,25,2,gold);disc(120,135,3,3,lemon);
  } else if(kind==='inn'){
    for(const x of [26,99,171])windowBay(x,9,42);
    for(const a of [2,10]){
      const x=a*T;
      block(a,4,3,4);panel(x,59,48,68,brown);panel(x+2,61,44,62,tan);
      panel(x+4,63,40,54,cream);panel(x+8,67,32,13,silver);
      r(x+5,82,38,34,mid);r(x+5,84,38,3,lit);
      for(let i=0;i<3;i++)sparkle(x+13+i*11,99,cream);
      plant(a===2?2:12,10)
    }
    rug(89,61,62,96);disc(120,121,19,19,low);disc(120,121,16,16,high);
    for(let x=110;x<132;x++)r(x,121+Math.sin(x*.39)*3,1,3,cream);
  } else if(arena){
    for(const x of [37,75,165,203]){
      r(x-11,7,23,3,ink);r(x-9,9,19,25,low);r(x-8,9,17,23,red);
      for(let n=0;n<8;n++)r(x-8+n,32+n,17-2*n,1,n===7?gold:red);
      sparkle(x,20,lemon);r(x-9,10,19,1,gold);
    }
    panel(97,3,46,41,low);panel(100,6,40,34,ink);
    r(109,10,22,3,lemon);r(110,13,20,9,gold);
    for(let n=0;n<6;n++)r(110+n,22+n,20-2*n,1,gold);
    r(118,26,4,7,lemon);r(113,32,14,3,gold);r(107,35,26,2,wood);
    for(const a of [105,129]){r(a,14,6,2,lemon);r(a,20,6,2,lemon);r(a+2,16,2,4,gold);}
    sparkle(116,16,cream);
    rug(59,59,122,101);
    disc(120,113,41,29,'#882f48');disc(120,113,39,27,coral);
    disc(120,113,35,24,'#cf4949');disc(120,113,33,22,low);
    for(let j=-17;j<=17;j++){
      const d=Math.round((17-Math.abs(j))**2/14);
      r(120-d,113+j,2*d+1,1,j<0?lemon:gold);
    }
    for(const a of [1,12]){
      for(const j of [4,7,10]){
        station(a,j,2,1,wood,brown);
        const x=a*T,y=j*T;
        r(x+1,y-2,30,4,ink);r(x+3,y-2,26,1,silver);
        for(const t of [5,9,20,24]){
          r(x+t,y-8,4,15,ink);r(x+t+1,y-7,2,12,slate);r(x+t+1,y-6,2,3,silver);
        }
      }
    }
  } else if(shop){
    shelves(20,8,62,true);shelves(158,8,62,true);windowBay(99,9,42);
    for(const a of [2,10]){
      station(a,6,3,2,wood,brown);
      for(let n=0;n<3;n++){
        const x=a*T+n*15+2;
        r(x,93,14,27,brown);r(x+1,94,12,25,tan);
        for(let k=0;k<4;k++)for(let j=0;j<2;j++){
          const u=x+4+j*6,v=97+6*k+(j%2);
          disc(u,v,3,3,brown);disc(u,v-1,2,2,[coral,lemon,lime,'#bd91eb',ice][(a+n)%5]);
          r(u-1,v-2,1,1,cream);r(u,v-4,2,1,pine);
        }
      }
      r(a*T+1,119,46,2,cream);r(a*T+2,122,44,2,tan);
    }
    for(const a of [2,12]){plant(a,10);plant(a,3);}
    rug(93,68,54,84);
    for(let j=-14;j<=14;j++){
      let k=14-Math.abs(j);r(120-k,115+j,2*k+1,1,lit);
      if(k>3)r(123-k,115+j,2*k-5,1,mid);
    }
  } else {
    windowBay(94,9,52);shelves(166,8,48,false);
    panel(35,9,34,26,brown);r(38,12,28,20,'#7dc5e5');disc(57,18,4,4,lemon);
    for(let j=0;j<11;j++){r(49-j,21+j,j*2+1,1,j<4?cream:pine);r(59-j,24+j,j+6,1,leaf);}
    r(38,30,28,2,teal);r(36,33,32,2,brown);
    block(2,4,3,4);
    panel(31,58,50,69,brown);panel(34,60,44,64,wood);
    panel(36,65,40,53,cream);panel(41,67,30,15,silver,'#ba8290');
    r(43,68,26,10,cream);r(37,82,38,35,mid);r(37,83,38,4,lit);
    r(39,87,3,28,high);r(69,87,4,28,low);r(36,111,40,3,high);
    sparkle(56,99,lemon);r(34,116,44,4,tan);
    station(10,5,3,2,tan,brown);
    panel(167,80,23,17,cream,brown);r(178,81,1,15,tan);
    for(const a of [169,181])for(const b of [84,87,90,93])r(a,b,6,1,wood);
    r(198,83,3,9,brown);r(194,92,11,2,brown);panel(193,75,13,11,lemon,brown);
    r(195,76,3,8,cream);r(194,82,11,2,gold);
    rug(88,103,64,54);
    for(const x of [103,120,137])sparkle(x,129,lit);
    plant(2,10);plant(12,10);plant(12,3);
  }
  rug(102,170,36,20);
  return {W,H,cv,blocked,decor:[],surf:[]};
}
;

// ── tidal-land.js ──
'use strict';
// The footbridges connect three islands in a loop. All trail and shore art is
// baked once in world pixels so travelling across a long route stays inexpensive.
function buildCoast(){
 const W=52,H=36,cv=tileCanvas(W*T,H*T),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),surf=[],random=prng(875932),int=n=>Math.floor(random()*n);
 const key=(x,y)=>x+','+y;
 const island=Array.from({length:H},()=>Array(W).fill(0));
 function shore(id,edges){
  for(let i=1;i<edges.length;i++){
   const [a,l,b]=edges[i-1],[z,j,k]=edges[i];
   for(let y=a;y<=z;y++){
    const f=(y-a)/(z-a);
    for(let x=Math.round(l+(j-l)*f);x<=Math.round(b+(k-b)*f);x++)island[y][x]=id;
   }
  }
 }
 shore(1,[[4,11,15],[6,7,18],[9,7,20],[12,9,20],[15,8,18],[17,8,17],[19,9,17],[22,8,19],[24,8,18],[27,11,16],[28,13,15]]);
 shore(2,[[18,25,29],[20,24,33],[23,22,34],[25,23,33],[27,23,35],[29,25,34],[31,29,32]]);
 shore(3,[[3,37,41],[5,33,45],[7,32,46],[9,30,45],[11,30,46],[13,31,47],[15,30,47],[17,30,49],[19,32,49],[20,36,48],[22,37,46],[24,39,46],[26,42,43]]);
 const land=(x,y)=>island[y]?.[x]||0;
 const cells=Array.from({length:W*H},(_,i)=>[i%W,Math.floor(i/W)]);
 const pier=(x,y)=>x>=3&&x<=9&&y>=18&&y<=20;
 const water=(x,y)=>!land(x,y);
 const paths=[
  [[8,19],[12,19],[12,16],[14,14],[14,12],[17,11],[20,11]],
  [[12,19],[15,19],[16,21],[16,23],[19,23]],
  [[23,23],[27,23],[31,23],[31,20]],
  [[31,17],[34,17],[38,18],[46,18]],
  [[30,11],[34,11],[38,12],[41,12],[42,14],[42,18]]
 ];
 function onPath(x,y){
  for(const points of paths)for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],[a,b]=points[i],dx=a-u,dy=b-v;
   const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
   if((x-u-dx*t)**2+(y-v-dy*t)**2<1.52)return true;
  }
  return false;
 }
 // Chamfer distance to the surf, evaluated on a two-pixel grid.
 const sw=W*8,sh=H*8,dist=new Uint16Array(sw*sh).fill(900);
 for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
  const i=x+y*sw,b=water(x>>3,y>>3);
  if((x>0&&b!==water((x-1)>>3,y>>3))||(y>0&&b!==water(x>>3,(y-1)>>3)))dist[i]=0;
 }
 for(const s of [1,-1])for(let j=0;j<dist.length;j++){
  let i=s===1?j:dist.length-1-j;
  dist[i]=Math.min(dist[i],(dist[i-s]??900)+2,(dist[i-s*sw]??900)+2,(dist[i-s*(sw+1)]??900)+3,(dist[i-s*(sw-1)]??900)+3);
 }
 const depth=(x,y)=>dist[(x>>1)+(y>>1)*sw];
 const track=island.map((row,y)=>row.map((v,x)=>Boolean(v&&onPath(x,y))));
 const salt=['#ffffff','#fffad4','#bffce1','#80f0d8','#57dece','#3bd1cf','#2fc1cc','#26adc9','#239ac3','#2286b6','#2374a9'];
 const ax=Array.from({length:W*16},(_,x)=>Math.sin(x*.149)+Math.sin(x*.046)*1.6+.5*Math.cos(x*.43));
 for(let y=0;y<H*16;y++){
  const ny=Math.sin(y*.195)*.88+Math.sin(y*.059)+Math.cos(y*.484)*.4;
  let prev='',begin=0;
  for(let x=0;x<=W*16;x++){
   let colour='';
   if(x<W*16){
    const d=depth(x,y),k=ax[x]+ny,z=d+k,i=land(x>>4,y>>4);
    if(i===0){
     const v=d+k*Math.min(3,.45+d/8);
     colour=salt[v<1?0:v<2?1:v<4?2:v<7?3:v<10?4:v<15?5:v<23?6:v<35?7:v<48?8:v<75?9:10];
    }else{
     const grass=i===2?40:23;
     colour=z<2?'#f7ce88':z<6?'#ffdf98':z<grass?'#ffe59e':track[y>>4][x>>4]?'#f4cc8a':z<grass+2?'#c4b55b':z<grass+5?'#d4df6b':i===2?'#a6d563':'#83cf74';
    }
   }
   if(colour!==prev){
    if(prev)r(begin,y,x-begin,1,prev);
    begin=x;prev=colour;
   }
  }
 }
 function star(x,y){
  r(x-4,y+1,8,2,'#be855c');r(x-5,y-2,10,2,'#e26945');r(x-1,y-5,3,7,'#ff8b59');
  r(x-3,y,2,3,'#f17c4d');r(x+2,y,2,3,'#ee7048');r(x-1,y-2,2,2,'#ffe498');
 }
 function shell(x,y){
  r(x-3,y+1,7,2,'#b68a60');r(x-3,y-2,7,4,'#df8973');r(x-2,y-3,5,5,'#fcae89');
  r(x-2,y-3,5,1,'#fff0c9');r(x-3,y-2,2,2,'#fffce4');r(x,y-2,1,3,'#ffe7c1');r(x+2,y-2,1,2,'#ffdaa8');
 }
 function ripple(x,y){
  r(x-5,y,5,1,'#91ebf2');r(x,y+1,6,1,'#6ad4eb');r(x+4,y,5,1,'#d1ffed');
 }
 for(let [a,b] of cells){
  const wet=water(a,b);
  if(wet)blocked.add(key(a,b));
  for(let t=0;t<(wet?4:10);t++){
   const x=a*16+1+int(13),y=b*16+1+int(13),d=depth(x,y);
   if(wet){
    if(t===0&&random()<.62&&!pier(a,b))surf.push([x,y,random()*6]);
    if(d<4||random()<.35)continue;
    r(x,y,2+int(6),1,random()<.4?'#175c9766':'#98f1f477');
    if(random()<.06)ripple(x,y);
   }else if(track[b][a]||d<(land(a,b)===2?43:26)){
    r(x,y,1+int(3),1,random()<.45?'#c792594e':'#fff6bd9b');
    if(t===0&&d>6&&d<20&&random()<.13)(random()<.52?star:shell)(x,y);
   }else{
    r(x,y,2+int(2),1,random()<.53?'#5ab66c':'#acdd77');
    if(!t){
     r(x-1,y,4,2,'#51a263');r(x+2,y-2,2,2,'#48a360');r(x-2,y-2,2,2,'#5cb55f');
     if(random()<.26)flower(c,x,y,int(3))
    }
   }
  }
  if(!wet&&track[b][a])for(let [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   if(track[b+dy]?.[a+dx])continue;
   for(let n=0;n<16;n+=2){
    let x=a*16+(dx>0?14:dx<0?0:n),y=b*16+(dy>0?14:dy<0?0:n);
    if(depth(x,y)<(land(a,b)===2?42:25))continue;
    r(x,y,2,2,'#c19b62');r(x-dx*2,y-dy*2,2,2,'#ffe39c');
    if(random()<.3)r(x+dx*2,y+dy*2,2,2,'#d7bf72')
   }
  }
 }
 function post(x,y){
  r(x-4,y-10,8,13,'#664455');r(x-3,y-10,6,12,'#a05d44');r(x-2,y-10,2,11,'#efaa62');
  r(x-4,y-12,8,5,'#7c4d40');r(x-3,y-11,6,3,'#ffcd79');r(x-3,y-11,5,1,'#fff2b0');
  r(x-4,y-5,8,2,'#fce9ab');r(x-4,y-3,8,1,'#bd885c')
 }
 function flag(x,y,red){
  r(x-1,y-33,3,34,'#604353');r(x,y-33,1,32,'#f9b878');r(x-2,y-35,5,5,'#624251');r(x-1,y-34,3,3,'#ffda68');
  for(let j=0;j<14;j++){
   const q=1+Math.floor(j*.31);
   r(x+2+j,y-30+q,1,12-2*q,red?'#b4404a':'#325181');
   r(x+2+j,y-30+q,1,10-2*q,red?'#ff7756':'#65ddd6')
  }
  r(x+4,y-26,4,2,'#ffefa5');post(x,y)
 }
 function pierWalk(x0,y0,x1,y1,vertical=false){
  const X=x0*16,Y=y0*16,w=16*(x1-x0+1),h=16*(y1-y0+1);
  r(X+3,Y+4,w,h,'#163b5e77');r(X,Y+2,w,h,'#714544');r(X,Y,w,h,'#814e42');
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)blocked.delete(key(x,y));
  const n=vertical?h:w,d=vertical?w:h;
  for(let i=0;i<n;i+=8){
   const pl=(a,b,l,m,col)=>vertical?r(X+b,Y+a,m,l,col):r(X+a,Y+b,l,m,col);
   pl(i,0,7,d,random()<.38?'#c9804f':'#d99053');pl(i,0,1,d,'#ffca78');
   for(let j=0;j<5;j++)pl(i+int(4)+1,int(d-9),1,2+int(7),'#a565426b');
   for(let j of [4,d-6])pl(i+2,j,2,2,'#945443')
  }
  for(let j of [0,d-4]){
   if(vertical){r(X+j,Y,4,h,'#935647');r(X+j,Y,1,h,'#ffcb81')}
   else{r(X,Y+j,w,4,'#8b5040');r(X,Y+j,w,1,'#ffda82')}
   for(let i=6;i<n;i+=26){
    const xx=vertical?X+j+2:X+i,yy=vertical?Y+i:Y+j+2;
    post(xx,yy);
   }
  }
 }
 pierWalk(3,18,9,20);pierWalk(18,11,32,12);pierWalk(17,22,24,24);pierWalk(30,16,32,21,true);
 function boulder(x,y,n,inSea){
  const shadow=inSea?'#10527b8c':'#6859496d';
  r(x-n-1,y-1,2*n+5,3,shadow);
  for(let h=0;h<n;h++){
   const width=n-Math.floor(h*h*.7/n),left=x-width,mid=x+Math.floor(n*.32-h*.36);
   r(left,y-h,width*2+1,1,'#3e4966');
   if(h>0&&h<n-1){
    r(left+1,y-h,width*2-1,1,h<n*.35?'#666384':'#83799a');
    r(left+1,y-h,mid-left,1,h<n*.45?'#9b89a0':h>=n*.8?'#ffdaaa':'#ceabb2');
    if(h>n*.5)r(left+1,y-h,2,1,'#f5c799')
   }
  }
  if(inSea){r(x-n-2,y+1,n*2+3,1,'#85f0d9');r(x-1,y+1,n,1,'#f4fff6');r(x+n,y-1,4,1,'#cafdf1')}
 }
 function palm(x,y,bend){
  const s=bend;
  r(x-9,y-1,20,5,'#614e5266');r(x-5,y-3,11,5,'#594956');
  for(let i=0;i<30;i++){
   const xx=x+s*Math.round(7*Math.sin(i*.07)),w=i<6?4:3;
   r(xx-w,y-i,w*2+1,1,'#634450');r(xx-w+1,y-i,w*2-1,1,i%6===0?'#9f5740':'#c07643');
   if(i%6)r(xx-w+1,y-i,2,1,i%6===1?'#f9db88':'#f5a956')
  }
  x+=s*6;y-=28;
  for(const [dx,dy,b] of [[-15,-12,0],[12,-17,0],[1,-18,0],[-22,2,1],[21,3,1],[-14,14,0],[14,13,0],[1,11,1]]){
   const pal=b?['#225457','#218361','#35b665','#a0db62']:['#224956','#19635b','#299a60','#6cc959'];
   for(let i=0;i<=18;i++){
    const f=i/18,a=x+dx*f,z=y+dy*f-9*Math.sin(f*Math.PI);
    const w=1+Math.round(Math.sin(Math.PI*f)*2.4);
    r(a-w,z-w,w*2+2,w*2+4,pal[0]);r(a-w,z-w+1,w*2+1,w*2+1,pal[1]);
    r(a-w,z-w,w*2,w+1,pal[2]);r(a-w,z-w,w,1,pal[3]);
    if(i===7||i===11)r(a-w,z+w+1,2,3,pal[0])
   }
  }
  for(let [a,b] of [[-4,1],[1,3]]){
   r(x+a-1,y+b,6,6,'#684445');r(x+a,y+b,4,5,'#d07942');r(x+a,y+b,3,2,'#ffc967')
  }
 }
 // Eroded cliff faces with a flower meadow along the upper edge.
 function crag(l,b,len){
  for(let n=0;n<len;n++){
   const a=l+n,x=a*16,yy=b*16;
   for(let z=b-2;z<=b;z++)blocked.add(key(a,z));
   r(x,yy-24,16,40,'#705572');r(x,yy-24,16,37,'#a07173');
   for(let j=0;j<16;j+=4){
    let h=3+int(8);
    r(x+j,yy-20,4,20+h,j===12?'#a06a6b':'#c68b72');
    r(x+j,yy-17,2,17+h,'#e3a374');r(x+j+1,yy-12,1,7,'#ffc883');
   }
   r(x,yy-1,16,2,'#9e6467');r(x,yy,13,1,'#d9916d');
   r(x,yy-32,16,20,'#49705d');r(x,yy-32,16,17,'#80c865');r(x,yy-19,16,3,'#bed767');
   for(let i=0;i<4;i++){
    r(x+4*i,yy-16,3,2+int(5),'#79ad50');
    if(random()<.6)flower(c,x+4*i,yy-23-int(4),int(3));
   }
   if(n%2===0)leaves(c,x+9,yy-26,10,int(9999),1);
   if(random()<.5)boulder(x+8,yy+15,6,false)
  }
 }
 crag(8,8,12);crag(33,7,13);crag(36,16,5);
 for(let [a,b] of [[8,10],[10,11],[17,10],[18,15],[9,16],[13,18],[10,23],[12,25],[16,26],[25,21],[25,26],[32,26],[32,30],[33,14],[34,10],[43,10],[45,14],[48,16],[37,20],[42,23],[45,22]]){
  if(!land(a,b)||track[b][a])continue;
  blocked.add(key(a,b));palm(px(a),py(b),random()<.5?-1:1);
  flower(c,px(a)+6,py(b)-2,int(3))
 }
 for(let [a,b] of [[5,9],[5,15],[4,24],[7,28],[16,31],[21,28],[20,18],[22,7],[25,9],[27,15],[28,6],[35,26],[39,29],[45,28],[48,24],[49,11],[48,6],[10,2],[30,32],[19,14]]){
  if(land(a,b))continue;
  boulder(px(a),py(b),12+int(7),true);boulder(px(a)+12,py(b)+4,5+int(4),true);
  boulder(px(a)-10,py(b)+6,4+int(3),true)
 }
 for(let [a,b] of [[10,15],[14,16],[17,17],[9,23],[15,25],[27,20],[28,26],[32,28],[32,9],[36,14],[43,15],[44,20],[41,21],[43,22]]){
  if(!land(a,b)||track[b][a])continue;
  blocked.add(key(a,b));boulder(px(a)-2,py(b)-2,10,false);boulder(px(a)+6,py(b),6,false);
 }
 flag(54,291,true);flag(141,291,false);flag(298,178,true);flag(512,178,true);
 flag(286,355,false);flag(385,355,false);flag(482,263,true);flag(525,343,true);
 // Village entrance. Two whitewashed pillars and an ochre trail marker.
 for(let b of [16,20]){
  let x=px(46),y=py(b);
  blocked.add(key(46,b));r(x-8,y-5,17,7,'#66506a');
  r(x-6,y-33,13,30,'#766687');r(x-5,y-32,10,28,'#cec9b8');r(x-5,y-32,6,28,'#fff0c9');
  r(x-7,y-34,15,5,'#3c5971');r(x-6,y-34,13,3,'#61c7bf');r(x-4,y-38,9,5,'#396a80');r(x-3,y-39,7,4,'#99eae0');
  if(b===16)flag(x,y-38,true);flower(c,x-9,y-2,1);flower(c,x+7,y-1,0)
 }
 for(let n=0;n<2;n++)for(let j=-4;j<=4;j++){
  r(px(46)-7+n*7-Math.abs(j),py(18)-4+j,4,1,'#c48748');
  r(px(46)-8+n*7-Math.abs(j),py(18)-5+j,3,1,'#ffffda')
 }
 // The elevated meadow above each cliff is too high to walk onto.
 for(let [a,b] of cells){
  if(!((b<6&&land(a,b)===1)||(b<5&&land(a,b)===3)))continue;
  blocked.add(key(a,b));leaves(c,px(a),py(b)+5,13,int(65536),int(2));
 }
 // Spring water spills from a notch in the east cliff into a tiny rock pool.
 for(let a=36;a<=39;a++)blocked.add(key(a,8));
 for(let j=-7;j<=7;j++){
  const n=Math.round(Math.sqrt(49-j*j)*4),v=136+j;
  r(608-n,v,2*n,1,'#31626a');
  if(n>3)r(611-n,v,2*n-6,1,j>3?'#74ebd1':'#39bbcb');
 }
 for(let j=0;j<35;j++){
  const y=100+j,w=12+Math.floor((j/17)**2);
  r(608-w,y,w*2,1,'#246782');r(610-w,y,w*2-4,1,'#41cbdf');
  r(610-w,y,4,1,'#b1f4e6');r(604+w,y,3,1,'#77e0de');
  if(j<4)r(610-w,y,w*2-4,1,j===0?'#3baebc':'#b4ffff');
 }
 for(let j=0;j<13;j++)r(598+int(20),103+int(18),1,4+int(11),'#c9ffff');
 for(let j=0;j<17;j++)r(588+int(35),129+int(10),4+int(5),1+int(2),'#eaffee');
 for(let n of [-1,1]){boulder(608+24*n,138,8,false);boulder(608+17*n,142,5,false)}
 for(let x=592;x<630;x+=8)surf.push([x,131+int(8),int(6)]);
 // The old signal flag is tied to a beached skiff on the south island.
 for(let x=28;x<=30;x++)blocked.add(key(x,28));
 const ox=472,oy=458;
 r(ox-23,oy,47,4,'#77584277');
 for(let j=0;j<14;j++){
  const a=19+Math.round(j*.43),y=oy-j;
  r(ox-a,y,a*2,1,'#684357');r(ox-a+2,y,a*2-4,1,j%4?'#b76140':'#904a3e');
  if(j>8)r(ox-a+1,y,a*2-2,1,j===9?'#ffbc66':'#ffe7a4');
 }
 r(451,444,42,3,'#8a4a37');r(452,446,39,2,'#f9c17d');r(463,445,2,3,'#794847');r(483,444,2,3,'#794847');
 r(471,411,3,36,'#67374a');r(472,411,1,35,'#fec16f');
 for(let y=0;y<24;y++){
  const n=3+Math.round(15*y/24);
  r(471-n,416+y,n,1,'#91535a');r(472-n,416+y,n-1,1,y%12>7?'#d84e43':'#ffebbb');
 }
 r(474,412,11,4,'#ca454b');r(474,412,8,2,'#ff8050');r(470,410,5,3,'#ffbb51');
 for(let [a,b] of [[10,17],[14,20],[12,21],[11,26],[31,14],[40,10],[39,21],[44,13],[34,16],[27,26],[29,21],[43,20],[37,15]]){
  if(!land(a,b)||track[b][a]||blocked.has(key(a,b)))continue;
  for(let j=0;j<4;j++)flower(c,px(a)+int(13)-7,py(b)-int(8),j%3);
 }
 // Small, sunlit pools beneath the coral shelves of the southern shore.
 for(const [x,y] of [[438,329],[398,416],[531,430]]){
  for(let j=-4;j<=4;j++){
   const n=Math.floor(Math.sqrt(16-j*j)*3)+2;
   r(x-n,y+j,n*2,1,j>1?'#fff3c7':'#d59d6c');
   r(x+1-n,y+j,n*2-1,1,j>1?'#6ce9d1':'#49c1c9')
  }
  ripple(x-2,y);shell(x+9,y+3);surf.push([x-5,y-2,int(6)]);
 }
 for(let i=surf.length-1;i>=0;i--){
  const [x,y]=surf[i],a=x>>4,b=y>>4;
  if(water(a,b)&&!blocked.has(key(a,b)))surf.splice(i,1)
 }
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── brinebell.js ──
'use strict';
// Brinebell Cove. Tide marks, the quay shadow and the collision mask share a shoreline.
function buildCove(){
 const W=36,H=30,cv=tileCanvas(W*T,H*T),c=cv.getContext('2d'),r=pencil(c),rnd=prng(4042);
 const blocked=new Set(),surf=[],key=(x,y)=>x+','+y;
 const block=(a,b,w=1,h=1)=>{for(let i=a;i<a+w;i++)for(let j=b;j<b+h;j++)blocked.add(key(i,j))};
 const ink='#283853',wood='#915040',tan='#d48755',cream='#ffedb7',white='#fffbe0',gold='#ffbe41',coral='#ed5946',deep='#186778';
 function oval(x,y,w,h,col){
  for(let i=-h;i<=h;i++){let l=Math.round(Math.sqrt(1-i*i/(h+.24)**2)*w);r(x-l,y+i,l*2+1,1,col)}
 }
 function tri(x,y,w,h,col){
  for(let j=0;j<h;j++){let a=Math.floor(j*w/h);r(x-a,y+j,a*2+1,1,col)}
 }
 function flag(x,y){
  r(x,y-18,2,19,ink);r(x-1,y-19,4,3,gold);
  for(let j=0;j<13;j++){
   const yy=y-15+Math.round(Math.sin(j*.57)),v=j>9?2:0;
   r(x+2+j,yy+v,1,9-v*2,'#963350');r(x+2+j,yy+v,1,7-v*2,coral);
   if(j>2&&j<7)r(x+2+j,yy+2,1,3,white);
  }
 }
 function pennants(x,y,n){
  for(let i=0;i<n;i++){
   const yy=y+Math.round(Math.sin(i*Math.PI/n)*9),p=i%10;
   r(x+i,yy,1,2,ink);
   if(p<9&&i>1&&i<n-2){
    let d=8-Math.floor(Math.abs(p-4)*1.7),j=Math.floor(i/10)%4;
    r(x+i,yy+1,1,d+2,ink);r(x+i,yy+1,1,d+1,[coral,gold,'#24c4b5',white][j]);
   }
  }
 }
 const coast=x=>x<3?24:x<6?23:x<9?22:x<12?21:x<15?20:x<22?19:x<25?20:x<29?21:x<32?22:23;
 const road=(x,y)=>(x<29&&y>=15&&y<=17)||(x>9&&x<13&&y>=12&&y<16)||(x>=24&&x<=26&&y>=12&&y<16)||(y>=17&&y<21&&x>=26&&x<=28)||(x>=15&&x<=21&&y>=12&&y<=18);
 // Surf, sea grass and stone lanes.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=T*x,v=T*y;
  if(y>=coast(x)){
   block(x,y);
   for(let k=0;k<T;k++){
    let d=v+k-coast(x)*T+Math.round(6*Math.sin(x*.76+k*.03)+2*Math.sin(k*1.2));
    r(u,v+k,16,1,d<8?'#4abaa9':d<17?'#56dcc7':d<28?'#40cecb':d<43?'#2fbccd':d<70?'#27accc':d<99?'#249cca':'#238dc1')
   }
   for(let i=0;i<6;i++)r(u+rnd()*12,v+rnd()*15,1+Math.floor(rnd()*5),1,rnd()>.4?'#b3fded89':'#116aa98a');
   if(rnd()>.42)surf.push([u+2,v+rnd()*15,rnd()*6]);continue
  }
  const path=road(x,y),square=x>14&&x<22;
  r(u,v,T,T,path?square?'#f3d593':'#e8c085':'#89cc69');
  if(path)for(let t=0;t<2;t++){
   let yy=v+t*8,xx=u+t*8;r(u,yy,16,1,'#ca936988');r(xx,yy,1,8,'#ca936988');
   r(xx+1,yy+1,7,1,'#fff0b4');r(u+2+rnd()*9,yy+2+rnd()*4,3,1,'#ffe6ac')
  }else{
   for(let j=0;j<11;j++)r(u+rnd()*14,v+rnd()*15,2,1,rnd()>.5?'#b3e16c':'#68b65a');
   if(rnd()<.18)flower(c,u+6,v+8,Math.floor(rnd()*3))
  }
 }
 // Quayside stone blocks.
 for(let x=0;x<W;x++){
  const u=x*T,v=coast(x)*T;
  r(u,v,16,18,'#2b687b66');r(u,v,16,13,ink);r(u,v,15,11,'#546180');
  for(let j=0;j<2;j++){
   r(u+1+j*8,v+1,7,8,'#9b8690');r(u+1+j*8,v+4,5,3,'#bdaa9e');
   r(u+2+j*8,v+10,3,2,'#488785');r(u+1+j*8,v+14+j,4,1,'#97f1d9');
  }
  r(u,v-4,16,5,'#715361');r(u,v-4,15,4,'#e4b281');r(u,v-4,15,2,cream);
  if(x%2===0&&(x<25||x>29))r(u+4,v-7,9,3,'#77a559')
 }
 // Boats on the tide, warm striped cotton sails.
 function sail(x,y,accent){
  oval(x,y+4,24,5,'#11638e9a');r(x-5,y-40,2,37,ink);flag(x-5,y-33);
  for(let j=0;j<31;j++){
   const w=Math.floor(.67*j);
   r(x-2,y-43+j,w+1,1,ink);if(j>1)r(x-2,y-43+j,w,1,j%14<5?accent:white);
   if(j>6)r(x-3-w*.83,y-41+j,Math.ceil(w*.75)-3,1,j>28?cream:white)
  }
  for(let j=0;j<9;j++){
   let w=22-Math.floor(j*j/9);r(x-w,y-8+j,w*2+1,1,ink);
   r(x-w+2,y-8+j,w*2-4,1,j<=1?cream:j===4?gold:j<7?wood:ink)
  }
  r(x-22,y+1,10,1,white);r(x+9,y+3,12,1,'#a1e9e9')
 }
 sail(83,453,coral);sail(314,402,'#3992ce');sail(365,436,gold);sail(525,447,coral);
 // Main jetty.
 for(let y=21;y<=26;y++)for(let x=26;x<=28;x++){
  blocked.delete(key(x,y));let a=x*T,b=y*T;
  r(a+4,b+6,16,16,'#105f8999');r(a,b,16,16,wood);
  for(let i=0;i<16;i+=4){
   r(a,b+i,16,3,rnd()<.4?'#c78256':'#d99861');r(a,b+i,16,1,'#fbd98d');
   r(a+rnd()*9,b+i+2,5,1,'#ad5c40')
  }
  if(x!==27){const sx=a+(x===28?13:0);r(sx,b,3,16,wood);if(y%2===0){
   r(sx-2,b,7,11,ink);r(sx-1,b+1,5,9,tan);r(sx-2,b,7,3,cream);r(sx,b,3,2,gold)
  }}
 }
 function planter(x,y){
  oval(x,y,7,2,'#62423f55');r(x-5,y-8,11,9,ink);r(x-4,y-7,9,7,wood);r(x-4,y-7,6,7,tan);
  r(x-6,y-9,13,4,'#a64439');r(x-6,y-9,13,2,cream);
  for(let i=-1;i<2;i++)flower(c,x+i*4,y-11-Math.round(rnd()*3),i+1)
 }
 // Twin harbour houses, with distinctive roof tiles, glazing and trade signs.
 function house(x,y,inn){
  const p=inn?['#753953','#b13b51','#ec5f44','#ff9462','#ffd38c']:['#3c3a63','#36507b','#25749a','#36b6bd','#8ae7d7'];
  const q=(a,b,w,h,color)=>r(x+a,y+b,w,h,color);
  oval(x,y-3,34,8,'#35564166');
  q(-29,-35,58,35,ink);q(-27,-33,54,30,'#d29a69');q(-26,-30,52,23,cream);
  for(let j=-27;j<=27;j+=18){q(j-1,-27,3,24,wood);q(j,-26,1,21,tan)}
  for(const a of [-23,13]){
   q(a-1,-20,13,15,'#aa614f');q(a,-19,11,11,ink);
   for(const b of [1,6]){
    q(a+b,-18,4,9,deep);q(a+b,-18,4,6,'#54cfcf');q(a+b,-18,4,2,'#d3fff1');q(a+b+1,-14,2,1,white);
   }
   q(a-2,-8,15,2,cream)
  }
  q(-8,-21,16,21,ink);q(-6,-19,12,19,wood);q(-5,-18,9,18,tan);q(-4,-17,8,8,ink);q(-3,-16,6,6,'#66dcd7');q(2,-6,2,2,cream);
  q(-10,-2,20,4,ink);q(-9,-1,18,2,'#c4c7b5');q(-8,-1,16,1,cream);
  q(14,-55,9,14,ink);q(15,-54,7,13,'#af6958');q(12,-56,13,4,ink);q(13,-55,11,2,'#ddaf79');
  for(let j=0;j<6;j++){
   let w=21+j*2;let v=-52+5*j;
   q(-w,v,w*2,7,ink);q(1-w,v+1,w*2-2,5,p[1]);q(2-w,v+1,w*2-5,4,p[2]);
   for(let a=3-w;a<w-6;a+=7){q(a,v+1,5,1,p[3]);q(a+4,v+3,2,2,p[1])}
   q(1-w,v+1,2,5,p[4])
  }
  q(-32,-24,64,4,ink);q(-31,-23,62,2,p[3]);
  tri(x,y-47,16,23,ink);tri(x,y-44,13,19,p[4]);tri(x,y-42,11,17,p[1]);
  oval(x,y-29,9,9,ink);oval(x,y-29,7,7,gold);oval(x,y-29,6,6,p[0]);
  if(inn){q(-5,-31,2,6,white);q(-3,-29,8,3,white);q(-2,-31,3,2,white);q(4,-26,1,1,white)}
  else {q(-1,-34,2,8,white);q(-4,-34,8,3,white);q(-3,-27,6,1,white);q(-4,-29,2,3,white);q(2,-29,2,3,white)}
  planter(x-26,y);planter(x+26,y)
 }
 // The great bell and patinated copper spire.
 function belfry(x,y){
  const q=(a,b,w,h,color)=>r(x+a,y+b,w,h,color);
  oval(x,y-2,36,9,'#805c4055');
  for(let k=0;k<3;k++){
   q(-31+3*k,-3-4*k,63-k*6,5,ink);q(-30+3*k,-3-4*k,61-k*6,4,'#8b8291');q(-30+3*k,-3-4*k,61-k*6,2,white)
  }
  q(-22,-57,45,47,'#36546a');q(-19,-50,39,35,'#19677e');
  for(let a of [-22,22]){
   q(a-5,-60,11,50,ink);q(a-4,-59,9,48,'#b26d54');q(a-3,-59,6,48,cream);q(a-2,-58,2,44,white);
   for(let i of [-52,-47,-18,-13]){
    q(a-7,i,15,5,ink);q(a-6,i+1,13,3,tan);q(a-5,i+1,11,1,gold)
   }
  }
  q(-2,-58,5,15,ink);q(-1,-57,2,14,gold);
  oval(x,y-17,5,5,ink);oval(x,y-17,3,4,'#d6783a');q(-2,-17,3,2,gold);
  for(let j=0;j<26;j++){
   let w=j<7?Math.round(Math.sqrt(100-(j-8)**2)):j<16?10:j<22?10+Math.floor((j-16)**2/6):16;
   q(-w,-45+j,2*w+1,1,ink);
   q(2-w,-45+j,2*w-3,1,'#9d482c');
   q(2-w,-45+j,2*w-6,1,'#e58a29');
   q(2-w,-45+j,w+1,1,'#ffc736');
   q(4-w,-45+j,2+(j%9===1?2:0),1,'#fff3a3')
  }
  for(let v of [-40,-28,-23]){let w=v===-23?15:10;q(-w,v,w*2+1,2,wood);q(1-w,v,2*w-1,1,cream)}
  q(-7,-46,15,2,ink);q(-5,-45,11,2,gold);
  flag(x,y-82);
  for(let j=0;j<30;j++){
   const w=2+Math.floor(29*(j/29)**1.4);
   q(-w,-86+j,2*w+1,1,ink);q(2-w,-86+j,2*w-3,1,'#2e5681');q(2-w,-86+j,w*1.38,1,'#2598a5');
   q(2-w,-86+j,w,1,'#3cc2b9');q(2-w,-86+j,1,1,white);q(-w*.38,-86+j,2,1,'#84ecd3');
   if(j%5===0)q(1-w,-86+j,w*2-1,1,deep)
  }
  q(-32,-57,65,6,ink);q(-31,-56,63,3,gold);q(-31,-56,63,1,white);
  for(let a of [-30,30]){oval(x+a,y-58,3,5,ink);oval(x+a,y-59,2,3,gold)}
  oval(x,y-56,7,7,ink);oval(x,y-56,5,5,gold);q(-2,-59,5,6,deep);q(-1,-58,2,3,white)
 }
 for(let y=0;y<=23;y++)for(let x=0;x<W;x++){
  if(y>=coast(x))continue;
  if(y<=6||(y===7&&x>=15&&x<=21)||((x<6||x>31)&&y>=22&&y<coast(x))||x<3||x>31||((x<6||x>=29)&&y<12)||(y>=19&&x<6)||(y>=18&&x>=30)){
   block(x,y);leaves(c,px(x)+rnd()*4-2,py(y)+rnd()*4-2,13,Math.floor(rnd()*20000),rnd()<.65?1:0)
  }
 }
 for(let x=6;x<=30;x++){
  if(x>=15&&x<=21)continue;
  fence(c,x*T,py(7));block(x,7);
 }
 for(let [x,y] of [[5,14],[5,18],[8,14],[14,14],[22,14],[28,14],[10,19],[25,20],[29,20],[21,10],[15,10]]){
  block(x,y);lantern(c,px(x),py(y))
 }
 for(let x of [5,11,25,31]){
  for(let y of [14,18])if(x===5||y===18){
   for(let i=-2;i<=2;i++){block(x+i,y);fence(c,(x+i)*16,py(y));flower(c,px(x+i),py(y)-2,i%2?0:1)}
  }
 }
 for(let i of [4,7,9,13,15,21,23,27,29,31]){
  if(i!==15&&i!==21){block(i,13);leaves(c,px(i),py(13),7,i,1)}
  if(i>10&&i<26){block(i,18);planter(px(i),py(18))}
 }
 for(let [x,y] of [[6,11],[30,12],[8,20],[12,19],[15,8],[21,8],[31,20]]){
  block(x,y);leaves(c,px(x),py(y),13,x*y,0)
 }
 // The flowerbeds edge the open town square.
 for(let [l,s,n] of [[9,14,1],[13,14,1],[23,14,1],[27,14,1],[3,18,4],[9,18,5],[23,18,3],[29,18,3],[31,12,1],[6,10,2],[29,13,1]]){
  for(let j=0;j<n;j++){
   const a=l+j,b=s;block(a,b);
   for(let k=0;k<3;k++)flower(c,px(a)-5+5*k,py(b)-6+Math.round(rnd()*5),Math.floor(3*rnd()));
  }
 }
 // A wooden fingerpost points back through the trees.
 const post=px(4);r(post,py(15)-15,3,16,ink);r(post+1,py(15)-13,1,13,tan);
 for(let k=0;k<9;k++){
  const d=Math.abs(k-4);
  r(post-11+d,py(15)-17+k,22-d,1,ink);
  if(d<4)r(post-10+d,py(15)-17+k,20-d,1,d===3?cream:tan);
  if(d<3)r(post-7+d,py(15)-17+k,d===0?12:3,1,white)
 }
 block(4,15);
 // Raised signal lookout among the trees.
 function lookout(x,y){
  const q=(a,b,w,h,col)=>r(x+a,y+b,w,h,col);
  for(let k of [-12,9]){
   q(k,-29,5,28,ink);q(k+1,-28,3,26,wood);q(k+1,-28,1,24,tan)
  }
  for(let j=0;j<15;j++){
   q(10-j,-7-j,3,3,wood);q(-9+j,-8-j,3,3,ink);q(-9+j,-8-j,3,1,tan);
  }
  q(-18,-27,37,6,ink);q(-17,-26,35,3,wood);q(-17,-26,35,1,cream);
  q(-13,-45,27,19,ink);q(-11,-43,23,15,deep);
  for(let j=-10;j<12;j+=8){
   q(j,-42,6,9,'#4cb6c1');q(j,-42,5,5,'#9cecdc');q(j,-41,2,3,white)
  }
  q(-17,-34,35,2,ink);q(-16,-34,33,1,cream);
  for(let j=-16;j<=16;j+=8){q(j,-34,2,8,ink);q(j,-34,1,7,tan)}
  flag(x,y-56);
  tri(x,y-62,20,18,ink);tri(x,y-60,18,15,'#ad4354');tri(x-2,y-60,15,14,coral);
  q(-19,-46,39,3,ink);q(-18,-46,37,1,cream);
  for(let j=0;j<6;j++)q(-3-2*j,-57+2*j,4,1,'#ffaf66');
  for(let i=0;i<3;i++)leaves(c,x-14+i*14,y+4,8,300+i,1)
 }
 lookout(67,138);
 // Spar buoys floating beyond the pier.
 for(let [x,y] of [[440,450],[207,400],[48,408]]){
  oval(x,y,8,3,'#15588e88');oval(x,y-3,5,4,ink);oval(x,y-3,4,3,coral);r(x-4,y-3,9,1,white);
  r(x-1,y-12,3,6,ink);r(x,y-11,1,4,cream);r(x-2,y-13,5,2,gold);
  r(x-7,y+1,5,1,white);r(x+1,y+2,8,1,'#8cfee9')
 }
 // Twin entrances and copper bell tower.
 for(let i of [11,25]){house(px(i),12*T,i===11);block(i-2,8,5,4)}
 pennants(px(11)+22,149,68);pennants(px(18)+22,149,68);
 belfry(px(18),14*T);block(16,8,5,6);
 for(let i of [5,29]){block(i,14);flag(px(i),py(14)-27)}
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── wildlife.js ──
// Small field poses drawn for the Tidal Coast. Each stamp is anchored at the
// creature's feet. The cached rows only contain integer-aligned pixel runs.
const drawWild=(()=>{
 const inks={
  Gustrel:'#202039 155266 1e8089 50c7c1 b3fff6 875953 bc8860 dfb889 ffe8bb fffbec da8a32 ffd55d',
  Coralith:'#292039 8f2659 c73564 ed4d77 ff7f99 ffbdba 956056 dc976f ffe1b1 176878 37c5bc a0ffdc',
  Razorfinn:'#182237 253d6d 3462a1 518ac7 89bee2 646985 929db7 c2d5e8 f1f8ff 1caada 68f8ff f25355'
 };
 const colors={};
 for(const [name,hex] of Object.entries(inks)){
  const ramp=hex.slice(1).split(' ');
  colors[name]=Object.fromEntries(Array.from('#abcdetuvwxy',(k,i)=>[k,'#'+ramp[i]]));
 }
 function make(kind,swing,gait,blink){
  // # ink, a..d primary, e t u v light and shade, w x y accents.
  const grid=Array.from({length:34},()=>Array(36));
  function dab(x,y,rows){
   rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(row[i]!=='.')grid[y+j][x+i]=row[i]
   })
  }
  const hop=gait?1:0;
  if(kind==='Gustrel'){
   // The bird alternates between a steep upstroke, glide and downstroke.
   const h=swing===0?1:swing===2?-1:0;
   const wing=swing===0?[
    'a...a','bb.ab','bb.bbu','bubbuuv','abubuvu','abvvuuu','aabvvtut',
    '.aauuvvt','.abuuvvut','..aabuvtut','...abutuet','....aabuet','......aate'
   ]:swing===1?[
    'aaa..aa','bbbbuubb','aabuvvvu','abbuvvvu','..abbuutu','..aaabutt','....aabut'
   ]:[
    '.....uuut','..uuvvvut','.abuvvutt','abbbuuutt','a.abbuuta','..a.abba','....a.a'
   ];
   dab(3,14-wing.length+h,wing);
   dab(17,15+h,['....bbuvb','..uvuvvub','uuvvvbuuab','tuuuvbuubb','etuuuvbuu','..etuutba','....ett']);
   dab(9,19+h,['..tee...te','..tx....tx','.xw....xw','y#x...y#x']);
   dab(8,11+h,['.uvvvvuuut','uvvvvvuuttt','uvvvuuvuutte','tuvuvvvuutte','.uuvvuututee','.tuttuutttte','..tuuttutee','...ttuutee','....teete','....e..e']);
   dab(3,6+h,['......eeettb','....euvvvva','...evvvvuutt','..evvvvvueee','.evvvetuvuvtt','eev##d#tuvvvu','xyyeaaetuvvuue','xweeetvvvuvtu','we.euvvuvvut','e..etuvutuu','....etuutu','.....euet']);
   dab(7,11+h,[blink?'##':'#d']);
   const front=swing===0?[
    '............a','..........abb','.........abu','.........bubba',
    '........buuvbb','.......buvvub','.......uvvubba','......uvvuubba',
    '.....uvvuuuba','....uvvvuubba','...tuvvuuttbb','..tuvvuutubaa',
    '.tuvvuutubb','tuvvuutubba','tuututtba','etuttaba','..eaea'
   ]:swing===1?[
    '.........aaaa','......aabbbba','....ubuvvuuaa','...uvvvuuubbb',
    '..uvvvuuttbba','.uvvuuuttbaa','tvvuututtbb','tututubbaa','etutaba','..ea'
   ]:[
    '.tuvuu','tuvvvvuu','tuuuvvvvuu','ettttuuvvvub','..abtuuvvuuba',
    '..aabbuuuuuuba','....aabuuubba','.......abubbba','........aa..aa'
   ];
   dab(15,(swing===0?1:swing===1?8:13)+h,front);
  }else if(kind==='Coralith'){
   // Pieces of pink branch coral and two turquoise shelves.
   const h=swing===2?1:hop;
   dab(5,20-(gait===1?2:0),['....dcbc','...dcbba','..dcbcba','..ccbbba','.dcbbaaa','vvubbbba','vtuvuaaa']);
   dab(17,20-(gait===2?2:0),['cbbc','adccb','abcccb','.abcdcba','.aabcbbba','..abbuuvuu','..aaaaututt']);
   dab(9,12+h,['...ttuuuut','..cuvuuuuttc','.abcuuuuutcbb','tuaabtuutbcbaa','uubbatexabbba','tuuabbctbcba','.tuuaabtuua','..tuvuuutt','...tuutt','....ttt']);
   dab(11,3+h,['...d...d','d..c...cd..d','cd.cc.dcb.dc','.cccbcbb.dcb..d','..bcccccdcb.dcc','...abbcbbccccba','..dcbcbbbbbaa','..cbbaaaaa']);
   dab(6,2+h,['.....d','..d..c..dc','.dc.cc.cc....d','..cccbdc...dcc','...bcbb...dcba','d..dcbbcdccb','cbdccbbcbbba','.bcbbbcbaa','..bbbaaaa']);
   dab(5,9+h,['....cccba','..cdcccbba','dccaaaaaut','eudd##avuut','eut#x#ettuuv','.e#eeuetaa','.vvtueaa','..te']);
   dab(8,13+h,[blink?'##':'#x']);
   dab(14,10+h,['...xx..x','..xyxxxxy','.xyxwwxwwx','xwxxwwww','wwwww']);
   dab(2,14+h-hop,['...cdct','.cdccbbt','dcabbcct','ccbcbbat','.ccbbcba','.bcbbaa','..baaa']);
   dab(19,12+h+hop,['..ttuuut','..uvvutu','.tuttttuu','..cdcccbtt','.dcabcbbba','dcccccacbc','cbbcdccbb','bccbcbbba','.bbbaaaa','..aaaaa']);
   dab(15,17+h,['.xx.xx','xyxxxxy','xwwwxww','wwaaww']);
   dab(21,22-(gait===2?2:0),['x.x','xyxxxy','wwxww']);
  }else{
   // Forked tail, long dorsal blade and two swept pectoral fins.
   const h=swing===2?1:hop;
   dab(19,6+h+2*(swing-1),['.........b','........b','.......bc','......bc','.....bbc','...abbuca','aabcuuuua','aabuttatu','aaata..tu','........tu','.........t']);
   dab(8,17-(gait===1?2:0),['..ccbuut','..bbtut','..buua','..cbaa','..ba','.uba','vubaa']);
   dab(15,17-(gait===2?2:0),['.ubu','..uuub','..ttuubb','....abuba','.....abba','......bba','......abuv','.....uuvav']);
   dab(10,3+h,['.......b','.....bc','...bcba','..bcba','.bcbb','bbbaa']);
   dab(4,13+h,['....attu','...buuta','..bvuta','.axvua','.wuta','wut','ut','t']);
   dab(3,8+h,['........ccbbbbaa','.....ccubbwwwwbba','...cuubbtttuuuuuba','..uut#tututvvtutuba','uut#x#tuetuvvutttaa','tttaaav#ututuvvutt','...vv#y#vtttuvvvtt','.....yyvutattuvvtt','....vvutaaattutt','....tta......tt']);
   dab(6,12+h,[blink?'##':'#x']);
   dab(16,11+h-hop,['.uva','uvuubc','tuuuuwbc','.tvuuwxbba','..tuutwwbba','...atvuuwba','.....tuuuwba','.......tuutb','.........tut','...........t']);
  }
  const palette=colors[kind],rows=[];
  for(let y=0;y<34;y++){
   let prev;
   for(let x=0;x<36;x++){
    const code=grid[y][x]||((grid[y-1]?.[x]||grid[y+1]?.[x]||grid[y][x-1]||grid[y][x+1])?'#':'');
    if(!code){prev=null;continue}
    if(prev&&prev[3]===palette[code])prev[2]++;
    else rows.push(prev=[x-15,y-(kind==='Razorfinn'?25:28),1,palette[code]]);
   }
  }
  return rows;
 }
 const cache=new Map();
 return function drawWild(c,kind,x,y,dir='left',walk=0,t=0){
  if(!Object.hasOwn(colors,kind))return;
  const cycle=kind==='Gustrel'?159:kind==='Coralith'?358:228;
  const swing=[0,1,2,1][Math.floor(t/cycle)%4],gait=walk?1+(Math.floor(t/138)%2):0,blink=t>0&&t%3530<101;
  const id=kind+swing+gait+Number(blink),flip=dir==='right',cx=Math.round(x),cy=Math.round(y);
  if(!cache.has(id))cache.set(id,make(kind,swing,gait,blink));
  const old=c.fillStyle;
  c.fillStyle='rgba(19,33,61,.31)';c.fillRect(cx-7,cy-3,14,4);c.fillRect(cx-10,cy-2,20,2);
  for(const [dx,dy,w,col] of cache.get(id)){
   c.fillStyle=col;c.fillRect(cx+(flip?-dx-w:dx),cy+dy,w,1);
  }
  c.fillStyle=old;
 };
})();
;

// ── voyage.js ──
'use strict';
// Map transitions and the second chapter. This story has its own local save.
const species=['Gustrel','Coralith','Razorfinn'];
const book={
 Virofang:{element:'Toxic',special:'Venom Fang',hint:'Find Virofang beneath the west bell in Glassfen.'},
 Venomcoil:{element:'Toxic',special:'Rattle Lash',hint:'Find Venomcoil beneath the east bell in Glassfen.'},
 Ferravex:{element:'Metal',special:'Rivet Rush',hint:'Find the scarlet beetle below Riven in Ironveil.'},
 Gearmantis:{element:'Metal',special:'Gear Slash',hint:'Look for the green blades below Flint in Ironveil.'},
 Zephyris:{element:'Wind',special:'Crescent Gale',hint:'Find the white wings west of Skyreach Harbour.'},
 Frosthorn:{element:'Frost',special:'Rime Rush',hint:'Follow the hoofprints west of the cable car.'},
 Glacierfang:{element:'Frost',special:'Icicle Fang',hint:'Look below Pippa on the snowy east road.'},
 Voltrix:{element:'Thunder',special:'Volt Dash',hint:'Check the west side of Stormspire below Riven.'},
 Thundermaw:{element:'Thunder',special:'Storm Fang',hint:'Look along the east road below Courier Finch.'},
 Mossback:{element:'Leaf',special:'Moss Slam',hint:'Search the western trail in Verdant Hollow.'},
 Briarhorn:{element:'Leaf',special:'Thorn Rush',hint:'Look near the eastern stream in Verdant Hollow.'},
 Emberfang:{element:'Pyro',special:'Fang Strike',hint:'It flits over the trail south of the inn.'},
 Blazetail:{element:'Pyro',special:'Flame Rush',hint:'Look east of the forge in Emberfall.'},
 Tideclaw:{element:'Aqua',special:'Tidal Rush',hint:'Your partner from Genesis Lab.'},
 Gustrel:{element:'Wind',special:'Gale Dive',hint:'It circles the palms above the pier.'},
 Coralith:{element:'Aqua',special:'Reef Break',hint:'It shelters among the tide pools.'},
 Razorfinn:{element:'Aqua',special:'Fin Slash',hint:'It patrols the eastern shore.'}
};
const coveDoors=[
 {kind:'inn',name:'Tide Inn',x:11,y:12,w:64,h:56},
 {kind:'forge',name:'Workshop',x:25,y:12,w:64,h:56}
];
const beachNPC=[{kind:'captain',x:6,y:19,skin:'sailor'}];
const coveNPC=[{kind:'warden',x:17,y:17,skin:'guide'},{kind:'fisher',x:27,y:22,skin:'sailor'}];
const shoal=species.map((kind,i)=>{
 const [x,y]=[[14,13],[27,23],[38,12]][i];
 return {x,y,kind,i,type:'wild',action:'Meet',home:{x,y},dir:'left',t:0,phase:0,next:i*350}
});
function outsideMap(id=scene){return ['awakening','skyvault','wellspring','sourcehall','emberdeep','crucible','undersea','archive','oldtown','starfall','orrery','dusk','beacon','trail','city','coast','cove','reef','shrine','ember','mine','heart','wood','canopy','root','spire','grid','summit','pass','glacier','icevault','reach','aerie','eye','iron','tunnels','foundry','fen','ruins','sanctum'].includes(id)}
function region(id=scene){return outsideMap(id)?id:['lodge','smithy'].includes(id)?'ember':['inn','forge'].includes(id)?'cove':'city'}
function doors(){return region()==='city'?cityBuildings:region()==='cove'?coveDoors:region()==='ember'?emberDoors:[]}
function chart(id=region()){
 if(id==='trail')return buildRoad(progress.roads.active);
 if(inFinale(id))return finaleChart(id);
 if(inOrigin(id))return originChart(id);
 if(inKiln(id))return kilnChart(id);
 if(inDeep(id))return deepChart(id);
 if(inStar(id))return starChart(id);
 if(inDusk(id))return duskChart(id);
 if(inFen(id))return fenChart(id);
 if(inIron(id))return ironChart(id);
 if(inWind(id))return windChart(id);
 if(inSnow(id))return polarMap(id);
 if(onMountain(id))return stormMap(id);
 if(inWood(id))return woodChart(id);
 if(flameMap(id))return emberChart(id);
 if(id==='reef'){
  const key=progress.low?'ebb':'flood';
  return maps[key]||(maps[key]=buildReef(progress.low))
 }
 if(id==='shrine')return maps.shrine||(maps.shrine=buildShrine());
 if(!maps[id])maps[id]=id==='coast'?buildCoast():id==='cove'?buildCove():buildRoom(id==='smithy'?'forge':id==='lodge'?'inn':id);
 return maps[id]
}
// Sightings are permanent field notes. They are never a party or a save import.
function fieldRecords(data={}){
 const field=data.field||{},jobs={};
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 for(let i=0;i<districts.length*2;i++){
  const job=field.jobs?.[i];
  if(valid(job?.start))jobs[i]={start:job.start,done:job.done===true}
 }
 const seed=valid(field.seed)?field.seed%65536:Math.floor(Math.random()*65536);
 const cleared=districts.map((_,i)=>i).filter(i=>Array.isArray(field.cleared)&&field.cleared.includes(i));
 const wild=Array.isArray(field.wild)?[...new Set(field.wild.filter(k=>Array.isArray(data.sightings)&&data.sightings.includes(k)&&typeof k==='string'&&k.length<=24))].slice(0,16):[];
 const stamps=['lily','light','letter','tide'].filter(k=>Array.isArray(field.stamps)&&field.stamps.includes(k));
 return {seed,cleared,wild,jobs,stamps}
}
function fresh(){
 return {field:fieldRecords(),roads:newRoads(),finale:newFinale(),origin:newOrigin(),kiln:newKiln(),deep:newDeep(),star:newStar(),dusk:newDusk(),fen:newFen(),iron:newIron(),wind:newWind(),ice:newIce(),storm:newStorm(),wood:newWood(),fire:newExpedition(),
  stage:0,lit:[],letter:0,area:'city',sightings:[],lead:null,forged:false,rang:false,sailed:false,shell:false,
  wins:[],visited:false,low:false,advice:false,crest:false,message:false}
}
const slot='story';
function storageKey(){return 'scanborn-atlas.v1.story'}
function readProgress(){
 const blank=fresh();
 try{
  const raw=chartHost.read();
  const data=JSON.parse(raw);
  if(!data||!Number.isInteger(data.stage)||data.stage<0||data.stage>4)return blank;
  const stage=data.stage;
  const lit=stage>2?[0,1,2]:stage===2?[0,1,2].filter(n=>Array.isArray(data.lit)&&data.lit.includes(n)):[];
  const sightings=species.filter(s=>stage===4&&Array.isArray(data.sightings)&&data.sightings.includes(s));
  let area=stage===4&&['coast','cove'].includes(data.area)?data.area:'city';
  const forged=sightings.length===3&&data.forged===true;
  const rang=forged&&data.rang===true,shell=rang&&data.shell===true;
  const visited=shell&&data.visited===true;
  const wins=['rivenReef','nella'].filter(k=>visited&&Array.isArray(data.wins)&&data.wins.includes(k));
  const low=wins.length===2&&data.low===true;
  const advice=low&&data.advice===true,crest=advice&&data.crest===true,message=crest&&data.message===true;
  if(visited&&data.area==='reef')area='reef';
  if(low&&data.area==='shrine')area='shrine';
  // Each later chapter requires the preceding award. Stop the chain at
  // the crest, including for saves from a longer edition of the journey.
  const fire=restoreExpedition(data,!chartBeta&&message);
  if(fire.arrived){
   for(const k of fireSpecies)if(Array.isArray(data.sightings)&&data.sightings.includes(k))sightings.push(k);
   if(data.area==='ember'||data.area==='mine'&&fire.gloves||data.area==='heart'&&fire.bridge)area=data.area;
  }
  const wood=restoreWood(data,fire.crown,sightings);
  if(wood.arrived&&(data.area==='wood'||data.area==='canopy'||data.area==='root'&&wood.open))area=data.area;
  const storm=restoreStorm(data,wood.read,sightings);
  if(storm.arrived&&(data.area==='spire'||data.area==='grid'&&storm.rods.length===2||data.area==='summit'&&storm.power))area=data.area;
  const ice=restoreIce(data,storm.reply,sightings);
  if(ice.arrived&&(data.area==='pass'||data.area==='glacier'&&ice.bells.length===3||data.area==='icevault'&&ice.bridge))area=data.area;
  const wind=restoreWind(data,ice.decoded,sightings);
  if(wind.arrived&&(data.area==='reach'||data.area==='aerie'&&wind.mills.length===2||data.area==='eye'&&courseDone(2,wind)))area=data.area;
  const iron=restoreIron(data,wind.read,sightings);
  if(iron.arrived&&(data.area==='iron'||data.area==='tunnels'&&iron.wheels.length===2||data.area==='foundry'&&lineClear(2,iron)))area=data.area;
  const fen=restoreFen(data,iron.home,sightings);
  if(fen.arrived&&(data.area==='fen'||data.area==='ruins'&&fen.bells.length===2||data.area==='sanctum'&&springOpen(2,fen)))area=data.area;
  const roads=restoreRoads(data),dusk=restoreDusk(data,!!fen.plant&&roads.won.includes(9));
  if(dusk.arrived&&(data.area==='dusk'||data.area==='beacon'&&dusk.west&&dusk.east))area=data.area;
  const star=restoreStar(data,dusk.done&&roads.won.includes(10));
  if(star.arrived&&(data.area==='starfall'||data.area==='orrery'&&star.tuned.length===3))area=data.area;
  const deep=restoreDeep(data,star.done&&roads.won.includes(11),star.reply);
  if(deep.arrived&&(data.area==='undersea'||data.area==='oldtown'&&deep.pumps.length||data.area==='archive'&&deep.pumps.length===2))area=data.area;
  const kiln=restoreKiln(data,deep.done&&roads.won.includes(12));
  if(kiln.arrived&&(data.area==='emberdeep'||data.area==='crucible'&&kiln.rung))area=data.area;
  const origin=restoreOrigin(data,kiln.done&&roads.won.includes(13),kiln.call);
  if(origin.arrived&&(data.area==='wellspring'||data.area==='sourcehall'&&origin.bridge))area=data.area;
  const finale=restoreFinale(data,origin.done&&roads.won.includes(14));
  if(finale.arrived&&(data.area==='awakening'||data.area==='skyvault'&&finale.open))area=data.area;
  // A manual bookmark is only a hint. The validated area and unlocked route
  // always decide where a player can resume, including across older saves.
  const bookmark=data.bookmark;
  const safeTile=bookmark&&typeof bookmark.scene==='string'&&Number.isInteger(bookmark.x)&&Number.isInteger(bookmark.y)&&
   ['left','right','up','down'].includes(bookmark.dir)?{scene:bookmark.scene,x:bookmark.x,y:bookmark.y,dir:bookmark.dir,road:bookmark.road}:undefined;
  return {field:fieldRecords(data),bookmark:safeTile,roads,finale,origin,kiln,deep,star,dusk,fen,iron,wind,ice,storm,wood,fire,wins,visited,low,advice,crest,message,stage:stage===2&&lit.length===3?3:stage,lit,area,sightings,
   lead:stage?'Tideclaw':null,forged,rang,
   sailed:stage===4&&(area!=='city'||data.sailed===true),shell,
   letter:[0,1,2,3].includes(data.letter)?data.letter:0}
 }catch{canSave=false;return blank}
}
const sessionSlots={};
function remember(manual=false){
 if(previewMode)return;
 if(manual===true)progress.bookmark={scene,x:player.x,y:player.y,dir:player.dir,road:progress.roads.active};
 else delete progress.bookmark;
 sessionSlots[slot]=progress;
 try{chartHost.write(JSON.stringify(progress))}catch{canSave=false}
}
function loadSlot(which='story',reset=false){
 if(which!==slot)return;
 progress=reset?fresh():sessionSlots[slot]||readProgress();
 closePanel();hasMoved=progress.stage>0;
 const [x,y]=finaleStops[progress.area]||originStops[progress.area]||kilnStops[progress.area]||deepStops[progress.area]||starStops[progress.area]||duskStops[progress.area]||fenStops[progress.area]||ironStops[progress.area]||windStops[progress.area]||polarStops[progress.area]||stormStops[progress.area]||forestStops[progress.area]||emberStops[progress.area]||(progress.area==='reef'?[9,24]:progress.area==='shrine'?[9,18]:progress.area==='coast'?[8,19]:progress.area==='cove'?[14,16]:progress.stage===4?[38,18]:[22,18]);
 place(progress.area,x,y,progress.stage===4?'right':'down');
 if(reset)remember();
 resumeRoad();
 const tile=progress.bookmark;
 if(!tile||tile.road!==progress.roads.active)return;
 // A room can only be reached through a door in the restored region.
 const room=tile.scene!==scene&&!outsideMap(tile.scene)&&doors().some(d=>d.kind===tile.scene);
 if(tile.scene!==scene&&!room)return;
 const base=scene,entry=player;
 if(room)place(tile.scene,7,10,'up');
 if(walkable(tile.x,tile.y)&&!(onRoad()&&tile.x>=nextGate())){
  player={x:tile.x,y:tile.y,dir:tile.dir};follower={...player};hasMoved=true
 }else if(room)place(base,entry.x,entry.y,entry.dir)
}
function place(id,x,y,dir){
 if(!chartAllowsArea(id))return;
 scene=id;world=chart(id);step=null;pause();until=0;
 player={x,y,dir};follower={...player};stageFade=now;resize()
}
function enterRegion(id,x,y,dir){
 if(!chartAllowsArea(id))return;
 closePanel();progress.roads.active=-1;progress.roads.back=false;place(id,x,y,dir);progress.area=id;remember();hasMoved=true
}
function sail(to){
 if(!chartAllowsArea(to))return;
 if(progress.stage!==4||to==='reef'&&!progress.shell)return;
 openPanel('ferry',{to,started:now})
}
function land(){
 if(modal?.type!=='ferry')return;
 const to=modal.to;
 if(to==='reef'||to==='cove'){tideLanding(to);return}
 if(to==='city'){enterRegion('city',38,18,'left');toast('Genesis City  ·  Harbour');return}
 const first=!progress.sailed;
 progress.sailed=true;
 enterRegion('coast',8,19,'right');
 if(first)talk('marina',['That fourth signal came from Brinebell Cove. Its warning bell has gone quiet, and fog is closing in.','Study three wild Scanborn to copy their bell marks. Defeated Scanborn disappear, but their field notes stay. Tap your goal to find the first one.'],'Explore the coast');
 else toast('Tidal Coast  ·  West pier')
}
function trails(){
 if(inFinale())return finaleSites();
 if(inOrigin())return originSites();
 if(inKiln())return kilnSites();
 if(inDeep())return deepSites();
 if(inStar())return starSites();
 if(inDusk())return duskSites();
 if(inFen())return fenSites();
 if(inIron())return ironSites();
 if(inWind())return windSites();
 if(inSnow())return snowSites();
 if(onMountain())return stormSites();
 if(inWood())return woodSites();
 if(flameMap())return fireSites();
 if(thirdMap())return thirdSites();
 if(scene==='coast')return [
  ...shoal,
  {x:46,y:18,type:'gate',kind:'east',name:'Brinebell Cove',action:'Cross'}
 ];
 if(scene==='cove')return [
  {x:4,y:16,type:'gate',kind:'west',name:'Tidal Coast',action:'Cross'},
  {x:18,y:14,type:'bell',kind:'bell',name:'Cove bell',action:'Check'}
 ];
 return []
}
function coastalBonds(){return species.filter(k=>progress.sightings.includes(k)).length}
function coastGoal(){
 const unresolved=species.find(s=>!progress.sightings.includes(s));
 if(region()==='city'){
  if(progress.letter===1)return {target:'lighthouse',title:'Find the lost letter'};
  if(progress.letter===2)return {target:'home',title:'Return to Fern'};
  if(progress.rang&&progress.message&&progress.letter===0)return {target:'home',title:'Visit Fern’s cottage'};
  return {target:'marina',title:'Sail to Tidal Coast'}
 }
 if(region()==='coast'){
  if(unresolved)return {target:unresolved,title:'Find '+unresolved+'  '+coastalBonds()+'/3'};
  return progress.fire.crown||chartBeta&&progress.message?{target:'captain',title:'Ferry to Genesis'}:{target:'east',title:'Reach Brinebell Cove'}
 }
 if(unresolved)return {target:'west',title:'Back to the wilds'};
 if(!progress.forged)return {target:'forge',title:'Visit the workshop'};
 if(!progress.rang)return {target:'bell',title:'Ring the cove bell'};
 if(!progress.shell)return {target:'fisher',title:'Visit the angler'};
 if(!progress.fire.crown&&!(chartBeta&&progress.message))return {target:'fisher',title:'Sail to the reef'};
 return {target:'west',title:'Explore Tidal Coast'}
}
function moveWildlife(){
 if(!wanderers().length||modal||reduced)return;
 const loop=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[-1,1],[-2,1],[-2,0],[-1,0],[-1,-1],[0,-1]];
 for(const o of wanderers()){
  if(o.next>now||distance(o,player)<3||arrive&&routeTarget&&distance(routeTarget,o)<2)continue;
  o.next=now+930+o.i*110;
  const [dx,dy]=loop[(o.phase+1)%loop.length],v=loc(o.home.x+dx,o.home.y+dy);
  if(!walkable(v.x,v.y)||same(player,v)||same(follower,v)||step&&same(step.to,v)||route.some(a=>same(a,v)))continue;
  o.prev=loc(o.x,o.y);o.t=now;o.dir=facing(o,v);o.x=v.x;o.y=v.y;o.phase=(o.phase+1)%loop.length
 }
}
function wildPoint(o){
 const t=o.prev?clamp((now-o.t)/440,0,1):1;
 return t===1?{...o,x:px(o.x),y:py(o.y)}:
  {...o,x:px(o.prev.x+(o.x-o.prev.x)*t),y:py(o.prev.y+(o.y-o.prev.y)*t),walk:1+(Math.floor(t*4)%2)}
}
function meet(o){
 if(o.type==='gate'){
  if(o.kind==='east'){enterRegion('cove',6,16,'right');toast('Brinebell Cove  ·  West gate')}
  else{enterRegion('coast',44,18,'left');toast('Tidal Coast  ·  East trail')}
  return true
 }
 if(o.type==='wild'){openPanel('wild',{kind:o.kind});return true}
 if(o.kind==='marina'&&progress.stage===4){
  talk('marina',[progress.rang?'The bell carries all the way to Genesis. Fancy another trip?':'The fourth signal is across the bay. Your Tideclaw can help us track it.'],'Sail to Tidal Coast',()=>sail('coast'));return true
 }
 if(o.kind==='captain'){talk('captain',['Next boat to Genesis City. You can come back whenever you like.'],'Return to Genesis City',()=>sail('city'));return true}
 if(o.kind==='warden'){talk('warden',[progress.rang?'The bell cuts through the fog again. Welcome back, Seeker!':'The old bell guides boats through the fog. Our bellmaker needs all three wild marks to fix it.'],progress.rang?'Done':'Visit the workshop',progress.rang?closePanel:()=>go('forge'));return true}
 if(o.kind==='fisher'){
  if(progress.rang&&!progress.shell)talk('fisher',['That bell brought my little boat safely home. I found this shell caught in my nets. It’s yours.'],'Take the pearl shell',()=>{progress.shell=true;remember();toast('Shell found! Talk to Sol to set sail.')});
  else talk('fisher',[progress.rang?'Hold that pearl shell to your ear. The whole bay is in there.':'With fog this thick, I can’t see the door of the inn from here. We need that bell.']);
  return true
 }
 if(o.kind==='host'){talk('host',['A warm bowl of kelp soup for you and '+progress.lead+'. Your field guide lists every sighting.'],'Open field guide',()=>openPanel('guide'));return true}
 if(o.kind==='smith'){
  if(coastalBonds()<3)talk('smith',['I need the three marks carried by the wild Scanborn. You have '+coastalBonds()+' of 3. Try the trail west of the inn.'],'To the trail',()=>go('west'));
  else if(!progress.forged)talk('smith',['Look! All three marks fit these grooves. I can cast a new striker for the bell.','Set the seals in the order carved on the bell. The fishing boats are counting on you.'],'Take the striker',()=>{progress.forged=true;remember();go('bell')});
  else talk('smith',[progress.rang?'I can hear it even over my hammer. Fine work!':'The striker is ready. Take it to the bell outside.'],progress.rang?'Done':'Visit the bell',progress.rang?closePanel:()=>go('bell'));
  return true
 }
 if(o.kind==='bell'){
  if(progress.rang)openPanel('complete');
  else if(!progress.forged)talk('warden',['The striker is missing. Ask the bellmaker in the workshop for help.'],'To the workshop',()=>go('forge'));
  else puzzle('bell');
  return true
 }
 return false
}
const marks=['Sun','Wave','Star'];
function puzzle(kind){
 const patterns=[[1,0,1],[2,1,2,0],[0,2,1,0,2],[2,0,1,2,1],[0,0,2,1,2],[2,1,0,1,2,0],[1,2,0,2,1],[0,2,2,1,0,2],[2,0,2,1,0],[2,2,1,2,0,1],[1,2,0,1,2],[0,1,1,2,0,2],[0,2,2,1,0,1],[1,0,2,2,1,2],[2,1,2,0,0,1],[2,1,1,0,2,0],[1,0,2,1,0,2,2]];
 openPanel('pattern',{kind,seq:patterns[kind==='bell'?3:toxicKinds.includes(kind)?15+toxicKinds.indexOf(kind):metalKinds.includes(kind)?13+metalKinds.indexOf(kind):kind==='Zephyris'?12:frostKinds.includes(kind)?10+frostKinds.indexOf(kind):sparks.includes(kind)?8+sparks.indexOf(kind):leafKinds.includes(kind)?6+leafKinds.indexOf(kind):fireSpecies.includes(kind)?4+fireSpecies.indexOf(kind):species.indexOf(kind)],index:0,issue:false})
}
function markChoice(i){
 const d=modal;
 if(d?.type!=='pattern')return;
 if(i!==d.seq[d.index]){d.issue=true;return}
 d.issue=false;d.index++;
 if(d.index<d.seq.length)return;
 if(d.kind==='bell'){progress.rang=true;remember();openPanel('complete');return}
 recordSighting(d.kind)
}
function recordSighting(kind,defeated=false){
 if(!progress.stage||!wanderers().some(o=>o.kind===kind))return;
 const added=!progress.sightings.includes(kind);
 if(added)progress.sightings.push(kind);
 if(defeated&&progress.field)progress.field.wild.push(kind);
 if(added||defeated)remember()
 openPanel('bond',{kind,added})
}
;
