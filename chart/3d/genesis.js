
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

  // Only Tide wears the scarf. Owned Tideclaw keep their own form.
  palettes.labGuide={...palettes.tideclaw,Y:"#fff19c",G:"#ffbf36",O:"#ba5425"};

  // Match the creator's swatch order. Use separate inks for each garment so
  // changing boots, for example, can't recolour the trousers or scanner.
  const swatches = {
    hairColor:["492635 87402f bf7046 ffb879","131324 252439 42435b 767b92",
      "a45523 e59831 ffce49 fff6a2","712433 af3828 ee6030 ffaf5a",
      "596381 96a3bf d1dcec ffffff","182443 2b3d6f 4064a2 86b0e9"],
    skinColor:["ffdab1 f3ac7b bd6955","ffd3bf f4a78a c86d60","ffc78b e89762 b85c42",
      "efa374 ca704e 934338","ce855b a4553b 733336","ad694c 834131 572739"],
    eyeColor:["814634","d4831e","398552","3073c5","854cbf","72839c"],
    jacket:["182947 264772 487eb0 90c7dd ffc45b","453828 716337 9d8b4d c6b478 e8bd85",
      "251e32 43394b 64596a 918290 ff4940","466282 97b5c3 ece5d8 fffcf3 20708a",
      "742e2d c24824 f27332 ffaf5b ffd397","2b1e41 47305e 6c4988 9370af e995ff"],
    trousers:["413950 70647a","514932 857b4f","372e46 645569",
      "42435b 696f90","946344 e5ab6c","3a2c4e 705883"],
    boots:["253453 456690 efb552","533527 926043 f1c07b","352c41 554c61 ff5846",
      "397594 9ccbd7 fff3d9","693d2f b56738 ffc884","3d2e55 6e508c df8bff"]
  };
  let heroLook,heroColors;
  const heroCache=new Map();
  function refreshHero(){
    // Read once on entry and when returning from other screens, never per frame.
    heroLook=typeof chartHost!=="undefined" && chartHost?.appearance?.();
    heroCache.clear();
    if(!heroLook)return;
    heroColors={...base,S:"#ca3850",R:"#752438",D:"#20416e",T:"#457cb2"};
    function tint(field,inks){
      const choices=swatches[field];
      const ramp=(choices[heroLook[field]]||choices[0]).split(" ");
      [...inks].forEach((ink,i)=>heroColors[ink]="#"+ramp[i]);
    }
    tint("hairColor","HhlL");
    tint("skinColor","sdr");
    tint("eyeColor","i");
    tint("jacket","AabBj");
    tint("trousers","pP");
    tint("boots","qQt");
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
    if(kind==="tideclaw"||kind==="labGuide"){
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
      if(kind==="labGuide"){
        stamp(-5,y+(back?9:10),side?[".YGGGGYG#","..OGGGGO#","...OOOO#"]:
          ["#YGGGGGGY#",".OGGGGGGO.","..OOOOOO.."]);
        stamp(2,y+8,step===2?["...####",".##YYGG#","#YGGO##","#GOG#",".##O#"]:
          [".....##",".###YGG#","#YGGGO#","#GOGO#",".##GGO#","...###"]);
      }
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
      const look=kind==="hero" && heroLook;
      const cut=look && (look.sex?["layers","bob","long","pony","braid","pixie"]:
        ["spikes","sweep","crop","curtains","slick","tied"])[look.hair];
      const pony=cut==="pony"||kind==="mira"||kind==="nova"||kind==="marina"||kind==="lyra"||kind==="neighbour";
      const loose=cut==="long"||cut==="layers"||cut==="bob";
      if(side&&(cut==="tied"||cut==="braid")){
        stamp(3,y+7,[".####","#hhlH#","#hlhH#",".#goH#",".#lLlH#",".#llhh#","..#lhH#","...#H#","....#"]);
        if(cut==="braid")stamp(4+(step===1?1:0),y+12,["#hlhH#",".#lhH#",".#hlH#",".#go#",".#lh#","..##"]);
      }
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
        if(look&&!side)stamp(-9,y+4,["#llhH#","#hhHH#",".#lhH#",".#hlh#","#llhH#","#lhH#",".#hH#","..##"]);
      }
      if(side){
        stamp(step?0:-1,step===1?-7:-6,look?
          ["#P##","#pp#","#Pp##","#tqq#","#Qqq#","####"]:
          ["#N##","#nn#","#nn##","#nNn#","#bnn#","####"]);
        stamp(step?-6:-4,step===2?-7:-6,look?
          ["..#P##","..#Pp#","..#Pp#",".#Qtq#","#QQqq#","######"]:
          ["..#N##","..#Nn#","..#nn#",".#obn#","#Nnnn#","######"]);
      }else{
        for(const left of [true,false]){
          const raised=step===(left?1:2);
          stamp(left?-5:0,-6-(raised?2:0),look?
            [".#Pp#",".#Pp#",".#Pp#","#Qtq#","#QQq#","#####"]:
            [".#Nn#",".#Nn#",".#vn#","#oNn#","#Nnn#","#####"]);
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
        if(look){
          stamp(-4,y+14,["jb","j","j","j","j"]);
          if(look.waist==="pouch"&&dir==="right")stamp(-5,y+17,["#og#","#nn#","####"]);
        }
        const arm=step===2?-4:step===1?-1:-3;
        stamp(arm,y+14,[
          ".###",
          "#Bbb#",
          "#bba#",
          "#aaA#",
          "#gnA#",
          "#sd#",
          ".##"
        ]);
        if(look){
          put(arm+1,y+18,"j");
          if(look.gloves==="fingerless")stamp(arm+1,y+19,["ns"]);
          if(look.wrist==="scanner"&&dir==="left")stamp(arm+1,y+18,["Ucu"]);
        }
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
          if(look){
            const hand=left?-6:4,cuff=y+18-(raised?1:0);
            stamp(hand,cuff,[look.wrist==="scanner"&&left===back?"uc":"jA"]);
            if(look.gloves==="fingerless")stamp(hand,cuff+1,[left?"ns":"sn"]);
          }
        }
        if(!back){
          if(look){
            stamp(-4,y+14,["BjbnnjbB","bbj#jaba","aba#naaa","bja#nabj","abbjbaaA","AAAjAAA#"]);
            if(look.waist==="pouch")stamp(-4,y+17,["gooA","nogn","nnnn"]);
          }else if(kind==="hero")stamp(-4,y+14,["BbcUubba","bbAomaba","aba#naaa","boo#nabA","abbgbaaA","AAAgAAA#"]);
          if(kind==="lyra")stamp(1,y+15,[".####","#Uucu#","#UcUU#","#uuU#",".###"]);
          if(kind==="marina")stamp(-4,y+13,["wmbOubmw","wmnunnmw","mvnnnnvm","mvnnnnvm","mvnognvm"]);
          if(kind==="sailor")stamp(-4,y+14,["wmwaawmw","bbaAabbb","wwwawwmm","bbbAbbbb","mmmmmmmm"]);
          if(kind==="riven")stamp(-6,y+12,["#ba#....#ab#","#Bba#..#abB#",".#baA##Aab#.",".NnaaAAaanN.",".n#vnoonv#n."]);
          if(kind==="merchant")stamp(-3,y+14,["o....g","gOoogA","ghhhgA","gogggA","gohhgA","ggggAA"]);
          if(kind==="neighbour")stamp(-3,y+14,["wOOOOw","mwwwwm","bwmmwb",".mmmm."]);
        }
      }
      if(look?.neck==="scarf"){
        stamp(-5,y+13,side?["SSSRRR","SRRR","RR"]:["SSSSSSSSSR","RRSSSSSRRR","..RRRRR"]);
        if(!back)stamp(side?-5:2,y+15,["SR","SR","oR"]);
      }
      const spiky=kind==="rowan"||kind==="flint"||kind==="riven"||
        (kind==="hero"&&(!look||cut==="spikes"&&look.headgear!=="cap"));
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
      if(look){
        if(loose){
          // Let the ends taper around the chin, shoulders or waist.
          const length=cut==="long"?9:cut==="layers"?6:3;
          if(back){
            stamp(-7,y+8,["#hlhhlhhhhhhH#","#hlhllhhhlhhH#","#llhhlhhhlhhH#",
              "#lhHhlhhhhlhH#","#lhHhlhhHhlhH#","#lhHhlhhHhlhH#","#lhHhlhhHhlhH#",
              "#hlHhlhhHhlhH#","#hlHhhhhHhlhH#"].slice(0,length));
            stamp(-7,y+8+length,cut==="bob"?[".#hhHhhhhhhH#","..##########"]:
              ["#hhHhhHhhHhhH#",".#H#HHhHH#HH#","..#.#####.##"]);
          }else if(side){
            stamp(2,y+7,["hhhlH#","hhlhH#","HhlhH#","#hlhh#","#lhhh#","#lhhH#",
              "#llhH#","#lhhH#","#lhhH#"].slice(0,length));
            stamp(2,y+7+length,["#hhH#",".#H#","..#"]);
          }else{
            stamp(-8,y+7,["#lh..........hh#","#lh..........hh#","#lh..........hH#",
              "#hlH........Hlh#","#hlH........Hlh#","#hlhH......Hhlh#",
              "#lhhH......Hhlh#","#lhH........Hlh#","#lhH........Hlh#"].slice(0,length));
            stamp(-8,y+7+length,cut==="bob"?["#hhH........Hhh#",".#H#........#H#","..#..........#"]:
              ["#lhH........Hhh#",".#hh#......#hH#","..#H#......#H#","...#........#"]);
          }
        }
        if(cut==="tied"&&back)stamp(-3,y+8,["#hlhh#",".#go#","#lLhh#","#llhH#","#hhHH#",".###"]);
        if(cut==="braid"&&!side){
          stamp(back?-7:3,y+8,["#lhH#","#llh#","#hlH#","#lhH#","#hlH#","#lhH#","#hlH#","#lhH#",".#o#",".#h#","..#"]);
        }
        // Keep the brow and eyes visible beneath each fringe.
        if(cut==="crop")stamp(-7,y+1,["..##l##h##",".#lLllhlllh#","#lhlhlhhlhhH#"]);
        if(cut==="slick"){
          stamp(-7,y,["...#######","..#lllhlhh#",".#lLlhllhlh#","#lLlhllhlhhH#"]);
          if(!back)stamp(side?-6:-5,y+4,["hhHddddHh","hddssssdh","dsssssssd"]);
        }
        if(cut==="pixie"){
          stamp(-7,y+2,["..lLlhlllLhh#",".lLlllhlllhhH#","#llhlhlhhlhhH#"]);
          if(!back)stamp(side?-7:-5,y+4,["llhhllhH","hhHlhHds","HdhHssd"]);
        }
        if(cut==="curtains"||cut==="tied"){
          stamp(-6,y+1,["..llhHhlll","llLlhHhlllh","lLlhhHhhlllh"]);
          if(!back)stamp(side?-7:-6,y+4,["llhhddhhllhh","lhHdsddHhlhh","hHdssssdhHhh","H..........H"]);
        }
        if(cut==="sweep"||cut==="layers"||cut==="long"||cut==="pony"||cut==="braid"){
          stamp(-6,y+1,["..llllllHh","llLLlllhHhh","lLlllhhlhlhh"]);
          if(!back)stamp(side?-7:-6,y+4,["lllhhlhH","lhhlhhHd","HhhHHdss","hH","H"]);
        }
        if(cut==="pony"&&!back&&look.headgear!=="cap"){
          stamp(side?3:-6,y-1,[".####","#lLlh#","#lhhhH#","#hHgo#",".#H#"]);
        }
        if(cut==="bob"&&!back)stamp(side?-7:-6,y+4,["lllhllllhhh","hhhhhhhhhhh","HHdddddddHH"]);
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
      if(look){
        switch(look.headgear){
          case "headband":
            stamp(-7,y+3,["#TTTTDDDDDDDD#","#oDDDDDDDDDDg#","#DooggggggooD#"]);
            if(back||side)stamp(4,y+5,["#ToD#",".#TD#",".#D#","..#"]);
            break;
          case "goggles":
            stamp(-7,y+3,["#nnnnnnnnnnnn#","##############"]);
            if(side)stamp(-8,y+2,[".####","#oUug#","#gucg#","#gUUg#",".####"]);
            else if(!back)stamp(-7,y+2,[".####....####","#oOogg##goOog#","#gcuUgnggcuUg#","#gUUNg##gUUNg#",".####....####"]);
            break;
          case "cap":
            stamp(-8,y-1,[".....######","...##vNNNNn##","..#NgNNNNnngn#",".#NNgNNNNnngnn#",
              ".#Ngnnnnnnnngn#","#nnnnnnnnnnnnnn#"]);
            if(side)stamp(-10,y+4,[".##########","#vNNNNNNng#","#oooooggg#",".########"]);
            else if(back)stamp(-3,y+3,["#hhhh#","#Nggn#"]);
            else stamp(-7,y+4,[".############","#vNNNNNNNNnnn#","#oooooooogggg#",".############"]);
            break;
          case "headset":
            if(side)stamp(0,y,["##","n#","n#","n#","n#","n##","#Tg#","#Dg#","#Dg#","###","n#"]);
            else stamp(-8,y-1,[".....######","...##vNNNnn##","..#n########n#",".#n#........#n#",
              ".#n..........n#",".#n..........n#","##n..........n##","#Tg#........#gT#","#Dg#........#gD#","#Dg#........#gD#",".##..........##"]);
            if(!back)stamp(side?-5:1,y+10,[".nnnn#","##"]);
            break;
        }
      }
    }
    const baseColor=kind==="hero"&&heroLook?heroColors:palettes[kind];
    const colors=kind==="labGuide"?{...baseColor,...tideScarf()}:baseColor;
    const runs=[];
    let prev=null;
    for(const key of Array.from(dots.keys()).sort((a,b)=>a-b)){
      const x=(key%64)-32, y=Math.floor(key/64)-32, color=colors[dots.get(key)];
      if(prev && prev[3]===color && prev[1]===y && prev[0]+prev[2]===x)prev[2]++;
      else runs.push(prev=[x,y,1,color]);
    }
    return runs;
  }
  const castCache=new Map();
  function drawActor(ctx,kind,x,y,dir="down",step=0,t=0){
    if(!Object.hasOwn(palettes,kind))kind="neighbour";
    const flying=kind==="emberfang";
    const wing=flying&&Math.floor(t/210)%2===1;
    const blink=t>0&&(t+kind.charCodeAt(0)*37)%3470<115;
    const pose=(step|0)%3;
    // The scanner and belt pouch are worn on opposite sides.
    const cache=kind==="hero"?heroCache:castCache;
    const facing=dir==="right"&&kind!=="hero"?"left":dir;
    const key=kind+"-"+facing+"-"+pose+Number(wing)+Number(blink)+(kind==="labGuide"?tideScarf()?.G||"":"");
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
  }
  drawActor.refreshHero=refreshHero;
  refreshHero();
  return drawActor;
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

// ── brinebell.js ──
'use strict';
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
 Tideclaw:{element:'Aqua',special:'Tidal Rush',hint:'Tide is a wild Tideclaw from the harbour.'},
 Gustrel:{element:'Wind',special:'Gale Dive',hint:'It circles the palms north of the market.'},
 Coralith:{element:'Aqua',special:'Reef Break',hint:'It shelters in the pools west of Rescue Station.'},
 Razorfinn:{element:'Aqua',special:'Fin Slash',hint:'It patrols the beach south of Storm Tower.'}
};
const brineRooms=['inn','forge','brineMedic','brineMart','lanternHouse','brineArchive','boatYard'];
const beachNPC=[{kind:'captain',x:6,y:19,skin:'sailor'}];
const coveNPC=[{kind:'warden',x:32,y:26,skin:'guide'},{kind:'fisher',x:48,y:39,skin:'sailor'}];
const shoal=species.map((kind,i)=>{
 const [x,y]=[[20,9],[33,31],[66,38]][i];
 return {x,y,kind,i,type:'wild',action:'Meet',home:{x,y},dir:'left',t:0,phase:0,next:i*350}
});
// Distances along each shared three-lane crossing use whole tile centres.
// Each grid owns half of the deck. Its neighbour is one tile beyond that.
// The far bank is drawn in the same camera before it becomes authoritative.
// Lantern House is a stop on the old bell road, part of Emberdeep for saves.
// Keep the corner across the lava lake in the same coordinate system as town.
// Skylark Lodge sits between the east shrine and the first suspension.
// Brinebell Beach Café · voluntary requests use the same local journey as the coast.
// Per request 0 = new, 1 = accepted, 2 = ready, 3 = claimed. The portable kit
// total is derived from the three receipts so reloading cannot multiply rewards.
function cafeRecord(value){
 const data=value&&typeof value==='object'?value:{};
 const rank=k=>[1,2,3].includes(data[k])?data[k]:0;
 const record={brew:rank('brew'),post:rank('post'),trail:rank('trail'),used:0,read:data.read===true};
 record.used=Number.isInteger(data.used)?Math.max(0,Math.min(data.used,cafeKits(record))):0;
 return record
}
function cafeKits(p){
 return Number(p.brew===3)+Number(p.post===3)+Number(p.trail===3)-p.used
}
function cafeState(){return progress.beachCafe??=cafeRecord()}
function atLodge(){return scene==='skyLodge'}
function climbing(){return onRoad()&&progress.roads.active===14}
function dawnLock(){
 if(!roadOpen(14))return 'Bring the Sky Key from Source Hall';
 if(!previewMode&&!progress.field.cleared.includes(14)&&!progress.roads.won.includes(14))return 'Stop Scorpionyx in The Wellspring';
 return ''
}
function lodgeRecord(raw){
 const status=k=>[1,2,3].includes(raw?.[k])?raw[k]:0;
 const record={chimes:status('chimes'),cable:status('cable'),flight:status('flight'),heard:raw?.heard===true,used:0};
 if(Number.isInteger(raw?.used))record.used=Math.max(0,Math.min(lodgeCount(record),raw.used));
 return record
}
function lodgeState(){return progress.skyLodge??=lodgeRecord()}
function lodgeCount(p){return [p.chimes,p.cable,p.flight].filter(n=>n===3).length}
function lodgeKits(p){return lodgeCount(p)-p.used}
function stampLodge(id){
 const p=lodgeState();
 if(previewMode||p[id]!==1)return false;
 p[id]=2;remember(true);chartHost.coveSound?.('small');
 sayLive('Skylark Lodge · Request ready. Claim your kit in Journal → Side quests.');return true
}
const lodgeCrew=[
 {kind:'lodgeBoard',name:'Flight board',type:'site',x:5,y:8,action:'Read',w:30,h:34},
 {kind:'lodgeMedic',name:'Fia · Heal',type:'person',x:8,y:8,action:'Heal',skin:'eira'},
 {kind:'lodgeShop',name:'Pax · Supplies',type:'person',x:12,y:8,action:'Shop',skin:'merchant'},
 {kind:'lodgePilot',name:'Pilot Tess',type:'person',x:16,y:8,action:'Talk',skin:'mira'}
];
function lodgeObjects(){
 return [...lodgeCrew,shorePost('lodgeWest','The Wellspring',1,10),shorePost('lodgeEast','Dawn Ascent',22,10)]
}
function lodgeGrid(){
 const W=24,H=19,blocked=new Set(),cv=tileCanvas(W*16,H*16),c=cv.getContext('2d');
 c.fillStyle='#6c659e';c.fillRect(0,0,W*16,H*16);
 c.fillStyle='#ac685f';c.fillRect(64,128,256,112);
 c.fillStyle='#ffedc4';c.fillRect(0,144,384,48);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){
  const floor=y>=9&&y<=11||x>=4&&x<=19&&y>=8&&y<=14;
  if(!floor||lodgeCrew.some(o=>o.x===x&&o.y===y))blocked.add(x+','+y)
 }
 return {W,H,cv,blocked,surf:[],decor:[]}
}
let dawnSignalUntil=0;
function dawnSignal(){
 if(!climbing()||now>=dawnSignalUntil||now<until||progress.roads.dawn.step)return '';
 const left=dawnSignalUntil-now;
 return left>8100?'Three taps. Then a fourth.':left>4100?'At Pearl Trench it shook the hull.':'Now the Sky Key knocks in your pocket.'
}

function atWick(){return scene==='wickHouse'}
function lampBend(x,y){return scene==='emberdeep'&&y>=48&&y<=61&&x>=84&&x<=(y>=59?87:86)}
function lampLock(){
 if(!roadOpen(13))return 'Answer the First Bell in the Crucible';
 if(!previewMode&&!progress.field.cleared.includes(13)&&!progress.roads.won.includes(13))return 'Stop Bouldrake in Emberdeep';
 return ''
}
function lampRecord(raw){
 const rank=id=>[1,2,3].includes(raw?.[id])?raw[id]:0;
 const s={signal:rank('signal'),light:rank('light'),oil:rank('oil'),used:0,heard:raw?.heard===true};
 if(Number.isInteger(raw?.used))s.used=Math.min(lampKits(s),Math.max(0,raw.used));
 return s
}
function lampKits(p){return [p.signal,p.light,p.oil].filter(v=>v===3).length-p.used}
function lampState(){return progress.wickHouse??=lampRecord()}
function lampStamp(id){
 const p=lampState();
 if(previewMode||p[id]!==1)return false;
 p[id]=2;remember(true);chartHost.coveSound?.('glass');return true
}
const lampCast=[
 {kind:'lampBoard',name:'Lantern requests',type:'site',x:5,y:8,action:'Read',w:32,h:32},
 {kind:'lampMedic',name:'Uma · Heal',type:'person',x:8,y:8,action:'Heal',skin:'eira'},
 {kind:'lampShop',name:'Ren · Supplies',type:'person',x:12,y:8,action:'Shop',skin:'merchant'},
 {kind:'lampKeeper',name:'Keeper Iri',type:'person',x:16,y:8,action:'Talk',skin:'pippa'}
];
function lampGoal(){
 const p=lampState();
 if([p.light,p.signal,p.oil].includes(2))return {target:'lampBoard',title:'Claim a lantern kit'};
 if(p.signal===1)return {target:'lampKeeper',title:'Set the three lamps'};
 return {target:'wickEast',title:'Walk to Moonpetal Way'}
}
function lampTown(){
 return [...lampCast,shorePost('wickWest','Emberdeep',1,10),shorePost('wickEast','Moonpetal Way',22,10)]
}

const shoreLinks=[
 ['city','trail',68,18,3,27,12,'sunwalk','westRoad','Sunwake Pier','Sunwake Quay'],
 ['coast','cove',78,25,2,24,10,'east','west','Brinebell Cove','Tidal Coast'],
 ['cove','beachCafe',65,40,0,10,12,'toCafe','cafeWest','Brinebell Beach Café','Brinebell Cove'],
 ['beachCafe','coralSteps',23,10,2,30,8,'cafeEast','westRoad','Coral Steps','Brinebell Beach Café'],
 ['coralSteps','reef',93,30,4,43,14,'eastRoad','reefWalk','Moonwake Reef','Coral Steps'],
 ['emberdeep','wickHouse',87,60,0,10,12,'petalGate','wickWest','Lantern House','Emberdeep'],
 ['wickHouse','moonpetalWay',23,10,0,57,10,'wickEast','westRoad','Moonpetal Way','Lantern House'],
 ['wellspring','skyLodge',64,32,0,10,16,'ascentGate','lodgeWest','Skylark Lodge','The Wellspring'],
 ['skyLodge','dawnAscent',23,10,2,76,12,'lodgeEast','westRoad','Dawn Ascent','Skylark Lodge']
].map(([a,b,x,z,u,v,len,east,west,forward,reverse],i)=>({a,b,x,z,u,v,len,east,west,forward,reverse,i,dx:x+len+1-u,dz:z-v}));
const shoreEdges={};
for(const link of shoreLinks){
 const {a,b,x,z,u,v,len,east,west,forward,reverse,dx,dz}=link;
 (shoreEdges[a]??=[]).push({link,sign:1,kind:east,to:b,label:forward,x,y:z,offsetX:dx,offsetZ:dz,edge:x+len/2+1});
 (shoreEdges[b]??=[]).push({link,sign:-1,kind:west,to:a,label:reverse,x:u,y:v,offsetX:-dx,offsetZ:-dz,edge:u-len/2-1})
}
function shoreKey(){
 return scene!=='trail'?scene:progress.roads.active===0?'trail':progress.roads.active===1?'coralSteps':progress.roads.active===13&&!world.departing?'moonpetalWay':progress.roads.active===14?'dawnAscent':''
}
function onBeachCafe(){return scene==='beachCafe'}
function shorePost(kind,name,x,y){return {type:'site',kind,name,x,y,action:'Walk',w:38,h:28}}
function shorePath(kind){return shoreEdges[shoreKey()]?.find(p=>p.kind===kind)}
function shoreDeck(x,y){
 const paths=shoreEdges[shoreKey()];
 if(paths)for(const p of paths)if((x-p.x)*p.sign>0&&(x-p.edge)*p.sign<=0&&Math.abs(y-p.y)<=1)return p;
 return null
}
function shoreLock(p){
 if(p.sign<0)return '';
 const i=p.link.i;
 if(i===7||i===8)return dawnLock();
 if(i===5||i===6)return lampLock();
 if(i===0&&!roadOpen(0))return 'Finish the harbour relays and speak to Marina';
 if(i===3&&!roadOpen(1))return progress.rang?'Collect the pearl shell from Angler Sol':'Ring the Great Bell in Brinebell Cove';
 if((i===0||i===3)&&!previewMode&&!progress.roads.won.includes(i?1:0)&&!progress.field?.cleared.includes(i?1:0))
  return i?'Stop Stormvex on Tidal Coast':'Stop Cindercub on Sunwake Quay';
 if(i===4&&(!progress.shell||!progress.roads.won.includes(1)||steps.surge()))return 'Finish the Coral Steps challenges';
 return ''
}
function shoreOpen(p){
 const reason=shoreLock(p);
 if(!reason)return true;
 if(notice!==reason||now>until)toast(reason,3200);
 return false
}
function shoreWalk(kind){
 const p=shorePath(kind);
 if(!p)return false;
 if(modal)closePanel();
 if(p.link.i===7&&p.sign>0&&roadOpen(14)&&!progress.roads.won.includes(14)&&towns.blockDeparture(14))return true;
 if(!shoreOpen(p))return true;
 walkTo(loc(p.edge,p.y));City3.guideLamp?.(p);return true
}
function shoreClick(x,y){
 const paths=shoreEdges[shoreKey()];
 if(paths)for(const p of paths){
  if((x-p.x)*p.sign>0&&(x-p.edge)*p.sign<=p.link.len/2+5&&Math.abs(y-p.y)<=1){
   if(shoreOpen(p))walkTo(loc((x-p.edge)*p.sign>=0?p.edge:x,y));
   return true
  }
 }
 return false
}
function cafeGrid(){
 const W=24,H=19,blocked=new Set(),cv=tileCanvas(W*16,H*16),c=cv.getContext('2d');
 c.fillStyle='#38b8c5';c.fillRect(0,0,W*16,H*16);
 c.fillStyle='#ebc786';c.fillRect(0,9*16,W*16,48);
 c.fillStyle='#ae6b4a';c.fillRect(64,80,256,160);
 c.fillStyle='#ff7149';c.fillRect(64,80,256,32);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){
  const open=y>=9&&y<=11||x>=5&&x<=18&&y>=8&&y<=14;
  if(!open||x===5&&y===8||y===13&&(x>=6&&x<=8||x>=15&&x<=17)||y===14&&[5,11,12,18].includes(x))blocked.add(x+','+y)
 }
 return {W,H,cv,blocked,surf:[],decor:[]}
}
function coastVisitCafe(){
 progress.area='cove';progress.roads.active=-1;progress.roads.back=false;
 place('beachCafe',9,10,'up');remember(true)
}
let reefSignalUntil=0,lampSignalUntil=0;
function lampSignal(){
 if(!onRoad()||progress.roads.active!==13||now>=lampSignalUntil||now<until)return '';
 const home=progress.kiln.call==='home',left=lampSignalUntil-now;
 if(left>8600)return 'The First Bell falls silent.';
 if(left>4600)return home?'Lyra  ·  Seeker, is Tide still with you?':'Riven  ·  There’s that name in the stone again.';
 return home?'Lyra  ·  Then whose paw is on my glass?':'Riven  ·  Why is the writing still wet?'
}
function shoreTransfer(p,auto){
 const s=progress.roads,next=p.to,first=next==='reef'&&!progress.visited;
 const dx=-p.offsetX,dy=-p.offsetZ;
 const shift=o=>{if(o){o.x+=dx;o.y+=dy}};
 shift(player);shift(follower);shift(guideTile);
 clearRoute();
 // Keep held keys, gesture, walk cycle, camera yaw, and companion spacing.
 // Only the coordinate origin changes. Never call place() or release() here.
 s.active=next==='trail'?0:next==='coralSteps'?1:next==='moonpetalWay'?13:next==='dawnAscent'?14:-1;
 s.back=s.active>=0&&p.sign<0;
 if(s.active>=0){
  const i=s.active,d=crossings[i];
  if(i===0){s.pier??=restoreRoads(progress).pier;pier.setNames()}
  else if(i===13){
   s.petal??=restoreRoads(progress).petal;moonpetalWay.setNames();
   if(!lampState().heard&&!roadWins(i)&&!s.petal.step){
    lampState().heard=true;lampSignalUntil=now+14500
   }
  }else if(i===14){
   if(!s.dawn||s.dawn.step<roadWins(i))s.dawn=restoreRoads(progress).dawn;
   dawnAscent.setNames();
   if(!lodgeState().heard&&!roadWins(i)&&!s.dawn.step){
    lodgeState().heard=true;dawnSignalUntil=now+15000
   }
  }else{s.steps??=restoreRoads(progress).steps;steps.setNames()}
  areaNames.trail='R'+d.number+'  ·  '+d.name;
  for(const o of roadRivals())names[o.kind]=routeTrainer(i,o.n).name;
  scene='trail'
 }else{
  scene=next;lampSignalUntil=dawnSignalUntil=0;progress.area=atLodge()?'wellspring':atWick()?'emberdeep':onBeachCafe()?'cove':next;
  if(next==='reef'){progress.visited=true;progress.moon??=moonRecords(null,progress.low);moon.init()}
 }
 world=chart(scene);hasMoved=true;
 City3.shiftCoast?.(dx,dy,next);
 chartHost.musicLocation?.(atLodge()?'wellspring':atWick()?'emberdeep':onBeachCafe()?'cove':scene,s.active);
 remember(true);
 if(auto){
  const [tx,ty]=p.sign>0?[[6,27],[6,24],[8,10],[6,30],[9,43],[10,10],[6,58],[10,10],[6,76]][p.link.i]:[[67,18],[76,25],[63,40],[16,10],[90,30],[85,45],[15,10],[59,32],[15,10]][p.link.i];
  route=pathTo(player,[loc(tx,ty)])||[];routeTarget=route.at(-1)||null;City3.guideLamp?.(p,true)
 }
 reefSignalUntil=first?now+13700:0;
 toast(first?'Moonwake Reef  ·  Riven and Nella hold the sluice keys':p.label,first?4200:1950)
}

function outsideMap(id=scene){return ['skyLodge','wickHouse','beachCafe','awakening','skyvault','wellspring','sourcehall','emberdeep','crucible','undersea','archive','oldtown','starfall','starGallery','orrery','dusk','clockworks','beacon','nightferry','trail','city','coast','cove','reef','shrine','ember','mine','heart','wood','canopy','root','spire','grid','summit','pass','icefall','glacier','icevault','reach','aerie','eye','iron','tunnels','foundry','fen','ruins','sanctum'].includes(id)}
const tidalRooms=['surfClinic','fishMarket','sailLoft','tideLab','lifeboat','stormTower'];
const reefRooms=['moonClinic','moonMart','moonHome','moonLab','moonCave'];
function region(id=scene){return outsideMap(id)?id:reefRooms.includes(id)?'reef':tidalRooms.includes(id)?'coast':['lodge','smithy'].includes(id)?'ember':brineRooms.includes(id)?'cove':'city'}
function doors(){return region()==='reef'?moon.doors:region()==='coast'?tidalDoors:region()==='city'?cityBuildings:region()==='cove'?coveDoors:region()==='ember'?emberDoors:[]}
function chart(id=region()){
 if(id==='skyLodge')return maps.skyLodge??=lodgeGrid();
 if(id==='wickHouse')return maps.wickHouse??=cafeGrid();
 if(id==='beachCafe')return maps.beachCafe??=cafeGrid();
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
 if(reefRooms.includes(id))return maps[id]||(maps[id]=moonRooms.build(id));
 if(id==='reef'){
  const key=progress.low?'ebb':'flood';
  return maps[key]||(maps[key]=buildMoonReef(progress.low))
 }
 if(id==='shrine')return maps.shrine||(maps.shrine=buildShrine());
 if(!maps[id])maps[id]=id==='coast'?buildTidalCoast():tidalRooms.includes(id)?buildTidalRoom(id):id==='cove'?buildBrineCove():brineRooms.includes(id)?buildBrineRoom(id):buildRoom(id==='smithy'?'forge':id==='lodge'?'inn':id);
 return maps[id]
}
// Sightings are permanent field notes. They are never a party or a save import.
// Local finds and optional jobs are independent of the three original bell marks.
function tideRecords(raw={}){
 const t=raw||{},ids=(v,n)=>Array.from({length:n},(_,i)=>i).filter(i=>Array.isArray(v)&&v.includes(i));
 const found=ids(t.found,5),kite=[1,2,3].includes(t.kite)?t.kite:0;
 const lit=t.watch===1||t.watch===2?ids(t.lit,3):[];
 const watch=t.watch===2&&lit.length===3?2:t.watch===1||lit.length?1:0;
 const earned=Number(kite===3)+Number(watch===2);
 const used=Number.isSafeInteger(t.used)?Math.min(Math.max(0,t.used),earned):0;
 return {found,kite,lit,watch,used}
}
// Existing forged strikers and completed bell quests stay valid on the new map.
function brineRecords(data){
 const t=data.stage===4&&data.field?.brine||{};
 const ids=(list,size)=>Array.from({length:size},(_,i)=>i).filter(i=>Array.isArray(list)&&list.includes(i));
 const forged=data.stage===4&&data.forged===true&&Array.isArray(data.sightings)&&species.every(k=>data.sightings.includes(k));
 const lit=forged?(data.rang===true?[0,1,2]:ids(t.lit,3)):[];
 const found=ids(t.found,5),lights=[1,2].includes(t.lantern)?ids(t.lights,3):[];
 const lantern=t.lantern===2&&lights.length===3?2:t.lantern===1||lights.length?1:0;
 const keel=[1,2,3].includes(t.keel)?t.keel:0;
 const earned=Number(lantern===2)+Number(keel===3)+Number(found.length===5);
 const used=Number.isSafeInteger(t.used)?Math.max(0,Math.min(t.used,earned)):0;
 return {welcomed:forged||t.welcomed===true,lit,found,lights,lantern,keel,used}
}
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
 return {seed,cleared,wild,jobs,stamps,brine:brineRecords(data),tide:tideRecords(data.stage===4?field.tide:null)}
}
// Opening the sluice is permanent. Its current tide can change without
// discarding the crest, the key battles or progress in the later regions.
function moonRecords(input,unlocked=false){
 const m=input||{},keep=(list,ids)=>ids.filter(k=>Array.isArray(list)&&list.includes(k));
 const found=keep(m.found,['moonCache0','moonCache1','moonCache2',...(unlocked?['moonCaveChest']:[])]);
 return {unlocked,trace:[1,2].includes(m.trace)?m.trace:0,found,
  used:Number.isSafeInteger(m.used)?Math.max(0,Math.min(found.length,m.used)):0,
  rivals:keep(m.rivals,unlocked?['aya','ivo','lux','sol']:['aya','ivo']),
  accepted:keep(m.accepted,['fisher','crystals','nets','champion','ruins']),
  claimed:keep(m.claimed,['fisher','crystals','nets','champion','ruins']),
  nets:keep(m.nets,[0,1,2]),shards:unlocked?keep(m.shards,[0,1,2,3,4]):[],
  seals:unlocked?keep(m.seals,[0,1,2]):[],rescued:unlocked&&m.rescued===true,
  chest:unlocked&&m.chest===true&&keep(m.seals,[0,1,2]).length===3}
}
// Keep a bounded history of mutable puzzle positions only. The puzzle
// frame reconstructs and validates them against this journey’s field seed.
function harbourRecords(data={}){
 const won=[],boards={},h=data.harbour;
 for(let i=0;i<7;i++){
  if(Array.isArray(h?.won)&&h.won.includes(i))won.push(i);
  else if(typeof h?.boards?.[i]==='string'&&h.boards[i].length<=512)boards[i]=h.boards[i]
 }
 return {won,boards}
}
// Keep puzzle flags separate from rewards. Existing milestones on an
// older journey count as clears, never as perfect solves.
function puzzleRecords(h,cleared=[],recorded=h?.won){
 const won=[],perfect=[],boards={};
 for(let i=0;i<7;i++){
  if(cleared[i]||Array.isArray(recorded)&&recorded.includes(i)){
   won.push(i);
   if(Array.isArray(h?.perfect)&&h.perfect.includes(i))perfect.push(i)
  }else{
   const raw=h?.boards?.[i];
   if(typeof raw==='string'&&raw.length<=4096)boards[i]=raw
  }
 }
 return {won,perfect,boards,targets:h?.targets!==false}
}
// The quest is shared by both difficulties. Derive clears from the world
// first, so a replay or a stale flag can never open a story gate. Old
// journeys keep their cleared interactions without receiving free flags.
function dualPuzzleRecords(h,cleared=[]){
 const {won,boards,targets}=puzzleRecords(h,cleared,[]);
 const has=(list,i)=>Array.isArray(list)&&list.includes(i);
 const expert=won.filter(i=>has(h?.expert?.won,i));
 const standard=won.filter(i=>!expert.includes(i)||has(h?.standard?.won,i));
 const results=(ids,data)=>({won:ids,perfect:ids.filter(i=>has(data?.perfect,i))});
 return {won,boards,targets,standard:results(standard,h?.standard),expert:results(expert,h?.expert)}
}
function fresh(){
 return {tide:{calls:[],resting:false,scarf:'gold'},skyLodge:lodgeRecord(),wickHouse:lampRecord(),beachCafe:cafeRecord(),moon:moonRecords(),reef:puzzleRecords(),ember:puzzleRecords(),forest:dualPuzzleRecords(),voltage:dualPuzzleRecords(),ghost:dualPuzzleRecords(),wings:dualPuzzleRecords(),forge:dualPuzzleRecords(),lotus:dualPuzzleRecords(),beacon:dualPuzzleRecords(),starlight:dualPuzzleRecords(),pearl:dualPuzzleRecords(),chime:dualPuzzleRecords(),petal:dualPuzzleRecords(),dawn:dualPuzzleRecords(),field:fieldRecords(),harbour:harbourRecords(),roads:newRoads(),finale:newFinale(),origin:newOrigin(),kiln:newKiln(),deep:newDeep(),star:newStar(),dusk:newDusk(),fen:newFen(),iron:newIron(),wind:newWind(),ice:newIce(),storm:newStorm(),wood:newWood(),fire:newExpedition(),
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
  const unlocked=wins.length===2&&(data.low===true||data.moon?.unlocked===true);
  const moon=moonRecords(visited?data.moon:null,unlocked);
  const low=unlocked&&data.low===true;
  const advice=unlocked&&data.advice===true,crest=advice&&data.crest===true,message=crest&&data.message===true;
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
  if(ice.arrived&&(data.area==='pass'||data.area==='icefall'&&ice.met&&ice.echo.step>0||data.area==='glacier'&&ice.bells.length===3||data.area==='icevault'&&ice.bridge))area=data.area;
  const wind=restoreWind(data,ice.decoded,sightings);
  if(wind.arrived&&(data.area==='reach'||data.area==='aerie'&&wind.mills.length===2||data.area==='eye'&&courseDone(2,wind)))area=data.area;
  const iron=restoreIron(data,wind.read,sightings);
  if(iron.arrived&&(data.area==='iron'||data.area==='tunnels'&&iron.wheels.length===2||data.area==='foundry'&&lineClear(2,iron)))area=data.area;
  const fen=restoreFen(data,iron.home,sightings);
  if(fen.arrived&&(data.area==='fen'||data.area==='ruins'&&fen.bells.length===2||data.area==='sanctum'&&springOpen(2,fen)))area=data.area;
  const roads=restoreRoads(data),dusk=restoreDusk(data,!!fen.plant&&roads.won.includes(9));
  if(dusk.arrived&&(data.area==='dusk'||data.area==='clockworks'&&dusk.west&&dusk.east||
    data.area==='beacon'&&dusk.gears===2||data.area==='nightferry'&&dusk.lit))area=data.area;
  const star=restoreStar(data,dusk.done&&roads.won.includes(10));
  if(star.arrived&&(data.area==='starfall'||data.area==='starGallery'&&star.tuned.length===3||data.area==='orrery'&&star.projected))area=data.area;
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
  if(safeTile&&inKiln(safeTile.scene)&&data.kiln?.bellVersion==null)safeTile.x+=kilnOffsets[safeTile.scene];
  if(safeTile&&inDeep(safeTile.scene)&&data.deep?.quietVersion==null)safeTile.x+=deepOffsets[safeTile.scene];
  // A bookmark from the old trench resumes at its last safe checkpoint.
  if(safeTile?.scene==='trail'&&safeTile.road===11&&!data.roads?.trench)safeTile.road=-1;
  if(safeTile?.scene==='trail'&&safeTile.road===12&&!data.roads?.rift)safeTile.road=-1;
  if(safeTile?.scene==='trail'&&safeTile.road===13&&!data.roads?.petal)safeTile.road=-1;
  if(safeTile?.scene==='trail'&&safeTile.road===14&&!data.roads?.dawn)safeTile.road=-1;
  // The original Starfall quays are 34 tiles east of their old origin.
  if(safeTile?.scene==='starfall'&&data.star?.skyVersion==null)safeTile.x+=34;
  // The old town was moved forty tiles east to make room for the boatyard.
  if(safeTile?.scene==='dusk'&&data.dusk?.gears==null)safeTile.x+=40;
  const field=fieldRecords(data);
  const reef=puzzleRecords(data.reef,[
   roads.steps.bells.includes(0),roads.steps.bells.includes(1),roads.steps.clear,
   moon.trace===2||visited&&field.cleared.includes(2),unlocked,advice||area==='shrine',moon.chest
  ]);
  // Each Ember Line solve has a permanent quest milestone. Rebuild clears
  // from validated story progress, even for journeys predating the puzzles.
  const cutState=roads.cut;
  const ember=puzzleRecords(data.ember,[
   cutState.levers.includes(0),cutState.trace===2,cutState.levers.includes(1),cutState.vault,
   fire.fall.brake,fire.fall.lens,fire.bridge
  ],[]);
  const forest=dualPuzzleRecords(data.forest,[
   ...[0,1,2].map(i=>roads.fern.lit.includes(i)),roads.fern.trace===2,
   wood.hollow.water||wood.arrived&&field.cleared.includes(4),wood.hollow.chimes,wood.open
  ]);
  const voltage=dualPuzzleRecords(data.voltage,[
   ...[0,1,2].map(i=>roads.copper.lit.includes(i)),roads.copper.trace===2,
   storm.array.isolated||storm.arrived&&field.cleared.includes(5),storm.power,storm.tuned
  ]);
  // The tower can be tuned before the player chooses to send the flares.
  // Restore that intermediate clear only after reaching the beacon.
  const spine=roads.aurora.step,echo=ice.echo.step;
  const tuned=echo===3&&Array.isArray(data.ghost?.won)&&data.ghost.won.includes(6)&&
   ['standard','expert'].some(m=>Array.isArray(data.ghost[m]?.won)&&data.ghost[m].won.includes(6));
  const ghost=dualPuzzleRecords(data.ghost,[
   spine>=2,spine>=4,spine>=6,spine>=7,echo>=2,echo>=3,echo>=4||tuned
  ]);
  // Planning the Crosswind route and flying it are separate steps. A
  // player may leave at the launch ramp with a completed navigation board.
  const cloud=roads.cloud.step,flight=wind.flight.step;
  const planned=cloud===4&&(roads.won.includes(6)||roads.beaten[6]>=3)&&
   Array.isArray(data.wings?.won)&&data.wings.won.includes(1)&&
   ['standard','expert'].some(m=>Array.isArray(data.wings[m]?.won)&&data.wings[m].won.includes(1));
  const wings=dualPuzzleRecords(data.wings,[
   cloud>=2,cloud>=5||planned,cloud>=4,cloud>=6,flight>=1,flight>=3,flight>=4
  ]);
  // Rebuild clears from the validated Flight 07 trail and rescue steps.
  // A saved rail pass or a practice attempt alone cannot award a flag.
  const runStep=roads.foundry.step,rescueStep=iron.rescue.step;
  const forge=dualPuzzleRecords(data.forge,[
   runStep>=2,runStep>=3,runStep>=5,rescueStep>=1,rescueStep>=2,rescueStep>=3,rescueStep>=4
  ]);
  // Follow the individual investigations. Legacy crossings and spring
  // scores alone don't mean the player has completed these encounters.
  const marshStep=roads.marsh.step,heartStep=fen.heart.step;
  const lotus=dualPuzzleRecords(data.lotus,[
   marshStep>=3,marshStep>=4,marshStep>=5,heartStep>=2,heartStep>=5,heartStep>=6,heartStep>=7
  ]);
  // Replay access follows the saved investigation, clockworks and ferry.
  // Only actual Perfect Moves count towards Gold Beacon Mastery.
  const straitStep=roads.strait.step;
  const beacon=dualPuzzleRecords(data.beacon,[
   straitStep>=4,straitStep>=5,straitStep>=8,dusk.rescue>=1,dusk.gears>=1,dusk.lantern,dusk.done
  ]);
  // Either island instrument can be solved first. Restore each from
  // its key, independently of dial order and the later gallery locks.
  const shoalStep=roads.shoals.step;
  const starlight=dualPuzzleRecords(data.starlight,[
   shoalStep>=2,shoalStep>=5,shoalStep>=7,star.keys.includes('sun'),star.keys.includes('moon'),star.plate,star.projected
  ]);
  // The two rescues and two recordings can each be done in either order.
  // A legacy diving pass alone does not establish a solved relay.
  const trenchStep=roads.trench.step;
  const pearl=dualPuzzleRecords(data.pearl,[
   trenchStep>=4,trenchStep>=5,trenchStep>=8,deep.aid,deep.ferry,deep.seals.includes('west'),deep.seals.includes('east')
  ]);
  // Use individual repairs and rubbings. Either side can be finished first,
  // and a legacy lift pass alone does not prove any railway clues were found.
  const riftStep=roads.rift.step;
  const chime=dualPuzzleRecords(data.chime,[
   riftStep>=2,riftStep>=4,riftStep>=8,kiln.supply.includes('west'),kiln.supply.includes('east'),
   kiln.echoes.includes('west'),kiln.echoes.includes('east')
  ]);
  // The First Bell changes which bank is visited first. Save each flag
  // against its location so a partial letter restores the correct bank.
  const petalStep=roads.petal.step,homeCall=kiln.call==='home';
  const petal=dualPuzzleRecords(data.petal,[
   petalStep>=3,petalStep>=4,petalStep>=9,
   origin.letters>=(homeCall?2:3),origin.letters>=(homeCall?3:2),origin.letters>=4,origin.letters>=5
  ]);
  // Only import cleared checkpoints. The original towers and echoes
  // unlock replays without counting as Perfect Moves in either mode.
  const dawnStep=roads.dawn.step;
  const dawn=dualPuzzleRecords(data.dawn,[
   dawnStep>=2,dawnStep>=5,dawnStep>=9,
   finale.echoes>=2,finale.echoes>=3,finale.echoes>=4,finale.echoes>=5
  ]);
  return {skyLodge:lodgeRecord(data.skyLodge),wickHouse:lampRecord(data.wickHouse),beachCafe:cafeRecord(data.beachCafe),moon,reef,ember,forest,voltage,ghost,wings,forge,lotus,beacon,starlight,pearl,chime,petal,dawn,field,harbour:harbourRecords(data),bookmark:safeTile,roads,finale,origin,kiln,deep,star,dusk,fen,iron,wind,ice,storm,wood,fire,wins,visited,low,advice,crest,message,stage:stage===2&&lit.length===3?3:stage,lit,area,sightings,
   ...(Number.isSafeInteger(data.comics?.next)&&data.comics.next>=0?{comics:{
    next:data.comics.next,choices:Object.fromEntries(['amara','kit','mirelle','arun','flower','rematch']
     .filter(k=>[0,1].includes(data.comics.choices?.[k])).map(k=>[k,data.comics.choices[k]]))
   }}:{}),
   tide:globalThis.window?.TideCompanion?.restore(data.tide,finale,roads),
   lead:stage?'Tideclaw':null,forged,rang,
   sailed:stage===4&&(area!=='city'||data.sailed===true),shell,
   letter:[0,1,2,3].includes(data.letter)?data.letter:0}
 }catch{canSave=false;return blank}
}
const sessionSlots={};
function remember(manual=false){
 if(previewMode)return;
 if(manual===true||atLodge()||atWick()||onBeachCafe()||inFinale()&&progress.area===scene&&progress.finale.arrived||inOrigin()&&progress.area===scene&&progress.origin.arrived||inKiln()&&progress.area===scene&&progress.kiln.arrived||inDeep()&&progress.area===scene&&progress.deep.arrived||inStar()&&progress.area===scene&&progress.star.arrived||inDusk()&&progress.area===scene&&progress.dusk.arrived||inFen()&&progress.area===scene&&progress.fen.arrived||inIron()&&progress.area===scene&&progress.iron.arrived)progress.bookmark={scene,x:player.x,y:player.y,dir:player.dir,road:progress.roads.active};
 else delete progress.bookmark;
 globalThis.window?.FirstSignal?.checkpoint(progress);
 sessionSlots[slot]=progress;
 try{chartHost.write(JSON.stringify(progress))}catch{canSave=false}
}
// Rebuild the trail on entry, including old saves and room bookmarks.
// Walking companions never block the player. Resting Tide is a lab visitor.
let guideTile=null,tideMat=9;
const tideScarfDyes={
 coral:{O:'#ae2643',G:'#ff705e',Y:'#ffd3a7'},
 lagoon:{O:'#075bbe',G:'#27dafa',Y:'#c6ffff'},
 violet:{O:'#6630b3',G:'#ad89ff',Y:'#f6daff'}
};
function tideScarf(){
 const colour=typeof progress!=='undefined'&&progress.finale?.done&&progress.tide?.scarf;
 return Object.hasOwn(tideScarfDyes,colour)?tideScarfDyes[colour]:null
}
function tideResting(){
 return progress.finale?.done===true&&progress.tide?.resting===true
}
function resetFollowers(){
 follower={...player};guideTile=null;
 if(scene==='lab'&&tideResting()){
  const occupied=[player,step?.to,progress.bookmark?.scene==='lab'&&progress.bookmark];
  tideMat=[9,5,8,6].find(x=>!occupied.some(tile=>tile?.x===x&&tile.y===6))
 }
 if((!progress.stage&&!globalThis.GenPartners?.choice)||previewMode)return;
 function behind(front){
  for(const dir of [front.dir,...Object.keys(dirs)]){
   const [dx,dy]=dirs[dir],x=front.x-dx,y=front.y-dy;
   if((x!==player.x||y!==player.y)&&walkable(x,y))return {x,y,dir}
  }
  return {...front}
 }
 follower=behind(player);
 if(progress.stage&&!tideResting())guideTile=behind(follower)
}
function loadSlot(which='story',reset=false){
 if(which!==slot)return;
 progress=reset?fresh():sessionSlots[slot]||readProgress();
 closePanel();hasMoved=progress.stage>0;
 const [x,y]=finaleStops[progress.area]||originStops[progress.area]||kilnStops[progress.area]||deepStops[progress.area]||starStops[progress.area]||duskStops[progress.area]||fenStops[progress.area]||ironStops[progress.area]||windStops[progress.area]||polarStops[progress.area]||stormStops[progress.area]||forestStops[progress.area]||emberStops[progress.area]||(progress.area==='reef'?[9,43]:progress.area==='shrine'?[9,18]:progress.area==='coast'?[8,19]:progress.area==='cove'?[6,24]:progress.stage===4?[38,18]:[22,18]);
 if(progress.area==='wellspring'&&progress.bookmark?.scene==='skyLodge'&&progress.bookmark.road===-1&&progress.roads.active===-1&&!dawnLock()){
  place('skyLodge',10,10,'up')
 }else if(progress.area==='emberdeep'&&progress.bookmark?.scene==='wickHouse'&&progress.bookmark.road===-1&&progress.roads.active===-1&&!lampLock()){
  place('wickHouse',9,10,'up')
 }else if([11,12,13,14].includes(progress.roads.active)&&roadOpen(progress.roads.active)&&!progress.roads.back)resumeRoad();
 else{
  place(progress.area,x,y,progress.stage===4?'right':'down');
  if(reset)remember();
  resumeRoad()
 }
 const tile=progress.bookmark;
 if(!tile||tile.road!==progress.roads.active)return;
 if(tile.scene==='beachCafe'&&scene==='cove'&&progress.sailed&&progress.roads.active===-1)place('beachCafe',9,10,'up');
 // A room can only be reached through a door in the restored region.
 const room=tile.scene!==scene&&!outsideMap(tile.scene)&&doors().some(d=>d.kind===tile.scene);
 if(tile.scene!==scene&&!room)return;
 const base=scene,entry=player;
 if(room&&tile.scene==='moonCave'&&!progress.low)return;
 if(room)place(tile.scene,7,10,'up');
 if(walkable(tile.x,tile.y)&&!(onRoad()&&tile.x>=nextGate())){
  player={x:tile.x,y:tile.y,dir:tile.dir};resetFollowers();hasMoved=true
 }else if(room)place(base,entry.x,entry.y,entry.dir)
}
function place(id,x,y,dir){
 const leaving=scene;
 if(!chartAllowsArea(id))return;
 if(flameMap(id))fall.init();
 if(onMountain(id))spire.init();
 if(inWood(id))hollow.init();
 if(id==='reef'||id==='shrine'||reefRooms.includes(id)){
  progress.moon??=moonRecords(null,progress.low);
  moon.init()
 }
 scene=id;world=chart(id);step=null;pause();until=0;
 player={x,y,dir};resetFollowers();stageFade=now;resize();
 window.FieldCues?.transition(leaving,id);
 chartHost.musicLocation?.(atLodge()?'wellspring':atWick()?'emberdeep':onBeachCafe()?'cove':region(id),progress.roads.active)
}
function enterRegion(id,x,y,dir){
 if(!chartAllowsArea(id))return;
 closePanel();progress.roads.active=-1;progress.roads.back=false;place(id,x,y,dir);progress.area=id;remember();hasMoved=true
}
function sail(to){
 if(to==='reef'&&scene==='cove')return shoreWalk('toCafe');
 if(to==='cove'&&scene==='reef')return shoreWalk('reefWalk');
 if(!chartAllowsArea(to))return;
 if(progress.stage!==4||to==='reef'&&!progress.shell)return;
 openPanel('ferry',{to,started:now})
}
function land(){
 if(modal?.type!=='ferry')return;
 const to=modal.to;
 if(to==='steps')return takeRoad(1,!!modal.back,true);
 if(to==='trail')return takeRoad(0,true);
 if(to==='reef'||to==='cove'){tideLanding(to);return}
 if(to==='city'){enterRegion('city',38,18,'left');toast('Genesis City  ·  Harbour');return}
 const first=!progress.sailed;
 progress.sailed=true;
 enterRegion('coast',8,19,'right');
 if(first)until=0;
 if(first)talk('marina',[tidal.storm()?'That purple beam is pointing straight at the rocks! Stormvex escaped from a crate of bell parts. Find it at the Storm Tower.':'The ferry is safe, but the bell at Brinebell Cove has fallen silent.', 'Look for three wild Scanborn along the coast. Their marks can help us repair the bell. The Coast map will guide you.'],'Explore the coast');
 else toast('Tidal Coast  ·  West pier')
}
function trails(){
 if(inFinale())return [...finaleSites(),...citadelTracks.filter(a=>a.area===scene)];
 if(inOrigin())return [...originSites(),...postObjects(),...(scene==='wellspring'?springTracks:[])];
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
  {x:78,y:25,type:'gate',kind:'east',name:'Brinebell Cove',action:'Cross'}
 ];
 if(scene==='cove')return [
  {x:4,y:24,type:'gate',kind:'west',name:'Tidal Coast',action:'Cross'},
  {x:37,y:24,type:'bell',kind:'bell',name:'Great Bell',action:progress.rang?'Replay':'Ring'},...brine.items()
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
  return {target:'sunwalk',title:'Walk to Sunwake Pier'}
 }
 if(region()==='coast'){
  if(typeof tidal!=='undefined'&&tidal.storm()&&!progress.roads.won.includes(1))return {target:'escapee',title:'Stop Stormvex'};
  if(unresolved)return {target:unresolved,title:'Find '+unresolved+'  '+coastalBonds()+'/3'};
  return progress.fire.crown||chartBeta&&progress.message?{target:'captain',title:'Ferry to Sunwake Pier'}:{target:'east',title:'Reach Brinebell Cove'}
 }
 if(region()==='cove')return brine.goal();
 if(unresolved)return {target:'west',title:'Back to the wilds'};
 if(!progress.forged)return {target:'forge',title:'Visit the workshop'};
 if(!progress.rang)return {target:'bell',title:'Ring the cove bell'};
 if(!progress.shell)return {target:'fisher',title:'Visit the angler'};
 if(progress.shell)return {target:'toCafe',title:'Beach Café → Coral Steps'};
 return {target:'west',title:'Explore Tidal Coast'}
}
function moveWildlife(){
 if(!wanderers().length||modal||reduced)return;
 const loop=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[-1,1],[-2,1],[-2,0],[-1,0],[-1,-1],[0,-1]];
 for(const o of wanderers()){
  if(window.FieldCues?.react(o))continue;
  if(o.next>now||distance(o,player)<3||arrive&&routeTarget&&distance(routeTarget,o)<2)continue;
  o.next=now+930+o.i*110;
  const [dx,dy]=loop[(o.phase+1)%loop.length],v=loc(o.home.x+dx,o.home.y+dy);
  if(!walkable(v.x,v.y)||same(player,v)||same(follower,v)||guideTile&&same(guideTile,v)||step&&same(step.to,v)||route.some(a=>same(a,v)))continue;
  o.prev=loc(o.x,o.y);o.t=now;o.dir=facing(o,v);o.x=v.x;o.y=v.y;o.phase=(o.phase+1)%loop.length
 }
}
function wildPoint(o){
 const t=o.prev?clamp((now-o.t)/440,0,1):1;
 return t===1?{...o,x:px(o.x),y:py(o.y)}:
  {...o,x:px(o.prev.x+(o.x-o.prev.x)*t),y:py(o.prev.y+(o.y-o.prev.y)*t),walk:1+(Math.floor(t*4)%2)}
}
function meet(o){
 if(o.type==='gate')return shoreWalk(o.kind);
 if(o.type==='wild'){openPanel('wild',{kind:o.kind});return true}
 if(o.kind==='marina'&&progress.stage===4){
  talk('marina',[progress.rang?'The bell carries all the way to Genesis. Fancy another trip?':'The fourth signal is across the bay. Tide knows where to look.'],'Set out for Sunwake Pier',()=>takeRoad(0));return true
 }
 if(o.kind==='captain'){
  talk('captain',['The westbound ferry calls at Sunwake Pier. Cross the pier to reach Genesis City. You can come back whenever you like.'],'Sail to Sunwake Pier',()=>openPanel('ferry',{to:'trail',started:now}));return true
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
 if(d.kind==='bell'){brine.ring();return}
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

