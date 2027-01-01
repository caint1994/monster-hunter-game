// landmarks.js
// Genesis City. Local +Z is the entrance. All distances are in world units.
(function (T) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI;
  const navy = 0x213d5a, iron = 0x47708b, stone = 0x9fbfc9, pearl = 0xfff4d7,
    ivory = 0xfffbee, sand = 0xe8bb79, gold = 0xffbd41, honey = 0xffdf81,
    teal = 0x14858c, mint = 0x43d4bc, sea = 0x24b4ca, sky = 0x84edf1,
    red = 0xe64342, coral = 0xff6747, wine = 0x932f47, cedar = 0x965037;
  const mats = new Map();
  const cube = new T.BoxGeometry(), gem = new T.IcosahedronGeometry(1, 0);
  function material(color, glow = 0) {
    const key = color + ':' + glow;
    if (!mats.has(key)) mats.set(key, new T.MeshLambertMaterial({
      color, flatShading: true, emissive: color, emissiveIntensity: glow
    }));
    return mats.get(key);
  }
  window.makeLandmark = function makeLandmark(kind) {
    const root = new T.Group();
    root.name = 'Genesis ' + kind;
    function mesh(g, c, x, y, z, glow = 0) {
      const m = new T.Mesh(g, material(c, glow));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      root.add(m);
      return m;
    }
    // All helpers place the centre of the part.
    function box(c, x, y, z, w, h, d, glow) {
      const m = mesh(cube, c, x, y, z, glow);
      m.scale.set(w, h, d);
      return m;
    }
    function cyl(c, x, y, z, top, base, height, n = 12, glow) {
      return mesh(new T.CylinderGeometry(top, base, height, n), c, x, y, z, glow);
    }
    function jewel(c, x, y, z, w, h, glow) {
      const m = mesh(gem, c, x, y, z, glow);
      m.scale.set(w, h, w);
      return m;
    }
    function disc(c, x, y, z, radius, depth, glow) {
      const m = cyl(c, x, y, z, radius, radius, depth, 16, glow);
      m.rotation.x = PI / 2;
      return m;
    }
    function torus(c, y, radius, tube, n = 16) {
      const m = mesh(new T.TorusGeometry(radius, tube, 5, n), c, 0, y, 0);
      m.rotation.x = PI / 2;
      return m;
    }
    function stairs(z, w, depth) {
      for (let i = 0; i < 3; i++) {
        const d = depth * (3 - i) / 3;
        box(i === 1 ? stone : pearl, 0, (i + 1) * .063, z + d / 2, w - .16 * i, (i + 1) * .126, d);
      }
    }
    function pane(x, y, z, w, h, dir = 0) {
      function layer(color, dz, width, height, dy = 0, glow = 0) {
        const m = box(color, x + Math.sin(dir) * dz, y + dy, z + Math.cos(dir) * dz, width, height, .06, glow);
        m.rotation.y = dir;
      }
      layer(navy, 0, w, h);
      layer(sea, .036, w - .16, h - .16, 0, .2);
      layer(sky, .05, w - .16, h * .21, h * .29, .22);
      layer(iron, .075, .055, h - .12);
      layer(iron, .076, w - .1, .06, -.05);
      layer(ivory, .09, w + .14, .1, -h * .5);
    }
    function planter(x, z, color) {
      cyl(cedar, x, .24, z, .47, .34, .48, 8);
      cyl(sand, x, .46, z, .49, .49, .12, 8);
      jewel(0x27976a, x, .77, z, .57, .57);
      jewel(0x66c755, x - .09, .97, z, .44, .42);
      for (let j = 0; j < 4; j++) {
        const t = 2.4 * j;
        jewel(color, x + Math.sin(t) * .37, .9 + j * .08, z + Math.cos(t) * .37, .12, .12);
      }
    }
    function hip(c, y, z, w, d, h, ratio) {
      // A four-sided frustum with flat sides parallel to the walls.
      const g = new T.CylinderGeometry(ratio * Math.SQRT1_2, Math.SQRT1_2, h, 4, 1, false, PI / 4);
      const m = mesh(g, c, 0, y, z);
      m.scale.set(w, 1, d);
    }
    function shield(c, y, z, scale) {
      const s = new T.Shape();
      s.moveTo(-1, .86); s.lineTo(-1, -.1); s.lineTo(-.72, -.6);
      s.lineTo(0, -1.1); s.lineTo(.72, -.6); s.lineTo(1, -.1);
      s.lineTo(1, .86); s.lineTo(0, 1); s.closePath();
      const m = mesh(new T.ExtrudeGeometry(s, {depth:.1, bevelEnabled:false}), c, 0, y, z);
      m.scale.set(scale, scale, 1);
    }
    function civic() {
      const lab = kind === 'lab';
      box(iron, 0, .29, -.35, 9.5, .58, 6.5);
      box(pearl, 0, 2.02, -.35, 9.3, 3, 6.3);
      box(lab ? teal : wine, 0, 3.6, -.35, 9.72, .42, 6.76);
      box(gold, 0, 3.45, -.35, 9.78, .11, 6.8);
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          pane(side * (2.69 + k * .73), 1.99, 2.83, .69, 1.59);
          pane(side * 4.67, 2.02, -2.42 + 2.1 * k, 1.42, 1.68, side * PI / 2);
          pane(side * (1 + k * 1.35), 2.02, -3.53, 1.05, 1.6, PI);
        }
        box(lab ? mint : coral, side * 3.49, 1.03, 2.93, 2.27, .13, .36);
        planter(side * 3.82, 3.4, lab ? honey : coral);
        for (const z of [-3.32, 2.61]) box(stone, 4.53 * side, 1.94, z, .43, 3.12, .48);
      }
      stairs(3.13, 3.18, .87);
      box(navy, 0, 1.94, 2.98, 4.36, 3.8, .42);
      box(lab ? sea : 0x37294a, 0, 1.65, 3.21, 2.29, 2.57, .08, .15);
      for (const side of [-1, 1]) {
        const x = side * 1.79;
        box(ivory, x, 1.85, 3.18, .83, 3.62, .63);
        box(iron, x, .31, 3.21, .98, .62, .76);
        box(lab ? teal : red, x, 2.12, 3.52, .55, 2.23, .12);
        box(lab ? sky : honey, x, 2.22, 3.59, .22, 1.12, .05, .48);
        box(gold, side * 1.21, 1.61, 3.26, .12, 2.57, .13);
      }
      box(lab ? ivory : wine, 0, 3.53, 3.2, 5.19, 1, 1.2);
      box(gold, 0, 3.1, 3.2, 5.27, .14, 1.29);
      for (let i of [-2.18, -1.68, 1.68, 2.18]) box(lab ? sea : honey, i, 3.54, 3.83, .34, .22, .08, .38);
    }
    if (kind === 'lab') {
      civic();
      hip(mint, 4.24, -.35, 9.96, 7, .9, .79);
      cyl(teal, 0, 4.86, 0, 3.07, 3.32, 1.12, 16);
      cyl(pearl, 0, 5.45, 0, 3.05, 3.14, .34, 16);
      cyl(gold, 0, 5.64, 0, 2.94, 3.06, .09, 16);
      mesh(new T.SphereGeometry(2.81, 20, 9, 0, TAU, 0, PI / 2), 0x48cce3, 0, 5.65, 0, .18);
      for (let j = 0; j < 5; j++) {
        const m = mesh(new T.TorusGeometry(2.823, .066, 5, 20, PI), ivory, 0, 5.65, 0);
        m.rotation.y = j * PI / 5;
      }
      cyl(gold, 0, 8.48, 0, .24, .43, .22);
      for (const i of [-1, 1]) {
        cyl(ivory, 3.64 * i, 4.87, -1.45, .28, .43, 1.6, 8);
        cyl(iron, 3.64 * i, 6.1, -1.45, .065, .09, .94, 8);
        jewel(coral, 3.64 * i, 6.63, -1.45, .14, .16, .6);
        box(sky, .58 * i, 2.54, 3.26, 1.06, .23, .07, .5);
      }
      box(iron, 0, 1.67, 3.28, .1, 2.55, .11);
      box(gold, 0, 1.56, 3.35, .16, .29, .09);
      box(teal, 0, 3.7, 3.79, 2.71, 1.34, .16);
      box(ivory, 0, 3.7, 3.89, 2.45, 1.12, .06);
      let cursor = -1.06;
      for (const w of [.13,.07,.2,.09,.18,.07,.08,.19,.06,.14]) {
        box(navy, cursor + w / 2, 3.7, 3.93, w, .8, .05);
        cursor += w + .1;
      }
    } else if (kind === 'arena') {
      civic();
      for (let j = 0; j < 5; j++) {
        const w = 10 - .88 * j;
        hip(j % 2 ? red : coral, 4.02 + j * .49, -.3, w, w * .72, .56, 1 - .99 / w);
      }
      box(wine, 0, 6.4, -.3, 5.88, .35, 4.17);
      box(gold, 0, 6.6, -.3, 5.74, .12, 4);
      box(red, 0, 6.71, -.3, 5.43, .16, 3.76);
      for (const s of [-1, 1]) {
        cyl(iron, s * 3.9, 5.64, -2.22, .135, .28, 4.46, 8);
        box(navy, s * 3.9, 8.07, -2.22, 2, 1.49, .44);
        for (const dx of [-.6, 0, .6]) for (const dy of [-.31, .31]) {
          disc(honey, s * 3.9 + dx, 8.07 + dy, -1.98, .254, .15, .42);
          disc(ivory, s * 3.9 + dx, 8.07 + dy, -1.89, .18, .06, .56);
        }
        for (let i = 0; i < 3; i++) box(gold, s * (1.68 + .2 * i), 4.16 + .28 * i, 3.42, 1.16 + .33 * i, .18, .28).rotation.z = s * .24;
      }
      shield(wine, 4.52, 3.56, 1.41);
      shield(gold, 4.52, 3.68, 1.27);
      shield(red, 4.52, 3.8, 1.06);
      box(honey, 0, 4.59, 3.94, .83, .83, .09, .23).rotation.z = PI / 4;
    } else if (kind === 'fountain') {
      cyl(iron, 0, .11, 0, 2.44, 2.5, .22, 16);
      cyl(pearl, 0, .38, 0, 2.39, 2.28, .43, 16);
      torus(gold, .37, 2.35, .049);
      torus(ivory, .64, 2.33, .144);
      cyl(sea, 0, .621, 0, 2.26, 2.26, .08, 16, .25);
      torus(sky, .66, 1.66, .032);
      cyl(iron, 0, .86, 0, .42, .68, .53);
      cyl(pearl, 0, 1.29, 0, 1.12, .38, .45);
      torus(gold, 1.52, 1.08, .098, 12);
      cyl(sky, 0, 1.54, 0, 1.02, 1, .08, 12, .3);
      } else if (kind === 'lighthouse') {
      cyl(iron, 0, .25, 0, 1.76, 2, .5);
      for (let i = 0; i < 5; i++) {
        cyl(i % 2 ? red : pearl, 0, 1.25 + 1.5 * i, 0, 1.49 - i * .12, 1.61 - i * .12, 1.5, 16);
      }
      box(cedar, 0, 1.32, 1.53, 1.09, 1.83, .26);
      box(navy, 0, 1.28, 1.68, .81, 1.62, .07);
      stairs(1.55, 1.45, .43);
      for (const h of [3.55, 6.36]) {
        disc(navy, 0, h, 1.61 - .08 * h, .37, .19);
        disc(sky, 0, h, 1.72 - .08 * h, .26, .06, .36);
      }
      cyl(navy, 0, 8.14, 0, 1.91, 1.25, .32, 16);
      cyl(stone, 0, 8.39, 0, 1.9, 1.9, .2, 16);
      for (let j = 0; j < 16; j++) {
        const a = j * PI / 8;
        cyl(navy, 1.78 * Math.sin(a), 8.87, 1.78 * Math.cos(a), .048, .048, .8, 5);
        if (j % 2) cyl(navy, 1.09 * Math.sin(a), 9.48, 1.09 * Math.cos(a), .077, .077, 2, 6);
      }
      torus(navy, 9.28, 1.78, .068);
      cyl(honey, 0, 9.47, 0, 1.005, 1.005, 1.96, 12, .7);
      cyl(navy, 0, 10.49, 0, 1.5, 1.55, .18);
      cyl(red, 0, 11.04, 0, .19, 1.53, .98);
      cyl(gold, 0, 11.73, 0, .07, .15, .45);
    } else {
      const shop = kind === 'shop';
      box(stone, 0, .24, -.22, 5.43, .48, 3.84);
      box(pearl, 0, 1.69, -.22, 5.27, 2.68, 3.68);
      for (const s of [-1, 1]) {
        for (const x of [.9, 2.5]) box(cedar, s * x, 1.72, 1.65, .15, 2.53, .17);
        pane(s * 1.71, 1.65, 1.66, 1.05, 1.19);
        pane(s * 2.65, 1.69, -.34, 1.46, 1.3, s * PI / 2);
        pane(s * 1.39, 1.69, -2.09, 1.25, 1.28, PI);
      }
      box(cedar, 0, 1.44, 1.72, 1.49, 2.22, .27);
      box(0xc57949, 0, 1.4, 1.88, 1.18, 2.08, .09);
      pane(0, 1.95, 1.94, .83, .62);
      jewel(gold, .41, 1.13, 1.99, .088, .09);
      stairs(1.83, 1.79, .66);
      box(shop ? cedar : 0x553974, 0, 2.89, -.25, 5.92, .22, 4.4);
      for (let k = 0; k < 4; k++) {
        const w = 6 - k * .86;
        hip(shop ? (k % 2 ? 0xffae36 : 0xf78531) : (k % 2 ? 0xa171c6 : 0x8753b2),
          3.19 + .38 * k, -.25, w, .75 * w, .42, 1 - 1 / w);
      }
      box(shop ? honey : 0xc99be1, 0, 4.56, -.25, 2.56, .14, 1.91);
      if (shop) {
        for (let j = -4; j <= 4; j++) {
          const color = j % 2 ? ivory : coral;
          box(color, j * .59, 2.87, 2.02, .59, .14, .94).rotation.x = .42;
          box(color, j * .59, 2.56, 2.43, .59, .3, .12);
        }
        box(teal, 0, 3.88, 1.42, 1.94, 1.46, .31);
        disc(cedar, 0, 3.88, 1.61, .63, .15);
        disc(gold, 0, 3.88, 1.72, .52, .12);
        for (const r of [0, PI / 2]) box(cedar, 0, 3.88, 1.8, .14, .64, .08).rotation.z = r;
        for (const s of [-1, 1]) {
          box(cedar, s * 1.79, .44, 2.05, 1.43, .79, .81);
          for (const y of [.24,.61]) box(sand, s * 1.79, y, 2.45, 1.45, .1, .06);
          for (let j = -1; j <= 1; j++) jewel(s > 0 ? 0x8ec53b : red, s * 1.79 + j * .44, .96, 2.08, .27, .27);
        }
      } else {
        box(cedar, 1.52, 4.1, -.85, .62, 1.72, .68);
        box(sand, 1.52, 4.98, -.85, .82, .22, .84);
        hip(pearl, 3.33, 1.54, 2.26, 1.1, 1.03, .09);
        disc(navy, 0, 3.16, 2.02, .31, .12);
        disc(sky, 0, 3.16, 2.1, .22, .08, .19);
      }
    }
    return root;
  };
})(window.THREE);
;

// outdoor.js
// Genesis City and Sunwake Quay. World-space coordinates are the original
// gameplay tile centres. The story's collision map stays authoritative.
(function(T){
'use strict';
window.makeOutdoor3D=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,navy=0x213c56,blue=0x278cad,glass=0x5bd2db,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,coral=0xe85342,wood=0x804737,cedar=0xb96d43,pine=0x287f58;
 let seed=32788;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, beach edges, grass and bunting.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }
 function submit(o,x,z,w,d,h){
  helper.landmark(o,x,z,w,d,h)
 }
 const area=(x,z,a,b,c,d)=>x>=a&&x<=c&&z>=b&&z<=d;
 function land(x,z){
  if(z<0||x<0)return false;
  if(x>=46){
   if(z<4||z>36||x<47||x>71)return false;
   const inset=Math.max(0,9-z,z-31);
   return x>=47+Math.floor(inset*.88)+Number(z>22&&z<26)&&x<=71-inset-Number(z>17&&z<23)
    &&!((x-51)**2+(z-23)**2*1.5<4)&&!(z>30&&x>=55&&x<59)
  }
  return x<[36,36,36,35,36,36,36,35,34,35,34,33,33][Math.min(12,Math.floor(z/3))]&&z<33+Math.floor(1.6*sin(x*.43))&&((x-6)**2*.8+(z-13)**2>=13)
 }
 const square=(x,z)=>area(x,z,49,14,66,20)||area(x,z,60,28,68,30)||area(x,z,19,14,25,20);
 const routes=[[67,17,71,19],[33,14,68,16],[32,26,67,28],[55,7,57,30],[67,12,68,29],[50,13,52,14],[61,13,63,14],[49,27,51,32],[10,16,12,16],[5,17,36,19],[21,6,23,30],[16,14,18,18],[26,14,28,18],[15,26,17,29],[26,26,28,29],[14,28,32,29],[32,14,33,19],[11,18,12,29],[11,28,16,29]];
 const road=(x,z)=>square(x,z)||routes.some(r=>area(x,z,...r));
 const crossings=[[35,47,15],[34,47,27],[35,41,18]];
 const bridge=(x,z)=>crossings.some(([a,b,c])=>x>=a&&x<=b&&Math.abs(z-c)<=1);
 // Models fit the blocked rectangles one tile behind the entrances.
 const buildings=[['lab',17,15,7,5,6.4],['arena',27,15,7,5,6.4],['home',16,27,5,4,4.2],['shop',27,27,5,4,4.2],['lighthouse',33,14,3,3,10],['clinic',11,16,5,4,4.7],['postoffice',51,13,5,4,4.7],['cafe',62,13,5,4,4.7],['museum',64,28,7,5,5.8]];
 function houseAt(x,z){return buildings.some(([,cx,door,w,d])=>Math.abs(x-cx)<w*.5&&z<door&&z>=door-d)}
 const edges=[[0,1],[1,0],[0,-1],[-1,0]];
 for(let z=0;z<=36;z++)for(let x=0;x<=71;x++){
  if(!land(x,z))continue;
  const walk=road(x,z),stone=square(x,z),beach=edges.some(([dx,dz])=>!land(x+dx,z+dz));
  const pool=area(x,z,1,8,10,18)||area(x,z,48,20,54,26);
  const grass=pick([0x92c962,0x95cc64,0x98ce67,0x93ca65]);
  const base=stone?0xe4bf87:walk?pick([0xeec98d,0xf1cb92,0xf3ce99]):beach?0xffdf96:grass;
  rect(base,x,0,z,1,1);
  if(stone){
   rect(pick([0xfce1ad,0xf9dda5,0xfadba5,0xf6d9a4]),x,.007,z,.976,.976)
  }else if(walk){
   for(let n=0;n<2;n++)rect(n?0xe6b77a:0xf7dbab,x+rnd()*.7-.35,.007,z+rnd()*.74-.37,.11+rnd()*.17,.05+rnd()*.03)
  }else if(!beach&&!houseAt(x,z)){
   if(rnd()<.53){
    const a=x+rnd()-.5,b=z+rnd()-.5;
    for(let j=-1;j<=1;j++)tri(j?0x78b85b:0xb9df72,[a+j*.06-.045,.01,b],[a+j*.06+.045,.01,b],[a+j*.12,.09+rnd()*.1,b+.045]);
   }
   if(rnd()<(x>46?.19:.09)){
    const a=x+rnd()*.6-.3,b=z+rnd()*.6-.3,shade=pick([ivory,0xff7b85,0xffbe2f,0xbd9afe]);
    for(let j=0;j<3;j++)low(parent,j===1?ivory:shade,a+.11*j,.095+.043*j,b+.08*(j%2),.09,.117,.09)
   }
  }else if(beach&&rnd()<.21&&z>=22){
   low(parent,pick([0xf28e6b,0xffecbe,0xf39b78]),x,.05,z,.17,.12,.11)
  }
  for(const [dx,dz] of edges){
   const a=x+dx*.5,b=z+dz*.5;
   if(!land(x+dx,z+dz)){
    // Warm shallow shelf and pale line of foam around the tile coast.
    const left=[a+dz*.5,0,b-dx*.5],right=[a-dz*.5,0,b+dx*.5];
    quad(pool?0xbda068:0xdba168,left,right,[right[0],-.67,right[2]],[left[0],-.67,left[2]]);
    rect(pool?0x54b59d:0x5adad0,a+dx*.13,-.437,b+dz*.13,dx?.26:1,dz?.26:1);
    rect(pool?0x89d9b2:0xcaffed,a+dx*.04,-.427,b+dz*.04,dx?.09:.99,dz?.09:.99);
    if(!walk)rect(0xf5c484,a-dx*.045,.008,b-dz*.045,dx?.09:1,dz?.09:1);
   }else if(walk&&!road(x+dx,z+dz)){
    rect(0xc89160,a-dx*.052,.011,b-dz*.052,dx?.104:1,dz?.104:1);
    rect(0xffedae,a-dx*.107,.013,b-dz*.107,dx?.035:.99,dz?.035:.99)
   }
  }
 }
 // The fountain is the meeting point. All four lanes around it stay open.
 for(let i=0;i<16;i++){
  const a=pi*i/8,x=22+sin(a)*2.33,z=15.5+cos(a)*2.33;
  const diamond=(r,y,c)=>quad(c,[x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r]);
  diamond(.158,.018,0xba8544);diamond(.114,.022,i%2?0x369b9e:gold);
 }
 const fountain=window.makeLandmark('fountain');fountain.scale.set(.582,.79,.426);submit(fountain,22,15.5,2.93,2.06,3.16);
 // The four painted shopfronts exclusive to the harbour.
 function harbourHouse(kind,w,d){
  const o=new T.Group(),hall=kind==='museum',clinic=kind==='clinic',post=kind==='postoffice';
  const [lo,mid,hi]=({clinic:[0x14526b,0x148e92,0x52d1b0],postoffice:[0x8a3853,0xc9414e,0xff754f],cafe:[0x5a385e,0xab4672,0xf27c92],museum:[0x34366c,0x515898,0x74a0df]})[kind];
  const f=d/2-.45,high=hall?3.65:3.08;
  box(o,0xb58969,0,.17,0,w-.11,.34,d-.66);
  box(o,cream,0,high*.5,0,w-.36,high,d-.9);
  box(o,lo,0,high-.12,0,w-.04,.23,d-.58);
  box(o,ivory,0,high+.04,0,w-.06,.12,d-.59);
  for(const s of [-1,1]){
   for(const u of [s*(w*.5-.25),s*.9]){
    box(o,lo,u,high*.5,f,.22,high,.25);box(o,hi,u,high*.5,f+.127,.08,high-.25,.03);
    for(const a of [.34,high-.42])box(o,gold,u,a,f,.32,.12,.34)
   }
   const u=(.9+w*.5-.25)*s*.5,ww=w*.5-1.54;
   box(o,lo,u,1.55,f+.024,ww+.11,1.59,.14);box(o,blue,u,1.56,f+.1,ww,1.4,.08);
   box(o,glass,u,1.98,f+.148,ww,.43,.02);
   box(o,cream,u,1.54,f+.16,.07,1.41,.05);box(o,cream,u,1.7,f+.16,ww,.055,.055);
   box(o,mid,u,.75,f+.13,ww+.24,.22,.33);
   for(let i=-1;i<=1;i++){const pos=u+i*ww*.35;ball(o,pine,pos,.94,f+.22,.19,.16,.17);low(o,i?warm:hi,pos,1.07,f+.23,.094)}
   for(const a of [-.65,.65]){box(o,lo,s*(w/2-.17),1.51,a,.09,1.58,.95);box(o,glass,s*(w/2-.11),1.51,a,.045,1.4,.77);box(o,ivory,s*(w/2-.07),1.49,a,.042,.057,.78)}
  }
  box(o,lo,0,1.24,f+.04,1.58,2.48,.28);box(o,mid,0,1.17,f+.2,1.38,2.23,.11);
  for(const s of [-1,1]){box(o,glass,.327*s,1.57,f+.28,.51,1.03,.1);box(o,gold,.092*s,.85,f+.28,.11,.14,.12)}
  box(o,0xb39378,0,.081,f+.28,1.91,.16,.32);box(o,ivory,0,.186,f+.19,1.69,.1,.3);
  for(let i=0;i<4;i++){
   const geo=new T.CylinderGeometry(.51,.707,.337,4,1,false,pi/4),a=w-.54*i,b=d-.58*i;
   put(o,geo,i%2?mid:hi,0,high+.234+.29*i,0,a,1,b)
  }
  box(o,lo,0,high+1.235,0,w-2.1,.135,d-2.23);
  if(!clinic&&!hall){
   for(let j=-4;j<=4;j++){
    box(o,j%2?mid:ivory,j*.51,2.85,f+.18,.51,.12,.82).rotation.x=.395;
    box(o,j%2?mid:ivory,j*.51,2.545,f+.55,.508,.31,.092)
   }
  }
  if(hall){
   for(const s of [-1,1]){
    box(o,ivory,1.14*s,1.66,f+.16,.28,3.05,.39);box(o,gold,1.14*s,3.06,f+.16,.45,.21,.47);
    beam(o,gold,[0,5.12,f+.25],[s*2.63,3.47,f+.25],.17);
   }
   box(o,navy,0,3.43,f+.16,5.54,.26,.32)
  }
  const h=high+.34,k=f+.2;
  box(o,lo,0,h,k,1.58,1.47,.2);box(o,ivory,0,h,k+.105,1.38,1.29,.06);
  if(clinic){
   box(o,mid,0,h,k+.156,1.06,.32,.1);box(o,mid,0,h,k+.159,.32,1.06,.1)
  }else if(post){
   box(o,mid,0,h,k+.15,1.13,.73,.11);box(o,cream,0,h,k+.224,.97,.59,.06);
   for(const s of [-1,1])beam(o,mid,[0,h-.07,k+.255],[s*.49,h+.28,k+.255],.062);
   ball(o,coral,0,h-.02,k+.277,.113)
  }else if(hall){low(o,mid,0,h,k+.18,.57,.64,.25);low(o,glass,0,h,k+.29,.35,.43,.28)}
  else{
   cyl(o,mid,-.054,h-.116,k+.31,.32,.52,12,1.33);
   cyl(o,wood,-.054,h+.145,k+.31,.35,.02,12);
   put(o,new T.TorusGeometry(.125,.055,4,10),mid,.358,h-.07,k+.31);
   box(o,mid,0,h-.431,k+.31,1.03,.058,.55);
   for(const i of [-1,0,1])box(o,hi,i*.175,h+.379,k+.31,.045,.215,.065).rotation.z=.35;
  }
  return o
 }
 for(const [kind,x,door,w,d,h] of buildings){
  const z=door-(d+1)*.5;
  const dims=({lab:[10,8,.78],arena:[10,8,.78],home:[6,5,.89],shop:[6,5,.89],lighthouse:[4,4,.84]})[kind];
  const o=dims?window.makeLandmark(kind==='home'?'house':kind):harbourHouse(kind,w,d);
  if(dims)o.scale.set((w-.09)/dims[0],dims[2],(d-.04)/dims[1]);
  submit(o,x,z,w,d,h);
  rect(0x769c5c,x+.13,.016,z-.06,w+.16,d+.15);
  rect(0xcca264,x,.017,door,1.88,.91);rect(0xfee1a4,x,.021,door,1.73,.83);
  for(const s of [-1,1])rect(0x19968d,x+.77*s,.024,door,.055,.74);
 }
 // Track the same occupied groves as the chart. Dense inland trees share a
 // crown, keeping the number of camera occluders down on mobile.
 const blossom=[[48,12],[54,13],[58,13],[65,12],[50,25],[54,25],[60,28],[68,28],[59,8],[51,32],[63,33],[16,9],[28,9]];
 const groves=new Set(),blooms=new Set(blossom.map(([x,z])=>x+z*100));
 for(let z=0;z<33;z++)for(let x=0;x<36;x++){
  if(!land(x,z)||road(x,z)||area(x,z,9,11,13,16)||houseAt(x,z))continue;
  if(z<5||x<3||(x>10&&x<32&&z<9&&(x<20||x>24))||area(x,z,3,21,9,31)||area(x,z,4,5,9,8)||area(x,z,12,9,13,14)||area(x,z,30,21,31,25)||area(x,z,19,22,20,26)||area(x,z,24,23,24,26)||area(x,z,11,22,13,26)||area(x,z,10,10,10,15)||area(x,z,3,30,18,31)||area(x,z,26,30,30,31)||area(x,z,29,6,33,8))groves.add(x+z*100)
 }
 for(let z=5;z<=35;z++)for(let x=48;x<71;x++){
  if(!land(x,z)||road(x,z)||houseAt(x,z))continue;
  if(z<=7||x===70||z>=34||x===69&&z%3===0||z===31&&x<54&&x!==50||x===58&&z>=23&&z<=25){
   if((x+2*z)%6===0)blooms.add(x+100*z);
   else groves.add(x+100*z)
  }
 }
 function tree(o,x,z,k,pink,conifer){
  const trunk=pink?0xac6355:0x965735;
  cyl(o,trunk,x,.76*k,z,.193*k,1.52*k,6,.7);
  if(conifer){
   for(let j=0;j<3;j++)cyl(o,[0x277458,0x2a9660,0x5bb764][j],x,(1.65+.53*j)*k,z,(1.02-.142*j)*k,1.93*k,7,0);
  }else{
   const leaves=pink?[0xdb5976,0xff929d,0xffbaad]:pick([[0x2c875a,0x61b351,0x91cb53],[0x267b5e,0x47aa6b,0x73c66d],[0x448956,0x81b84c,0xb0d55d]]);
   ball(o,leaves[0],x,1.72*k,z,1.14*k,.86*k,1.11*k);
   ball(o,leaves[1],x-.27*k,2.22*k,z,.99*k,.92*k,.96*k);
   ball(o,leaves[2],x+.45*k,2.34*k,z+.24*k,.67*k,.68*k,.7*k);
   if(pink)for(let i=0;i<5;i++){const a=i*2*pi/5;low(o,cream,x+.83*k*sin(a),2.1*k,z+.83*k*cos(a),.108*k)}
  }
 }
 function placeTree(x,z,k,pink=false,fixed=false){
  ellipse(0x71a752,x+.13,.019,z-.08,.98*k,.82*k);
  const evergreen=!pink&&rnd()<.38;
  if(fixed)tree(parent,x,z,k,pink,evergreen);
  else{
   const o=new T.Group();tree(o,0,0,k,pink,evergreen);
   submit(o,x,z,1.76*k,1.67*k,3.45*k)
  }
 }
 for(const t of blooms){groves.delete(t);placeTree(t%100,Math.floor(t/100),.82+rnd()*.22,true)}
 const clusters=new Map();
 for(const t of groves){
  const x=t%100,z=Math.floor(t/100),name=Math.floor(x/2)+':'+Math.floor(z/2);
  if(!clusters.has(name))clusters.set(name,[]);
  clusters.get(name).push([x,z])
 }
 for(const entries of clusters.values()){
  const x=entries.reduce((sum,p)=>sum+p[0],0)/entries.length,z=entries.reduce((sum,p)=>sum+p[1],0)/entries.length;
  const edge=x<2.5||z<4.5||x>=47&&(z<7.5||z>33||x>69);
  const k=(entries.length===1?.79:entries.length<4?.96:1.23)+rnd()*.23;
  placeTree(x,z,k,false,edge);
  if(entries.length>2)for(const [a,b] of entries)if(rnd()>.54)ball(parent,0x599c54,a,.224,b,.57,.54,.56)
 }
 const lamps=[[15,16],[29,16],[20,20],[24,20],[20,12],[24,12],[34,17],[34,19],[8,17],[14,27],[29,27],[24,8],[20,8],[49,13],[66,13],[54,17],[58,17],[49,27],[59,27],[61,30],[67,30],[55,9],[57,9]];
 const bush=[[15,15],[19,15],[25,15],[29,15],[14,22],[17,22],[27,22],[29,22],[10,20],[5,17],[30,26],[13,14],[31,15],[20,11],[24,11],[18,26],[24,28],[7,16],[19,27],[23,31],[32,20],[34,16]];
 for(const [x,z] of bush)if(!houseAt(x,z)&&land(x,z)&&!road(x,z)){
  ball(parent,0x419453,x,.23,z,.58,.69,.56);ball(parent,0x92bf4c,x-.1,.61,z,.45,.36,.45)
 }
 function lamp(x,z){
  cyl(parent,navy,x,.15,z,.194,.3,6,.82);
  cyl(parent,wood,x,1.06,z,.081,1.84,6);
  cyl(parent,gold,x,1.87,z,.16,.12,6);cyl(parent,warm,x,2.12,z,.16,.42,6,1.23);
  cyl(parent,navy,x,2.445,z,.294,.26,6,.16);low(parent,gold,x,2.575,z,.077)
 }
 for(const [x,z] of lamps)lamp(x,z);
 function fence(x,z,n){
  const x0=x-.42;
  for(let j=0;j<=n;j++){
   const a=x0+(n-.16)*j/n;
   box(parent,cedar,a,.39,z,.143,.78,.143);
   box(parent,cream,a,.78,z,.175,.085,.175)
  }
  for(const h of [.25,.54])box(parent,h<.4?0x9f553e:0xce7952,x+(n-1)*.5,h,z,n,.139,.118);
  for(let j=0;j<n;j++){
   ball(parent,0x509252,x+j,.185,z+.18,.47,.28,.31);
   for(let i=-1;i<=1;i++)low(parent,i?0xff8272:gold,x+j+i*.222,.36+.065*(1-Math.abs(i)),z+.28,.105)
  }
 }
 for(const info of [[12,16,4],[19,16,1],[25,16,1],[29,16,3],[13,21,6],[26,21,5],[13,27,2],[29,27,2],[23,30,3],[6,20,3],[24,9,5],[15,9,6],[20,5,5],[49,21,4],[54,21,1],[61,21,5],[59,31,4],[65,31,3],[49,8,5],[60,8,7]])fence(...info);
 // Quay bazaar stalls and picnic tables.
 for(const x of [52,60]){
  const o=new T.Group(),tint=x===52?coral:aqua;
  box(o,wood,0,.46,0,2.8,.86,.85);box(o,cedar,0,.86,0,2.91,.155,.95);
  for(const s of [-1,1])box(o,wood,1.32*s,1.1,0,.12,2.2,.12);
  for(let i=-4;i<=4;i++){
   const colour=i%2?tint:ivory;
   box(o,colour,i*.339,2.21,0,.34,.112,1.36).rotation.x=.24;
   box(o,colour,i*.339,1.93,.65,.34,.32,.085);
   ball(o,x===52?0xff971c:0xe5406f,i*.27,1.05,0,.163)
  }
  submit(o,x,19,3.04,1.32,2.4)
 }
 for(const x of [62,65]){
  const o=new T.Group();
  cyl(o,wood,0,1.06,0,.057,2.12,6);
  cyl(o,0xe59a4f,0,.82,0,.57,.118,10);
  cyl(o,0xd95269,0,2.065,0,.91,.45,10,0);
  cyl(o,cream,0,2.16,0,.59,.3,10,0);
  ball(o,gold,0,2.36,0,.102);
  submit(o,x,18,1.76,1.76,2.5)
 }
 for(const [x,z] of [[54,22],[55,22],[58,22],[59,22],[49,19],[50,19],[60,24],[67,25]]){
  box(parent,cedar,x,.42,z,.918,.84,.88);
  for(const s of [-1,1]){
   box(parent,wood,x+s*.38,.45,z,.087,.88,.944);
   box(parent,0xffc17c,x,.43,z+s*.444,.094,1.04,.046).rotation.z=.84*s;
  }
  box(parent,0xffcf85,x,.859,z,.88,.05,.12);
 }
 // The northern crossing and southern crossing have three clear lane centres.
 // The old ferry jetty starts along the north span, with no rail in between.
 for(const [left,right,z] of crossings){
  const dock=z===18,n=right-left+1,x=(left+right)/2;
  box(parent,wood,x,-.155,z,n,.295,3);
  for(let i=0;i<2*n;i++){
   const a=left-.25+i*.5;rect(pick([0xda9355,0xd9884f,0xecaa65,0xd99965,0xe3a161]),a,.014,z,.484,2.991);
   for(const s of [-1,1])rect(0x9f613d,a,.018,z+1.24*s,.057,.064)
  }
  for(const s of [-1,1]){
   const start=z===15&&s===1?42:left;
   if(dock&&s===-1)continue;
   const b=z+1.456*s;
   box(parent,0xb44c3b,(start+right)/2,.022,b,right-start+1,.12,.113);
   box(parent,gold,(start+right)/2,.087,b,right-start+1,.023,.104);
   const points=[];for(let i=start;i<=right;i+=2)points.push(i);
   if(points.at(-1)!==right)points.push(right);
   let prev;
   for(const a of points){
    const lantern=(a===37||a===45);
    cyl(parent,wood,a,.028,b,.137,1.79,7);
    cyl(parent,0xffc561,a,.859,b,.155,.154,7);
    if(lantern){cyl(parent,warm,a,1.134,b,.147,.38,6);cyl(parent,navy,a,1.44,b,.225,.23,6,0)}
    if(prev!=null){
     const m=(a+prev)/2;
     beam(parent,0xf0bf76,[prev,.72,b],[m,.535,b],.06);
     beam(parent,0xf0bf76,[m,.535,b],[a,.72,b],.06)
    }
    prev=a
   }
  }
 }
 // Sagging signal flags over the two approaches.
 function flags(x,z,axis,span,h){
  const p=(u,y)=>axis?[x+u,y,z]:[x,y,z+u];
  const level=u=>h-.245*(1-(2*u/span)**2);
  for(let j=0;j<7;j++){
   const a=(j/7-.5)*span,b=((j+1)/7-.5)*span,m=(a+b)/2;
   beam(parent,wood,p(a,level(a)),p(b,level(b)),.034);
   const v=p(a+.04,level(a)),w=p(b-.04,level(b)),k=p(m,level(m)-.39),c=[aqua,gold,coral,ivory][j%4];
   /* animated cloth in GenBreeze */
  }
  for(const s of [-1,1]){
   const [a,_,b]=p(s*span*.5,0);cyl(parent,wood,a,h*.5,b,.059,h+.22,6);low(parent,gold,a,h+.16,b,.1)
  }
 }
 flags(45,15,false,2.93,4.62);flags(37,27,false,2.93,4.62);flags(56,9,true,2.01,4.16);
 // Ferry with raised pilot house, brass rails, pennant, stack and lifebuoy.
 const boat=new T.Group();
 function hull(c,y,a,b,r,h,t){
  const m=cyl(boat,c,0,y,0,r,h,8,t);m.scale.set(a,h,b);m.rotation.y=pi/8;
 }
 hull(navy,-.3,1.86,.805,1,.64,1.17);hull(coral,.038,2.08,.91,1,.43,1.04);
 hull(gold,.245,2.1,.924,1,.084,1.025);hull(ivory,.352,2.21,.97,1,.175,1.03);
 box(boat,cream,0,.99,0,2.06,1.21,1.28);
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   box(boat,navy,-.71+j*.474,1.12,s*.64,.395,.58,.074);
   box(boat,glass,-.71+j*.474,1.12,s*.68,.32,.47,.02)
  }
  box(boat,blue,s*1.035,1.12,0,.065,.56,1.01);
  put(boat,new T.TorusGeometry(.246,.068,4,12),cream,0,.147,s*.929);
  for(let i=-1;i<=1;i+=2)box(boat,coral,0,.147+i*.248,s*.93,.11,.124,.152)
 }
 box(boat,navy,0,1.613,0,2.4,.166,1.5);
 box(boat,gold,0,1.746,0,2.14,.143,1.34);
 cyl(boat,coral,-.63,2,0,.204,.66,8);cyl(boat,navy,-.63,2.353,0,.24,.14,8);
 cyl(boat,ivory,-.63,2.13,0,.212,.092,8);
 cyl(boat,wood,.35,2.38,0,.037,1.38,6);low(boat,gold,.35,3.12,0,.092);
 box(boat,coral,.763,2.83,0,.786,.32,.04);box(boat,cream,.57,2.83,.02,.11,.123,.04);
 submit(boat,43.64,18.7,4.36,2.02,3.1);
 // Lily ponds, rock pools and neighbouring islands.
 for(const [x,z,rx,rz,n] of [[6,13,3.33,2.75,18],[51,23,1.48,1.17,7]]){
  for(let i=0;i<n;i++){
   const a=rnd()*2*pi,d=.47+rnd()*.44,u=x+d*rx*sin(a),v=z+d*rz*cos(a);
   ellipse(i%2?0x57bb68:0x379567,u,-.39+i*.001,v,.27,.204);
   if(i%3===1){
    for(const s of [-1,1])low(parent,0xff9dc5,u+s*.07,-.32,v,.094,.096,.099);
    low(parent,warm,u,-.268,v,.084)
   }
  }
 }
 for(const [x,z] of [[2,35],[10,34],[25,35],[39,23],[43,11],[39,3],[45,34],[66,38],[73,22]]){
  ball(parent,0x6e8c8b,x,-.36,z,.84,.78,.71);ball(parent,0x89a49c,x+.79,-.365,z-.13,.47,.49,.46);
  ellipse(0x75d8cf,x,-.418,z,1.49,.94);
 }
 for(const [x,z,r] of [[-10,4,7],[9,-13,8],[24,-9,5],[54,-9,7],[76,45,4],[58,51,6],[38,47,5],[17,57,9],[-10,41,8]]){
  cyl(parent,0xd6ae74,x,-.1,z,r,1.75,10,.78);
  cyl(parent,0x78b758,x,.828,z,r*.8,.8,10,.87);
  for(let i=-1;i<=1;i++)tree(parent,x+i*r*.35,z+sin(i)*1.3,1.11+rnd()*.71,false,i!==0)
 }
 for(let i=0;i<26;i++){
  const a=i*2.399,x=35+cos(a)*68,z=16+sin(a)*57,h=6+rnd()*16,r=7+rnd()*6;if(x>66&&Math.abs(z-18)<32)continue;
  cyl(parent,0x608c90,x,h*.35-2,z,r,h*.74+2,7,.76);
  cyl(parent,0x7bbb87,x,h*.78-.69,z,r*.769,h*.27+1,7,.29)
 }
 for(const [colour,coords] of panels){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));geom.computeVertexNormals();put(parent,geom,colour,0,0,0)
 }
};
})(window.THREE);
;

// rooms.js
// Genesis, Tidal Coast and Brinebell Cove, aligned to 15 by 13 tile coordinates.
// Player and staff, movement, navigation and the exit are owned by the chart.
(function(T){
 'use strict';
 const tidal={
  surfClinic:[0x146573,0x18a39a,0x76ebbb,0xe7fff4],fishMarket:[0x9c3249,0xdc5145,0xff9860,0xffedb6],
  sailLoft:[0x59407b,0x8f5ba3,0xe294cd,0xffdf8d],tideLab:[0x25458a,0x128abe,0x65e1eb,0xc2ffff],
  lifeboat:[0xa44134,0xf4803f,0xffc552,0xfff6c0],stormTower:[0x2a3767,0x4160a3,0x7caddb,0x7afbe8]
 };
 const brine={
  inn:[0x205074,0x16819a,0x54cfbe,0xffdf6b],forge:[0x6e2c3b,0xc44432,0xff8546,0xffdb63],
  brineMedic:[0x13535c,0x0b9e8e,0x7defc1,0xf0fff1],brineMart:[0xa33c42,0xef6841,0xffbe59,0xfffae9],
  lanternHouse:[0x782d63,0xb63975,0xff8d80,0xffd569],brineArchive:[0x3c3977,0x5955ae,0xadb2ff,0xffda85],
  boatYard:[0x20426a,0x276ab1,0x63c3ed,0xffdea0]
 };
 const palette={
  ...tidal,...brine,
  lab:[0x205674,0x297f93,0x55c1be,0x8cfbfa], arena:[0x602846,0xbd394c,0xee6354,0xffc348],
  shop:[0x8a423e,0xc6603c,0xf19d3a,0xffed9d],home:[0x5a3c79,0x8a5597,0xce84b1,0xffcc99],
  clinic:[0x155069,0x168b93,0x50d3bc,0xd3ffed],postoffice:[0x873853,0xcb4650,0xff7b55,0xffdb8b],
  cafe:[0x5a385e,0xa74771,0xed7690,0xffe597],museum:[0x34366c,0x515898,0x749fd9,0xf6cb78],
  lighthouse:[0x0c506d,0x18809e,0x60cecc,0xfff5ad]
 };
 // Keep the animated fittings outside City3's static geometry batch.
 window.makeRoomMotion3D=function(kind,parent){
  if(!Object.hasOwn(tidal,kind)&&!Object.hasOwn(brine,kind))return ()=>{};
  const tick=window.makeRoom3D(kind,parent,{motionOnly:true});
  tick(0,false,false);return tick
 };
 window.makeRoom3D=function(kind,parent,helper){
  if(!palette[kind])return false;
  const pi=Math.PI,[low,mid,high,lit]=palette[kind];
  const coast=Object.hasOwn(tidal,kind),cove=Object.hasOwn(brine,kind),forge=kind==='forge';
  const lab=kind==='lab'||kind==='tideLab',clinic=['clinic','surfClinic','brineMedic'].includes(kind);
  const arena=kind==='arena',shop=kind==='shop',mail=kind==='postoffice',art=kind==='museum',cafe=kind==='cafe',lamp=kind==='lighthouse';
  const ink=0x23344d,slate=0x52637b,silver=0xa3c5cf,blue=0x3fa8ca,sky=0x8fd2ef,sea=0x1e92ad,foam=0x92f6e9,cream=0xffefd1,white=0xfffbee,gold=0xffac36,lemon=0xffdc6d,red=0xe4564e,wood=0xbf7049,dark=0x874835,tan=0xe6a965,leaf=0x40a96c;
  const mats=new Map(),cube=new T.BoxGeometry(1,1,1),gem=new T.IcosahedronGeometry(1,0),cylinders=new Map();
  function put(geom,c,x,y,z,sx,sy,sz){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
   const m=new T.Mesh(geom,mats.get(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m
  }
  function box(c,x,y,z,w,h,d){return put(cube,c,x,y,z,w,h,d)}
  function oval(c,x,y,z,a,b,d=a){return put(gem,c,x,y,z,a,b,d)}
  function tube(c,x,y,z,r,h,ratio=1,n=12){
   const k=n+':'+ratio;
   if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(ratio,1,1,n));
   return put(cylinders.get(k),c,x,y,z,r,h,r)
  }
  function medallion(c,x,y,z,r,d=.08){const m=tube(c,x,y,z,r,d,1,20);m.rotation.x=pi/2;return m}
  function bar(c,a,b,r){
   const from=new T.Vector3(...a),to=new T.Vector3(...b),m=tube(c,...from.clone().lerp(to,.5).toArray(),r,from.distanceTo(to),1,7);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());return m
  }
  function mat(x,z,w,d){
   for(const [i,c] of [low,lit,high,mid].entries())box(c,x,.006+i*.007,z,w-i*.091,.012,d-i*.091);
   for(const side of [-1,1])for(let j=1;j<w*3.7;j++) box(lit,x-w/2+j*.263,.015,z+side*d/2,.1,.012,.115)
  }
  function station(x,z,w,d,h=.95,base=dark,top=tan){
   box(ink,x,.08,z,w-.24,.16,d-.21);
   box(base,x,h/2,z,w-.12,h-.1,d-.12);
   box(top,x,h-.075,z,w,.15,d);
   for(let i=0;i<w;i++){
    const xx=x-w/2+i+.5;
    box(low,xx,h*.54,z+d/2-.052,.8,.34,.032);
    box(lit,xx,h*.61,z+d/2-.014,.34,.045,.065)
   }
  }
  function pot(x,z){
   tube(dark,x,.25,z,.277,.50,1.31,8);tube(wood,x,.31,z,.306,.26,1.1,8);
   tube(tan,x,.519,z,.393,.11,1,8);tube(0x453641,x,.579,z,.327,.027,1,8);
   for(let i=0;i<6;i++){
    const a=i*1.047;
    const m=oval([0x48a450,0x87c94d,0x259776][i%3],x+.19*Math.cos(a),.844,z+.19*Math.sin(a),.18,.399,.187);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a),1.3,Math.sin(a)).normalize())
   }
   oval(0x9bd04a,x,1.04,z,.21,.514)
  }
  function windowBay(x,w=3){
   box(dark,x,2.32,2.28,w+.26,2.43,.16);
   box(0x82d7ed,x,2.32,2.39,w,2.2,.08);box(0xb4eee0,x,1.79,2.44,w,1.14,.04);
   for(let i=0;i<7;i++)oval(i%2?0x65b853:0x39966a,x-w*.4+i*w*.13,1.42,2.456,w*.13,.24+(i%3)*.12,.085);
   box(cream,x,2.36,2.5,w,.09,.086);box(cream,x,2.36,2.52,.11,2.23,.088);
   for(let i of [-1,1]){
    const xx=x+i*(w/2-.098);
    box(mid,xx,2.36,2.55,.3,2.31,.189);box(high,xx-i*.1,2.48,2.63,.165,2.09,.112);
    box(gold,xx,2.08,2.68,.36,.112,.07)
   }
   box(wood,x,3.53,2.47,w+.48,.12,.28);box(tan,x,1.165,2.44,w+.49,.159,.45)
  }
  function vial(x,y,z,c){
   tube(c,x,y+.141,z,.137,.282,1,8);tube(cream,x,y+.306,z,.082,.095,1,8);
   tube(gold,x,y+.36,z,.091,.057,1,8);box(white,x,y+.16,z+.132,.128,.086,.03)
  }
  function shelving(x,w,medicine=false){
   box(dark,x,2.12,2.17,w,2.49,.27);box(0x5a3544,x,2.12,2.306,w-.16,2.29,.067);
   for(let i=0;i<4;i++){
    const y=1.145+i*.677;
    box(tan,x,y,2.337,w,.117,.434);if(i===3)break;
    const count=Math.floor((w-.3)/(medicine?.51:.37));
    for(let j=0;j<count;j++){
     const xx=x+(j-(count-1)/2)*(w-.23)/count,cc=[foam,red,lemon,0xdf92b6,0x9dd583,cream][(i*3+j*5)%6];
     if(medicine)vial(xx,y+.059,2.413,cc);
     else{
      const h=.372+.064*((i+2*j)%4);
      box(cc,xx,y+.06+h*.5,2.439,.299,h,.227);box(cream,xx,y+h-.028,2.553,.27,.043,.016)
     }
    }
   }
  }
  function bed(x,z){
   box(dark,x,.347,z,2.87,.58,3.88);box(tan,x,.65,z,2.92,.14,3.94);
   box(white,x,.798,z,2.61,.291,3.73);box(cream,x,1.04,z-1.22,1.94,.225,.74);
   box(mid,x,.955,z+.55,2.643,.094,2.217);box(high,x,1.011,z-.462,2.658,.038,.223);
   for(let s of [-1,1])box(high,x+s*1.196,1.016,z+.609,.099,.034,1.90);
   if(clinic){box(white,x,1.016,z+.58,.233,.026,1.07);box(white,x,1.02,z+.58,1.07,.026,.233)}
   else box(lemon,x,1.02,z+.58,.594,.026,.594).rotation.y=.785
  }
  function screen(x,y,z,medical=false){
   box(ink,x,y,z,2.44,1.201,.152);
   box(0x143b5c,x,y,z+.077,2.227,1,.034);
   box(foam,x+.938,y-.564,z+.093,.2,.043,.026);
   if(medical){
    const values=[[-1,0],[-.44,0],[-.29,.1],[-.14,-.19],[0,.38],[.16,-.28],[.29,.05],[.5,0],[1,0]];
    values.slice(1).forEach(([a,b],i)=>bar(foam,[x+values[i][0],y+values[i][1],z+.11],[x+a,y+b,z+.11],.029))
   }else for(let i=0;i<13;i++){
    let h=.081+.067*((i*7+2)%10);box(i%3?foam:blue,x-.898+i*.15,y-.388+h/2,z+.101,.111,h,.029)
   }
  }
  const rear=new Set();
  function mount(fn){const first=parent.children.length;fn();for(let i=first;i<parent.children.length;i++)rear.add(parent.children[i])}
  if(helper?.motionOnly)return coastalMotion();
  // Rear wall and side panels are on blocked cells. Leave the south edge cut away.
  const tile=lab||clinic||art||shop||forge;
  box(low,7,-.291,7,14.15,.512,10.35);
  box(tile?0x8d979c:dark,7,-.058,7,13.15,.075,9.115);
  if(tile){
   const c=forge?[0x556580,0x65778a]:kind==='tideLab'?[0x85becd,0x9dccdd]:lab?[0xbbdadb,0xafd0d8]:clinic?[0xb1e1df,0xd8efe4]:art?[0xcaa899,0xdec3a5]:[0xf5d9a2,0xecc18c];
   for(let i=1;i<=13;i++)for(let j=3;j<=11;j++)box(c[(i+j)%2],i,-.034,j,.98,.068,.98)
  }else for(let j=0;j<18;j++){
   const z=2.75+j*.5;
   for(let a=.5;a<13.5;){
    const w=Math.min(13.5-a,a===.5?1+(j%3):3.33);
    box((arena||kind==='inn'?[0xcb8857,0xd58e4f,0xc5764b]:[0xe5ad70,0xebb57e,0xe8ae74])[(j+Math.floor(a))%3],a+w/2,-.025,z,w-.022,.05,.48);a+=w
   }
  }
  mount(()=>{
  box(lab?0xbedade:arena||forge?slate:art?0x7790b1:clinic?0xc6e7dc:0xf5d8ab,7,2.095,1.906,13.97,4.258,.58);
  box(low,7,.44,2.209,13.8,.88,.187);box(high,7,.866,2.22,13.8,.138,.229);
  box(low,7,4.158,1.937,14.18,.335,.872);box(lit,7,4.042,2.337,14,.063,.093);
  for(let x of [.22,4.85,9.15,13.78]){
   box(mid,x,2.093,2.188,.347,4.18,.339);box(high,x,2.123,2.358,.098,4.1,.04);
   box(lit,x,3.858,2.27,.45,.153,.336)
  }
  });
  for(const x of [.211,13.789]){
   box(low,x,.289,6.72,.53,.59,9.98);box(high,x,.624,6.74,.574,.13,9.98);
   for(let i=0;i<5;i++){
    const z=2.148+i*2.288;
    box(mid,x,.478,z,.558,.973,.394);box(lit,x,1.003,z,.58,.09,.4)
   }
  }
  for(const x of [3.07,10.93]){
   box(mid,x,.143,11.78,5.88,.38,.491);box(high,x,.329,11.77,5.89,.092,.507)
  }
  for(let i=0;i<3;i++)box(slate,7,-.069-i*.092,11.65+i*.26,2.02,.151,.26);
  for(let s of [-1,1])box(lit,7+s*.955,.043,11.633,.077,.086,.656);
  mat(7,10.75,2.18,1.163);
  if(coast||cove){
   coastalInterior()
  }else if(lab){
   mount(()=>{
   // Four crystal tubes with a central locator display.
   box(ink,7,2.42,2.27,4.06,2.73,.175);
   box(0x175171,7,2.42,2.378,3.877,2.561,.092);
   for(let i=-3;i<=3;i++)box(0x2e7690,7+i*.57,2.42,2.431,.023,2.56,.018);
   for(let i=-2;i<=2;i++)box(0x2e7690,7,2.42+i*.53,2.438,3.87,.023,.018);
   for(let i=0;i<3;i++)medallion([mid,high,foam][i],7,2.42,2.46+i*.031,1.127-i*.102,.04);
   for(let i=-1;i<=1;i++){box(mid,7+i*.413,2.42,2.551,.03,1.516,.037);box(mid,7,2.42+i*.413,2.562,1.516,.034,.038)}
   medallion(white,7.41,2.83,2.587,.12);
   for(const x of [2.08,3.32,10.68,11.92]){
    tube(slate,x,1.93,2.032,.538,3.402);
    tube(x<3||x>11?0x696aca:0x249dab,x,1.976,2.186,.47,2.76);
    for(const h of [.59,3.433]){
     tube(silver,x,h,2.059,.576,.198);tube(foam,x,h+.049,2.083,.59,.076)
    }
    const stone=new T.Mesh(new T.OctahedronGeometry(.404),mats.get(foam));stone.position.set(x,1.99,2.503);stone.scale.set(1,1.94,.42);parent.add(stone);
    box(white,x-.31,2.445,2.583,.031,1.16,.045)
   }
   });
   for(let x of [3,11]){
    station(x,6.5,2.94,1.98,1.102,slate,silver);
    box(low,x,.925,5.32,2.91,1.854,.94);
    screen(x,1.956,5.663);box(ink,x,1.161,6.578,1.60,.12,.545);
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)box(i%4?white:foam,x-.63+i*.21,1.234,6.478+.206*j,.162,.043,.139);
    box(mid,x,1.102,7.442,2.327,.087,.046);
    for(let z of [3,10])pot(x<7?2:12,z)
   }
   for(let x of [4.941,9.059]){
    box(mid,x,.014,6.042,.22,.024,6.84);box(foam,x,.026,6.042,.063,.019,6.84);
    for(let z of [3,5,7,9])box(silver,x,.047,z,.31,.044,.315)
   }
   for(let i=0;i<3;i++)tube([mid,white,high][i],7,.007+i*.009,7,1.667-i*.142,.014,1,24);
   for(let [a,w] of [[-.84,.08],[-.625,.16],[-.34,.22],[-.103,.071],[.1,.154],[.34,.083],[.5,.067],[.719,.204]])box(low,7+a,.043,7,w,.023,1.11)
  }else if(arena){
   mount(()=>{
   for(let x of [1.88,3.973,10.027,12.12]){
    box(low,x,2.709,2.296,1.33,2.107,.152);box(mid,x,2.719,2.379,1.164,2.076,.09);
    box(mid,x,1.716,2.38,.819,.819,.092).rotation.z=.785;
    box(gold,x,3.78,2.42,1.512,.082,.105);box(lemon,x,2.69,2.453,.56,.56,.078).rotation.z=.785
   }
   box(low,7,2.38,2.28,3.1,2.77,.18);box(ink,7,2.38,2.414,2.849,2.56,.13);
   for(let s of [-1,1]){let m=new T.Mesh(new T.TorusGeometry(.385,.071,7,16),mats.get(gold));m.position.set(7+s*.509,2.851,2.612);parent.add(m)}
   tube(gold,7,2.809,2.694,.226,1.008,2.661);
   tube(lemon,7,3.318,2.679,.64,.134);tube(gold,7,2.2,2.64,.155,.783);
   box(lemon,7,1.835,2.61,.755,.188,.51);box(wood,7,1.656,2.481,1.412,.176,.626);
   });
   mat(7,6.415,7.46,6.205);
   for(let i=0;i<4;i++){let m=tube([low,high,mid,low][i],7,.042+i*.008,6.54,2.59-i*.193,.009,1,28);m.scale.z=.87}
   box(gold,7,.079,6.54,1.4,.014,1.4).rotation.y=.785;
   box(lemon,7,.09,6.54,.87,.013,.87).rotation.y=.785;
   for(let x of [1.5,12.5])for(let z of [4,7,10]){
    station(x,z,1.969,.978,.429,dark,wood);
    bar(silver,[x-.859,.838,z],[x+.859,.838,z],.058);
    for(let a of [-.74,-.51,.51,.74])tube(Math.abs(a)>.6?ink:slate,x+a,.852,z,.414,.189,1,10).rotation.z=pi/2
   }
  }else if(shop){
   mount(()=>windowBay(7,2.88));mat(7,6.35,3.31,5.25);
   box(lit,7,.044,6.86,1.196,.015,1.196).rotation.y=.785;
   box(mid,7,.056,6.86,.852,.016,.852).rotation.y=.785;
   for(let x of [3,11]){
    mount(()=>shelving(x,3.277,true));station(x,6.5,2.989,1.95,.838,dark,wood);
    for(let i=-1;i<=1;i++){
     box(tan,x+i,.888,6.5,.931,.185,1.846);box(dark,x+i,.982,6.5,.832,.022,1.74);
     for(let j=0;j<3;j++)for(let s of [-1,1]){
      let xx=x+i+s*.198,zz=6.5+(j-1)*.527;
      oval([red,lemon,0x8cc853,0xa274dc,blue][(x+i)%5],xx,1.148,zz,.223,.212);
      oval(0x34854b,xx+.061,1.339,zz,.099,.05,.047)
     }
    }
    for(let z of [3,10])pot(x===3?2:12,z)
   }
  }else if(kind==='home'){
   mount(()=>{
   windowBay(7);shelving(11,3.15);box(dark,3,2.449,2.321,2.561,2.039,.204);
   box(sky,3,2.449,2.458,2.28,1.798,.091);medallion(lemon,3.523,2.856,2.537,.285);
   box(0x468475,2.697,1.935,2.535,1.356,1.356,.057).rotation.z=.785;
   box(leaf,3.465,1.829,2.57,.87,.87,.052).rotation.z=.785;
   box(blue,3,1.756,2.601,2.28,.404,.083);box(dark,3,1.472,2.632,2.56,.224,.19);
   });
   bed(3,5.5);station(11,5.5,2.98,1.96);
   for(let s of [-1,1]){
    box(cream,10.507+s*.342,1.024,5.449,.695,.091,.995).rotation.z=s*.125;
    for(let i=0;i<4;i++)box(wood,10.507+s*.342,1.085,5.137+.196*i,.446,.023,.042).rotation.z=s*.125
   }
   tube(dark,11.862,1.004,5.067,.348,.128);tube(gold,11.862,1.359,5.067,.035,.708);
   tube(lemon,11.862,1.768,5.067,.417,.488,.633);tube(gold,11.862,1.531,5.067,.42,.055);
   mat(7,7.61,3.95,3.33);
   for(let x of [6,7,8])box(lit,x,.043,7.61,.415,.016,.415).rotation.y=.785;
   for(let [x,z] of [[2,10],[12,10],[12,3]])pot(x,z)
  }else{
   quayInterior()
  }
  for(const m of rear)m.position.z-=.50;
  box(low,7,-.064,2.2,13.98,.108,.65);
  return true;
  function pennant(c,a,b,d){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...b],3));
   geo.computeVertexNormals();
   return put(geo,c,0,0,0,1,1,1)
  }
  function ringAt(c,x,y,z,r,th,flat=false){
   const m=put(new T.TorusGeometry(r,th,5,18),c,x,y,z,1,1,1);
   if(flat)m.rotation.x=pi/2;return m
  }
  function lifeRing(x,y,z,r,flat=false){
   ringAt(red,x,y,z,r,r*.25,flat);
   for(let s of [-1,1]){
    box(white,x+s*r,y,z,.539*r,.566*r,.563*r);
    box(white,x,y+(flat?0:s*r),z+(flat?s*r:0),.535*r,.559*r,.556*r)
   }
  }
  function fish(x,y,z,c,s=1){
   oval(c,x,y,z,.37*s,.195*s,.126*s);
   pennant(c,[x-.27*s,y,z],[x-.586*s,y+.193*s,z],[x-.586*s,y-.193*s,z]);
   oval(ink,x+.181*s,y+.048*s,z+.098*s,.039*s,.041*s,.034*s)
  }
  function lantern(x,y,z,c){
   tube(ink,x,y-.312,z,.238,.099,1,8);
   tube(c,x,y,z,.234,.542,1,8);
   tube(gold,x,y+.311,z,.282,.102,.712,8);
   tube(ink,x,y+.417,z,.07,.129);
   box(cream,x-.067,y+.012,z+.23,.051,.344,.027)
  }
  function ocean(x,w=3.25){
   box(low,x,2.37,2.292,w+.18,2.54,.18);
   box(0x72d8f2,x,2.37,2.396,w,2.32,.085);
   if(x<4)medallion(cream,x-.268*w,2.992,2.453,.258);
   else for(let s of [-1,1]){
    oval(white,x-.258*w+s*.104,3.148,2.46,.273,.078,.032);
    oval(cream,x+.226*w+s*.147,2.893,2.46,.371,.086,.031)
   }
   box(0x219ec3,x,1.776,2.453,w,1.1,.061);
   for(let i=0;i<8;i++)box(i%2?foam:sky,x+(((i*3)%8)-3.5)*w/9,1.472+.205*(i%4),2.498,.258,.059,.021);
   if(x>9){
    for(let i=0;i<4;i++)oval(i%2?0x3b9288:0x659f63,x+.357*i,2.274,2.523,.368,.204+i*.077,.038);
    box(foam,x+.158*w,2.061,2.564,1.582,.061,.038)
   }else{
    const a=x+w*.166;
    box(low,a,2.088,2.525,.756,.129,.055);
    box(dark,a,2.536,2.517,.036,.912,.036);
    pennant(white,[a+.044,2.97,2.528],[a+.044,2.207,2.528],[a+.49,2.207,2.528])
   }
   for(let s of [-1,1])box(mid,x+s*w*.474,2.34,2.602,.135,2.454,.202);
   box(cream,x,2.344,2.6,.087,2.318,.109);
   box(tan,x,1.168,2.52,w+.27,.17,.374)
  }
  function cask(x,z,y=0){
   tube(dark,x,y+.302,z,.367,.587,1.094,10);tube(wood,x,y+.839,z,.403,.497,.91,10);
   for(let h of [.226,.867])tube(slate,x,y+h,z,.411,.089,1,10);
   tube(tan,x,y+1.087,z,.336,.036,1,10);
   box(dark,x,y+1.112,z,.041,.013,.64)
  }
  function compass(x,y,z,r){
   tube(ink,x,y,z,r,.024,1,24);tube(gold,x,y+.023,z,.904*r,.024,1,24);
   tube(low,x,y+.04,z,.835*r,.014,1,24);
   for(let i=0;i<4;i++){
    const a=i*pi/2,s=Math.sin(a),c=Math.cos(a),px=x+.768*r*s,pz=z-.768*r*c;
    pennant(i%2?lemon:white,[px,y+.062,pz],[x+.157*r*c,y+.062,z+.157*r*s],[x-.157*r*c,y+.062,z-.157*r*s])
   }
   tube(gold,x,y+.083,z,.145*r,.032)
  }
  function chart(x,z){
   box(cream,x,.988,z,2.19,.053,1.424);
   for(let s of [-1,1])bar(tan,[x+s*1.106,1.019,z-.746],[x+s*1.106,1.019,z+.746],.092);
   for(let j=0;j<3;j++)oval(j===1?sea:leaf,x-.63+j*.58,1.036,z+(j%2?-.292:.243),.263,.027,.223);
   for(let j=0;j<10;j++)box(red,x-.784+j*.165,1.065,z-.221*Math.sin(j*.74),.088,.012,.045)
  }
  function hull(x,z,c,depth){
   // Matched port and starboard rails with a narrow bow and open cockpit.
   const spans=[.08,.739,1.018,1.166,1.212,1.211,1.139,.965,.764];
   for(let j=0;j<8;j++){
    const a=z-depth/2+j*depth/8,b=a+depth/8;
    box(j%2?wood:dark,x,.319,(a+b)/2,spans[j]+spans[j+1],.431,depth/8+.017);
    for(let s of [-1,1]){
     const p=x+s*spans[j],q=x+s*spans[j+1];
     for(let [y,r,color] of [[.536,.158,c],[.711,.149,c],[.874,.088,cream]]){
      bar(color,[p,y,a],[q,y,b],r)
     }
    }
   }
   box(c,x,.581,z+depth/2,1.656,.64,.133);
   for(let j of [-1,0,1])box(tan,x,.81,z+depth*(.075+.204*j),2.162,.137,.343)
  }
  function coastalInterior(){
   // All freestanding pieces follow the exact blocked footprints of the two
   // chart builders. The 4-tile runner leaves the central host accessible.
   const sides=[3,11],clinicDepth=kind==='surfClinic'?3:4;
   mat(7,7.092,3.96,5.875);
   if(coast)compass(7,.052,7.78,1.163);
   else{
    for(let x of [1,13])pot(x,11);
    tube(high,7,.049,7.78,1.175,.025,1,24);tube(ink,7,.072,7.78,1.038,.026,1,24);
    if(kind==='inn'){
     tube(lemon,6.883,.096,7.78,.583,.025,1,20);
     tube(ink,7.105,.116,7.619,.499,.027,1,20);
     box(lemon,7.46,.143,7.53,.23,.021,.23).rotation.y=pi/4
    }else if(clinic){
     tube(white,7,.091,7.78,.8,.022,1,20);
     box(red,7,.109,7.78,.364,.021,1.23);box(red,7,.11,7.78,1.23,.023,.364)
    }else if(forge){
     tube(gold,7,.109,7.64,.506,.026);box(lemon,7,.121,7.96,1.014,.025,.581);
     box(gold,7,.134,8.194,1.331,.029,.138);tube(gold,7,.117,8.353,.175,.02)
    }else if(kind==='boatYard'){
     ringAt(white,7,.128,7.177,.166,.058,true);
     box(white,7,.128,7.776,.115,.026,1.036);box(lemon,7,.126,7.518,.658,.026,.096);
     for(let s of [-1,1])bar(white,[7,.127,8.309],[7+s*.535,.127,8.002],.067)
    }else if(kind==='brineArchive'){
     for(let s of [-1,1]){
      box(cream,7+s*.325,.117,7.78,.582,.029,.944);
      for(let j=0;j<3;j++)box(wood,7+s*.325,.14,7.55+j*.219,.403,.02,.065)
     }
    }else if(kind==='brineMart'){
     ringAt(gold,7,.127,7.548,.313,.056,true);
     box(tan,7,.127,7.942,1.073,.042,.615);
     for(let s=-1;s<=1;s++)box(dark,7+s*.287,.16,7.949,.086,.036,.4)
    }else{
     tube(red,7,.127,7.78,.547,.045,1,8);box(lemon,7,.169,7.78,.404,.023,.623);
     for(let s of [-1,1])box(gold,7,.167,7.78+s*.531,.711,.028,.143)
    }
   }
   mount(()=>{
    if(kind==='tideLab'){
     box(low,7,2.367,2.352,12.67,2.969,.26);
     box(sea,7,2.406,2.515,12.365,2.66,.116);
     box(0x21b6c5,7,3.451,2.585,12.377,.511,.057);
     for(let j=0;j<19;j++){
      const x=1.293+.632*j;
      oval(0x685b94,x,1.205,2.628,.343,.175,.166);
      for(let n=-1;n<=1;n++){
       const c=n===0?0xff7763:leaf;
       bar(c,[x,1.168,2.665],[x+n*.166,1.433+.091*((2*j+n+2)%6),2.682],.055)
      }
      oval(foam,x,2.107+.431*(j%4),2.691,.046,.046)
     }
     for(let x of [1.05,4.88,9.12,12.95])box(mid,x,2.344,2.684,.105,2.91,.11)
    }else if(forge){
     for(let x of [2.64,7,11.36]){
      box(dark,x,3.486,2.471,3.111,.281,.3);
      for(let j=-1;j<=1;j++){
       const xx=x+j*.826;
       box(ink,xx,2.751,2.471,.05,1.249,.056);
       tube(silver,xx,2.189,2.522,.222,1.173,1,8);
       tube(gold,xx,2.648,2.522,.317,.115)
      }
     }
    }else if(kind==='sailLoft'){
     ocean(7,3.551);
     for(let x of sides){
      box(dark,x,3.49,2.424,3.166,.148,.23);
      for(let i=0;i<5;i++){
       const u=x+(i-2)*.574;
       box([cream,mid,high,foam,red][i],u,2.422,2.428,.534,1.93+.292*(i%2),.147);
       box(tan,u,1.779,2.52,.531,.114,.023)
      }
     }
    }else{
     for(let x of sides){
      if(clinic||kind==='brineArchive'||kind==='brineMart')shelving(x,3.21,kind!=='brineArchive');
      else ocean(x)
     }
     if(kind==='fishMarket'||kind==='inn')shelving(7,3.4,true);
     else if(kind==='stormTower'){
      box(ink,7,2.398,2.296,3.448,2.63,.184);
      for(let i=0;i<3;i++)ringAt(i===0?sea:mid,7,2.402,2.456,1.136-.352*i,.041);
      for(let s of [-1,1])medallion(foam,7+.613*s,2.402-.31*s,2.484,.089)
     }else{
      ocean(7);
      if(clinic){
       medallion(low,7,2.378,2.703,.885);medallion(white,7,2.378,2.762,.772);
       box(mid,7,2.378,2.824,1.181,.383,.066);box(mid,7,2.378,2.827,.383,1.181,.068)
      }
     }
     if(kind==='lifeboat')for(let x of sides)lifeRing(x,2.411,2.786,.652)
    }
    if(kind==='fishMarket'||kind==='brineMart'){
     for(let i=0;i<22;i++){
      const x=.822+.588*i,c=i%2?mid:white;
      box(c,x,3.695,2.571,.586,.098,.787).rotation.x=.273;
      box(c,x,3.467,2.937,.585,.281,.128)
     }
    }else if(cove){
     for(let x of [1.026,12.974]){
      tube(ink,x,3.383,2.654,.026,.99);lantern(x,2.527,2.654,lemon)
     }
    }
   });
   if(clinic){
    for(let x of sides){
     // The Reef Clinic has shorter bunks with a planter at the head.
     const z=3.5+clinicDepth/2,first=parent.children.length;
     bed(x,z);
     if(clinicDepth===3){
      for(let m of parent.children.slice(first)){m.scale.z*=.75;m.position.z=z+.75*(m.position.z-z)}
      pot(x,3)
     }
     station(x,9.5,2.947,1.934,.854,low,sky);
     box(slate,x,1.182,8.997,.323,.7,.239);screen(x,1.647,9.004,true);
     for(let j of [-1,0,1])tube(j?red:gold,x+j*.793,.941,10.018,.205,.143)
    }
   }else if(kind==='fishMarket'||kind==='brineMart'){
    for(let x of sides){
     for(let z of [4.5,8.5]){
      station(x,z,2.944,1.949,.942,dark,coast?0x91dddb:wood);
      if(cove&&z===8.5&&x===11){
       box(low,10.427,1.113,z,1.198,.398,1.278);
       box(slate,10.427,1.526,8.102,1.147,.662,.424);box(ink,10.427,1.582,8.334,.909,.334,.061);
       box(foam,10.586,1.597,8.371,.366,.104,.021);
       for(let i=0;i<12;i++)box(white,10.064+i%4*.231,1.339,8.461+.231*Math.floor(i/4),.154,.047,.154);
       for(let i=0;i<3;i++)tube(gold,11.392+i*.218,1.003,8.71-.16*(i%2),.163,.098);
       continue
      }
      for(let j=0;j<6;j++){
       const xx=x+(j%3-1)*.915,zz=z+(j<3?-.45:.319);
       if(coast&&(z<8||x<10)){
        oval(foam,xx,1.002,zz,.394,.125,.328);
        fish(xx+.047,1.219,zz,[sea,red,gold][(x+j)%3],.8)
       }else{
        const c=coast?(j%2?gold:red):x<10?(z<8?red:lemon):foam;
        oval(c,xx,1.203,zz,.313,.301,.293);
        if(coast)for(let i=-1;i<=1;i++)box(white,xx+i*.116,1.246,zz+.267,.036,.29,.027).rotation.z=-i*.35;
        else oval(leaf,xx+.075,1.487,zz,.163,.087,.128)
       }
      }
      box(cream,x+.837,1.044,z+.936,.601,.324,.036);
      box(dark,x+.837,1.093,z+.957,.323,.053,.019)
     }
     if(coast)for(let j=-1;j<=1;j++)cask(x+j,10)
    }
   }else if(coast)tidalFittings(sides);
   else coveFittings(sides)
  }
  function tidalFittings(sides){
   if(kind==='sailLoft'){
    pot(3,10);pot(12,4);
    station(3,7,2.93,4.96);box(cream,3,.971,7,2.57,.041,4.563);
    box(wood,2.016,1,7,.071,.026,4.13);
    pennant(white,[2.125,1.01,5.02],[2.125,1.01,8.988],[4.027,1.01,8.988]);
    for(let j of [0,1,2])box(red,2.316+.272*j,1.038,6.41+1.15*j,.42+.544*j,.017,.281);
    for(let z of [5.5,8.5])station(11,z,2.946,1.94);
    // Cast-iron sewing machine with a brass handwheel, needle and fabric.
    box(ink,11,1.041,5.5,2.064,.184,.948);
    box(high,11.444,1.147,5.821,.953,.033,.931);
    box(low,10.39,1.592,5.484,.468,1.107,.611);
    box(ink,11,2.008,5.484,1.622,.39,.546);
    medallion(gold,10.425,1.954,5.835,.284);
    medallion(low,10.425,1.954,5.884,.136);
    tube(silver,11.662,1.494,5.484,.029,.655);
    for(let i=0;i<4;i++){
     const x=9.967+.686*i;
     tube([foam,high,lemon,red][i],x,1.46,8.517,.228,.922);
     for(let y of [1.018,1.912])tube(tan,x,y,8.517,.306,.119);
     tube(dark,x,2.013,8.517,.111,.1)
    }
   }else if(kind==='lifeboat'){
    for(let x of sides){
     hull(x,6,x===3?red:gold,4.622);
     lifeRing(x,.984,6.435,.479,true);
     box(ink,x,.887,8.097,.709,.637,.539);
     box(silver,x,1.076,8.373,.471,.081,.039);
     for(let i=-1;i<=1;i++)cask(x+i,10)
    }
   }else{
    for(let x of sides){
     station(x,5.5,2.947,1.946,.95,low,kind==='tideLab'?silver:wood);
     station(x,9.5,2.947,1.946,.95,low,kind==='tideLab'?silver:wood);
     if(kind==='tideLab'){
      box(slate,x,1.296,5,.247,.688,.243);
      screen(x,1.858,5.021);
      box(low,x,.99,5.987,1.81,.083,.462);
      for(let j=-3;j<=3;j++)box(j<2?white:high,x+.245*j,1.044,5.985,.176,.063,.313);
      for(let s of [-1,1]){
       const u=x+s*.679;
       tube(sea,u,1.805,9.5,.489,1.527);
       for(let y of [1.083,2.561])tube(low,u,y,9.5,.557,.204);
       oval(x===3?(s<0?red:foam):(s<0?leaf:gold),u,1.873,9.904,.293,.409,.198);
       box(foam,u-.308,1.985,9.91,.052,.827,.054);
       box(lemon,u,1.092,10.064,.221,.051,.051)
      }
     }else{
      pot(x,3);compass(x,.997,9.5,.91);
      if(x===3)chart(x,5.5);
      else{
       for(let j=0;j<3;j++){
        const a=j*2*pi/3;
        bar(wood,[11,1.94,5.5],[11+Math.sin(a)*.94,.951,5.5+.754*Math.cos(a)],.063)
       }
       tube(slate,11,1.982,5.5,.311,.237);
       const at=t=>[9.916+2.165*t,1.724+.949*t,5.803-.568*t];
       bar(0xd08533,at(0),at(1),.205);bar(gold,at(.402),at(.97),.297);
       for(let k of [.001,.406,.871,.965])bar(low,at(k),at(k+.047),k<.4?.232:.333);
       bar(foam,at(1.013),at(1.038),.276)
      }
     }
    }
   }
  }
  function coveFittings(sides){
   if(kind==='inn'){
    station(3,4.5,2.947,1.947,.735);
    cask(2.364,4.5,.735);cask(3.636,4.5,.735);
    station(11,4.5,2.941,1.94,.606,dark,cream);
    box(white,11,.726,4.5,2.72,.258,1.78);box(cream,10.056,.96,4.5,.573,.237,1.584);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)box((i+j)%2?mid:high,10.751+i*.622,.883,3.915+j*.584,.61,.084,.578);
    tube(lemon,11.37,.937,4.5,.406,.026);tube(mid,11.492,.953,4.42,.337,.031);
    for(let x of sides){
     tube(dark,x,.468,9,.298,.876);
     tube(wood,x,.88,9,1.382,.216,1,20);
     tube(cream,x,.996,9,1.266,.029,1,20);
     lantern(x,1.373,8.329,lemon);
     for(let s of [-1,1]){
      const u=x+s*.625;
      box(dark,u,.427,7.946,.876,.773,.697);
      box(wood,u,1.073,7.712,.874,.831,.16);
      tube(mid,u,1.127,9.299,.193,.239,1.94);
      tube(white,u,1.246,9.299,.406,.047);
      tube(red,u,1.281,9.299,.324,.039);
      for(let j of [-1,1])oval(j>0?leaf:gold,u+.124*j,1.297,9.299+.061*j,.081,.066,.069)
     }
    }
   }else if(kind==='forge'){
    // Open kiln facing the entry, with a hearth projecting over the apron.
    box(low,3,1.743,5.136,2.911,3.497,3.007);
    for(let j=0;j<7;j++)for(let i=-1;i<=1;i++){
     if(!i&&j>0&&j<5)continue;
     box((i+j)%2?0xa33d33:0xc4523b,3+.957*i,.254+.48*j,6.644,.928,.456,.253)
    }
    box(ink,3,1.421,6.781,1.96,1.887,.166);medallion(ink,3,2.22,6.784,.978,.156);
    medallion(low,3,2.162,6.902,.767,.112);box(low,3,1.356,6.881,1.537,1.499,.151);
    box(slate,3,.424,7.064,2.83,.252,.772);box(gold,3,.584,7.086,2.491,.073,.634);
    box(dark,3,3.452,5.245,2.962,.212,3.272);
    station(3,9.5,2.942,1.955,.834,ink,slate);box(blue,3,.859,9.5,2.548,.058,1.565);
    for(let i=0;i<8;i++)box(i%2?sky:foam,2.003+i*.269,.901,9.091+.24*(i%4),.329,.024,.079);
    station(11,5,2.946,2.937,.72,dark,wood);
    box(ink,11,.886,5,1.696,.298,1.224);box(slate,11,1.362,5,1.062,.739,.818);
    box(ink,11.209,1.819,5,1.994,.391,1.042);box(silver,11.209,2.042,5,2.031,.096,1.056);
    tube(slate,9.893,1.904,5,.375,.692,.048,7).rotation.z=pi/2;
    bar(tan,[11.022,.916,5.988],[11.978,1.468,5.748],.071);
    box(ink,11.946,1.472,5.744,.274,.303,.659);
    station(11,9.5,2.942,1.94);
    for(let x of [10.309,11.691]){
     tube(gold,x,1.522,9.5,.491,.957,.59);
     tube(lemon,x,1.128,9.5,.588,.113);
     tube(wood,x,1.342,9.5,.451,.083);
     ringAt(gold,x,2.095,9.5,.132,.052)
    }
   }else if(kind==='brineArchive'){
    for(let x of sides){
     station(x,4.5,2.941,1.947,.837,dark,wood);
     const first=parent.children.length;
     shelving(x,2.84);
     for(let m of parent.children.slice(first)){m.position.z+=2.19;m.position.y-=.043}
     station(x,8.5,2.944,1.946);
     if(x===11)chart(x,8.5);
     else{
      box(red,3,.997,8.5,2.41,.084,1.551);
      for(let s of [-1,1]){
       box(white,3+.573*s,1.125,8.5,1.122,.203,1.419).rotation.z=s*.087;
       for(let i=0;i<5;i++)box(tan,3+.579*s,1.234,8.063+i*.217,.808,.026,.046).rotation.z=s*.087
      }
      box(red,3.265,1.21,8.856,.106,.027,.968)
     }
    }
   }else if(kind==='lanternHouse'){
    for(let x of sides){
     station(x,5.5,2.941,1.933,.494,low,wood);
     box(high,x,.511,5.5,2.662,.05,1.672);
     for(let s of [-1,1])box(wood,x+s*1.298,1.628,5.467,.177,3.256,.266);
     box(dark,x,3.219,5.467,2.937,.21,.293);
     box(gold,x,3.263,5.617,2.841,.042,.041);
     for(let s=-1;s<=1;s++)tube(ink,x+s*.831,s?2.891:2.657,5.467,.028,s?.719:1.188);
     station(x,9.5,2.938,1.941);
     if(x===3){
      for(let i=0;i<4;i++){
       const u=2.009+i*.663;
       tube([lemon,red,foam,high][i],u,1.385,9.471,.243,.86);
       tube(ink,u,1.843,9.471,.267,.114);tube(white,u,1.11,9.471,.246,.107)
      }
     }else{
      box(cream,x,1.019,9.5,2.602,.122,1.41);
      for(let i=0;i<9;i++)box(i%2?mid:red,10.003+i*.242,1.106,9.5,.239,.069,1.103);
      bar(ink,[10.901,1.162,9.925],[11.845,1.162,9.073],.053);
      lantern(10.32,1.443,9.5,lemon)
     }
    }
   }else if(kind==='boatYard'){
    hull(3,6.5,wood,5.65);
    for(let j=0;j<4;j++)for(let s of [-1,1])bar(tan,[3,.551,5.58+.858*j],[3+s*1.062,.837,5.58+.858*j],.043);
    station(11,5,2.946,2.93,.81,wood,sky);
    box(sea,11,.836,5,2.661,.064,2.635);
    station(11,9.5,2.946,1.94);cask(10.324,9.5,.95);
    for(let i=0;i<4;i++)ringAt(gold,11.557,1.023+i*.154,9.489,.45,.088,true);
    for(let s of [-1,1])box(cream,11.557+s*.424,1.239,9.489,.168,.612,.148)
   }
  }
  function coastalMotion(){
   function assembly(make){
    const start=parent.children.length;make();
    const group=new T.Group();
    group.add(...parent.children.slice(start));parent.add(group);
    return group
   }
   if(kind==='tideLab'){
    const shoal=Array.from({length:7},(_,i)=>assembly(()=>fish(0,0,0,[lemon,red,foam][i%3],.74+.095*(i%3))));
    return t=>shoal.forEach((m,i)=>{
     const a=t*(.59-.032*i)+2.7*i;
     m.position.set(7+(4.44+.148*i)*Math.cos(a),2.213+i%4*.296+.117*Math.sin(a*4),2.321+i*.011);
     m.scale.x=Math.sin(a)<0?1:-1;
    })
   }
   if(kind==='stormTower'){
    const hand=assembly(()=>{
     box(foam,.41,0,0,.91,.061,.043);oval(white,.902,0,0,.086,.086,.066)
    });
    hand.position.set(7,2.402,2.083);
    return (t,clear)=>{
     hand.rotation.z=-t*1.14;
     hand.children[0].material.color.setHex(clear?foam:gold);
    }
   }
   if(forge){
    const fire=Array.from({length:9},(_,j)=>{
     const x=2.327+j*.168;
     return [tube(j%2?0xff5120:0xff8029,x,1,7.022,.263,1,.021,6),
      tube(lemon,x,1,7.211,.158,1,.011,6)]
    });
    return t=>fire.forEach((pair,j)=>{
     const height=1.537+.33*Math.sin(t*7+j*1.3)+.16*Math.sin(j*.42+t*11)-.207*Math.abs(j-4);
     pair.forEach((p,k)=>{p.scale.y=height*(k?.63:1);p.position.y=.608+p.scale.y/2})
    })
   }
   if(kind==='lanternHouse'){
    const lights=[];
    for(let x of [3,11])for(let s=-1;s<=1;s++){
     const p=assembly(()=>lantern(0,s?-1.108:-1.599,0,[0xf77697,red,foam][s+1]));
     p.position.set(x+s*.831,3.201,5.467);lights.push(p)
    }
    return t=>lights.forEach((m,i)=>{m.rotation.z=.056*Math.sin(t*1.153+i*2.1)})
   }
   if(kind==='boatYard'){
    let flag;
    const skiff=assembly(()=>{
     const base=tube(wood,0,.195,0,.363,.401,1.33,8);base.scale.x*=2.16;
     box(gold,0,.382,0,2.149,.107,.62);
     tube(ink,0,1.135,0,.042,1.467);
     for(let s of [-1,1]){
      pennant(s===1?cream:white,[s*.064,1.667,0],[s*.064,.58,0],[s*.87,.58,0]);
      box(s===1?gold:red,s*.395,.695,.021,.668,.087,.032)
     }
     flag=box(red,.221,1.802,0,.442,.221,.052);
     flag.material=flag.material.clone()
    });
    return (t,_clear,rang)=>{
     skiff.position.set(11+.125*Math.sin(t*1.446),.877+.029*Math.sin(t*2.82),5);
     skiff.rotation.z=.047*Math.sin(t*1.52);flag.material.color.setHex(rang?leaf:red)
    }
   }
   if(kind==='inn'){
    const steam=[];
    for(let x of [3,11])for(let s of [-1,1])for(let i=0;i<2;i++)steam.push(oval(cream,x+s*.625,1.55,9.313,.042,.074,.042));
    return t=>steam.forEach((m,i)=>{
     const phase=(t*.643+i*.467)%1;
     m.position.y=1.373+.644*phase;m.position.z=9.31+.054*Math.sin(phase*8);
     m.scale.y=.071*Math.sin(phase*pi)
    })
   }
   if(clinic){
    const dots=[3,11].map(x=>oval(white,x,1.649,9.159,.056,.061,.045));
    return t=>dots.forEach((m,i)=>{
     const u=2*((t*.672)%1)-1;
     m.position.x=3+8*i+u;m.position.y=1.647+.327*Math.cos(u*18)*Math.exp(-u*u*33)
    })
   }
   return ()=>{}
  }
  function quayInterior(){
   mat(7,7.66,4.078,4.243);
   for(let x of [2,12])pot(x,10);
   if(lamp){
    mount(()=>{
    box(sky,7,2.379,2.404,12.21,2.965,.109);
    box(sea,7,1.625,2.463,12.21,1.472,.063);
    medallion(lemon,4.271,2.86,2.511,.41);
    for(let i=0;i<20;i++)box(i%3?foam:blue,1.531+(i*37%109)*.097,1.176+(i*11%17)*.06,2.497,.398,.052,.026);
    for(let x=1;x<=13;x+=2)box(low,x,2.409,2.541,.146,3.023,.12);
    for(let i=0;i<4;i++)medallion([low,gold,lemon,white][i],7,2.42,2.651+.096*i,1.445-i*.237,.155);
    for(let s of [-1,1])box(wood,7+s*.904,2.437,2.931,.081,2.593,.091);
    });
    station(3,5.5,2.94,1.939);
    box(cream,3,.964,5.5,2.449,.03,1.543);
    for(let i=0;i<5;i++)oval(i%2?0x66b263:sea,2.32+.384*i,.994,5.366+.242*Math.sin(i*2),.296,.034,.263);
    box(low,11,.082,5.5,2.894,.175,3.915);box(tan,11,.198,5.5,2.781,.072,3.801);
    // Brass telescope on a splayed wooden tripod.
    for(let i=0;i<3;i++){
     const a=i*2*pi/3;
     bar(wood,[11,1.82,5.455],[11+Math.cos(a)*1.174,.059,5.455+Math.sin(a)*1.348],.084)
    }
    tube(gold,11,1.832,5.455,.332,.213);
    const a=[9.944,1.735,6.35],b=[12.063,2.569,4.54];
    const at=k=>a.map((v,i)=>v+k*(b[i]-v));
    bar(low,a,b,.279);bar(mid,at(.489),b,.382);
    for(let k of [0,.422,.509,.923,.967])bar(k===.967?foam:gold,at(k),at(k+.045),k<.5?.313:k===.967?.359:.438);
    for(let i=0;i<4;i++)box(i===2?red:cream,7,.046+i*.002,7.3+i*.391,.438+i*.082,.019,.385);
    box(lemon,7,.06,7.05,.718,.025,.33);
    return
   }
   mount(()=>{
   if(mail||clinic)for(let x of [3,11])shelving(x,3.291,clinic);
   else for(let x of [3,11])windowBay(x,2.819);
   box(low,7,2.604,2.241,3.411,2.371,.231);box(high,7,2.604,2.389,3.111,2.14,.142);box(cream,7,2.604,2.481,2.894,1.94,.079);
   });
   if(clinic){
    mount(()=>{box(mid,7,2.604,2.536,.458,1.471,.095);box(mid,7,2.604,2.539,1.471,.458,.095)});
    box(lit,7,.048,7.624,1.693,.021,.51);box(lit,7,.05,7.624,.51,.021,1.693)
   }else if(mail){
    mount(()=>{box(mid,7,2.603,2.561,2.23,1.294,.078);box(white,7,2.603,2.615,2.03,1.105,.045);
    medallion(red,7,2.393,2.743,.177);
    for(let s of [-1,1])bar(low,[7,2.393,2.654],[7+s*1.019,3.137,2.654],.047)});
    box(lit,7,.043,7.624,2.109,.014,1.375);
    for(let s of [-1,1])box(mid,7+s*.47,.059,7.374,1.372,.023,.118).rotation.y=-s*.745;
    tube(0xd85b4c,7,.079,7.745,.179,.015)
   }else if(cafe){
    mount(()=>{box(mid,7,2.412,2.583,1.104,.772,.134);box(wood,7,2.665,2.669,.953,.178,.084);
    for(let i of [-1,0,1])box(gold,7+i*.3,3.1,2.618,.129,i===0?.406:.276,.051);
    box(mid,7,1.98,2.572,1.7,.105,.124);
    box(mid,7.628,2.436,2.547,.521,.538,.062);box(cream,7.705,2.436,2.611,.213,.296,.066)});
    tube(lit,7,.041,7.64,1.091,.022,1,20);tube(mid,7,.056,7.64,.93,.018,1,20);
    box(lit,7,.094,7.641,.532,.035,1.035).rotation.y=.65
   }else{
    mount(()=>{box(mid,7,2.604,2.564,1.277,1.277,.099).rotation.z=.785;
    box(foam,7,2.604,2.623,.78,.78,.122).rotation.z=.785});
    for(let i=-1;i<=1;i++)box(lit,7+i*.878,.049,7.66+Math.abs(i)*.328,.523,.019,.523).rotation.y=.785
   }
   if(clinic||mail||cafe){
    station(7,3,4.948,.94,.986,low,lit);
    box(ink,5.51,1.279,3,.844,.579,.242);box(high,5.51,1.286,3.13,.74,.441,.03);
    for(let j=0;j<4;j++){
     const x=6.67+.718*j;
     if(clinic)vial(x,.988,3,mid);
     if(mail){box(cream,x,1.066,3,.475,.151,.542);box(mid,x+.136,1.149,2.89,.139,.016,.156)}
     if(cafe){tube(white,x,1.016,3,.31,.068);oval(gold,x,1.149,3,.259,.159,.235)}
    }
   }
   for(let x of [3,11]){
    if(clinic){
     bed(x,5.5);box(low,x,1.128,3.67,2.751,2.246,.287);screen(x,1.771,3.747,true);
    }else if(mail){
     station(x,5.985,2.949,3.826,.974,dark,tan);
     for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const xx=x-.699+i*1.392,zz=5.165+j*1.336,h=i===j?.92:1.148;
      box(wood,xx,.98+h/2,zz,1.234,h,1.19);box(0xe4904d,xx,.928+h,zz,1.263,.177,1.204);
      box(lemon,xx,.996+h/2,zz,.113,h+.089,1.243);box(lemon,xx,1.019+h,zz,1.278,.05,.125);
      box(cream,xx+.31,1.197+h*.5,zz+.603,.343,.237,.049)
     }
     box(mid,x,.51,8,2.913,1.005,.91);box(high,x,1.025,8,2.904,.169,.931);
     box(low,x,1.112,8,2.117,.039,.36);box(cream,x,1.112,8.17,1.526,.043,.368)
    }else if(cafe){
     for(let z of [5,8]){
      box(wood,x,.206,z+.984,1.893,.252,.274);
      for(let s of [-1,1]){
       const xx=x+s*.719;
       tube(dark,xx,.421,z,.095,.842);
       tube(ink,xx,.061,z,.371,.094);
       tube(white,xx,.97,z,.455,.061);
       tube(wood,xx,1.027,z,.343,.082);
       tube(tan,xx,1.075,z,.33,.063);
       oval(red,xx+.055,1.14,z,.107,.099);
       box(low,xx,.249,z+.971,.647,.5,.672);box(high,xx,.526,z+.971,.704,.117,.69);
       box(mid,xx,.756,z+1.28,.707,.5,.099)
      }
      box(wood,x,.839,z,2.88,.172,1.06);box(tan,x,.926,z,2.878,.025,1.061)
     }
    }else if(art){
     station(x,6.5,2.969,1.94,.953,low,lit);
     box(mid,x,1.359,4.536,2.909,2.718,1.926);box(ink,x,1.754,5.521,2.681,1.748,.059);
     for(let s of [-1,1])box(lit,x+s*1.368,1.781,5.931,.062,1.631,.819);
     box(lit,x,2.616,5.931,2.779,.069,.83);
     box(gold,x,1.036,7.037,1.385,.16,.557);box(low,x,1.13,7.037,1.048,.042,.068);
     if(x===3){
      let m=put(new T.OctahedronGeometry(1),foam,x,1.792,6.014,.621,.755,.395);m.rotation.y=.418;
      tube(mid,x,1.023,6.014,.699,.146)
     }else{
      oval(white,x-.856,1.819,5.927,.38,.336,.22);oval(ink,x-.992,1.884,6.106,.092,.113,.043);
      for(let j=0;j<7;j++){
       const xx=x-.592+.268*j,y=1.797+.207*Math.sin(j*.811);
       bar(cream,[xx-.14,y-.042,5.912],[xx+.16,y+.042,5.912],.079);
       bar(j%2?lit:white,[xx,y+.198,5.912],[xx+.112,y-.493+j*.067,5.912],.049)
      }
     }
    }
   }
  }
 };
})(window.THREE);
;

// people.js
/* Original low-poly articulated actors. Local front is -Z. */
(function(){
  "use strict";
  const T=window.THREE, up=new T.Vector3(0,1,0), {sin,cos,PI}=Math;
  const sphere=new T.SphereGeometry(1,10,7), block=new T.BoxGeometry(1,1,1);
  const cloth=new T.MeshLambertMaterial({vertexColors:true});
  function bone(p,x=0,y=0,z=0){
    const b=new T.Group(); b.position.set(x,y,z); if(p)p.add(b); return b;
  }
  // Bake coloured primitives into a single buffer per joint.
  function shape(b,geo,color,x,y,z,w=1,h=1,d=1,q){
    const g=geo.index ? geo.toNonIndexed() : geo.clone();
    g.scale(w,h,d); if(q)g.applyQuaternion(q); g.translate(x,y,z);
    const c=new T.Color(color), cols=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<cols.length;i+=3)c.toArray(cols,i);
    g.setAttribute('color',new T.BufferAttribute(cols,3));
    (b.parts||(b.parts=[])).push(g);
  }
  function bake(b){
    b.children.slice().forEach(bake);
    if(!b.parts)return;
    const g=new T.BufferGeometry();
    for(const key of ['position','normal','color']){
      const data=new Float32Array(b.parts.reduce((n,p)=>n+p.attributes[key].array.length,0));
      let i=0;
      for(const p of b.parts){const a=p.attributes[key].array;data.set(a,i);i+=a.length}
      g.setAttribute(key,new T.BufferAttribute(data,3));
    }
    delete b.parts; b.add(new T.Mesh(g,cloth));
  }
  const oval=(b,c,...a)=>shape(b,sphere,c,...a);
  function box(b,c,x,y,z,w,h,d,rz=0){
    shape(b,block,c,x,y,z,w,h,d,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),rz));
  }
  function rod(b,c,x1,y1,z1,x2,y2,z2,r1,r2=r1,n=10){
    const v=new T.Vector3(x2-x1,y2-y1,z2-z1), geo=new T.CylinderGeometry(r2,r1,v.length(),n);
    shape(b,geo,c,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,1,1,1,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function eye(b,s,x,y,z,r,iris){
    oval(b,0x19233d,s*x,y,z,r*.75,r,r*.64);
    oval(b,iris,s*x,y-.016,z-r*.32,r*.63,r*.72,r*.51);
    oval(b,0xffffff,s*x-.008,y+r*.36,z-r*.55,r*.28,r*.28,r*.25);
  }
  const styles=['Signal Explorer','Trail Scout','Urban Tracker','Frost Expedition','Dune Ranger','Night Signal'];
  const hairNames=[['Original spikes','Side sweep','Textured crop','Messy curtains','Slicked undercut','Tied-back'],['Original layers','Short bob','Long straight','High ponytail','Side braid','Pixie cut']];
  const hairColors=['Chestnut','Jet black','Golden blonde','Copper','Silver','Midnight blue'];
  const skinColors=['Light neutral','Fair peach','Golden medium','Warm tan','Rich brown','Deep brown'];
  const eyeColors=['Brown','Amber','Green','Blue','Violet','Grey'];
  const gear={headgear:['none','headband','goggles','cap','headset'],neck:['none','scarf'],wrist:['none','scanner'],waist:['none','pouch'],gloves:['none','fingerless']};
  const keys=['hair','hairColor','skinColor','eyeColor','jacket','trousers','boots'];
  const defaults=()=>({name:'Seeker',sex:0,hair:0,hairColor:0,skinColor:0,eyeColor:0,jacket:0,trousers:0,boots:0,headgear:'none',neck:'none',wrist:'none',waist:'none',gloves:'none'});
  function clean(raw){
    const v=defaults(),o=raw?.avatarV4?.choices||raw||{};
    if(typeof raw?.name==='string'&&raw.name.trim())v.name=raw.name.trim().slice(0,24);
    v.sex=o.sex===1?1:0;
    for(const k of keys) if(Number.isInteger(o[k])&&o[k]>=0&&o[k]<6)v[k]=o[k];
    for(const k in gear) if(gear[k].includes(o[k]))v[k]=o[k];
    return v;
  }
  function toProfile(raw){const {name,...choices}=clean(raw);return {name,avatarV4:{version:1,enabled:true,choices}}}
  const ink=0x161e36,jet=0x22243b,white=0xfff6db, aqua=0x51f4f5,gold=0xffb72f;
  const colors={
    hairColor:[0x824027,0x282238,0xffbe39,0xd94a25,0xd6dbec,0x304f84],
    skinColor:[0xffcca3,0xffc3af,0xecad6e,0xd68d60,0xad5c3d,0x783c2b],
    eyeColor:[0x8b4024,0xe4820a,0x178559,0x116fc6,0x902bc9,0x8797ae],
    jacket:[0x22528a,0x7b783c,0x43364c,0xe5e8e4,0xe65522,0x603888],
    trousers:[0x393850,0x65613d,0x2a2237,0x475376,0xb78049,0x493061],
    boots:[0x233a62,0x6b402b,0x3c314d,0x649eb2,0x934326,0x5d3c80]
  };
  const trims=[0xffbf42,0xfade96,0xff4046,0x167b9f,0xffd071,0xf094ff];
  const edges=[0x172b4a,0x474023,0x231929,0x4b7da1,0x7c2f26,0x311c48];
  const bootTrim=[gold,0xfcb477,0xff4438,0xeaffff,0xffbe66,0xe281ff];
  const shade=(c,k)=>new T.Color(c).multiplyScalar(k);
  const ring=(b,c,x,y,z,r,thickness)=>shape(b,new T.TorusGeometry(r,thickness,5,16),c,x,y,z);
  const spike=(b,c,x,y,z,u,v,w,r)=>rod(b,c,x,y,z,u,v,w,r,0,6);
  function locks(h,l,bright,dark){
    const type=l.hair+(l.sex?6:0), cap=l.headgear==='cap';
    oval(h,dark,0,.071,.049,.331,.311,.322);
    oval(h,bright,0,.143,.025,.332,.243,.322);
    const tail=bone(h,0,.18,.28);
    // Soft sideburns below the temples.
    for(const s of [-1,1]){
      const xx=.273*s;
      spike(h,dark,xx,.122,-.074,xx*1.02,-.094,-.143,.074);
      if(l.sex&&type!==11)spike(h,bright,s*.241,.13,-.129,.25*s,-.2,-.226,.069);
    }
    if(type===0){
      for(let i=-2;i<=2;i++){
        let x=i*.093,y=.232-i*i*.025;
        spike(h,i%2?bright:dark,x,y+.002,.155,x-.05,y+.085,.43-.029*i*i,.123);
        spike(h,dark,x,y*.81,-.21,x-.083,y*.81-.142,-.305+.013*i*i,.093);
        if(!cap)spike(h,i%2?dark:bright,x,y,-.066,x+.083,y+.184,.12,.139);
      }
      for(const s of [-1,1]){
        spike(h,dark,s*.237,.103,.114,s*.374,.217,.22,.109);
        spike(h,bright,s*.213,.184,-.077,s*.391,.263,.082,.114)
      }
    }else if(type===1||type===11){
      for(let i=0;i<5;i++){
        const u=i*.062;
        spike(h,i%2?bright:dark,.125-u,.258-u*.18,-.13,-.084-u,.05-u*.4,-.358+u*.41,.097);
        spike(h,bright,.1-u,.174,.217,-.065-u,.02,.352-u*.45,.097)
      }
      if(type===11)for(let s of [-1,1]) for(let i=0;i<3;i++)spike(h,i%2?dark:bright,s*.234,.15,.066,i*.043+s*.31,.06-i*.07,.115,.072);
    }else if(type===2){
      for(let j=0;j<2;j++)for(let i=0;i<10;i++){
        const ang=(i+.5*j)*.628,rr=j?.153:.23;
        oval(h,i%3?bright:dark,rr*sin(ang),.192+j*.113,rr*cos(ang),.108,.103,.109)
      }
    }else if(type===3||type===6){
      for(let s of [-1,1])for(let i=0;i<3;i++){
        const u=i*.066;
        spike(h,i%2?dark:bright,s*(.07+u),.252-i*.024,-.154,s*(.089+1.56*u),.003-i*.031,-.341+.75*u,.115)
        spike(h,i%2?bright:dark,s*(.139+u),.14,.15,s*(.161+1.4*u),-.031-i*.036,.31-.56*u,.09)
      }
    }else if(type===4){
      for(let i=-2;i<=2;i++){
        const x=i*.105;
        spike(h,i%2?bright:dark,x,.242-.017*i*i,-.116,x,.316,.395-.026*i*i,.122)
      }
    }else if(type===7){
      oval(h,bright,0,.091,-.106,.291,.11,.224);
      box(h,bright,0,.117,-.298,.237,.115,.055)
    }else{
      for(let s of [-1,1]){
        spike(h,bright,s*.11,.247,-.145,s*.276,.022,-.229,.136);
        spike(h,dark,s*.201,.145,-.087,s*.311,.005,.153,.114);
      }
    }
    if(type===5||type===9){
      const k=type===9?1:.58;
      tail.position.y=type===9?.209:.051;
      oval(tail,trims[l.jacket],0,.003,.039,.114,.092,.09);
      oval(tail,bright,0,.026,.165,.151*k,.142,.149);
      rod(tail,dark,0,.038,.19,0,-.395*k,.318,.139*k,.09*k);
      spike(tail,bright,0,-.304*k,.299,0,-.553*k,.393,.116*k);
      spike(tail,bright,.04,-.28*k,.302,.091,-.503*k,.332,.086*k)
    }
    if(type===6||type===7||type===8){
      const len=type===7?.239:type===6?.451:.572;
      for(let s=-3;s<=3;s++){
        const a=s*.44;
        const end=type===6?.366:type===8?.287:.296;
        rod(h,s%2?dark:bright,sin(a)*.247,.113,cos(a)*.24,sin(a)*end,-len+.105,cos(a)*end,.105,.085);
        spike(h,s%2?dark:bright,sin(a)*end,-len+.131,cos(a)*end,sin(a)*end*1.02,-len-.014,cos(a)*end+.025,.088)
      }
    }
    if(type===10){
      for(let i=0;i<7;i++)oval(h,i%2?bright:dark,-.27-.034*(i%2),.018-i*.079,.086-.039*i,.083-i*.003,.089,.081-i*.003);
      oval(h,trims[l.jacket],-.28,-.492,-.167,.057,.056,.067);
      spike(h,bright,-.28,-.514,-.161,-.245,-.649,-.18,.074)
    }
    return tail
  }
  function headwear(h,l,accent,trim){
    if(l.headgear==='goggles'||l.headgear==='headband'){
      rod(h,ink,0,.071,0,0,.148,0,.357,.364,20);
      if(l.headgear==='headband'){
        rod(h,trim,0,.085,0,0,.13,0,.37,.37,20);
        box(h,accent,0,.107,-.37,.075,.075,.022,PI/4);
        for(let i=0;i<2;i++)spike(h,trim,.12,.096,.331,.197+i*.125,-.174+.169*i,.451,.069)
      }else{
        for(let s of [-1,1]){
          const x=s*.112;
          rod(h,jet,x,.177,-.227,x,.239,-.353,.127,.109,14);
          rod(h,gold,x,.228,-.33,x,.244,-.369,.12,.112,14);
          rod(h,0x143b70,x,.237,-.343,x,.252,-.38,.088,.093,14);
          oval(h,0x71dbf0,x-.029,.275,-.389,.027,.014,.013)
        }
      }
    }else if(l.headgear==='cap'){
      oval(h,accent,0,.198,.016,.375,.249,.369);
      rod(h,accent,0,.098,0,0,.242,0,.365,.36,18);
      oval(h,trim,0,.107,-.254,.334,.031,.241);
      oval(h,accent,0,.124,-.259,.33,.031,.235);
      box(h,trim,0,.256,-.362,.107,.107,.019,PI/4);
      box(h,white,0,.256,-.376,.048,.048,.018,PI/4);
      oval(h,trim,0,.443,.014,.041,.03,.041);
    }else if(l.headgear==='headset'){
      shape(h,new T.TorusGeometry(.373,.029,5,20,PI),ink,0,.011,0);
      for(let s of [-1,1]){
        rod(h,jet,s*.313,-.027,0,s*.393,-.027,0,.131,.112);
        rod(h,trim,s*.389,-.027,0,s*.401,-.027,0,.094);
        rod(h,ink,s*.397,-.027,0,s*.415,-.027,0,.067);
      }
      rod(h,jet,.37,-.064,-.05,.227,-.138,-.24,.017);
      oval(h,aqua,.226,-.139,-.243,.033,.025,.028)
    }
  }
  // Use the chart's people and walker IDs. The two generated residents have
  // region-specific IDs here so that the same jobs in Genesis keep their look.
  const coastal={
    captain:[0,1,4,3,3,0,0,0,'none','fingerless',1.08,0x263e76],
    tidePip:[1,3,5,1,3,5,5,3,'none','pouch',.79,0x8050cd],
    tideDot:[1,5,0,3,0,4,3,4,'none','scarf',.96,0xc56a26],
    tideMae:[1,3,5,1,1,3,3,3,'headband','none',.97,0x52b9be],
    tideRen:[0,0,3,2,1,1,2,2,'goggles','fingerless',1.01,0x1a9063],
    tideJo:[1,3,0,3,2,1,4,4,'headband','none',1.02,0x57a654],
    tideTia:[1,1,3,4,3,0,3,0,'headset','scarf',1,0x167fa0],
    surfClinicHost:[1,1,4,1,3,3,3,3,'none','none',.99,0xdcfdf5],
    fishMarketHost:[0,1,0,3,0,1,0,4,'cap','pouch',1.02,0x158863],
    sailLoftHost:[1,4,3,2,2,4,1,4,'none','none',.98,0xdb4956],
    tideLabHost:[1,2,5,2,3,3,0,0,'none','scanner',1.03,0xfff5d9],
    lifeboatHost:[0,1,4,3,3,0,0,0,'none','fingerless',1.03,0x466c9b],
    stormTowerHost:[1,3,0,3,3,0,2,0,'headband','scanner',1.07,0x136b86],
    coastResidentA:[0,3,2,4,2,0,3,0,'cap','scarf',1,0x2765aa],
    coastResidentB:[1,4,1,2,3,4,1,1,'headband','pouch',.95,0xc66a39],
    warden:[1,4,0,4,2,1,0,0,'cap','scanner',1.07,0x157d73],
    fisher:[0,1,4,3,3,0,3,4,'none','scarf',1,0x426b94],
    brineOrla:[1,3,3,3,3,0,0,0,'cap','pouch',.94,0x168ea6],
    brineJoss:[0,3,5,1,3,5,5,5,'none','none',.86,0x8055b4],
    brineRoz:[1,5,0,4,2,1,2,1,'goggles','fingerless',1.03,0x529357],
    brineWren:[1,3,5,1,1,3,0,3,'none','none',1.02,0x3cbab9],
    brineLeo:[0,4,0,3,0,4,1,1,'none','pouch',.94,0xbd641c],
    brineNel:[1,1,3,2,1,1,1,1,'cap','fingerless',1.01,0x269060],
    coveNix:[0,0,3,2,2,4,0,0,'none','none',.8,0xe85345],
    host:[1,3,3,1,2,4,4,4,'none','none',1,0xd24f81],
    smith:[0,3,0,3,0,4,2,1,'goggles','fingerless',1.11,0xb15f24],
    medicFlo:[1,4,4,1,3,3,0,3,'headband','none',.96,0x25b1ae],
    vendorHal:[0,0,0,3,0,1,1,1,'cap','pouch',.97,0x22986d],
    brineLux:[1,1,3,1,2,4,3,4,'headband','fingerless',1.01,0xcf4057],
    brineAda:[1,4,5,2,3,0,1,1,'none','none',1.04,0xc47b18],
    brineKit:[1,5,3,3,3,0,3,1,'headband','fingerless',1.02,0x167990]
  };
  // Emberfall and the caldera. Local aliases preserve the chart's shared
  // resident, supplies and anvil keys in all the other towns.
  const fallCast={
    cinder:[1,0,3,2,1,2,2,2,'goggles','fingerless',1.126,0x9c302f],
    fall_nix:[1,3,0,3,3,0,1,4,'headset','pouch',.962,0x1b9dad],
    fall_orin:[0,5,3,2,0,4,1,1,'headband','fingerless',1.069,0xb86726],
    fall_mae:[1,1,5,1,1,3,0,3,'goggles','fingerless',1.013,0x2477c1],
    fall_holt:[0,2,0,3,1,1,2,2,'none','fingerless',1.098,0x21925f],
    fall_iris:[1,4,4,1,3,3,3,3,'none','scarf',1.01,0x179282],
    fallRook:[0,4,1,4,2,4,2,1,'cap','scanner',1.072,0xc34128],
    fallLumi:[1,3,3,2,2,5,1,1,'headband','none',.96,0xe44858],
    fallKeeper:[0,5,5,2,3,4,0,0,'none','none',1.13,0xd9781a],
    lodgeHost:[1,4,0,3,2,1,1,1,'none','none',1.005,0x278d8c],
    fallSmith:[0,0,3,2,0,4,2,2,'goggles','fingerless',1.114,0xd87324],
    fallMedic:[1,1,4,3,2,3,3,3,'headband','scanner',.979,0x1ca6a1],
    fallVendor:[0,3,2,4,0,1,1,0,'headband','pouch',1.015,0x337e50],
    fallResidentA:[0,1,1,2,0,2,1,4,'cap','pouch',.959,0xa84941],
    fallResidentB:[1,5,3,3,2,4,2,2,'none','fingerless',1.06,0x3e628d]
  };
  // Moonwake's two strolling residents share their chart IDs with Genesis.
  // The renderer supplies a local prefix so their outfits stay in this town.
  const reefCast={
    skipper:[0,1,4,3,3,0,3,1,'none','scarf',1.04,0x4578aa],
    nella:[1,3,3,3,1,1,2,1,'headset','scanner',1.01,0x068169],
    moon_aya:[1,4,5,1,1,3,3,0,'none','pouch',1.014,0x21bdb5],
    moon_ivo:[0,3,4,3,3,3,0,3,'goggles','fingerless',1.084,0x295d9e],
    moon_lux:[1,2,4,1,3,3,3,3,'none','fingerless',1.07,0x18879b],
    moon_sol:[0,0,3,2,1,1,0,0,'none','fingerless',1.1,0x208462],
    moonResidentA:[0,2,0,3,1,4,2,4,'headband','fingerless',1.075,0xaa5336],
    moonResidentB:[1,1,3,2,1,1,0,1,'cap','pouch',.975,0x198866],
    moonMara:[1,3,3,4,3,0,3,3,'headband','pouch',1.015,0x188cac],
    moonFinn:[0,1,4,2,1,2,2,2,'headset','scanner',1.022,0xd73651],
    moonLost:[0,3,4,3,3,0,3,1,'none','none',1,0x335589],
    moonDoctor:[1,5,0,1,2,3,0,3,'none','scanner',1.06,0xeeeafc],
    moonNurse:[1,4,4,1,3,3,3,3,'none','none',.98,0x1ca6a1],
    moonVendor:[1,0,3,3,1,1,1,4,'headband','pouch',.976,0x168564],
    moonFisher:[1,1,3,2,2,4,1,4,'none','scarf',.935,0xd44b81]
  };
  // Fernway. Travel with the same first two Seekers met on the ore road.
  const fernCast={
    fernRival0:[1,3,5,1,3,5,5,5,'headset','scanner',1.028,0x7849b6],
    fernRival1:[0,1,4,2,0,1,2,1,'headband','pouch',1.02,0x255885],
    fernRival2:[0,3,5,2,1,0,3,3,'none','scarf',1.035,0x269aba],
    fernRival3:[1,4,3,3,1,4,2,4,'none','scanner',1.08,0xc5472a],
    fernWren:[1,1,0,3,3,3,1,1,'none','pouch',.982,0x219aa0],
    fernDell:[0,1,0,2,0,1,4,1,'none','none',1.062,0x22966a],
    fernGuide:[1,3,5,2,3,4,1,4,'headband','fingerless',1.024,0xe18a20],
    fernLyle:[0,3,0,1,2,4,2,1,'none','pouch',.935,0xd54652],
    fernHazel:[1,5,4,2,3,0,1,3,'cap','fingerless',1.063,0x107f7a],
    fernSyl:[1,2,5,1,1,3,3,3,'none','scanner',1.027,0x36bca9],
    fernArlo:[0,0,3,3,1,1,2,1,'goggles','fingerless',1.059,0x1d9260]
  };
  // Forest floor, Highbough and Rootheart. Preserve Riven's original uniform.
  const hollowCast={
    terra:[1,4,2,1,2,1,1,1,'none','fingerless',1.112,0x795236],
    rivenTree:[0,0,4,2,1,2,2,2,'none','fingerless',1.08,0x343149],
    ivy:[1,3,0,1,2,3,2,2,'goggles','fingerless',1.07,0xece6f5],
    seedKeeper:[0,1,4,3,1,1,4,1,'none','pouch',.994,0x168871],
    nursery:[1,1,3,4,1,1,1,1,'none','pouch',1.035,0x1ab88b],
    hollow_tess:[1,3,0,2,3,4,3,4,'none','pouch',.941,0xd64275],
    hollow_lev:[0,2,1,4,0,1,1,2,'cap','fingerless',1.04,0x566135],
    hollow_uma:[1,2,4,1,4,5,5,3,'headband','scarf',1.023,0x694491],
    hollow_elio:[0,3,5,2,3,0,3,0,'goggles','scarf',1.053,0x0987ae],
    hollow_nora:[1,4,3,3,3,4,2,4,'none','fingerless',1.049,0x224775],
    hollow_aldan:[0,5,0,3,3,2,2,2,'headband','fingerless',1.132,0x1a535c],
    hollowMedic:[1,1,5,1,2,3,3,3,'none','scanner',1.003,0xf3ffea],
    hollowVendor:[0,3,0,3,2,1,1,1,'none','pouch',1.04,0xd27d23],
    hollowResidentA:[1,5,5,3,2,0,4,1,'cap','pouch',.991,0xc44045],
    hollowResidentB:[0,1,3,1,3,1,3,1,'none','scarf',1.012,0x2b9858]
  };
  // Copper Heights. The first four travellers keep their earlier route outfits.
  const copperCast={
    copperRival0:[0,0,3,2,1,1,1,1,'cap','fingerless',1,0x239363],
    copperRival1:[1,3,5,1,1,3,0,0,'none','fingerless',1.06,0x26babf],
    copperRival2:[0,0,3,3,1,2,2,2,'none','fingerless',1.07,0xf57324],
    copperRival3:[1,3,5,1,3,5,5,5,'headset','scanner',1.028,0x7849b6],
    copperStation:[1,1,0,3,2,0,2,0,'none','scanner',1.042,0x107c77],
    copperKeeper:[0,1,3,2,1,1,1,1,'cap','pouch',1.06,0x2c8256],
    copperEngineer:[1,4,5,2,3,4,3,0,'goggles','fingerless',1.019,0xe8881b],
    copperPax:[0,2,3,4,1,4,2,4,'none','fingerless',1.052,0xda4433],
    copperKite:[1,3,3,3,3,0,1,1,'goggles','scarf',1.04,0x187eaa],
    copperBrix:[0,1,0,3,1,4,2,4,'headband','fingerless',1.097,0xab4b30],
    copperPip:[1,5,3,1,2,2,1,2,'cap','pouch',.938,0xdc455c],
    copperSola:[1,2,5,4,3,5,5,0,'none','fingerless',1.075,0x512276]
  };
  const stormCast={
   juno:[1,4,5,2,3,4,3,0,'goggles','scanner',1.056,0xf59a35],
   finch:[0,2,1,1,2,3,3,1,'cap','pouch',1.03,0x275ba8],
   lineChief:[1,3,5,3,1,3,0,0,'none','fingerless',1.07,0x218db5],
   spire_nia:[1,5,3,1,2,2,1,2,'none','pouch',.965,0xdc5263],
   spire_otto:[0,0,3,3,1,2,2,2,'cap','fingerless',1.065,0xe9762c],
   spire_lux:[1,3,5,1,3,5,5,5,'headset','scanner',1.018,0x7435b0],
   spire_din:[0,0,3,2,1,1,1,1,'cap','fingerless',1.02,0x239363],
   spire_tesla:[0,1,0,3,1,4,2,4,'goggles','fingerless',1.104,0x963e2b],
   spire_ren:[1,3,0,1,1,3,3,3,'headband','scarf',1.02,0x3b5fb9],
   spire_asha:[1,1,4,3,3,0,1,1,'goggles','scarf',1.09,0x237b86],
   stormMedic:[1,4,1,2,1,0,4,3,'cap','scanner',1.017,0xf4f7ff],
   stormVendor:[0,1,3,3,2,2,3,4,'none','pouch',1.058,0x515097],
   stormPassenger:[0,4,4,2,2,1,1,2,'cap','scarf',.94,0x5a2868],
   stormKeeper:[1,3,0,3,2,3,0,1,'headset','scanner',1.037,0x478472]
  };
  // The Spine's returning characters retain the palette of their chart sprites.
  const foundryCast={
    vaultRival0:[1,3,4,0,3,2,2,3,'cap','scarf',1.081,0x25716c],
    vaultRival1:[0,5,2,2,0,3,5,1,'goggles','pouch',1.021,0xb94927],
    vaultRival2:[1,4,2,4,3,4,1,2,'headset','scanner',1.066,0xa33353],
    vaultRival3:[1,2,1,3,2,5,1,3,'goggles','fingerless',1.124,0x1385a2],
    vaultRival4:[0,4,5,5,1,5,3,4,'none','pouch',1.144,0x784685],
    vaultRival5:[1,0,0,2,2,1,4,2,'headset','scarf',1.09,0x4852ad],
    vaultRival6:[0,5,2,2,5,2,0,4,'cap','scanner',1.19,0xe48724],
    vaultRival7:[1,2,4,5,1,0,2,4,'headband','pouch',1.06,0x27517f],
    vaultRival8:[0,3,5,3,3,0,0,0,'headband','fingerless',1.112,0x135d75],
    vaultRival9:[1,1,3,2,0,3,5,0,'goggles','pouch',1.05,0x704097],
    vaultRival10:[0,2,2,0,2,0,2,2,'headband','scarf',1.168,0x236464],
    vaultRival11:[1,5,5,3,3,4,0,4,'cap','scarf',1.113,0x202967],
    dawn_lux:[1,1,4,3,3,2,2,3,'goggles','scarf',1.089,0x247c90],
    dawn_kip:[0,4,1,1,3,3,5,1,'cap','pouch',1.103,0x934033],
    dawn_raine:[1,3,3,5,1,2,2,1,'headset','scanner',1.096,0x343e92],
    dawn_sol:[0,2,2,0,3,1,1,3,'headband','fingerless',1.128,0x733480],
    dawn_orin:[0,5,5,3,2,5,1,2,'goggles','scanner',1.141,0x2255a7],
    dawn_ness:[1,2,3,0,4,3,2,4,'cap','pouch',1.079,0x266585],
    ascentGuard0:[0,4,2,3,0,4,2,0,'headband','fingerless',1.123,0xb54131],
    ascentGuard1:[1,2,5,3,1,1,3,1,'headset','scanner',1.092,0x4f3995],
    ascentGuard2:[0,5,1,4,3,3,2,5,'cap','pouch',1.045,0x965644],
    ascentGuard3:[0,2,4,2,2,3,1,3,'cap','scarf',1.118,0x236da9],
    ascentGuard4:[1,1,3,2,1,0,4,3,'headband','pouch',1.082,0x27725c],
    ascentGuard5:[0,4,1,5,2,0,4,2,'goggles','scanner',1.12,0xb84825],
    ascentGuard6:[1,1,2,3,3,2,4,1,'cap','fingerless',1.061,0x804966],
    ascentGuard7:[1,2,4,5,4,3,2,2,'none','pouch',1.097,0x267481],
    ascentGuard8:[0,3,1,2,4,1,1,0,'headband','scanner',1.068,0x296995],
    ascentGuard9:[1,2,5,0,1,2,1,2,'cap','scarf',1.148,0x34316b],
    spring_suki:[1,3,3,1,2,3,3,3,'goggles','pouch',1.076,0x256687],
    spring_jem:[0,4,5,2,4,2,3,0,'cap','fingerless',1.129,0x14528a],
    spring_enid:[1,2,2,3,1,1,2,1,'headband','fingerless',1.158,0xa3417e],
    spring_teo:[0,1,3,3,4,3,3,3,'goggles','scanner',1.109,0x448f96],
    spring_remi:[0,3,1,5,3,5,2,5,'cap','pouch',1.042,0x415bb3],
    spring_bea:[1,2,0,0,2,4,1,0,'headband','scarf',1.091,0xb4385b],
    spring_kip:[0,4,4,2,0,3,2,1,'headset','scanner',1.134,0x67408c],
    spring_faye:[1,1,5,3,3,2,2,4,'headband','pouch',1.061,0x359b9f],
    spring_otso:[1,5,1,0,4,3,2,3,'goggles','fingerless',1.083,0x557ab9],
    spring_lark:[0,2,2,2,5,4,2,2,'cap','scanner',1.123,0x274347],
    spring_dara:[0,4,4,4,3,3,2,3,'headset','scanner',1.11,0xb74a75],
    spring_bo:[0,3,3,1,2,2,3,1,'goggles','fingerless',1.121,0x644972],
    spring_oona:[1,2,5,3,0,1,2,0,'cap','pouch',1.084,0x305880],
    spring_seth:[1,1,2,3,2,3,2,5,'headband','scarf',1.04,0x24647b],
    spring_june:[1,5,2,5,0,2,2,2,'cap','fingerless',1.16,0x832353],
    spring_ash:[0,3,0,4,2,3,3,1,'headset','fingerless',1.127,0x394285],
    bell_esme:[1,3,3,1,2,3,3,3,'goggles','pouch',1.076,0x256687],
    bell_toby:[0,4,5,2,4,2,3,0,'cap','fingerless',1.129,0xaf452a],
    bell_rafe:[0,2,2,3,1,1,2,1,'headband','fingerless',1.158,0x733e58],
    bell_gwen:[1,1,3,3,4,3,3,3,'goggles','scanner',1.109,0x227883],
    bell_milo:[0,3,1,5,3,5,2,5,'cap','pouch',1.042,0x357460],
    bell_vera:[1,2,0,0,2,4,1,0,'headband','scarf',1.091,0x942851],
    bell_jade:[1,4,4,2,0,3,2,1,'headset','scanner',1.134,0x366481],
    bell_otto:[0,1,5,3,3,2,2,4,'headband','pouch',1.061,0xad6637],
    bell_rae:[1,5,1,0,4,3,2,3,'goggles','fingerless',1.083,0xc04b23],
    bell_zed:[0,2,2,2,5,4,2,2,'cap','scanner',1.123,0x42325d],
    bell_dell:[0,4,4,4,3,3,2,3,'headset','scanner',1.11,0x35587b],
    bell_otis:[0,3,3,1,2,2,3,1,'goggles','fingerless',1.121,0x7c3728],
    bell_ines:[1,2,5,3,0,1,2,0,'cap','pouch',1.084,0x7c4168],
    bell_fil:[1,1,2,3,2,3,2,5,'headband','scarf',1.04,0x24647b],
    bell_quin:[0,5,2,5,0,2,2,2,'cap','fingerless',1.16,0xa73440],
    bell_lux:[1,3,0,4,2,3,3,1,'headset','fingerless',1.127,0x544284],
    quiet_lark:[1,1,3,2,1,3,2,3,'headset','scanner',1.092,0x377d95],
    quiet_ben:[0,4,1,0,2,1,2,3,'headband','pouch',1.118,0x904457],
    quiet_faye:[1,2,2,4,1,3,5,2,'goggles','scarf',1.074,0x1863a3],
    quiet_fern:[1,1,4,3,2,1,2,2,'cap','pouch',1.083,0x914ca6],
    quiet_luke:[0,3,3,1,4,2,2,1,'headband','fingerless',1.126,0xb6452e],
    quiet_ness:[1,3,5,2,1,1,3,3,'cap','pouch',1.043,0xce5064],
    quiet_may:[0,4,2,3,4,3,3,2,'goggles','scarf',1.105,0x297659],
    quiet_rory:[1,2,4,0,1,3,3,2,'cap','pouch',1.056,0x27689c],
    quiet_brock:[0,1,3,3,4,2,3,2,'headband','pouch',1.04,0x994184],
    quiet_basil:[1,1,5,4,3,1,2,2,'headset','scanner',1.096,0x226459],
    quiet_cam:[0,3,1,1,2,1,2,2,'cap','pouch',1.119,0x503474],
    quiet_ada:[1,2,2,0,3,2,5,1,'goggles','scanner',1.057,0x8d295f],
    quiet_elio:[0,2,3,4,2,3,2,2,'headset','fingerless',1.13,0x32438c],
    quiet_nia:[1,4,5,3,1,2,2,2,'cap','scarf',1.069,0x28598e],
    trench_ada:[1,3,3,4,1,3,3,3,'goggles','scanner',1.075,0x157d95],
    trench_beck:[0,4,1,2,0,2,2,4,'headband','fingerless',1.131,0xbc5424],
    trench_mira:[1,1,2,3,2,3,3,3,'cap','pouch',1.073,0xe3f4eb],
    trench_joss:[0,3,0,1,3,5,2,0,'headset','scanner',1.094,0x3352ad],
    trench_ren:[1,5,1,4,4,2,2,4,'goggles','fingerless',1.052,0xe27b29],
    trench_vera:[1,2,4,3,1,3,3,3,'headset','scanner',1.084,0x873c9b],
    trench_sol:[0,1,3,0,2,5,2,0,'cap','pouch',1.132,0x28827c],
    trench_tama:[1,4,5,5,2,3,3,3,'cap','fingerless',1.111,0x24487e],
    trench_orin:[0,3,3,3,4,3,3,2,'headband','fingerless',1.087,0x533782],
    trench_lu:[1,1,5,1,3,5,5,5,'headset','scanner',1.049,0x205a92],
    trenchGuard0:[1,5,2,3,4,5,2,5,'headset','scanner',1.094,0x5d398e],
    trenchGuard1:[0,1,0,5,0,3,3,2,'goggles','fingerless',1.125,0x25836e],
    trenchGuard2:[1,3,5,1,3,2,2,3,'cap','pouch',1.062,0xaa3e50],
    trenchGuard3:[0,4,3,2,1,2,3,4,'headband','fingerless',1.102,0x335e99],
    trenchGuard4:[1,4,1,4,1,3,3,3,'goggles','pouch',1.08,0xbb552a],
    trenchGuard5:[1,1,0,2,2,5,2,5,'headset','scanner',1.055,0x176b8c],
    trenchGuard6:[0,5,4,3,0,3,3,0,'cap','scanner',1.12,0x4c4196],
    trenchGuard7:[0,2,1,5,3,2,2,4,'goggles','fingerless',1.105,0xb33346],
    petal_nellie:[1,4,0,3,2,1,2,1,'none','pouch',1.071,0x217966],
    petal_kit:[0,1,5,4,1,5,2,5,'headband','scanner',1.114,0x703e91],
    petal_amari:[1,3,1,5,0,3,3,3,'cap','fingerless',1.108,0x248fad],
    petal_sylvie:[1,2,3,0,2,3,5,4,'none','pouch',1.037,0xd15581],
    petal_jiro:[0,4,1,2,0,2,2,2,'goggles','fingerless',1.127,0x983644],
    petal_maeve:[1,1,4,3,4,3,2,2,'headset','scanner',1.086,0x403972],
    petal_jonas:[0,3,0,1,2,1,4,1,'cap','pouch',1.123,0x1c655b],
    petal_isla:[1,3,3,2,0,5,2,4,'headband','fingerless',1.063,0xbc4163],
    petal_dev:[0,5,1,4,1,5,3,0,'goggles','scanner',1.115,0x264b70],
    petal_orla:[1,5,4,1,3,3,3,2,'headset','scanner',1.078,0x318f89],
    petal_hen:[1,4,5,5,4,1,5,5,'none','pouch',1.087,0x57407f],
    petal_finn:[0,1,4,2,3,3,2,3,'cap','fingerless',1.13,0x235076],
    petalGuard0:[1,1,2,3,2,3,3,3,'cap','scanner',1.084,0x2e6588],
    petalGuard1:[0,0,3,1,1,2,2,4,'headband','fingerless',1.128,0xb93459],
    petalGuard2:[1,5,5,4,4,5,2,3,'headset','scanner',1.072,0x5344a1],
    petalGuard3:[0,2,1,2,0,3,4,1,'cap','pouch',1.069,0xca553c],
    petalGuard4:[0,3,0,3,1,3,2,3,'cap','fingerless',1.094,0x196e92],
    petalGuard5:[1,4,3,1,2,1,2,1,'headband','pouch',1.055,0x227151],
    petalGuard6:[0,1,3,0,2,1,2,2,'goggles','scanner',1.132,0x277b82],
    petalGuard7:[1,3,1,5,0,2,2,4,'cap','fingerless',1.114,0x995939],
    petalGuard8:[1,1,3,2,1,3,2,3,'headset','scanner',1.092,0x3f669d],
    rift_inez:[1,3,3,4,1,3,3,3,'goggles','scanner',1.075,0x116778],
    rift_moss:[0,4,1,2,0,2,2,4,'headband','fingerless',1.131,0xd86128],
    rift_wren:[1,1,2,3,2,3,3,3,'cap','pouch',1.073,0x366a93],
    rift_ruy:[0,3,0,1,3,5,2,0,'headset','scanner',1.094,0x43315b],
    rift_lina:[1,5,1,4,4,2,2,4,'goggles','fingerless',1.052,0xc73931],
    rift_bram:[0,2,4,3,1,3,3,3,'headset','scanner',1.084,0x7b352f],
    rift_ida:[1,1,3,0,2,5,2,0,'cap','pouch',1.132,0x29504a],
    rift_nell:[1,4,5,5,2,3,3,3,'cap','fingerless',1.111,0xe8372a],
    rift_hal:[0,3,3,3,4,3,3,2,'headband','fingerless',1.087,0x394058],
    rift_roza:[1,1,5,1,3,5,5,5,'headset','scanner',1.049,0x3b5980],
    rift_cal:[0,4,4,3,0,2,2,2,'cap','pouch',1.136,0x242c4a],
    riftGuard8:[1,2,4,0,2,3,2,4,'cap','fingerless',1.09,0xc65727],
    riftGuard0:[0,5,2,3,4,5,2,5,'headset','scanner',1.094,0x2f6853],
    riftGuard1:[1,1,0,5,0,3,3,2,'goggles','fingerless',1.125,0xaa2d3e],
    riftGuard2:[0,3,5,1,3,2,2,3,'cap','pouch',1.062,0x5a4868],
    riftGuard3:[1,4,3,2,1,2,3,4,'headband','fingerless',1.102,0x4b3284],
    riftGuard4:[1,4,1,4,1,3,3,3,'goggles','pouch',1.08,0xb85328],
    riftGuard5:[1,1,0,2,2,5,2,5,'headset','scanner',1.055,0x236385],
    riftGuard6:[1,5,4,3,0,3,3,0,'cap','scanner',1.12,0x277f69],
    riftGuard7:[0,2,1,5,3,2,2,4,'goggles','fingerless',1.105,0x423266],
    isles_tavi:[1,2,2,4,1,3,5,2,'goggles','scarf',1.074,0x1863a3],
    isles_elle:[1,1,4,3,2,1,2,2,'cap','pouch',1.083,0x914ca6],
    isles_koa:[0,3,3,1,4,2,2,1,'headband','fingerless',1.126,0xb6452e],
    isles_niah:[1,3,5,2,1,1,3,3,'cap','pouch',1.043,0xce5064],
    isles_obi:[0,4,2,3,4,3,3,2,'goggles','scarf',1.105,0x297659],
    isles_ami:[1,2,4,0,1,3,3,2,'cap','pouch',1.056,0x27689c],
    isles_rue:[0,1,3,3,4,2,3,2,'headband','pouch',1.04,0x994184],
    isles_lynn:[1,1,5,4,3,1,2,2,'headset','scanner',1.096,0x226459],
    isles_nox:[0,3,1,1,2,1,2,2,'cap','pouch',1.119,0x503474],
    isles_iris:[1,2,2,0,3,2,5,1,'goggles','scanner',1.057,0x8d295f],
    isles_otto:[0,2,3,4,2,3,2,2,'headset','fingerless',1.13,0x32438c],
    isles_esme:[1,4,5,3,1,2,2,2,'cap','scarf',1.069,0x28598e],
    shoal_nia:[1,1,2,4,2,3,5,2,'goggles','pouch',1.067,0x257baa],
    shoal_bram:[0,4,4,1,4,1,2,2,'cap','fingerless',1.12,0xb45228],
    shoal_liv:[1,4,5,1,3,1,2,2,'headset','scarf',1.043,0xad3157],
    shoal_orin:[0,3,3,3,4,3,3,2,'headset','scanner',1.087,0x453e98],
    shoal_suki:[1,2,2,0,2,1,2,1,'headband','pouch',1.046,0x176580],
    shoal_pax:[0,2,3,1,1,1,3,2,'goggles','fingerless',1.091,0x944569],
    shoal_vera:[1,2,4,3,1,3,2,2,'headset','scarf',1.084,0x5c35ad],
    shoal_sol:[0,1,3,0,2,1,2,2,'cap','pouch',1.132,0x267a77],
    shoal_fin:[0,4,2,4,2,3,5,2,'cap','pouch',1.069,0x3158a6],
    shoalGuard0:[0,2,3,4,2,3,3,3,'headband','fingerless',1.119,0xb54738],
    shoalGuard1:[1,4,5,1,3,2,2,2,'headset','scanner',1.068,0x604884],
    shoalGuard2:[0,1,3,3,2,3,2,1,'cap','pouch',1.069,0xb45e21],
    shoalGuard3:[1,2,4,4,4,1,2,2,'cap','pouch',1.084,0x32609a],
    shoalGuard4:[1,1,2,0,2,1,2,2,'headband','fingerless',1.043,0x20845a],
    shoalGuard5:[0,4,3,2,2,1,2,2,'headset','scanner',1.096,0x314476],
    shoalGuard6:[1,1,3,1,0,3,4,2,'goggles','fingerless',1.081,0x318789],
    shoalGuard7:[1,2,2,1,3,3,2,2,'cap','pouch',1.107,0xa7447c],
    port_bea:[1,2,3,1,1,1,3,2,'goggles','pouch',1.076,0x267280],
    port_cato:[0,1,2,4,2,3,5,2,'goggles','pouch',1.096,0xa6332a],
    port_dell:[1,1,2,0,2,1,2,2,'cap','scarf',1.053,0x3458a0],
    port_mae:[1,4,4,1,4,4,1,3,'headband','pouch',1.035,0xb44464],
    port_nico:[0,0,3,4,2,3,2,2,'cap','scanner',1.019,0x328275],
    port_orin:[0,4,1,4,2,1,2,3,'headset','pouch',1.105,0x985836],
    port_reva:[1,2,4,3,1,3,2,2,'headset','fingerless',1.064,0x66319e],
    port_gus:[0,1,3,0,2,1,2,2,'goggles','pouch',1.132,0xc45220],
    port_lark:[1,3,2,4,2,3,5,2,'cap','pouch',1.067,0x275682],
    port_ves:[0,4,4,0,3,1,2,2,'cap','fingerless',1.151,0x202f51],
    strait_ada:[1,2,3,1,1,1,3,2,'cap','pouch',1.053,0x275496],
    strait_keel:[0,1,2,4,2,3,5,2,'goggles','pouch',1.109,0xb64228],
    strait_faye:[1,1,2,0,2,1,2,2,'cap','pouch',1.045,0x117e81],
    strait_will:[0,5,5,1,4,4,1,3,'headset','scanner',1.085,0x455c72],
    strait_pia:[1,0,3,4,2,3,2,2,'cap','scanner',1.114,0xab2e39],
    strait_hugo:[0,4,1,4,2,1,2,3,'goggles','pouch',1.085,0x89503c],
    strait_sera:[1,2,4,3,1,3,2,2,'headset','fingerless',1.064,0x3079a5],
    strait_otto:[0,1,3,0,2,1,2,2,'cap','pouch',1.132,0x256369],
    straitGuard0:[1,3,2,4,2,3,5,2,'cap','pouch',1.109,0x1d4b7b],
    straitGuard1:[0,3,4,1,3,2,2,2,'goggles','fingerless',1.146,0xb2402f],
    straitGuard2:[1,5,5,1,4,4,1,3,'headset','scanner',1.079,0x9343ac],
    straitGuard3:[0,2,4,4,4,1,2,2,'cap','pouch',1.08,0xd36321],
    straitGuard4:[0,1,2,0,2,1,2,2,'cap','pouch',1.105,0x353871],
    straitGuard5:[1,4,3,2,2,1,2,2,'cap','scanner',1.051,0x126b5f],
    straitGuard6:[0,1,3,1,0,3,4,2,'goggles','fingerless',1.081,0x2084aa],
    heart_paz:[0,1,2,4,2,1,2,2,'cap','pouch',1.077,0x127392],
    heart_lio:[0,1,3,1,0,3,4,2,'cap','fingerless',1.061,0x157843],
    heart_yara:[1,0,3,4,2,3,2,2,'goggles','scanner',1.108,0x2946ad],
    heart_renn:[1,2,3,2,1,1,3,2,'none','pouch',1.024,0x953687],
    heart_kiri:[1,5,5,1,4,4,1,3,'headset','scanner',1.083,0x118372],
    heart_teo:[0,3,4,1,3,2,2,2,'cap','fingerless',1.124,0xa24e29],
    heart_marn:[0,2,4,4,4,1,2,2,'goggles','pouch',1.099,0x125b69],
    heart_jess:[1,3,2,4,2,3,5,2,'goggles','pouch',1.108,0x554491],
    heart_orin:[0,4,1,4,2,1,2,3,'headset','pouch',1.095,0x723978],
    heart_vael:[1,2,4,3,1,3,2,2,'none','fingerless',1.132,0x184f75],
    heart_nell:[1,4,3,1,2,1,2,2,'goggles','scanner',1.068,0xc4552b],
    heart_iris:[1,5,5,1,4,4,1,3,'headset','scanner',1.062,0xbf3871],
    fenDiver:[1,4,3,2,2,1,2,2,'goggles','scanner',1.033,0x274879],
    fenPorter:[0,5,2,4,2,3,1,2,'cap','pouch',1.044,0xb83746],
    marsh_lumi:[1,2,3,2,1,1,3,2,'headset','pouch',1.049,0xba3865],
    marsh_nell:[1,3,2,4,2,3,5,2,'none','pouch',1.036,0x496aac],
    marsh_finn:[0,1,2,0,2,1,2,2,'cap','pouch',1.067,0x1b8784],
    marsh_bea:[1,5,5,1,4,4,1,3,'cap','scanner',1.092,0x9752b9],
    marsh_luz:[1,0,3,4,2,3,2,2,'goggles','scanner',1.101,0xe56134],
    marsh_taro:[0,4,1,4,2,1,2,3,'headset','pouch',1.095,0x723978],
    marsh_maia:[1,2,4,3,1,3,2,2,'none','fingerless',1.128,0x116975],
    marshGuard0:[0,1,3,1,0,3,4,2,'cap','fingerless',1.08,0x107a60],
    marshGuard1:[1,3,2,4,2,3,5,2,'cap','pouch',1.109,0x1d4b7b],
    marshGuard2:[0,3,4,1,3,2,2,2,'goggles','fingerless',1.146,0x586887],
    marshGuard3:[1,5,5,1,4,4,1,3,'headset','scanner',1.079,0x92397f],
    marshGuard4:[0,2,4,4,4,1,2,2,'goggles','pouch',1.08,0xc34625],
    marshGuard5:[0,1,2,0,2,1,2,2,'cap','pouch',1.105,0x304b83],
    marshGuard6:[1,4,3,2,2,1,2,2,'cap','scanner',1.051,0x057761],
    iron_iona:[1,2,4,3,1,3,2,2,'goggles','fingerless',1.118,0xb44723],
    railFlint:[0,3,4,1,3,2,2,2,'goggles','fingerless',1.146,0x586887],
    rail_wren:[1,2,3,2,1,1,3,2,'headset','pouch',1.061,0x5c3980],
    rail_ivo:[0,1,2,0,2,1,2,2,'cap','pouch',1.104,0x1d4b7b],
    rail_pia:[1,3,2,4,2,3,5,2,'goggles','scanner',1.035,0xd34334],
    rail_orin:[0,1,3,1,0,3,4,2,'none','fingerless',1.09,0xd48126],
    rail_jin:[0,4,1,4,2,1,2,3,'cap','pouch',1.05,0x1f7772],
    rail_rosa:[1,5,5,1,4,4,1,3,'cap','scanner',1.062,0x2a3980],
    rail_zed:[0,2,4,4,4,1,2,2,'goggles','fingerless',1.08,0xa73528],
    rail_uma:[1,0,3,4,2,3,2,2,'headset','scanner',1.097,0x70245e],
    iron_baker:[0,5,2,4,2,3,1,2,'cap','pouch',1.044,0xf49b3c],
    iron_clerk:[1,4,3,2,2,1,2,2,'cap','pouch',1.033,0x167372],
    runGuard0:[1,2,5,3,1,5,2,2,'headset','scanner',1.078,0x62378f],
    runGuard1:[0,1,2,1,0,1,4,2,'cap','pouch',1.018,0xe7602b],
    runGuard2:[0,2,1,4,2,3,2,2,'none','none',1.091,0x1289b9],
    runGuard3:[1,5,3,1,2,2,3,1,'headband','pouch',1.038,0x37944b],
    runGuard4:[0,4,3,2,3,1,0,3,'goggles','scanner',1.087,0xd94533],
    runGuard5:[1,0,3,4,1,3,0,1,'none','fingerless',1.086,0xd79230],
    run_ada:[1,3,3,4,0,3,5,3,'cap','pouch',1.023,0xc82c47],
    run_hugo:[0,1,5,1,0,2,2,1,'headband','fingerless',1.113,0xaf5026],
    run_mei:[1,4,4,2,1,4,3,3,'goggles','scanner',1.038,0x0e8e98],
    run_kit:[1,1,3,0,3,0,5,1,'cap','pouch',.973,0x414fbb],
    run_otto:[0,0,1,3,0,2,0,3,'cap','fingerless',1.105,0x204d6c],
    run_tess:[1,5,5,1,4,4,1,3,'none','scanner',1.104,0x73263b]
  };
  const skyCast={
    sky_sora:[1,2,1,3,1,3,2,2,'none','fingerless',1.098,0x1e448b],
    airPip:[0,3,2,3,0,3,2,2,'cap','pouch',.942,0x2395ab],
    sky_nia:[1,1,3,4,3,0,1,3,'cap','pouch',1.02,0xb53251],
    sky_sol:[0,5,2,5,4,2,3,5,'headband','fingerless',1.013,0xf78a25],
    sky_reed:[0,1,4,2,1,4,0,2,'goggles','scanner',1.068,0x247291],
    sky_ora:[1,0,3,1,0,5,5,5,'goggles','fingerless',1.044,0x7d43bc],
    sky_finn:[0,3,5,4,2,3,3,0,'headset','pouch',1.08,0x4666a4],
    sky_bea:[1,2,3,3,3,2,3,3,'headset','scanner',.998,0xe35b21],
    sky_lark:[0,2,0,1,3,3,0,1,'goggles','pouch',1.019,0x0e9382],
    sky_vale:[1,5,4,4,5,3,2,1,'none','fingerless',1.09,0x674869],
    sky_medic:[1,1,1,3,2,2,3,1,'cap','scanner',1.032,0xf7eed5],
    sky_merchant:[0,0,3,3,1,0,0,1,'cap','pouch',1.008,0x3d9575],
    sky_dockhand:[0,1,2,1,0,4,5,3,'headband','fingerless',1.053,0xc36543],
    sky_pilot:[1,2,1,5,2,3,4,0,'goggles','pouch',.994,0x1a7896]
  };
  const cloudCast={
    cloudTavi:[0,2,1,3,1,3,0,1,'cap','pouch',.966,0xffa24b],
    cloudZee:[1,3,3,2,3,4,0,2,'goggles','fingerless',1.042,0xda3655],
    cloudOrris:[0,1,4,4,3,5,2,2,'none','scanner',1.107,0x375593],
    cloudVeda:[1,5,1,5,2,2,3,0,'headset','scanner',1.053,0x168e9f],
    cloudBryn:[1,3,4,3,4,3,0,3,'none','fingerless',1.108,0x284475],
    cloudRival0:[0,0,3,3,1,2,2,2,'goggles','fingerless',1.063,0xe8662c],
    cloudRival1:[1,3,5,1,3,5,5,5,'headset','scanner',1.039,0x7d42b9],
    cloudRival2:[0,2,2,1,1,1,1,3,'cap','pouch',1.027,0x229b86],
    cloudRival3:[0,1,5,2,3,3,3,0,'none','none',1.074,0x3584ca],
    cloudRival4:[1,5,0,3,2,0,2,1,'headband','pouch',1.023,0x53a040]
  };
  const auroraCast={
    eira:[1,3,5,1,3,3,3,3,'none','scanner',1.06,0x296eaa],
    pippa:[1,5,2,1,1,2,0,2,'none','pouch',.872,0xdb6a39],
    frost_liv:[1,3,3,3,1,3,0,3,'headband','fingerless',.993,0x22a3ab],
    frost_bo:[0,2,1,2,1,1,1,1,'none','pouch',1.073,0x337456],
    frost_jem:[0,0,0,3,1,4,2,4,'goggles','fingerless',1.08,0xea8530],
    frost_nellie:[1,5,1,3,3,2,2,2,'cap','scanner',1.037,0xa14351],
    frost_sion:[0,0,1,2,2,3,2,3,'none','fingerless',1.066,0x1f567f],
    frost_inga:[1,1,4,1,3,5,5,5,'headset','scanner',1.076,0x613c8f],
    polarClinic:[1,3,2,3,1,0,3,3,'cap','scanner',1.064,0xe6faff],
    polarVendor:[0,0,3,2,2,1,2,3,'none','pouch',1.068,0xc65734],
    polarWest:[1,4,4,1,2,3,1,3,'none','fingerless',.98,0x2089ad],
    polarEast:[0,2,0,2,1,1,3,1,'cap','scanner',1.1,0x38777d],
    ghostRiven:[0,0,4,2,1,2,2,2,'none','fingerless',1.08,0x343149],
    ghostTali:[1,5,3,1,2,2,3,3,'none','fingerless',1.015,0xe95155],
    ghostWes:[0,0,3,2,1,1,1,3,'goggles','fingerless',1.02,0x239363],
    ghostMask:[1,0,5,2,3,5,5,5,'none','fingerless',1.068,0x6945ba],
    ghostFen:[1,3,3,3,3,3,0,3,'headband','fingerless',1.031,0x21aab9],
    ghostMari:[1,3,5,1,1,3,3,3,'cap','fingerless',1.048,0x26babf],
    ghostKit:[0,0,3,3,1,2,2,1,'goggles','fingerless',.976,0xf57324],
    ghostOrin:[0,1,3,2,1,4,2,4,'none','fingerless',1.099,0xd48239],
    ghostVale:[1,2,4,1,3,3,5,3,'none','fingerless',1.05,0x239f97],
    auroraRival0:[1,3,5,1,1,3,0,0,'cap','fingerless',1.06,0x26babf],
    auroraRival1:[0,0,3,3,1,2,2,2,'none','fingerless',1.07,0xf57324],
    auroraRival2:[1,3,5,1,3,5,5,5,'headset','scanner',1.028,0x7849b6],
    auroraRival3:[0,0,3,2,1,1,1,1,'cap','fingerless',1,0x239363],
    auroraRival4:[1,1,5,1,1,3,3,3,'none','fingerless',1.025,0x26babf]
  };
  const localHair={vaultRival1:0xf17032,vaultRival4:0xe9ce98,vaultRival5:0x8dd9c7,vaultRival6:0x4a2131,vaultRival7:0xb792e8,vaultRival11:0xffc376,dawn_lux:0xb1d5f7,dawn_kip:0x503338,dawn_raine:0x9da9dd,dawn_sol:0x57548a,dawn_ness:0xde7853,ascentGuard0:0xa94833,ascentGuard1:0x343357,ascentGuard4:0x765e47,ascentGuard7:0x78c8d5,ascentGuard9:0xc74372,spring_suki:0x5dd6ce,spring_jem:0xf4a551,spring_enid:0x434258,spring_teo:0xf17945,spring_bea:0x472341,spring_kip:0x87cda4,spring_faye:0x915452,spring_lark:0xa8b5da,spring_seth:0xe57780,spring_ash:0xf2dbbe,bell_esme:0x5dd6ce,bell_toby:0xf4a551,bell_rafe:0x434258,bell_gwen:0xf17945,bell_vera:0x472341,bell_jade:0x87cda4,bell_otto:0x915452,bell_zed:0xa8b5da,bell_fil:0xc56852,bell_lux:0xf2dbbe,quiet_faye:0xe26041,quiet_fern:0x783e42,quiet_brock:0x5bddc9,quiet_nia:0xaccbe3,quiet_cam:0xa998e1,quiet_elio:0xccc4de,quiet_ada:0x543059,quiet_basil:0x633d2d,trench_ada:0xfb793f,trench_beck:0x523244,trench_joss:0x37d8cb,trench_ren:0x463451,trench_vera:0xd591d9,trench_sol:0xe0dbd7,trench_tama:0x9fb3df,trench_orin:0x55344b,trench_lu:0x5560a6,trenchGuard0:0xa26ede,trenchGuard2:0x394467,trenchGuard5:0xef654a,petal_nellie:0x592c3d,petal_kit:0x30365b,petal_sylvie:0xc36274,petal_maeve:0xbfbbea,petal_jonas:0x765347,petal_isla:0x631f49,petal_dev:0x374654,petal_orla:0x88eed5,petal_hen:0x8163a6,petal_finn:0xabbfcf,petalGuard2:0x5d52b5,petalGuard8:0xd96a56,rift_inez:0x503932,rift_moss:0x523244,rift_ruy:0xd68e5e,rift_lina:0x463451,rift_bram:0x512c3d,rift_ida:0xe0dbd7,rift_nell:0x9fb3df,rift_hal:0x55344b,rift_roza:0x5560a6,riftGuard0:0xa26ede,riftGuard2:0x394467,riftGuard5:0xef654a,isles_tavi:0xe26041,isles_elle:0x783e42,isles_rue:0x5bddc9,isles_esme:0xaccbe3,isles_nox:0xa998e1,isles_otto:0xccc4de,isles_iris:0x543059,isles_lynn:0x633d2d,shoal_nia:0x4c324d,shoal_liv:0xf4b642,shoal_orin:0x55344b,shoal_pax:0xe9674d,shoal_vera:0xd591d9,shoal_suki:0x81beff,shoal_sol:0xe0dbd7,shoalGuard4:0x993454,port_bea:0x4c324d,port_cato:0xd88334,port_dell:0xac2f4a,port_gus:0x444585,port_reva:0xc2d0fa,port_ves:0xd7c3be,strait_faye:0xee6939,strait_pia:0x753445,strait_hugo:0xbfb598,strait_keel:0x394463,strait_otto:0xdac0a6,strait_sera:0xc9e5ff,heart_yara:0x363061,heart_renn:0xe45a28,heart_iris:0x11485a,heart_vael:0x302e4e,heart_teo:0xe5d6bd,heart_orin:0x8a625a,heart_kiri:0x602346,marsh_nell:0x613659,marsh_lumi:0xea922e,marsh_maia:0x173841,marshGuard2:0xbfc7ca,marsh_taro:0x442842,iron_iona:0x93452c,rail_wren:0xd97b29,railFlint:0xbfc7ca,rail_rosa:0x673529,rail_uma:0x343547,run_ada:0xffb331,run_hugo:0x782f1d,run_mei:0x372843,run_kit:0xea6226,run_otto:0x774333,run_tess:0x392539,runGuard5:0xc5ceea,runGuard0:0xb47feb,sky_sora:0x713738,airPip:0xf6a446,sky_nia:0x893651,sky_bea:0x41335b,sky_vale:0xcbdbee,sky_ora:0x7a438b,sky_lark:0x19253b,cloudZee:0xf6b73b,cloudVeda:0x38255b,cloudTavi:0x84283d,cloudBryn:0x82a4bf,cloudOrris:0xfae8d2,eira:0xace8ff,pippa:0xe78551,frost_liv:0x71417c,frost_inga:0xbca5ff,frost_bo:0xba7051,polarVendor:0x813d32,ghostTali:0xe98657,ghostFen:0xc96547,ghostMari:0x376ed3,ghostOrin:0xeb945a,ghostVale:0xc2bdef,auroraRival0:0x376ed3,auroraRival2:0x9454cf,auroraRival4:0x376ed3,juno:0x184471,lineChief:0x3260b8,spire_nia:0xc75053,spire_lux:0x9454cf,spire_asha:0xc0653b,spire_ren:0xa2eaff,stormMedic:0xc3475d,copperRival1:0x376ed3,copperRival3:0x9454cf,copperStation:0x74312e,copperEngineer:0x254c7c,copperKite:0xb55236,copperPip:0xdc573e,copperSola:0x9f59e0,terra:0xeabb69,nursery:0x944131,hollow_tess:0xed674b,hollow_uma:0xcbb2eb,hollow_elio:0x2b68b9,hollow_nora:0x963522,hollow_aldan:0x51362a,hollowMedic:0x147671,fernRival0:0x9454cf,fernRival2:0x376ed3,fernWren:0xbb5734,fernDell:0x913b3b,fernGuide:0x24527a,fernLyle:0xe57549,fernHazel:0xbab0e8,fernSyl:0x3973d0,fernArlo:0xbc5a2e,cinder:0xdb3927,fall_nix:0xb45335,fall_mae:0x376ed3,fall_iris:0xb9abed,fallKeeper:0x246385,fallLumi:0xe76539,fall_holt:0xa64c29,cutRival1:0x9454cf,cutMina:0x4c2940,cutScout:0x88b6d9,cutPip:0x9e3030,moon_aya:0x376ed3,moon_lux:0xb9abed,moonNurse:0xb9abed,moonResidentA:0xb65034,stepsRival2:0x9454cf,tidePip:0x9454cf,brineJoss:0x8650bc,brineWren:0x3e71c6,tideMae:0x3970bc};
  const localEyes={ghostTali:0x2d816c,ghostFen:0x377894,ghostMari:0xff896b,ghostVale:0x367597,auroraRival0:0xff896b,auroraRival2:aqua,auroraRival4:0xff896b,juno:0x40abde,spire_ren:aqua,spire_lux:gold,lineChief:0xff896b,copperRival1:0xff896b,copperRival3:aqua,copperPax:gold,copperKeeper:gold,copperSola:aqua,terra:0x419f45,hollow_aldan:aqua,fernRival0:aqua,fernRival2:0xff896b,fernSyl:0xff896b,cinder:0xef8629,fall_mae:0xff896b,fall_holt:gold,fallKeeper:aqua,cutRival1:aqua,cutRival2:0xed8b27,moon_aya:0xff896b,moon_sol:0xffbd3e,stepsRival2:aqua,stepsDiver:0x2cb8bd,tidePip:aqua,brineJoss:aqua,brineWren:0xff896b,tideMae:0xff896b};
  const capPaint={vaultRival0:0x2b8678,vaultRival6:0xffce5d,vaultRival11:0xe9eef1,dawn_kip:0xffaa39,dawn_ness:0x35437e,ascentGuard2:0xba3928,ascentGuard3:0xfff4cd,ascentGuard6:0xffb934,ascentGuard9:0x373552,spring_jem:0xbb392e,spring_remi:0x226555,spring_oona:0xf4cb77,spring_lark:0x422942,spring_june:0x202640,bell_toby:0xbb392e,bell_milo:0x226555,bell_ines:0xf4cb77,bell_zed:0x422942,bell_quin:0x202640,quiet_fern:0xf6eaeb,quiet_ness:0xffe5c8,quiet_rory:0x2198bc,quiet_cam:0x2e2350,quiet_nia:0x194276,trench_mira:0xff6a70,trench_sol:0x215648,trench_tama:0xfff5cd,trenchGuard2:0xe34f61,trenchGuard6:0x555ba1,petal_amari:0xffe1aa,petal_jonas:0x23775f,petal_finn:0x21384e,petalGuard0:0xfff2cc,petalGuard3:0xea6456,petalGuard4:0xe9e3ec,petalGuard7:0xffaa3b,rift_cal:0x242c4a,riftGuard8:0xffc645,rift_wren:0xee5238,rift_ida:0x27473a,rift_nell:0xffa52a,riftGuard2:0xe34f61,riftGuard6:0x555ba1,isles_elle:0xf6eaeb,isles_niah:0xffe5c8,isles_ami:0x2198bc,isles_nox:0x2e2350,isles_esme:0x194276,shoal_bram:0xf8d4ab,shoal_sol:0x2b685c,shoal_fin:0xe1b04f,shoalGuard3:0xfff7e1,shoalGuard2:0xfaa445,shoalGuard7:0xab3d69,port_dell:0xffeac8,port_lark:0x375d9c,port_nico:0xf0a82c,port_ves:0xfff6db,strait_faye:0xfccb53,strait_pia:0xffffd5,strait_ada:0x315593,strait_otto:0x144a56,straitGuard0:0xfff8dd,straitGuard3:0xea5731,straitGuard4:0xfff9db,straitGuard5:0x2c954a,heart_paz:0xfbf5c4,heart_lio:0xebbb37,heart_teo:0x754933,fenPorter:0x195563,marsh_finn:0x136652,marsh_bea:0xfbf18c,marshGuard0:0x17424c,marshGuard1:0xffffde,marshGuard5:0xf6efd3,marshGuard6:0x228458,rail_ivo:0x142c49,rail_jin:0x1c625a,rail_rosa:0x212754,iron_baker:0xffefd7,iron_clerk:0x4b2533,run_ada:0xc82638,run_kit:0x112d84,run_otto:0x122349,runGuard1:0xa32f26,airPip:0xdc3448,sky_nia:0x9d293c,sky_medic:0xf1faf5,sky_merchant:0x15907a,cloudTavi:0xb52343,cloudRival2:0x196252,polarClinic:white,frost_nellie:0x562f43,polarEast:0x2c4d6f,ghostMari:0xf0faff,auroraRival0:0x20467b,auroraRival3:0xe97521,stormMedic:white,spire_din:0xea8526,spire_otto:0x1a3659,finch:0x214795,copperRival0:0xe97521,copperKeeper:0x1f594f,copperPip:0xcb2747,hollow_lev:0x404935,hollowResidentA:0x44b299,fernHazel:0x126552,fallRook:0x224772,fallResidentA:0xd1842c,cutPip:0xf7b322,cutTarn:0x268079,stepsIvo:0xe97825,fishMarketHost:0xe97825,vendorHal:0xe97825,brineNel:0xef8030};
  // Each resident is keyed by the same identity as the original chart.
  const residents={
    ...coastal,...reefCast,...fallCast,...fernCast,...hollowCast,...copperCast,...stormCast,...auroraCast,...cloudCast,...skyCast,...foundryCast,
    cutRival0:[0,0,3,3,1,2,2,2,'none','fingerless',1.07,0xf57324],
    cutRival1:[1,3,5,1,3,5,5,5,'headset','scanner',1.028,0x7849b6],
    cutRival2:[0,1,4,2,0,1,2,1,'headband','pouch',1.02,0x255885],
    cutPip:[0,2,3,1,1,2,3,4,'cap','pouch',.954,0xbd482a],
    cutMina:[1,4,1,3,3,1,2,1,'goggles','scanner',1.047,0x177979],
    cutTarn:[0,4,3,3,1,3,3,3,'cap','scarf',1.038,0x238b7b],
    cutMiner:[1,3,0,2,2,4,1,2,'none','fingerless',.99,0xcb5329],
    cutStoker:[0,0,1,4,1,2,1,2,'goggles','fingerless',1.11,0xab442a],
    cutScout:[1,1,4,1,2,4,2,3,'headset','scarf',1.035,0x397553],
    stepsRae:[1,4,3,2,2,4,4,4,'none','pouch',.925,0xe34958],
    stepsDiver:[1,1,4,1,3,3,3,3,'goggles','fingerless',1.014,0x199fa3],
    stepsIvo:[0,1,0,3,0,1,1,1,'cap','pouch',.984,0x29845e],
    stepsLen:[0,3,0,3,0,4,0,0,'goggles','fingerless',1.074,0xb05826],
    stepsSurfer:[0,0,3,2,1,1,2,0,'headband','none',1.024,0x19a773],
    stepsTess:[1,3,0,4,3,0,0,3,'headset','scarf',1.03,0x167f93],
    stepsRival1:[0,0,3,3,1,2,2,2,'none','fingerless',1.07,0xf57324],
    stepsRival2:[1,3,5,1,3,5,5,5,'headset','scanner',1.028,0x7849b6],
    roadRival:[0,0,3,2,1,1,1,1,'cap','fingerless',1,0x239363],
    roadRival1:[1,3,5,1,1,3,0,0,'none','fingerless',1.06,0x26babf],
    pierFlo:[1,5,4,3,3,0,3,4,'none','scarf',.96,0x4b83be],
    pierJoss:[1,3,3,2,2,4,2,2,'goggles','pouch',.99,0xdf4744],
    pierRen:[0,1,0,3,0,1,0,1,'cap','pouch',1.04,0x168769],
    pierAngler:[1,3,5,1,3,5,5,5,'headband','fingerless',1.01,0x7840b6],
    lyra:[1,3,0,1,2,3,2,2,'goggles','fingerless',1.07,0xeff0fb],
    riven:[0,0,4,2,1,2,2,2,'none','fingerless',1.08,0x343149],
    marina:[1,3,5,0,3,0,3,3,'none','scarf',1.08,0x24507f],
    merchant:[0,1,3,3,0,1,1,1,'headband','pouch',.93,0x249667],
    neighbour:[1,1,3,1,2,4,4,4,'none','scarf',.95,0xd84f8d],
    guide:[1,4,0,3,2,1,1,0,'cap','scanner',.98,0x168b7f],
    sailor:[0,2,4,3,3,0,0,1,'cap','none',1.02,0x527db3],
    nurse:[1,5,3,1,2,3,3,3,'none','none',.98,0xffeeed],
    lightkeeper:[0,1,4,4,3,4,1,4,'cap','scarf',1.05,0xe89017],
    postmaster:[1,4,1,5,0,2,2,2,'cap','pouch',1.02,0xcd3f4a],
    baker:[1,1,0,2,1,4,4,3,'none','pouch',.97,0xf88036],
    curator:[0,4,1,2,0,5,1,5,'none','none',1.02,0x584077],
    quayKit:[0,3,1,2,3,0,1,0,'headband','pouch',.95,0x416297],
    quayBo:[1,4,0,4,2,1,4,1,'cap','none',.99,0x338354],
    quayMia:[1,0,5,1,4,5,5,5,'headset','scanner',.83,0x9266be],
    quayTom:[0,1,0,3,0,4,1,1,'goggles','pouch',1.03,0xad6028],
    quayAda:[1,3,0,4,3,0,2,3,'headband','pouch',.93,0x337ca6],
    quayLin:[0,0,3,3,1,1,1,0,'none','scarf',.9,0x248657],
    quayFin:[0,5,2,2,0,4,1,4,'none','pouch',.99,0xc4564c],
    quayEve:[1,2,5,1,1,3,0,3,'headband','gloves',1.01,0x3facba]
  };
  const aliases={rivenSky:'riven',rivenReef:'riven',keeper:'marina',stepsRival0:'roadRival1',lab:'lyra',arena:'riven',shop:'merchant',home:'neighbour',clinic:'nurse',lighthouse:'lightkeeper',postoffice:'postmaster',cafe:'baker',museum:'curator',anvil:'quayTom',nova:'quayMia',sora:'quayAda',rowan:'quayLin',mira:'quayEve'};
  // The route shares its 2D skin names with several city residents, but has its
  // own cast. Keep equipment on the animated joints, using the chart kind as ID.
  function pierKit(role,head,body,limbs){
    const brass=0xe89328,steel=0xb9d3e3,blue=0x1b3962,red=0xf04742;
    function grip(arm,bend,out){
      const hand=limbs[1],prop=bone(hand.wrist,0,-.228,-.008);
      // Cancel the rest pose so the pail and fishing line hang vertically.
      hand.arm.rotation.order='ZXY';
      prop.rotation.set(-arm-bend,0,-out);
      hand.grip={arm,bend,out};
      return prop
    }
    if(role==='fernRival0'||role==='fernRival1'){
      // Both travellers have picked up a pair of leaves at this crossing.
      spike(body,0xbdda48,-.18,.356,-.259,-.133,.479,-.261,.047);
      spike(body,0x49cf83,-.18,.356,-.259,-.296,.416,-.268,.048);
      oval(body,gold,-.18,.342,-.269,.033,.033,.024);
      role=role==='fernRival0'?'cutRival1':'cutRival2'
    }
    if(Object.hasOwn(foundryCast,role))return runKit(role,head,body,grip);
    if(Object.hasOwn(cloudCast,role)||Object.hasOwn(skyCast,role))return flightKit(role,head,body,grip);
    if(Object.hasOwn(auroraCast,role))return auroraKit(role,head,body,grip,limbs);
    if(Object.hasOwn(stormCast,role))return stormKit(role,head,body,grip);
    if(Object.hasOwn(copperCast,role)){
      copperKit(role,head,body,grip);
      if(!role.startsWith('copperRival'))return;
      role=['roadRival','roadRival1','stepsRival1','stepsRival2'][Number(role.slice(-1))]
    }
    if(Object.hasOwn(hollowCast,role))return hollowKit(role,head,body,grip);
    if(Object.hasOwn(fernCast,role))return fernKit(role,head,body,grip);
    if(Object.hasOwn(fallCast,role))return fallKit(role,head,body,grip);
    // Flint and Nova wear the same kit on both sides of the reef.
    if(role==='cutRival0')role='stepsRival1';
    if(role==='cutRival1')role='stepsRival2';
    if(role==='cutMina'||role==='cutMiner'||role==='cutStoker'){
      const color=role==='cutMina'?0xf6f8ee:role==='cutMiner'?0xffbd2f:0xbd4329;
      oval(head,color,0,.227,.012,.429,.241,.428);
      oval(head,color,0,.167,-.05,.454,.049,.475);
      box(head,ink,0,.219,-.422,.159,.135,.061);
      oval(head,0xffee86,0,.216,-.464,.059,.059,.026);
      for(const n of [-1,1]){
        box(body,0xffb62e,n*.148,.272,-.232,.078,.39,.056,-.09*n);
        box(body,0xffefd2,n*.146,.249,-.262,.081,.072,.022)
      }
      const tool=grip(.31,1.24,.31);
      if(role==='cutMina'){
        box(tool,blue,0,.04,-.079,.29,.363,.064);box(tool,aqua,0,.054,-.113,.232,.268,.021);
        for(let i=0;i<3;i++)box(tool,blue,-.02,.14-i*.07,-.13,.131,.023,.013)
      }else{
        rod(tool,0x6d3d28,0,-.22,0,0,.4,0,.037);
        if(role==='cutMiner'){
          for(const n of [-1,1])rod(tool,steel,0,.373,0,n*.295,.265,0,.075,.009)
        }else box(tool,steel,0,.352,0,.37,.21,.171)
      }
      return
    }
    if(role==='cutRival2'||role==='cutTarn'){
      box(body,0x773d24,0,.249,-.268,.054,.627,.029,-.737);
      const mail=grip(.36,1.27,.24);
      box(mail,0xffedb9,0,0,0,.34,.234,.056);
      for(const n of [-1,1])box(mail,brass,n*.087,.055,-.03,.19,.014,.013,.55*n);
      oval(mail,red,0,-.009,-.04,.052,.054,.029);return
    }
    if(role==='cutPip'||role==='cutScout'){
      const kit=grip(.31,1.32,.29);
      if(role==='cutPip'){
        box(kit,blue,0,-.079,0,.181,.293,.181);box(kit,0xffd64c,0,-.065,0,.192,.167,.192);
        ring(kit,brass,0,.104,0,.075,.015)
      }else for(const n of [-1,1]){
        rod(kit,ink,.076*n,.064,-.147,.076*n,.064,.098,.073,.042);
        oval(kit,0x77f6ff,.076*n,.064,-.156,.056,.056,.011)
      }
      return
    }
    if(Object.hasOwn(reefCast,role)){
      moonKit(role,head,body,grip);
      if(role!=='moon_aya')return
    }
    if(role==='stepsRae'){
      // Rose scallop with seven fluted ribs, like the shells in her garden.
      const p=grip(.31,1.29,.343);
      for(let i=-3;i<=3;i++){
        const a=i*.342,x=.23*sin(a),y=.23*cos(a);
        rod(p,i%2?0xed6788:0xff9b92,0,.01,-.057,x,y+.041,-.032,.016,.049,7);
        oval(p,white,x,y+.045,-.033,.043,.043,.041)
      }
      oval(p,0xffc9df,0,.121,-.122,.084,.084,.084);
      for(const s of [-1,1])oval(head,0xffcede,s*.29,-.126,-.135,.048,.052,.045)
    }else if(role==='stepsDiver'){
      // Oona's twin air tanks and breathing regulator.
      for(const s of [-1,1]){
        const x=s*.113;
        rod(body,steel,x,-.033,.338,x,.457,.338,.101);
        rod(body,blue,x,.085,.338,x,.202,.338,.108);
        rod(body,ink,x,.454,.339,s*.249,.461,-.061,.029);
        rod(body,ink,s*.249,.461,-.061,s*.076,.319,-.286,.032);
        rod(body,blue,x,.009,-.21,s*.184,.463,-.154,.043);
        rod(body,gold,x,.271,-.19,x,.35,-.185,.06)
      }
      rod(body,blue,0,.309,-.24,0,.309,-.311,.102);
      ring(body,aqua,0,.309,-.308,.072,.013)
    }else if(role==='stepsIvo'){
      coastKit('brineNel',head,body,grip);
      for(let i=0;i<2;i++){
        const y=.237+i*.139;
        rod(body,white,-.286,y,.362,.285,y,.362,.065);
        rod(body,red,-.03,y,.362,.031,y,.362,.071)
      }
      ring(head,gold,-.123,-.033,-.344,.086,.014)
    }else if(role==='stepsLen'){
      const p=grip(.348,.961,.462);
      rod(p,0x884832,0,-.221,0,0,.292,0,.042);
      rod(p,steel,0,.205,0,0,.309,0,.051);
      for(const s of [-1,1]){
        rod(p,blue,0,.305,0,s*.154,.37,0,.044);
        spike(p,steel,s*.148,.347,0,s*.164,.492,0,.055);
        box(body,gold,s*.155,.305,-.191,.125,.336,.143);
        box(body,white,s*.155,.356,-.267,.122,.069,.033)
      }
      for(let i=0;i<3;i++)ring(body,brass,0,.221,.288+i*.044,.205,.032)
    }else if(role==='stepsSurfer'){
      const p=grip(.113,.206,.508);
      oval(p,blue,.083,.166,0,.238,.863,.067);
      oval(p,0x4deed9,.083,.166,-.024,.211,.833,.071);
      box(p,white,.083,.192,-.092,.046,1.264,.014);
      for(let i=-1;i<=1;i++)box(p,i?0xf2494f:gold,.083,.398+i*.082,-.098,.339,.059,.019,.317);
      spike(p,blue,.084,-.298,.033,.083,-.5,.229,.081)
    }else if(role==='stepsTess'){
      for(const s of [-1,1]){
        oval(body,white,s*.226,.417,0,.135,.057,.144);
        for(let i=0;i<2;i++)box(body,gold,s*.083,.251-i*.048,-.289,.119-i*.035,.031,.018,.247*s)
      }
      rod(head,ink,.348,-.053,-.051,.161,-.159,-.297,.017);
      oval(head,blue,.143,-.16,-.303,.041,.031,.037)
    }else if(role==='stepsRival1'){
      for(const s of [-1,1]){
        oval(body,0x6a3144,s*.226,.412,0,.156,.117,.15);
        spike(body,gold,s*.232,.401,-.082,s*.364,.564,-.079,.071);
        box(body,white,s*.086,.354,-.259,.055,.207,.023,-s*.805);
        box(head,red,s*.258,-.098,-.223,.062,.017,.019,s*.439)
      }
      box(body,gold,0,.232,-.266,.11,.11,.031,PI/4);
      box(body,red,0,.237,-.289,.061,.061,.027,PI/4)
    }else if(role==='stepsRival2'){
      for(const s of [-1,1]){
        oval(body,0x492765,.197*s,.416,.022,.159,.086,.174);
        box(body,aqua,.174*s,.413,-.124,.061,.061,.027,PI/4);
        box(head,aqua,s*.292,-.145,-.079,.047,.072,.033,PI/4)
      }
      const p=grip(.391,1.115,.278);
      box(p,ink,-.04,.045,-.073,.351,.264,.045);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        box(p,i===j?aqua:0x836abb,-.04+.097*i,.045+.068*j,-.102,.083,.056,.014)
    }else if(Object.hasOwn(coastal,role)){
      coastKit(role,head,body,grip);
      if(role!=='fisher')return
    }
    if(role==='roadRival'){
      // Scouting pack, rolled blanket, compass and striped trail cap.
      rod(head,0x20834e,0,.122,0,0,.173,0,.375,.378,20);
      box(body,0x77452e,0,.22,.293,.377,.386,.208);
      box(body,0xb76634,0,.189,.397,.335,.202,.049);
      rod(body,0xeeb04c,-.25,.405,.328,.25,.405,.328,.083);
      for(const s of [-1,1]){
        const x=s*.13;
        rod(body,0x82402e,x-.021,.405,.328,x+.021,.405,.328,.09);
        rod(body,0x84452b,x,.466,-.125,0,.284,-.282,.017)
      }
      rod(body,blue,0,.27,-.255,0,.27,-.299,.094);
      ring(body,gold,0,.27,-.3,.086,.017);
      box(body,white,0,.27,-.312,.032,.127,.013,.42);
      box(body,red,-.013,.297,-.318,.035,.059,.012,.42)
    }else if(role==='roadRival1'||role==='pierFlo'){
      const captain=role==='roadRival1';
      rod(head,white,0,.135,0,0,.417,0,.348,captain?.415:.377,20);
      rod(head,blue,0,.12,0,0,.215,0,.369,.381,20);
      if(captain){
        oval(head,gold,0,.116,-.271,.353,.032,.243);
        oval(head,blue,0,.132,-.276,.348,.036,.24);
        rod(head,gold,0,.204,0,0,.225,0,.385,.388,20);
        oval(head,white,0,.394,0,.413,.075,.411);
        box(head,blue,0,.32,-.397,.149,.149,.04,PI/4);
        box(head,gold,0,.32,-.423,.078,.078,.021,PI/4);
        for(const s of [-1,1]){
          oval(body,blue,.231*s,.415,0,.144,.082,.163);
          oval(body,gold,.233*s,.44,0,.134,.068,.148);
          box(body,white,.103*s,.394,-.24,.082,.239,.043,-.62*s)
        }
        box(body,red,0,.31,-.273,.093,.093,.022,PI/4)
      }else{
        // Flo carries the catch in an enamel pail.
        const p=grip(.19,.19,.4);
        for(const s of [-1,1])rod(p,steel,0,0,0,.174*s,-.194,0,.016);
        rod(p,0xe95a29,0,-.456,0,0,-.197,0,.14,.181);
        rod(p,white,0,-.231,0,0,-.192,0,.185);
        rod(p,blue,0,-.192,0,0,-.188,0,.167);
        oval(p,0x3bbcc1,0,-.197,0,.07,.076,.142);
        for(const s of [-1,1])spike(p,0x0389a3,0,-.154,.048,.085*s,-.069,.087,.041);
        oval(p,ink,.046,-.173,-.103,.015,.015,.016)
      }
    }else if(role==='pierJoss'){
      const p=grip(.27,1.26,.41);
      box(p,steel,0,.113,0,.078,.57,.06);
      box(p,blue,0,.027,0,.084,.327,.07);
      box(p,gold,0,.181,0,.09,.059,.075);
      ring(p,steel,0,-.191,0,.056,.025);
      for(const s of [-1,1]){
        rod(p,steel,0,.353,0,s*.104,.433,0,.052,.053,6);
        rod(p,steel,s*.104,.424,0,s*.105,.551,0,.052,.04,6)
      }
    }else if(role==='pierRen'){
      // Twin brass field glasses on a leather lanyard.
      oval(head,0xe97521,0,.12,.008,.451,.031,.437);
      rod(head,blue,0,.14,0,0,.187,0,.376,.382,20);
      box(body,ink,0,.272,-.313,.239,.08,.079);
      for(const s of [-1,1]){
        const x=s*.105;
        rod(body,0x713d23,s*.146,.488,-.109,x,.284,-.32,.02);
        rod(body,blue,x,.384,-.292,x,.131,-.33,.052,.096);
        rod(body,brass,x,.214,-.319,x,.149,-.331,.095,.103);
        rod(body,aqua,x,.137,-.33,x,.124,-.333,.073);
        rod(body,ink,x,.398,-.289,x,.361,-.293,.062)
      }
    }else if(role==='pierAngler'||role==='fisher'||role==='moon_aya'){
      // Nori's rod curves under tension above a suspended two-tone bobber.
      const p=grip(.29,1.24,.39);
      rod(p,0x723331,-.045,-.246,.081,.051,.231,-.083,.042,.035);
      rod(p,brass,.046,.184,-.066,.059,.261,-.094,.046);
      rod(p,blue,.056,.25,-.09,.226,.921,-.378,.032,.023);
      rod(p,gold,.219,.899,-.368,.236,.966,-.398,.034);
      rod(p,blue,.234,.954,-.394,.34,1.208,-.566,.024,.014);
      rod(p,white,.34,1.208,-.566,.34,.469,-.566,.007,.007,5);
      rod(p,ink,.34,.64,-.566,.34,.368,-.566,.012);
      oval(p,white,.34,.467,-.566,.061,.08,.061);
      oval(p,red,.34,.526,-.566,.063,.065,.063);
      rod(p,gold,.032,.106,-.037,.123,.106,-.037,.087);
      rod(p,ink,.122,.106,-.037,.143,.106,-.037,.056)
    }
  }
  function coastKit(role,h,b,grip){
    const brass=0xcf7b25,navy=0x162f57,red=0xee4742,teal=0x158887,orange=0xff751c,
      iron=0x56718d,steel=0xc3dfed,leather=0x7f3825,silver=0xc8d3e4,sides=[-1,1];
    function hat(c,band,brim=false){
      rod(h,c,0,.122,0,0,.418,0,.373,.326,20);
      rod(h,band,0,.119,0,0,.197,0,.381,.373,20);
      if(brim)oval(h,c,0,.119,0,.46,.031,.44);
    }
    function apron(c){
      box(b,c,0,.146,-.277,.33,.445,.04);
      for(const s of sides)rod(b,c,s*.109,.317,-.275,s*.149,.463,-.119,.033);
      box(b,shade(c,.68),0,.068,-.309,.249,.126,.026)
    }
    function lenses(c){
      for(const s of sides)ring(h,c,s*.123,-.034,-.338,.089,.012);
      box(h,c,0,-.026,-.342,.073,.018,.016)
    }
    function emblem(p,c,x,y,z,r){
      box(p,c,x,y,z,r,.318*r,.018);
      box(p,c,x,y,z,.318*r,r,.019)
    }
    function fish(p,c,x,y,z,size){
      oval(p,c,x,y,z,size,.45*size,.305*size);
      for(const s of sides)spike(p,c,x-.74*size,y,z,x-1.31*size,y+s*.46*size,z,.32*size);
      oval(p,ink,x+.51*size,y+.07*size,z-size*.25,.016,.016,.015)
    }
    function bell(p,x,y,z,r){
      rod(p,brass,x,y,z,x,y+.19,z,r,.46*r);
      rod(p,gold,x,y-.019,z,x,y+.023,z,r*1.18,r*.95);
      oval(p,gold,x,y+.173,z,.58*r,.058,.58*r);
      oval(p,brass,x,y-.044,z,.048,.047,.047)
    }
    function reel(c){
      const p=grip(.34,1.24,.46);
      rod(p,leather,0,-.155,0,0,.356,0,.027);
      rod(p,c,0,.114,0,0,.277,0,.104);
      for(let i=0;i<2;i++)rod(p,white,0,.076+i*.198,0,0,.118+i*.198,0,.124);
      return p
    }
    function beard(c){
      oval(h,c,0,-.225,-.155,.214,.125,.12);
      for(const s of sides)box(h,c,s*.097,-.147,-.267,.173,.047,.049,-.27*s)
    }
    if(role==='captain'){
      hat(white,navy);beard(silver);
      oval(h,navy,0,.126,-.252,.34,.032,.26);
      ring(h,brass,0,.318,-.358,.034,.014);
      box(h,brass,0,.248,-.371,.024,.094,.022);
      box(h,brass,0,.235,-.372,.114,.024,.021);
      for(const s of sides){
        oval(b,gold,s*.242,.444,0,.147,.053,.143);
        for(let i=0;i<3;i++)oval(b,gold,s*.069,.166+i*.102,-.26,.024,.025,.017)
      }
    }else if(role==='tidePip'){
      const p=reel(red);
      for(const s of sides)spike(p,red,.085,.221,-.057,.157+s*.049,-.082,-.042,.046);
      box(b,white,0,.284,-.268,.146,.146,.031,PI/4);
      box(b,red,0,.284,-.289,.092,.092,.033,PI/4)
    }else if(role==='tideDot'||role==='fishMarketHost'){
      if(role==='tideDot')hat(gold,leather,true);else apron(0x1a5669);
      const p=grip(.289,.298,.43);
      ring(p,leather,0,-.148,0,.16,.019);
      rod(p,brass,0,-.362,0,0,-.153,0,.154,.205);
      rod(p,leather,0,-.192,0,0,-.151,0,.212);
      fish(p,role==='tideDot'?0x36bbb7:0xff8366,0,-.119,0,.171)
    }else if(role==='tideMae'){
      const p=reel(0xffad4a);
      rod(p,brass,.064,.19,.028,.185,.415,.043,.012);
      fish(b,white,0,.27,-.294,.092)
    }else if(role==='tideRen'){
      for(const s of sides){
        const x=s*.115;
        rod(b,gold,x,.005,.323,x,.436,.323,.103);
        rod(b,ink,x,.115,.323,x,.179,.323,.11);
        rod(b,ink,x,.415,.305,x*2,.44,-.131,.027);
        rod(b,ink,x*2,.44,-.131,x,.258,-.27,.031)
      }
      rod(b,navy,0,.269,-.263,0,.269,-.309,.114);
      ring(b,aqua,0,.269,-.311,.068,.014)
    }else if(role==='tideJo'){
      const p=grip(.237,.41,.392);
      ring(p,red,0,-.206,-.055,.22,.063);
      for(const s of sides){
        box(p,white,.222*s,-.206,-.055,.13,.088,.13);
        box(p,white,0,-.206+.22*s,-.055,.089,.13,.13)
      }
      box(b,red,0,.291,-.264,.178,.178,.021);
      emblem(b,white,0,.291,-.281,.131)
    }else if(role==='tideTia'){
      lenses(ink);
      for(const s of sides)box(b,gold,s*.091,.234,-.267,.159,.049,.025,.23*s);
      box(b,white,0,.23,-.283,.074,.074,.026,PI/4)
    }else if(role==='surfClinicHost'||role==='medicFlo'){
      const pearl=role==='surfClinicHost';
      if(pearl){hat(white,teal);emblem(h,teal,0,.301,-.365,.154)}
      else {box(h,white,0,.134,-.379,.166,.169,.041);emblem(h,teal,0,.133,-.409,.122)}
      const p=grip(.192,.195,.427);
      ring(p,ink,0,-.06,0,.088,.019);
      box(p,pearl?teal:white,0,-.247,0,.36,.264,.139);
      emblem(p,pearl?white:teal,0,-.247,-.079,.175)
    }else if(role==='sailLoftHost'){
      apron(white);fish(b,gold,0,.229,-.317,.115);
      reel(0xbb3a30)
    }else if(role==='tideLabHost'){
      lenses(navy);
      const p=grip(.313,1.226,.351);
      rod(p,steel,0,.053,0,0,.273,0,.053);
      rod(p,teal,0,.063,0,0,.2,0,.116,.048);
      rod(p,aqua,0,.193,0,0,.223,0,.055);
      rod(p,brass,0,.276,0,0,.331,0,.065);
      oval(p,white,-.042,.124,-.069,.016,.029,.018)
    }else if(role==='lifeboatHost'){
      hat(orange,white,true);
      for(const s of sides){
        const x=s*.157;
        box(b,orange,x,.282,-.189,.161,.408,.177);
        box(b,white,x,.306,-.289,.157,.085,.028);
        box(b,navy,x,.153,-.288,.159,.039,.029)
      }
    }else if(role==='stormTowerHost'||role==='brineLux'){
      const keeper=role==='stormTowerHost',p=grip(.218,.391,.463);
      ring(p,brass,0,-.092,0,.098,.016);
      rod(p,keeper?navy:brass,0,-.206,0,0,-.132,0,.166,.064,8);
      rod(p,keeper?aqua:0xffca39,0,-.406,0,0,-.208,0,.124,.124,8);
      rod(p,ink,0,-.45,0,0,-.393,0,.141,.149,8);
      for(const s of sides)rod(p,brass,s*.092,-.406,-.093,s*.092,-.205,-.093,.015);
      if(keeper){
        oval(b,navy,0,.42,.184,.327,.116,.135);
        box(b,aqua,0,.342,-.268,.093,.093,.034,PI/4)
      }else apron(0x842e48)
    }else if(role==='coastResidentA'){
      const p=grip(.43,.98,.377);
      rod(p,brass,0,0,.149,0,.102,-.31,.046,.098);
      rod(p,navy,0,.094,-.281,0,.105,-.349,.105);
      rod(p,aqua,0,.106,-.35,0,.111,-.36,.081)
    }else if(role==='coastResidentB'||role==='brineNel'||role==='brineAda'){
      const archive=role==='brineAda',map=role==='brineNel',p=grip(.244,1.167,.32);
      if(archive)lenses(gold);
      if(!map)box(p,archive?0x7a3341:navy,-.035,.102,-.05,.304,.382,.086);
      box(p,white,-.035,.112,-.1,.267,.326,.029);
      if(archive){
        box(p,navy,-.035,.104,-.138,.302,.38,.059);
        box(p,gold,-.035,.117,-.171,.127,.127,.016,PI/4);
        box(p,red,.037,-.065,-.121,.036,.173,.017)
      }else if(map){
        for(const s of sides)rod(p,0xf4cf81,-.193,.112+s*.153,-.096,.126,.112+s*.153,-.096,.029);
        oval(p,teal,-.074,.153,-.119,.068,.084,.016);
        box(p,red,.017,.085,-.139,.026,.079,.016,PI/4);
        box(p,red,.017,.085,-.139,.026,.079,.016,-PI/4)
      }else for(let i=0;i<4;i++)box(p,navy,-.04,.02+i*.062,-.12,.191,.016,.011)
    }else if(role==='warden'){
      const p=grip(.356,1.202,.447);
      rod(p,leather,0,-.298,0,0,.417,0,.029);
      bell(p,0,.171,0,.117);
      oval(b,navy,0,.369,.191,.32,.213,.139);
      box(b,gold,0,.291,-.273,.103,.103,.036,PI/4)
    }else if(role==='fisher'){
      hat(0xe59b27,navy,true);beard(silver);
      ring(b,gold,0,.28,-.281,.071,.012);
      oval(b,0xf1d6fc,0,.28,-.288,.054,.059,.028)
    }else if(role==='brineOrla'){
      box(b,leather,0,.314,-.265,.058,.563,.037,-.802);
      box(b,leather,.143,.097,-.284,.235,.172,.072);
      const p=grip(.38,1.12,.374);
      box(p,white,0,.082,-.063,.279,.185,.045);
      for(const s of sides)box(p,brass,.068*s,.122,-.094,.161,.013,.016,s*.53);
      oval(p,red,0,.088,-.1,.034,.036,.016)
    }else if(role==='brineJoss'){
      apron(0xf4be67);fish(b,0x326fcc,0,.255,-.322,.109);
      const p=grip(.33,1.172,.329);
      rod(p,leather,0,-.098,0,0,.323,0,.028);
      rod(p,steel,0,.266,0,0,.335,0,.058);
      spike(p,0x3488ed,0,.323,0,.026,.459,0,.065)
    }else if(role==='brineRoz'){
      apron(leather);
      const p=grip(.291,1.107,.403);
      rod(p,iron,0,-.206,.061,0,.427,-.122,.022);
      oval(p,0xf383af,0,.445,-.123,.126,.138,.126);
      oval(p,white,-.05,.49,-.222,.029,.032,.019)
    }else if(role==='brineWren'){
      oval(b,white,0,.432,-.011,.302,.068,.262);
      const p=grip(.441,1.042,.264);
      for(const s of sides){
        box(p,navy,.088*s-.063,.119,-.034,.185,.228,.064,s*.146);
        box(p,white,.088*s-.063,.123,-.069,.166,.201,.026,s*.146);
        for(let i=0;i<3;i++)box(p,ink,.088*s-.063,.068+.044*i,-.089,.105,.011,.012,s*.146)
      }
    }else if(role==='brineLeo'){
      ring(h,brass,.122,-.035,-.338,.095,.019);
      ring(b,gold,0,.253,-.269,.079,.021);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        box(b,gold,.101*sin(a),.253+.101*cos(a),-.267,.033,.05,.027,-a)
      }
    }else if(role==='coveNix'){
      hat(white,navy);
      box(h,red,0,.297,-.358,.096,.096,.024,PI/4);
      for(const s of sides)box(b,white,.075*s,.373,-.265,.051,.218,.019,-s*.69);
      box(b,navy,0,.246,-.284,.084,.084,.036,PI/4)
    }else if(role==='host'){
      apron(white);
      const p=grip(.437,1.164,.304);
      rod(p,0x8c2743,0,.033,-.008,0,.174,-.008,.103,.203);
      rod(p,white,0,.152,-.008,0,.183,-.008,.211);
      rod(p,0xb25422,0,.183,-.008,0,.192,-.008,.177);
      for(const s of sides)oval(p,teal,.053*s,.198,-.067*s,.032,.027,.022)
    }else if(role==='smith'||role==='brineKit'){
      const smith=role==='smith';
      apron(smith?0x69342a:0x925025);
      if(smith)beard(0x743626);
      const p=grip(.261,1.204,.439);
      rod(p,leather,0,-.178,0,0,.364,0,.034);
      if(smith){
        box(p,iron,0,.315,0,.361,.147,.166);
        for(const s of sides)box(p,steel,.172*s,.315,0,.047,.161,.179);
        bell(b,0,.126,-.324,.072)
      }else{
        rod(p,brass,-.143,.296,0,.147,.296,0,.079);
        for(const s of sides)rod(p,leather,s*.085,.296,0,s*.134,.296,0,.086)
      }
    }else if(role==='vendorHal'){
      const p=grip(.358,1.139,.491);
      rod(p,brass,0,-.088,0,0,.375,0,.02);
      box(p,gold,0,.283,0,.409,.029,.034);
      for(const s of sides){
        rod(p,brass,s*.177,.287,0,s*.177,.069,0,.011);
        rod(p,gold,s*.177,.044,0,s*.177,.096,0,.042,.116)
      }
    }
  }
  // Reuse the same tools as the earlier harbours and attach new props
  // to the wrist bones, so walking, looking and turning stay articulated.
  function fallKit(role,h,b,grip){
    const steel=0xb7cad9,iron=0x374664,wood=0x76382c,orange=0xff701e,flame=0xffe878,red=0xe03835,teal=0x126675;
    function apron(c,edge){
      box(b,c,0,.131,-.253,.366,.547,.044);
      for(const s of [-1,1]){
        box(b,edge,s*.13,.394,-.247,.049,.169,.054,-s*.213);
        box(b,gold,s*.112,.332,-.286,.043,.043,.018,PI/4)
      }
      box(b,edge,0,.026,-.278,.27,.126,.04)
    }
    function hardHat(c){
      oval(h,c,0,.254,0,.424,.23,.416);
      oval(h,c,0,.173,-.038,.46,.053,.489);
      box(h,iron,0,.257,-.401,.187,.175,.088);
      oval(h,flame,0,.254,-.457,.067,.067,.03);
      box(h,white,0,.46,0,.078,.048,.361)
    }
    function flask(p,x,y,z,c){
      rod(p,c,x,y,z,x,y+.182,z,.081,.095,8);
      rod(p,c,x,y+.182,z,x,y+.215,z,.095,.041,8);
      rod(p,wood,x,y+.215,z,x,y+.258,z,.045);
      box(p,white,x,y+.1,z-.087,.085,.065,.012)
    }
    function flower(s,c){
      for(let n=0;n<5;n++){
        const a=n*PI*.4;
        oval(h,c,s*.316+.068*cos(a),.105+.068*sin(a),-.241,.057,.057,.048)
      }
      oval(h,gold,s*.316,.105,-.279,.045,.045,.04)
    }
    switch(role){
      case 'cinder':{
        // Warden's flame mantle, sun goggles, fur collar and red cheek mark.
        for(const s of [-1,1]){
          box(b,0x71243c,s*.198,.108,.206,.329,.867,.098,s*.14);
          box(b,gold,s*.319,.072,.189,.039,.78,.13,s*.164);
          oval(b,0x8f2927,s*.294,.414,.023,.183,.135,.231);
          for(let i=0;i<4;i++){
            const x=s*(.16+.069*i),y=.503-.022*i,z=-.122+.074*i;
            oval(b,white,x,y,z,.12,.097,.11);
            spike(b,0xffddab,x,y,z,x+.13*s,y-.118,z,.094)
          }
          spike(h,0xe74823,s*.253,.22,.08,s*.481,.312,.253,.132);
          box(b,orange,s*.109,.246,-.26,.037,.325,.035,s*.57)
        }
        oval(b,orange,0,.462,-.074,.283,.097,.244);
        spike(b,orange,0,.455,-.21,0,.241,-.275,.133);
        box(h,0x9b3632,-.159,-.115,-.273,.092,.019,.018,.81);
        box(h,0x9b3632,-.16,-.109,-.275,.053,.013,.019,-.681);
        break
      }
      case 'fall_nix':{
        const p=grip(.32,1.19,.356);
        rod(p,red,0,.052,0,0,.251,0,.104,.177);
        rod(p,white,0,.232,0,0,.266,0,.18);
        rod(p,orange,0,.265,0,0,.273,0,.149);
        for(let n=-1;n<2;n++)oval(p,n===0?white:0x45aa52,n*.066,.28,n*.043,.034,.023,.031);
        rod(p,wood,.074,.27,.046,.15,.47,.098,.018);
        box(b,teal,0,.237,.284,.512,.547,.192);
        box(b,gold,0,.257,.39,.515,.071,.027);
        box(b,white,0,.351,.394,.19,.119,.018);
        break
      }
      case 'fall_orin':{
        const p=grip(.237,.561,.54);
        rod(p,wood,0,-.301,0,0,.543,0,.037);
        box(p,iron,0,.51,0,.141,.156,.132);
        for(const s of [-1,1]){
          rod(p,steel,0,.501,0,0,.48,s*.243,.073,.047,6);
          spike(p,steel,0,.481,s*.243,0,.361,s*.406,.061)
        }
        box(b,wood,0,.23,.294,.46,.47,.242);
        for(let i=-1;i<=1;i++)spike(b,i?aqua:gold,i*.118,.395,.301,i*.213,.682,.411,.089);
        break
      }
      case 'fall_mae':{
        apron(iron,0x42c4c6);
        const p=grip(.364,1.246,.394);
        rod(p,steel,0,-.099,.238,0,.248,-.434,.026);
        rod(p,ink,0,.214,-.369,0,.284,-.497,.044);
        oval(p,orange,0,.314,-.561,.135,.144,.149);
        oval(p,flame,.01,.343,-.65,.09,.103,.081);
        break
      }
      case 'fall_holt':{
        hardHat(gold);
        for(const s of [-1,1])box(b,flame,s*.129,.242,-.239,.065,.397,.063,-s*.16);
        const p=grip(.317,1.107,.4);
        box(p,iron,0,.104,0,.21,.246,.254);
        rod(p,gold,0,.135,.135,0,.135,-.228,.134);
        for(let n=0;n<4;n++)rod(p,n%2?iron:steel,0,.135,-.222-.095*n,0,.135,-.331-.095*n,.128-.027*n,.081-.027*n,7);
        break
      }
      case 'fall_iris':{
        oval(h,teal,0,.163,.02,.506,.05,.511);
        rod(h,teal,0,.171,.02,0,.491,.02,.419,.281);
        rod(h,gold,0,.208,.02,0,.26,.02,.414,.394);
        spike(h,white,-.318,.253,-.105,-.438,.631,.053,.072);
        for(const s of [-1,1]){
          rod(b,wood,s*.17,.442,-.233,s*.071,.193,-.314,.019);
          rod(b,ink,s*.081,.211,-.294,s*.081,.06,-.365,.061,.077);
          rod(b,aqua,s*.081,.06,-.365,s*.081,.051,-.369,.061)
        }
        break
      }
      case 'fallRook':{
        apron(0x233654,steel);
        const p=grip(.215,.631,.493);
        box(p,iron,0,.108,0,.11,.664,.076);
        box(p,steel,0,.216,-.047,.064,.367,.022);
        for(const s of [-1,1]){
          box(p,steel,s*.089,.476,0,.105,.257,.11,-.701*s);
          box(p,steel,s*.145,.623,0,.091,.15,.11,.203*s)
        }
        box(h,gold,0,.27,-.39,.135,.119,.055,PI/4);
        break
      }
      case 'fallLumi':{
        flower(-1,0xff92ae);
        apron(0x9b3056,0xffbf8a);
        const p=grip(.206,1.328,.54);
        ring(p,gold,0,-.089,0,.104,.017);
        for(const y of [-.194,-.481])rod(p,wood,0,y,0,0,y-.052,0,.157,.144,6);
        rod(p,aqua,0,-.237,0,0,-.37,0,.111,.153,6);
        rod(p,0x24b1dd,0,-.369,0,0,-.482,0,.153,.106,6);
        for(const s of [-1,1])box(p,gold,s*.124,-.351,0,.028,.31,.076);
        box(p,white,0,-.348,-.137,.105,.105,.018,PI/4);
        break
      }
      case 'fallKeeper':{
        const p=grip(.079,.345,.514);
        rod(p,wood,0,-.536,0,0,1.084,0,.036);
        rod(p,gold,0,.972,0,0,1.126,0,.061);
        ring(p,gold,0,1.271,0,.19,.028);
        for(const s of [-1,1]){
          spike(p,orange,0,1.271,0,0,1.271+s*.147,0,.096);
          box(b,0x21375a,s*.157,.202,.22,.365,.92,.076,s*.146);
          box(b,gold,s*.132,.26,-.242,.057,.46,.046,s*.453);
          spike(h,gold,s*.23,.192,-.177,s*.331,.51,-.035,.076)
        }
        box(b,aqua,0,.163,-.283,.104,.104,.026,PI/4);
        break
      }
      case 'lodgeHost':{
        apron(white,0xdf7b41);flower(1,white);
        const p=grip(.22,1.196,.491);
        ring(p,wood,0,-.052,0,.131,.018);
        oval(p,teal,0,-.247,0,.197,.146,.16);
        rod(p,gold,0,-.157,0,0,-.108,0,.156,.108);
        rod(p,teal,-.112,-.246,0,-.284,-.104,0,.078,.042);
        break
      }
      case 'fallSmith':{
        apron(wood,0xc47e44);
        const p=grip(.208,.547,.503);
        rod(p,wood,0,-.212,0,0,.451,0,.044);
        box(p,iron,0,.445,0,.196,.19,.444);
        for(const s of [-1,1])box(p,steel,0,.445,s*.217,.206,.212,.058);
        box(p,gold,0,.45,0,.224,.192,.129);
        break
      }
      case 'fallMedic':
        for(const c of [h,b]){
          const y=c===h?.251:.24,z=c===h?-.397:-.261;
          box(c,white,0,y,z,.236,.178,.043);
          for(const a of [0,PI/2])box(c,red,0,y,z-.027,.128,.05,.017,a)
        }
        break;
      case 'fallVendor':{
        const p=grip(.287,1.32,.389);
        box(p,wood,0,.075,0,.374,.086,.23);
        for(const s of [-1,1])flask(p,s*.095,.106,0,s<0?aqua:red);
        break
      }
      case 'fallResidentA':
        box(b,wood,0,.186,.289,.499,.517,.23);
        rod(b,0xe09f49,-.317,.429,.294,.317,.429,.294,.096);
        for(const s of [-1,1])rod(b,iron,s*.172,.429,.294,s*.218,.429,.294,.102);
        break;
      case 'fallResidentB':
        hardHat(0xea5829);apron(0x263758,gold);
        break
    }
  }
  // Keep the mask on the head joint and the harness on the torso. Both
  // are baked into the existing meshes for the resident divers.
  function diveGear(h,b,band,tank){
    const hose=0x172e48,metal=0xc7dfed,seal=0x142039;
    for(const k of [-1,1]){
      const x=k*.137;
      rod(b,tank,x,-.006,.364,x,.489,.364,.123);
      rod(b,metal,x,.489,.364,x,.556,.364,.121,.066);
      rod(b,seal,x,.556,.364,x,.605,.364,.043);
      rod(b,band,x,.603,.364,x,.633,.364,.071);
      for(const y of [.033,.373])rod(b,hose,x,y,.364,x,y+.069,.364,.13);
      rod(b,aqua,x,.392,.364,x,.416,.364,.133);
      box(b,band,x,.223,.489,.059,.179,.018);
      rod(b,hose,x,.55,.364,k*.254,.495,-.018,.038);
      rod(b,band,k*.254,.495,-.018,k*.166,.382,-.229,.033);
      // Twin low-profile regulator hoses leave the eyes unobstructed.
      rod(h,hose,k*.063,-.157,-.355,k*.251,-.209,-.278,.029);
      rod(h,hose,k*.251,-.209,-.278,k*.32,-.092,-.031,.029);
      rod(h,band,k*.206,-.197,-.296,k*.253,-.21,-.278,.036)
    }
    box(b,hose,0,.208,.393,.283,.401,.15);
    rod(h,seal,0,-.163,-.263,0,-.163,-.377,.1,.092);
    rod(h,band,0,-.163,-.378,0,-.163,-.399,.075);
    rod(h,hose,0,-.163,-.4,0,-.163,-.413,.056);
    for(let j=-1;j<=1;j++)box(h,aqua,j*.027,-.163,-.414,.011,.061-.019*Math.abs(j),.008)
  }
  function trenchKit(role,h,b,grip){
    const guard=role.startsWith('trenchGuard'),n=guard?Number(role.slice(-1)):-1;
    const band=guard?[0xddaaff,0x95ffae,0xff947a,0x91dfff,0xffc745,0x6afaff,0xe3a1ff,0xff7668][n]:
      role==='trench_mira'?0xff586e:role==='trench_lu'?0xa1f4ff:gold;
    const metal=0xbad8e7,navy=0x122449;
    diveGear(h,b,band,guard?0x477194:0x829fbc);
    const p=grip(.513,.924,.14);
    if(guard){
      // Crest, shoulder stripes and a colour-coded illuminated signal wand.
      for(const k of [-1,1])box(b,band,k*.209,.426,-.022,.134,.055,.266);
      box(b,band,0,.32,-.27,.113,.113,.034,PI/4);
      box(b,white,0,.32,-.294,.058,.058,.017,PI/4);
      rod(p,navy,0,-.299,.071,0,.455,-.109,.044);
      rod(p,band,0,.29,-.071,0,.653,-.157,.063,.084);
      rod(p,white,0,.32,-.116,0,.616,-.193,.048);
      rod(p,navy,0,.625,-.152,0,.704,-.17,.101,.088);
      oval(p,band,0,.728,-.176,.061,.07,.061)
    }else if(role==='trench_ada'){
      rod(p,navy,0,.013,0,0,.142,-.044,.048);
      rod(p,gold,0,.193,.038,0,.193,-.099,.165);
      rod(p,white,0,.193,-.099,0,.193,-.112,.131);
      box(p,0xbc213d,.029,.224,-.117,.024,.134,.011,-.672)
    }else if(role==='trench_beck'||role==='trench_ren'){
      const salvage=role==='trench_beck',y=salvage?.82:.498;
      rod(p,navy,0,-.327,.068,0,y,-.165,.039);
      if(salvage){
        rod(p,metal,0,y,-.165,-.178,y+.088,-.2,.036);
        spike(p,metal,-.178,y+.088,-.2,-.285,y-.081,-.175,.058)
      }else{
        rod(p,metal,0,.095,-.024,0,y,-.165,.054);
        for(const k of [-1,1]){
          rod(p,metal,0,y,-.165,k*.102,y+.069,-.169,.06);
          rod(p,metal,k*.102,y+.069,-.169,k*.102,y+.19,-.188,.046)
        }
      }
    }else if(role==='trench_mira'){
      ring(p,navy,0,.013,-.043,.113,.027);
      box(p,white,0,-.19,-.05,.406,.297,.182);
      for(const k of [-1,1])box(p,band,k*.154,-.191,-.049,.034,.302,.19);
      box(p,band,0,-.19,-.156,.139,.139,.03,PI/4);
      box(p,white,0,-.19,-.178,.066,.066,.024,PI/4)
    }else if(role==='trench_vera'){
      // A living coral cutting in a sample cradle.
      rod(p,gold,0,-.049,0,0,.066,0,.133,.161);
      for(let j=-1;j<=1;j++){
        rod(p,0xff587a,0,.041,0,j*.139,.302-j*j*.079,0,.037);
        oval(p,0xffcfaa,j*.139,.305-j*j*.079,0,.047,.057,.048)
      }
    }else if(role==='trench_sol'){
      box(p,navy,0,.086,0,.354,.445,.075);
      box(p,0xa5fffe,0,.086,-.05,.301,.38,.033);
      for(let j=-1;j<=1;j++)box(p,0x2d63a1,.005,.082+j*.102,-.072,.208,.019,.017,j*.267);
      oval(p,0xde423d,.074,.1,-.091,.046,.043,.029)
    }else if(role==='trench_tama'||role==='trench_joss'){
      if(role==='trench_tama'){
        for(const k of [-1,1])box(b,gold,k*.23,.452,-.034,.133,.074,.234);
        rod(h,navy,0,.148,0,0,.23,0,.385,.375,16);
        box(h,gold,0,.224,-.385,.123,.123,.034,PI/4)
      }
      ring(p,gold,0,.128,-.079,.177,.026);
      for(let j=0;j<3;j++)box(p,white,0,.128,-.077,.025,.465,.036,j*PI/3);
      oval(p,navy,0,.129,-.086,.065,.065,.056)
    }else if(role==='trench_orin'){
      rod(p,navy,0,-.035,0,0,.196,-.056,.043);
      rod(p,gold,0,-.218,.027,0,-.031,0,.196,.081);
      rod(p,0xd57225,0,-.241,.031,0,-.191,.027,.212,.197);
      oval(p,navy,0,-.262,.03,.066,.075,.062)
    }else if(role==='trench_lu'){
      rod(p,navy,0,-.19,.045,0,.162,-.035,.037);
      box(p,metal,0,.163,-.045,.246,.044,.052);
      for(const k of [-1,1]){
        rod(p,metal,k*.095,.168,-.044,k*.095,.556,-.104,.026);
        rod(p,aqua,k*.095,.484,-.092,k*.095,.602,-.114,.033)
      }
    }
  }
  function runKit(role,h,b,grip){
    const brass=0xf3a139,leather=0x7f412b,navy=0x183055,steel=0x829bb3,red=0xdb383b;
    for(const i of [-1,1]){
     box(b,leather,i*.173,.241,-.22,.064,.41,.062);
     box(b,brass,i*.173,.27,-.259,.071,.055,.028)
    }
    if(role.startsWith('vaultRival')){
      const n=+role.slice(10),p=grip(.51,.897,.138),silver=0xe5fbff;
      for(const i of [-1,1])for(let j=0;j<2;j++)box(b,brass,.115*i,.401-j*.073,-.259,.205,.038,.045,.304*i);
      oval(b,0x55fede,0,.315,-.276,.054,.076,.031);
      if(n===3)diveGear(h,b,brass,steel);
      for(const i of [-1,1])if(n>=8||n===4){
       box(b,n===11?silver:steel,i*.252,.406,-.034,.162,.114,.368);
       box(b,brass,i*.254,.452,-.034,.168,.046,.379)
      }
      if(n===0||n===8||n===9){
       for(let j=0;j<3;j++)ring(p,n===9?brass:n===0?0xe29452:steel,0,-.09,-.053+.032*j,.206,.034);
       if(n===9)oval(p,0x55fede,0,-.09,-.046,.166,.166,.044)
      }else if(n===1||n===10){
       rod(p,leather,0,-.283,.033,0,.438,-.143,.043);
       box(p,steel,0,.427,-.147,.41,.188,.18);box(p,brass,0,.425,-.14,.108,.206,.197)
      }else if(n===2||n===7){
       box(p,n===7?navy:leather,0,.075,-.08,.417,.52,.141);box(p,silver,0,.065,-.155,.32,.42,.028);
       for(let i=0;i<4;i++)box(p,navy,-.012,.193-i*.082,-.179,.219,.021,.018)
      }else if(n===5||n===6||n===11){
       for(let i=0;i<4;i++)rod(p,i%2?navy:brass,0,.084,-.164*i,0,.084,-.16*(i+1),.074+.012*i);
       oval(p,0x98fafa,0,.084,-.655,.105,.105,.023)
      }else{
       box(p,navy,0,.007,-.065,.266,.416,.204);
       box(p,brass,0,.003,-.179,.198,.347,.052);box(p,0x56ffee,0,.015,-.216,.133,.244,.026)
      }
      return
    }
    if(role.startsWith('spring_')){
      const job=role.slice(7),petal=0xff8eae,ivory=0xfff5cd,sea=0x28638e;
      const p=grip(.531,.941,.152);
      for(const k of [-1,1])oval(b,petal,.048*k,.299,-.259,.055,.067,.043);
      oval(b,ivory,0,.351,-.267,.036,.061,.044);
      if(job==='jem')diveGear(h,b,brass,steel);
      else if(['bea','kip','enid','ash'].includes(job)){
        const book=job==='enid'||job==='ash';
        box(p,book?sea:ivory,0,.084,-.111,.46,.322,.076);
        if(book)box(p,ivory,.224,.086,-.113,.019,.294,.052);
        for(const k of [-1,1])rod(p,book?ivory:leather,k*.218,.225,-.151,0,.049,-.151,.009);
        rod(p,red,0,.049,-.15,0,.049,-.188,.059)
      }else if(['suki','oona','june'].includes(job)){
        const c=job==='suki'?petal:job==='oona'?aqua:ivory;
        rod(p,brass,0,.134,0,0,-.146,0,.033);
        oval(p,c,0,-.262,0,.184,.212,.184);
        for(const y of [-.465,-.105])rod(p,brass,0,y,0,0,y+.043,0,.146);
        for(const k of [-1,1])rod(p,brass,k*.13,-.076,0,k*.13,-.44,0,.012)
      }else if(job==='remi'||job==='seth'){
        rod(p,leather,0,-.418,.154,0,.469,-.18,.044);
        oval(p,job==='remi'?sea:brass,0,.583,-.21,.122,.242,.055)
      }else if(job==='lark'||job==='dara'){
        rod(p,brass,0,-.258,.143,0,.47,-.209,.045);
        for(let i=0;i<4;i++)oval(p,navy,0,.056+i*.067,-.053-i*.032,.02,.019,.021);
        if(job==='dara')oval(p,steel,0,.471,-.22,.114,.137,.112)
      }else if(job==='bo'){
        rod(p,brass,0,-.318,.083,0,.292,-.112,.039);
        for(const v of [-.277,-.167])box(p,brass,.053,v,.064,.162,.053,.065);
        rod(p,brass,0,.284,-.08,0,.284,-.14,.14);
        rod(p,navy,0,.284,-.14,0,.284,-.156,.079)
      }else{
        rod(p,leather,0,-.24,.063,0,.184,-.038,.037);
        rod(p,brass,0,.271,-.038,0,.271,-.099,.193);
        rod(p,job==='faye'?petal:aqua,0,.271,-.099,0,.271,-.117,.149);
        oval(p,ivory,.043,.339,-.12,.052,.034,.012)
      }
      return
    }
    if(role.startsWith('bell_')){
      const job=role.slice(5),coal=0x232336,sun=0xffed9d,ivory=0xffefd8;
      const p=grip(.531,.941,.152);
      // Bell Court insignia on each apron, with the tools held on the arm joint.
      box(b,brass,0,.296,-.262,.128,.116,.039);
      box(b,sun,0,.222,-.261,.184,.031,.044);
      oval(b,brass,0,.193,-.256,.03,.026,.034);
      if(job==='gwen')diveGear(h,b,0xffb441,steel);
      if(job==='esme'){
        rod(p,brass,0,-.318,.083,0,.292,-.112,.039);
        for(const v of [-.277,-.167])box(p,brass,.053,v,.064,.162,.053,.065);
        rod(p,brass,0,.284,-.08,0,.284,-.14,.14);
        rod(p,navy,0,.284,-.14,0,.284,-.156,.079)
      }else if(job==='toby'||job==='ines'){
        const crate=job==='toby';
        box(p,crate?leather:0x973945,0,-.097,0,.391,.47,crate?.401:.107);
        if(!crate)box(p,ivory,.194,-.11,0,.021,.384,.066);
        for(const k of [-1,1])box(p,brass,0,-.099+.169*k,0,.412,.044,crate?.418:.127)
      }else if(job==='rafe'||job==='otis'){
        rod(p,leather,0,-.254,.081,0,.446,-.14,.044);
        box(p,job==='rafe'?steel:coal,0,.433,-.133,.421,.2,.181);
        box(p,brass,0,.436,-.133,.099,.223,.199)
      }else if(job==='milo'){
        box(p,ivory,0,.087,-.102,.456,.321,.079);
        for(const k of [-1,1])rod(p,leather,k*.221,.237,-.147,0,.047,-.147,.009);
        rod(p,red,0,.047,-.146,0,.047,-.184,.057)
      }else if(job==='vera'){
        rod(p,0xef4d43,0,-.11,-.06,0,.346,-.06,.127);
        for(const y of [-.097,.318])rod(p,brass,0,y,-.06,0,y+.046,-.06,.167);
        rod(p,red,.117,.117,-.06,.147,-.332,-.159,.015)
      }else if(job==='otto'){
        oval(p,0xd2683c,0,.15,-.084,.205,.223,.202);
        rod(p,leather,0,.257,-.084,0,.417,-.084,.085,.122);
        rod(p,ivory,0,.389,-.084,0,.424,-.084,.137)
      }else if(job==='zed'||job==='fil'||job==='lux'){
        const enamel=job==='lux'?0x46ecf5:job==='fil'?0xe6493f:0xffbc28;
        rod(p,coal,0,.051,0,0,-.114,0,.039);
        rod(p,brass,0,-.35,0,0,-.095,0,.207,.069);
        rod(p,enamel,0,-.317,0,0,-.271,0,.195,.165);
        oval(p,coal,0,-.377,0,.057,.067,.057)
      }else if(job==='dell'){
        rod(p,steel,0,-.26,.087,0,.263,-.069,.036);
        for(const k of [-1,1]){
          rod(p,steel,0,.247,-.064,.093*k,.31,-.074,.037);
          rod(p,ivory,.093*k,.31,-.074,.093*k,.697,-.19,.031)
        }
      }else if(job==='quin'){
        rod(p,coal,0,-.147,0,0,-.147,-.1,.351);
        rod(p,brass,0,-.147,-.1,0,-.147,-.15,.284);
        rod(p,red,0,-.147,-.15,0,-.147,-.172,.229);
        box(p,sun,0,-.147,-.183,.17,.17,.035,PI/4)
      }else{
        rod(p,navy,0,-.183,.09,0,.257,-.12,.069);
        rod(p,steel,0,.233,-.113,0,.32,-.24,.081);
        oval(p,job==='rae'?sun:aqua,0,.335,-.263,.076,.071,.083)
      }
      return
    }
    if(role.startsWith('ascentGuard')||role.startsWith('dawn_')){
      const p=grip(.522,.935,.169),sea=0x347693,ice=0x7bfff4,ivory=0xfff1cc;
      const job=role.startsWith('ascentGuard')?
       ['flint','nova','ash','kit','fern','sol','alba','lark','rowan','mira'][+role.slice(-1)]:role.slice(5);
      for(const k of [-1,1])for(let n=0;n<2;n++)box(b,ivory,.074*k,.34-n*.052,-.253,.112,.039,.049,.37*k);
      box(b,brass,0,.325,-.268,.087,.087,.06,PI/4);
      if(job==='orin')diveGear(h,b,brass,steel);
      else if(job==='lux'||job==='sol'){
       for(const k of [-1,1])for(let i=0;i<3;i++){
        const x=(.436+.128*i)*k;
        rod(b,i===0?brass:ivory,k*.16,.197,.252,x,.872-i*.144,.397,.067,.018)
       }
       box(b,leather,0,.247,.271,.43,.45,.24)
      }else if(job==='alba'||job==='flint'){
       rod(p,leather,0,-.319,.083,0,.438,-.166,.045);
       box(p,steel,0,.432,-.162,.441,.174,.16);
       box(p,brass,0,.429,-.163,.089,.192,.193)
      }else if(job==='kip'||job==='kit'){
       for(let i=0;i<4;i++)ring(p,i===1?brass:leather,0,-.147,-.064+.034*i,.231,.029)
      }else if(job==='ash'||job==='lark'||job==='nova'){
       box(p,sea,0,.066,-.082,.423,.51,.117);
       box(p,job==='nova'?ice:ivory,0,.067,-.148,.336,.425,.023);
       for(let i=0;i<3;i++)box(p,navy,-.033,.189-i*.068,-.165,.204,.02,.019)
      }else if(job==='fern'){
       rod(p,leather,0,-.36,.122,0,.673,-.151,.036);
       for(const k of [-1,1])oval(p,k===1?0x58ad62:0x8bcd95,k*.086,.502-k*.045,-.126,.093,.153,.064)
      }else{
       rod(p,navy,0,-.234,.044,0,.211,-.102,.045);
       rod(p,brass,0,.244,-.117,0,.244,-.182,.188);
       rod(p,sea,0,.244,-.182,0,.244,-.196,.144);
       box(p,ice,0,.244,-.209,.044,.25,.02,.481);
       oval(p,brass,0,.244,-.22,.041,.041,.023);
       if(job==='mira')for(const k of [-1,1])box(b,brass,k*.245,.425,-.052,.204,.071,.303)
      }
      return
    }
    if(role.startsWith('petal')){
      const p=grip(.525,.934,.186),pink=0xff91af,mint=0x68fad7,sun=0xffdd64,reed=0x2a9775;
      const job=role.startsWith('petalGuard')?
       ['mira','flint','nova','ash','sailor','fern','sol','alba','lark'][+role.slice(-1)]:role.slice(6);
      function flower(joint,x,y,z,r,c){
        for(let i=0;i<5;i++){
          const a=i*2*PI/5;
          oval(joint,c,x+sin(a)*r*.588,y+cos(a)*r*.588,z,r*.411,r*.412,r*.22)
        }
        oval(joint,sun,x,y,z-.204*r,r*.296,r*.296,r*.216)
      }
      // The causeway checkpoints bear the same five-petal pin as the crossing.
      if(role.startsWith('petalGuard'))flower(b,.181,.379,-.284,.083,pink);
      if(['nellie','sylvie','fern','jonas'].includes(job)){
        const herbs=job==='jonas',count=job==='sylvie'?5:job==='fern'?1:3;
        for(let i=0;i<count;i++){
          const x=.126*(i-(count-1)*.5),y=.481-.082*Math.abs(i-(count-1)*.5),z=-.068-.039*(i%2);
          rod(p,reed,0,-.171,.031,x,y,z,.018);
          spike(p,i%2?mint:reed,x*.44,.167,-.032,x*.44+(i%2?.177:-.17),.313,-.063,.051);
          if(herbs)oval(p,leather,x,y,z,.048,.106,.047);
          else flower(p,x,y,z,.111,job==='fern'?sun:i%2?white:pink)
        }
        if(!herbs)flower(h,.263,.134,-.247,.091,job==='fern'?white:pink);
        rod(p,red,0,-.067,.014,0,-.017,0,.059)
      }else if(job==='kit'||job==='lark'){
        for(const k of [-1,1])rod(p,leather,0,0,0,.133*k,-.18,0,.016);
        rod(p,navy,0,-.193,0,0,-.526,0,.143);
        rod(p,job==='kit'?sun:mint,0,-.235,0,0,-.48,0,.162);
        flower(p,0,-.367,-.167,.084,job==='kit'?pink:white);
        rod(p,red,0,-.512,0,0,-.645,0,.019,.036)
      }else if(job==='amari'||job==='finn'||job==='sailor'){
        rod(p,leather,-.137,-.511,.133,.167,.654,-.181,.037);
        box(p,job==='finn'?red:navy,-.146,-.558,.148,.187,.445,.073,-.248);
        box(p,white,-.168,-.648,.148,.199,.049,.088,-.248);
        if(job==='finn')oval(h,0x99acc4,0,-.218,-.161,.181,.113,.107);
        box(h,gold,0,.242,-.371,.083,.076,.033,PI/4)
      }else if(job==='jiro'||job==='alba'){
        rod(p,leather,0,-.175,.029,0,.451,-.093,.042);
        box(p,job==='jiro'?brass:steel,0,.466,-.114,.331,.153,.163);
        if(job==='alba'){
          for(const k of [-1,1])spike(p,steel,k*.102,.465,-.109,k*.338,.362,-.109,.087);
          rod(h,ink,0,.274,-.306,0,.274,-.408,.104);
          rod(h,sun,0,.274,-.41,0,.274,-.43,.074)
        }else ring(p,leather,0,.463,-.201,.047,.016)
      }else if(job==='maeve'||job==='dev'||job==='sol'){
        box(p,navy,0,.137,-.061,.432,.246,.189);
        const count=job==='maeve'?1:2;
        for(let i=0;i<count;i++){
          const x=i*.233-(count-1)*.117;
          rod(p,brass,x,.138,-.134,x,.138,-.288,.099);
          rod(p,ink,x,.138,-.29,x,.138,-.314,.091);
          rod(p,aqua,x,.138,-.316,x,.138,-.333,.071);
          oval(p,white,x-.019,.169,-.336,.022,.021,.01)
        }
        if(count===1)box(p,red,-.159,.282,-.061,.073,.054,.078)
      }else if(job==='isla'){
        rod(p,leather,0,-.218,0,0,.278,0,.054);
        rod(p,red,0,-.138,0,0,.192,0,.122);
        for(const y of [-.163,.222])rod(p,brass,0,y,0,0,y+.039,0,.144);
        for(let i=0;i<4;i++)rod(p,pink,0,-.083+i*.072,0,0,-.063+i*.072,0,.126);
        rod(p,red,-.104,.168,-.069,-.169,-.374,-.092,.011)
      }else if(job==='hen'||job==='ash'){
        box(p,job==='hen'?0x553766:leather,0,.146,-.071,.402,.451,.099);
        box(p,white,0,.146,-.128,.357,.401,.038);
        if(job==='ash'){
          for(const k of [-1,1])rod(p,leather,k*.164,.325,-.156,0,.159,-.156,.01);
          rod(p,red,0,.149,-.156,0,.149,-.189,.052)
        }else{
          for(let i=0;i<5;i++)box(p,navy,-.036,.273-i*.059,-.152,.187+.053*sin(i),.017,.016);
          spike(p,gold,.112,.006,-.174,.214,.481,-.181,.025);
          spike(p,mint,.159,.242,-.175,.261,.537,-.179,.067)
        }
      }else if(job==='flint'){
        box(p,red,0,.018,-.058,.203,.225,.173);
        box(p,white,0,.029,-.147,.154,.054,.021);
        for(const k of [-1,1])box(b,gold,k*.231,.413,-.21,.119,.042,.026)
      }else{
        rod(p,brass,0,.111,-.064,0,.111,-.145,.169);
        rod(p,white,0,.111,-.145,0,.111,-.172,.134);
        rod(p,red,0,.111,-.177,.064,.191,-.177,.018);
        rod(p,navy,0,.111,-.177,-.061,.033,-.177,.018);
        ring(p,brass,0,.313,-.113,.049,.012);
        if(job==='mira')for(const k of [-1,1])box(b,gold,k*.24,.429,-.045,.207,.062,.296)
      }
      return
    }
    if(role.startsWith('rift')){
      const coal=0x242235, lamp=0xffec8a, glass=0x44d1d2;
      if(role==='rift_inez')diveGear(h,b,0xff9545,navy);
      const p=grip(.54,.925,.135);
      if(role.startsWith('riftGuard')){
        const n=+role.slice(-1);
        const enamel=[0x9cf47d,0xff7e63,0xffae40,0xd68cff,0xfcef9b,0x61dcff,0xbffe74,0xf58bda,0xffb042][n];
        // Each section boss carries a signalling paddle in their section colour.
        for(const k of [-1,1]){
          box(b,enamel,k*.183,.35,-.239,.11,.068,.058);
          box(b,white,k*.183,.35,-.271,.11,.023,.012)
        }
        rod(p,coal,0,-.25,.04,0,.49,-.08,.043);
        rod(p,brass,0,.457,-.047,0,.457,-.124,.223);
        rod(p,enamel,0,.457,-.126,0,.457,-.152,.178);
        box(p,coal,0,.457,-.157,.281,.065,.022,n%2?0:PI/4);
        if(n===8){
          rod(h,coal,0,.193,-.345,0,.193,-.432,.113);
          rod(h,lamp,0,.193,-.43,0,.193,-.445,.081)
        }
      }else if(role==='rift_wren'){
        box(p,white,0,.086,-.076,.454,.298,.077);
        for(const k of [-1,1])rod(p,leather,.21*k,.22,-.115,0,.072,-.115,.012);
        rod(p,red,0,.074,-.109,0,.074,-.153,.05)
      }else if(role==='rift_moss'){
        box(p,0x235a6b,.036,.109,0,.39,.602,.064);
        box(p,glass,.036,.109,-.037,.353,.56,.025);
        for(const v of [0,.13])rod(p,white,-.09,v-.087,-.058,.146,.129+v,-.058,.018)
      }else if(role==='rift_lina'||role==='rift_bram'){
        rod(p,steel,0,-.226,.064,0,.459,-.101,.056);
        if(role==='rift_lina'){
          for(const k of [-1,1]){
            rod(p,steel,0,.401,-.092,k*.109,.489,-.105,.058);
            rod(p,steel,k*.109,.489,-.105,k*.109,.62,-.127,.053)
          }
        }else box(p,coal,0,.478,-.11,.411,.206,.223)
      }else if(role==='rift_roza'||role==='rift_nell'){
        box(p,coal,0,-.122,0,.049,.26,.049);
        box(p,role==='rift_nell'?red:leather,0,-.363,0,.363,.404,.536);
        for(const k of [-1,1])box(p,brass,0,-.363,.182*k,.376,.418,.051);
        if(role==='rift_nell'){
          box(p,white,0,-.363,-.28,.242,.077,.03);
          box(p,white,0,-.363,-.28,.077,.246,.03)
        }
      }else if(role==='rift_ida'||role==='rift_cal'){
        rod(p,brass,0,.087,-.076,0,.087,-.187,.173);
        rod(p,white,0,.087,-.185,0,.087,-.197,.133);
        rod(p,navy,0,.087,-.199,.069,.144,-.199,.015);
        rod(p,red,0,.087,-.2,0,.194,-.2,.012);
        oval(p,brass,0,.268,-.115,.047,.043,.043)
      }else{
        for(const k of [-1,1])rod(p,coal,0,0,0,k*.151,-.14,0,.022);
        rod(p,coal,0,-.148,0,0,-.454,0,.14);
        rod(p,role==='rift_inez'?glass:lamp,0,-.198,0,0,-.394,0,.147);
        for(const k of [-1,1])box(p,brass,k*.117,-.295,-.088,.027,.337,.029)
      }
      return
    }
    if(role.startsWith('trench'))return trenchKit(role,h,b,grip);
    if(role.startsWith('heart_')||role==='fenPorter'||role==='fenDiver'){
      const jade=0x13c4a4,opal=0xa7fffa,leaf=0x1b9483,rose=0xff91af;
      const p=grip(.516,.876,.138);
      if(['heart_marn','heart_yara','fenDiver'].includes(role)){
        for(const j of [-1,1]){
          rod(b,steel,j*.12,.024,.323,j*.12,.483,.323,.111);
          rod(b,brass,j*.12,.344,.323,j*.12,.412,.323,.118)
        }
        oval(h,navy,0,-.146,-.361,.102,.091,.071);
        rod(p,navy,0,0,0,0,.03,-.214,.056,.103);
        oval(p,opal,0,.035,-.233,.089,.089,.056)
      }else if(['heart_lio','heart_iris','heart_kiri'].includes(role)){
        oval(p,leaf,0,.058,0,.19,.067,.16);
        for(let j=-2;j<=2;j++)oval(p,rose,j*.067,.132,.035*j*j-.089,.068,.113,.064);
        oval(p,brass,0,.164,-.148,.074,.074,.064);
        oval(b,jade,0,.458,0,.306,.082,.267)
      }else if(role==='heart_jess'||role==='heart_teo'){
        box(p,brass,0,.089,0,.038,.2,.047);
        oval(p,brass,0,.26,0,.168,.161,.043);oval(p,opal,0,.26,-.016,.133,.135,.056)
      }else if(role==='heart_orin'||role==='fenPorter'){
        box(p,leather,0,.032,-.074,.346,.262,.15);box(p,brass,0,.14,-.16,.367,.079,.035);
        box(b,navy,0,.226,.327,.473,.493,.226);
        for(let i=-1;i<=1;i++)box(b,white,.12*i,.49,.365,.1,.175,.087,.12*i)
      }else{
        const flute=role==='heart_renn';
        rod(p,flute?leaf:leather,0,flute?-.34:-.907,.09,0,.63,-.098,.037);
        if(flute)for(let i=0;i<4;i++)oval(p,brass,0,.158+.116*i,-.071-i*.021,.05,.022,.051);
        else if(role==='heart_paz')box(p,brass,0,-.726,.061,.159,.416,.064);
        else oval(p,opal,0,.631,-.093,.116,.231,.111);
        oval(b,jade,0,.453,0,.295,.078,.262)
      }
      return
    }
    if(role.startsWith('shoal')){
      const white=0xfff3d2,ice=0x77ebfb,rose=0xff81b0,p=grip(.485,.914,.125);
      for(const k of [-1,1]){
       box(b,brass,k*.214,.422,-.014,.153,.061,.285);
       box(b,white,k*.215,.387,-.012,.102,.027,.281)
      }
      if(role==='shoal_nia'){
       for(const k of [-1,1])rod(b,steel,k*.119,.017,.315,k*.119,.524,.315,.118);
       oval(h,navy,0,-.146,-.361,.104,.091,.071);
       rod(p,brass,0,0,0,0,.03,-.214,.056,.103);oval(p,ice,0,.035,-.233,.089,.089,.056)
      }else if(role==='shoal_bram'||role==='shoal_suki'||role==='shoal_pax'||role==='shoalGuard7'){
       rod(p,leather,0,-.514,.121,0,.646,-.164,.027);
       if(role==='shoal_bram'){
        rod(p,brass,0,.51,-.199,0,.805,-.199,.223,.071);
        oval(p,navy,0,.48,-.198,.073,.068,.071)
       }else{
        oval(p,brass,0,.615,-.16,.164,.216,.141);oval(p,role==='shoal_pax'?rose:ice,0,.603,-.202,.153,.145,.147)
       }
      }else if(role==='shoalGuard6'){
       rod(p,leather,0,-.237,0,0,.48,-.068,.04);box(p,steel,0,.471,-.071,.401,.132,.121);
      }else if(role==='shoal_liv'||role==='shoalGuard1'||role==='shoalGuard5'){
       for(const k of [-1,1]){
        rod(p,navy,k*.074,.091,.062,k*.074,.045,-.182,.052,.078);
        oval(p,ice,k*.074,.045,-.192,.064,.064,.033)
       }
      }else if(role==='shoal_vera'||role==='shoal_orin'){
       rod(p,navy,0,-.119,.044,0,.182,-.043,.044);
       oval(p,role==='shoal_vera'?rose:ice,0,.213,-.062,.109,.131,.107);
       box(p,brass,0,.129,-.054,.161,.043,.147)
      }else if(role==='shoal_fin'||role==='shoal_sol'||role==='shoalGuard2'){
       box(p,leather,0,.106,0,.332,.365,.07);box(p,white,0,.112,-.038,.3,.32,.024);
       for(const j of [-1,1])rod(p,brass,0,.094,-.067,j*.136,.186,-.067,.011);
       oval(p,red,0,.077,-.072,.063,.067,.029)
      }else{
       oval(p,navy,0,.067,0,.178,.178,.117);oval(p,ice,0,.068,-.054,.132,.136,.118);
       box(p,brass,0,.067,-.163,.247,.04,.031);
       box(p,white,0,.067,-.172,.038,.227,.02)
      }
      return
    }
    if(role.startsWith('isles_')){
      const ivory=0xfff4d4,sky=0x64eaea,carmine=0xeb5485,p=grip(.463,.91,.16);
      box(b,brass,.133,1.121,-.298,.142,.052,.044);
      box(b,brass,.133,1.121,-.298,.047,.158,.041);
      if(role==='isles_tavi'||role==='isles_obi'){
       for(const k of [-1,1]){
        for(let j=0;j<4;j++)rod(b,j%2?ivory:sky,.184*k,.943,.325,k*(.96-j*.139),1.39-j*.195,.41,.066,.026)
       }
      }else if(role==='isles_rue'||role==='isles_ami'||role==='isles_koa'){
       rod(p,0x7b3b24,0,-.25,.135,0,1.03,-.414,.039);
       if(role==='isles_koa')box(p,steel,0,1.04,-.422,.46,.084,.089);
       else if(role==='isles_rue'){
        oval(p,ivory,0,1.082,-.43,.126,.186,.122);oval(p,carmine,0,1.19,-.48,.118,.102,.102)
       }else rod(p,ivory,0,1.029,-.414,.006,.082,-.706,.01);
      }else if(role==='isles_niah'){
       oval(p,ivory,0,.06,-.073,.27,.04,.232);
       for(let j=0;j<5;j++)oval(p,0xfca959,.1*Math.sin(j*1.257),.144,-.071+.1*Math.cos(j*1.257),.094,.093,.097)
      }else if(role==='isles_esme'||role==='isles_nox'){
       box(p,0x54265a,0,.064,-.028,.346,.454,.122);box(p,brass,0,.064,-.105,.172,.176,.039)
      }else{
       rod(p,brass,0,.12,.106,0,.176,-.398,.137,.194);
       oval(p,sky,0,.18,-.404,.17,.17,.047)
      }
      return
    }
    if(role.startsWith('quiet_')){
      const ivory=0xfff4d4,sky=0x64eaea,carmine=0xeb5485,p=grip(.463,.91,.16);
      box(b,brass,.133,1.121,-.298,.142,.052,.044);
      box(b,brass,.133,1.121,-.298,.047,.158,.041);
      if(role==='quiet_faye'||role==='quiet_may'){
       for(const k of [-1,1]){
        for(let j=0;j<4;j++)rod(b,j%2?ivory:sky,.184*k,.943,.325,k*(.96-j*.139),1.39-j*.195,.41,.066,.026)
       }
      }else if(role==='quiet_brock'||role==='quiet_rory'||role==='quiet_luke'){
       rod(p,0x7b3b24,0,-.25,.135,0,1.03,-.414,.039);
       if(role==='quiet_luke')box(p,steel,0,1.04,-.422,.46,.084,.089);
       else if(role==='quiet_brock'){
        oval(p,ivory,0,1.082,-.43,.126,.186,.122);oval(p,carmine,0,1.19,-.48,.118,.102,.102)
       }else rod(p,ivory,0,1.029,-.414,.006,.082,-.706,.01);
      }else if(role==='quiet_ness'){
       oval(p,ivory,0,.06,-.073,.27,.04,.232);
       for(let j=0;j<5;j++)oval(p,0xfca959,.1*Math.sin(j*1.257),.144,-.071+.1*Math.cos(j*1.257),.094,.093,.097)
      }else if(role==='quiet_nia'||role==='quiet_cam'){
       box(p,0x54265a,0,.064,-.028,.346,.454,.122);box(p,brass,0,.064,-.105,.172,.176,.039)
      }else{
       rod(p,brass,0,.12,.106,0,.176,-.398,.137,.194);
       oval(p,sky,0,.18,-.404,.17,.17,.047)
      }
      return
    }
    if(role.startsWith('port_')){
      const white=0xfff3d2,ice=0x77ebfb,p=grip(.503,.89,.172);
      for(const k of [-1,1]){
       box(b,brass,k*.225,.431,-.025,.141,.058,.29);
       box(b,white,k*.225,.38,-.011,.088,.032,.28)
      }
      if(role==='port_lark'){
       box(p,navy,0,.112,0,.324,.41,.081);box(p,white,0,.118,-.046,.266,.335,.012);
       box(p,red,0,.242,-.059,.268,.057,.019);
       for(let k=0;k<4;k++)box(p,navy,0,.147-k*.052,-.053,.163,.014,.01)
      }else if(role==='port_cato'){
       for(const k of [-1,1])rod(b,steel,k*.119,.017,.32,k*.119,.524,.32,.118);
       oval(h,navy,0,-.146,-.361,.102,.091,.071);
       rod(p,brass,0,0,0,0,.03,-.214,.056,.103);oval(p,ice,0,.035,-.233,.089,.089,.056)
      }else if(role==='port_gus'||role==='port_bea'){
       rod(p,leather,0,-.236,.012,0,.428,-.072,.039);
       if(role==='port_bea')box(p,steel,0,.423,-.067,.371,.129,.134);
       else for(const k of [-1,1])rod(p,steel,0,.352,-.069,k*.109,.502,-.083,.051)
      }else if(role==='port_mae'){
       box(b,white,0,.18,-.21,.375,.456,.032);
       oval(p,leather,0,.056,-.075,.258,.05,.29);
       for(const k of [-1,1])oval(p,0xffb755,k*.097,.129,-.095,.097,.085,.178)
      }else if(role==='port_reva'){
       rod(p,brass,0,-.46,.135,0,.616,-.167,.03);
       oval(p,brass,0,.675,-.187,.16,.219,.145);oval(p,ice,0,.668,-.22,.15,.143,.141)
      }else if(role==='port_nico'||role==='port_orin'){
       for(const k of [-1,1]){
        rod(p,navy,k*.074,.091,.062,k*.074,.045,-.182,.052,.078);
        oval(p,ice,k*.074,.045,-.192,.064,.064,.033)
       }
      }else if(role==='port_ves'){
       rod(p,brass,0,0,.13,0,.02,-.439,.041,.086);oval(p,ice,0,.02,-.45,.075,.071,.034);
       for(const k of [-1,1])for(let j=0;j<3;j++)oval(b,brass,k*.093,.175+.079*j,-.235,.023,.023,.023)
      }else for(let i=0;i<12;i++){
       const a=i*Math.PI/6;
       oval(p,i%3===0?white:red,.184*Math.cos(a),.184*Math.sin(a),-.075,.083,.083,.064)
      }
      return
    }
    if(role.startsWith('strait')){
      const white=0xfff3d2,aqua=0x72e7e6;
      const p=grip(.495,.876,.156);
      for(const k of [-1,1]){
       box(b,white,k*.225,.414,-.015,.147,.058,.303);
       box(b,brass,k*.225,.45,-.005,.066,.03,.21)
      }
      if(role==='strait_ada'||role==='straitGuard3'){
        box(p,navy,0,.113,0,.292,.383,.077);box(p,white,0,.116,-.041,.246,.318,.012);
        box(p,red,0,.208,-.058,.246,.072,.035);
        for(let k=0;k<3;k++)box(p,navy,0,.117-k*.062,-.053,.163,.014,.01)
      }else if(role==='strait_keel'){
        for(const k of [-1,1])rod(b,steel,k*.119,.017,.32,k*.119,.524,.32,.118);
        oval(h,navy,0,-.146,-.361,.102,.091,.071);
        rod(p,brass,0,0,0,0,.03,-.214,.056,.103);
        oval(p,aqua,0,.035,-.233,.089,.089,.056)
      }else if(['strait_hugo','strait_otto','strait_faye'].includes(role)){
        rod(p,leather,0,-.702,.151,0,.72,-.182,.029);
        if(role==='strait_faye'){
          box(p,red,.117,.57,-.149,.222,.211,.042);
          box(p,white,.117,.57,-.172,.227,.065,.016)
        }else {
          oval(p,brass,0,.695,-.191,.136,.091,.131);
          oval(p,aqua,0,.673,-.229,.087,.077,.119)
        }
      }else if(role==='strait_will'||role==='strait_sera'||role==='straitGuard6'){
        for(const k of [-1,1]){
         rod(p,navy,k*.073,.091,.062,k*.073,.045,-.163,.052,.078);
         oval(p,aqua,k*.073,.045,-.173,.064,.064,.033)
        }
      }else{
        for(let i=0;i<12;i++){
         const a=i*Math.PI/6;
         oval(p,i%3===0?white:red,.184*Math.cos(a),.184*Math.sin(a),-.075,.083,.083,.064)
        }
      }
      return
    }
    if(role.startsWith('marsh')){
      const c=['marsh_maia','marsh_nell','marshGuard1','marshGuard5'].includes(role)?0x70fff8:0xffcc4c;
      oval(b,c,0,.458,0,.298,.088,.276);
      const p=grip(.498,.877,.196);
      if(role==='marsh_taro'||role==='marsh_nell'||role==='marsh_finn'){
        rod(p,brass,0,-.676,.15,0,.685,-.241,.033);
        if(role==='marsh_taro')oval(p,c,0,.717,-.256,.099,.132,.098);
        else for(let i=-1;i<=1;i++)oval(p,i?0x1caa83:c,i*.083,.557,-.235,.096,.206,.065,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),i*.661))
      }else if(role==='marsh_luz'||role==='marshGuard3'){
        oval(p,brass,0,.18,-.078,.165,.183,.045);oval(p,0x81ffff,0,.18,-.107,.14,.156,.031);
        box(p,brass,0,0,-.062,.043,.17,.044)
      }else{
        rod(p,navy,0,.04,0,0,-.11,-.08,.026);
        oval(p,c,0,-.227,-.08,.111,.151,.111);
        for(const j of [-1,1])rod(p,brass,0,-.246+.119*j,-.08,0,-.208+.119*j,-.08,.108,.088)
      }
      return
    }
    if(role==='iron_iona'){
      oval(b,0xe84232,0,.458,0,.309,.097,.278);
      box(b,0xf7c45b,.15,.192,-.234,.201,.084,.038);
      for(const j of [-1,1])for(let i=0;i<3;i++)box(b,0xffedbf,.15+j*(.053+i*.033),.235+i*.028,-.254,.061,.022,.033,j*.39);
      box(b,leather,0,.229,.298,.433,.438,.175);
      box(b,red,.111,.264,.427,.129,.468,.04,.512)
    }else if(role==='rail_wren'){
      const p=grip(.48,.86,.19);
      oval(p,brass,0,.059,-.102,.148,.16,.048);oval(p,white,0,.061,-.131,.121,.131,.041);
      box(p,navy,0,.106,-.182,.023,.116,.02);box(p,navy,-.032,.043,-.182,.032,.083,.02,-.7)
    }else if(role==='rail_jin'||role==='rail_rosa'||role==='rail_ivo'){
      const p=grip(.5,.91,.132);
      oval(h,brass,0,.251,-.382,.085,.076,.029);
      box(p,brass,0,-.028,0,.059,.62,.059);
      box(p,role==='rail_rosa'?red:0x44ffe2,0,.181,-.205,.067,.22,.395);
      box(b,brass,0,.41,-.251,.13,.09,.036)
    }else if(['runGuard1','run_kit','iron_clerk','iron_baker'].includes(role)){
      const p=grip(.48,.88,.14);
      box(p,leather,0,.032,-.074,.346,.262,.15);
      box(p,brass,0,.14,-.16,.367,.079,.035);
      box(b,navy,0,.226,.327,.473,.493,.226);
      for(let i=-1;i<=1;i++)box(b,white,.12*i,.49,.365,.1,.175,.087,.12*i)
    }else if(role==='run_ada'||role==='runGuard3'){
      const p=grip(.525,.9,.18);
      for(const i of [-1,1]){
        const x=i*.101;
        rod(p,navy,x,.102,.067,x,.177,-.258,.069,.102);
        rod(p,brass,x,.17,-.24,x,.188,-.278,.111);
        oval(p,aqua,x,.189,-.288,.078,.082,.027)
      }
      oval(b,role==='run_ada'?gold:white,0,.469,0,.271,.074,.266)
    }else if(role==='runGuard2'||role==='run_tess'){
      const hat=role==='run_tess'?navy:white;
      rod(h,navy,0,.138,0,0,.213,0,.37,.409,20);
      rod(h,hat,0,.202,0,0,.468,0,.418,.361,20);
      oval(h,hat,0,.457,0,.369,.069,.369);
      oval(h,navy,0,.144,-.28,.328,.046,.209);
      for(const i of [-1,1])box(h,gold,.066*i,.312,-.396,.175,.044,.032,.329*i);
      ring(h,gold,0,.304,-.395,.061,.021);
      const p=grip(.54,1.013,.17);
      box(p,leather,0,.113,0,.296,.448,.047);
      box(p,white,0,.108,-.036,.244,.377,.032);
      for(let j=0;j<5;j++)box(p,navy,0,.235-.058*j,-.064,.15,.016,.017)
    }else if(['runGuard0','runGuard4','rail_uma'].includes(role)){
      oval(b,role==='runGuard4'?white:red,0,.468,0,.275,.075,.245);
      box(b,navy,0,.212,.319,.41,.417,.204);
      const p=grip(.36,.86,.173);
      box(p,navy,0,.091,-.059,.251,.336,.084);
      box(p,aqua,0,.096,-.112,.194,.218,.026);
      for(let j=-1;j<=1;j++)box(p,navy,j*.06,.104,-.136,.042,.1+j*.053,.015)
    }else{
      const p=grip(.54,.53,.235);
      rod(p,leather,0,-.22,0,0,.461,0,.048);
      box(p,steel,0,.459,0,.395,.152,.156);
      box(p,brass,0,.45,0,.112,.185,.177);
      if(['run_otto','railFlint','rail_zed'].includes(role)){
       oval(h,leather,0,-.128,-.318,.134,.045,.034);
       box(b,red,0,.42,-.254,.201,.076,.079)
      }else{
       if(!['run_mei','rail_pia'].includes(role)){
        oval(h,brass,0,.244,0,.409,.262,.424);
        oval(h,brass,0,.141,-.065,.438,.044,.46);
        oval(h,navy,0,.263,-.412,.118,.118,.077);
        oval(h,white,0,.263,-.463,.075,.075,.042)
       }
       box(b,navy,0,.177,-.244,.337,.288,.038);
       for(let j=-1;j<=1;j++)box(b,brass,.121*j,.26,-.277,.042,.12,.038)
      }
    }
  }
  function flightKit(role,h,b,grip){
    const navy=0x1d315d,red=0xdc3245,brass=0xd27e32;
    const scarf=role==='cloudZee'||role==='cloudBryn'||['sky_sora','sky_vale','cloudRival3'].includes(role)?white:red;
    oval(b,scarf,0,.451,-.023,.292,.076,.253);
    box(b,scarf,.12,.342,.292,.132,.361,.047,.37);
    for(const j of [-1,1])rod(b,gold,0,.344,-.279,j*.105,.387,-.23,.019);
    oval(b,brass,0,.334,-.259,.047,.056,.036);
    if(role==='sky_medic'){
      for(const [w,h0] of [[.051,.15],[.15,.051]])box(h,red,0,.202,-.389,w,h0,.042);
      box(b,white,0,.193,.33,.451,.317,.226);
      for(const [w,h0] of [[.062,.19],[.19,.062]])box(b,red,0,.193,.45,w,h0,.046)
    }else if(role==='cloudTavi'||['airPip','sky_nia','sky_merchant','cloudRival2'].includes(role)){
      const g=grip(.52,.81,.164);
      box(g,white,0,.087,-.077,.327,.212,.056);
      for(const j of [-1,1])rod(g,brass,0,.073,-.107,j*.157,.185,-.107,.009);
      oval(g,red,0,.075,-.118,.043,.04,.018);
      box(b,0x8b4a39,0,.238,.295,.42,.444,.223);
      box(b,brass,0,.358,.411,.44,.127,.025)
    }else if(role==='cloudBryn'||['sky_sora','sky_vale','cloudRival3'].includes(role)){
      rod(h,navy,0,.116,0,0,.235,0,.363,.391,20);
      rod(h,white,0,.205,0,0,.374,0,.422,.331,20);
      oval(h,navy,0,.139,-.262,.321,.03,.215);
      ring(h,gold,0,.254,-.391,.054,.018);
      for(const j of [-1,1]){box(b,gold,.247*j,.44,0,.152,.061,.244);box(h,gold,.091*j,.251,-.377,.099,.029,.027,.342*j)}
      if(role==='sky_sora'||role==='sky_vale'){
        rod(h,white,0,.25,0,0,.496,0,.398,.352,20);
        oval(h,white,0,.471,0,.351,.084,.351);
        rod(h,navy,0,.169,0,0,.254,0,.411,.392,20);
        rod(h,gold,0,.246,0,0,.276,0,.409,.409,20);
        oval(h,gold,0,.356,-.388,.066,.068,.025);
      }
      if(role==='sky_sora'){
        for(const j of [-1,1])for(let i=0;i<3;i++)box(b,gold,.145+j*(.047+i*.024),.205+i*.021,-.243,.057,.017,.031,j*.4);
        box(b,red,0,.447,.293,.418,.081,.061);
        box(b,red,.183,.262,.345,.119,.488,.051,.51)
      }
    }else if(['sky_finn','sky_dockhand','cloudOrris'].includes(role)){
      const p=grip(.46,.73,.35);
      for(const j of [-1,1])ring(h,brass,j*.146,-.049,-.328,.109,.018);
      box(h,brass,0,-.039,-.33,.097,.015,.015);
      rod(p,navy,0,-.15,0,0,.497,0,.081,.114);
      for(const y of [-.111,.17,.467])rod(p,gold,0,y,0,0,y+.065,0,.122);
      oval(p,aqua,0,.537,0,.104,.047,.104)
    }else if(role==='cloudVeda'||['sky_bea','sky_reed','cloudRival1'].includes(role)){
      const p=grip(.61,.578,.28);
      box(p,navy,0,.098,-.063,.307,.39,.064);
      box(p,aqua,0,.103,-.098,.237,.293,.014);
      for(let j=0;j<4;j++)box(p,navy,j*.056-.082,.099,-.107,.032,.087+.085*(j%3),.012);
      rod(p,brass,.112,.29,-.042,.112,.48,-.042,.017)
    }else{
      box(b,navy,0,.25,.334,.394,.407,.221);
      for(const j of [-1,1]){
        rod(b,white,.142*j,-.03,.396,.18*j,.538,.396,.073);
        rod(b,red,.17*j,.498,.396,.27*j,.768,.302,.083,.013);
        box(b,brass,0,.218+j*.118,.458,.46,.036,.036)
      }
    }
  }
  function auroraKit(role,h,b,grip,limbs){
    const snow=0xe9fcff,frost=0x95c4ec,slate=0x203864,red=0xe63149,orange=0xff832d,purple=0x7641c9;
    const star=(p,x,y,z,r,c)=>{
      box(p,c,x,y,z,r,r,.03,PI/4);
      box(p,c,x,y,z,.31*r,2.45*r,.035);
      box(p,c,x,y,z,2*r,.29*r,.035);
      box(p,white,x,y,z-.022,.43*r,.43*r,.02,PI/4)
    };
    const collar=c=>{
      oval(b,c,0,.453,-.015,.293,.086,.271);
      box(b,c,-.135,.344,-.246,.112,.268,.045,-.32);
      box(b,snow,-.162,.253,-.27,.114,.035,.015,-.32)
    };
    const knit=(c,edge)=>{
      oval(h,c,0,.2,0,.38,.27,.373);
      rod(h,edge,0,.11,0,0,.211,0,.389,.384,18);
      oval(h,edge,0,.467,0,.092,.095,.094)
    };
    // Keep mitten cuffs and snow gaiters attached to the moving joints.
    for(const {wrist,shin} of limbs){
      if([1,4].includes(auroraCast[role][5]))rod(wrist,slate,0,.003,0,0,-.179,0,.096,.084);
      const edge=role==='ghostRiven'?red:role==='ghostMask'?gold:snow;
      rod(wrist,ink,0,-.164,0,0,-.235,-.008,.086,.088);
      oval(wrist,ink,0,-.237,-.008,.086,.097,.089);
      rod(wrist,edge,0,-.173,0,0,-.198,-.004,.091);
      rod(shin,edge,0,-.119,0,0,-.154,0,.109,.108)
    }
    if(role==='eira'){
      collar(snow);knit(slate,frost);
      star(h,0,.162,-.394,.099,gold);
      for(const side of [-1,1])rod(b,snow,.224*side,.26,-.066,.198*side,.389,-.09,.088,.093);
      const pole=grip(.66,.64,.361);
      rod(pole,slate,0,-.79,0,0,.632,0,.035);
      rod(pole,gold,0,.406,0,0,.561,0,.096);
      ring(pole,gold,0,.723,0,.143,.023);
      star(pole,0,.731,0,.082,aqua);return
    }
    if(role==='pippa'){
      knit(orange,snow);collar(0x477a91);
      for(const side of [-1,1]){
       oval(h,snow,side*.212,.38,0,.117,.135,.097);
       oval(h,orange,side*.212,.38,-.068,.076,.076,.064)
      }
      const g=grip(.24,.221,.28);
      oval(g,snow,0,.012,0,.14,.142,.14);oval(g,snow,0,.181,0,.109,.111,.102);
      for(const side of [-1,1])oval(g,ink,side*.041,.195,-.097,.013,.013,.016);
      spike(g,orange,0,.164,-.077,0,.137,-.21,.03);return
    }
    if(role==='frost_bo'){
      knit(0x1a594e,snow);collar(gold);
      const bell=grip(.43,.24,.27);
      ring(bell,gold,0,0,0,.082,.021);
      rod(bell,gold,0,-.283,0,0,-.066,0,.169,.083);
      rod(bell,slate,0,-.246,0,0,-.211,0,.164,.152);
      oval(bell,gold,0,-.291,0,.058,.066,.058);return
    }
    if(role==='frost_jem'){
      collar(slate);
      const drill=grip(.56,.508,.406);
      box(drill,orange,0,.03,0,.246,.37,.259);
      for(let j=0;j<5;j++)rod(drill,j%2?frost:slate,0,-.24-.078*j,0,0,-.147-.078*j,0,.067,.126);
      spike(drill,snow,0,-.521,0,0,-.677,0,.068);return
    }
    if(role==='frost_nellie'||role==='frost_inga'){
      const pilot=role==='frost_nellie';collar(pilot?snow:purple);
      for(const side of [-1,1]){
       box(b,gold,side*.235,.421,0,.158,.06,.23);
       if(pilot)box(h,gold,side*.076,.209,-.39,.171,.041,.033,.31*side)
      }
      star(b,.138,.294,-.24,.073,gold);
      if(!pilot)star(h,0,.146,-.382,.075,frost);
      return
    }
    if(role==='frost_liv'||role==='polarEast'||role==='polarWest'||role==='polarVendor'){
      collar(role==='frost_liv'?0xff688a:snow);
      if(role==='polarWest'||role==='polarVendor')knit(role==='polarWest'?purple:red,snow);
      if(role==='frost_liv')for(const side of [-1,1])star(h,side*.209,.094,-.331,.06,snow);
      if(role==='polarVendor'){
       const p=grip(.39,.24,.33);
       box(p,slate,0,-.12,0,.376,.31,.289);box(p,gold,0,-.096,0,.38,.067,.294)
      }
      return
    }
    if(role==='ghostMask'){
      // Opaque faceplate and stitched four-point star from the bunker sprite.
      oval(h,0x48318f,0,.036,.029,.409,.432,.411);
      oval(h,0x8b61df,0,.11,-.14,.367,.319,.256);
      ring(h,frost,0,.018,-.174,.351,.073);
      ring(h,snow,0,.018,-.216,.355,.043);
      oval(h,0x10122e,0,-.044,-.222,.333,.271,.221);
      for(const s of [-1,1]){
        box(h,aqua,s*.134,-.062,-.431,.116,.035,.042,s*.34);
        box(h,snow,s*.124,-.061,-.454,.048,.014,.009,s*.34)
      }
      box(h,gold,0,.105,-.414,.041,.285,.059);
      star(h,0,.081,-.438,.143,gold);
      oval(b,purple,0,.441,0,.317,.116,.277);
      box(b,gold,0,.242,-.252,.031,.41,.037);
      star(b,0,.388,-.294,.079,gold);
      box(b,purple,-.377,.421,.16,.56,.122,.074,.19);
      box(b,gold,-.583,.381,.162,.047,.125,.078,.19);
      return
    }
    if(role==='ghostRiven'){
      collar(0xc7293d);
      for(let i=0;i<2;i++)box(b,0xf67852,.142,.32-.066*i,-.222,.108,.022,.029,.46);
      return
    }
    if(role==='ghostTali'){
      knit(red,snow);
      star(h,0,.165,-.394,.078,orange);
      const g=grip(.64,.41,.44);
      rod(g,slate,0,-.17,0,0,.247,0,.041);
      rod(g,red,0,.142,0,0,.342,0,.069,.075);
      rod(g,orange,0,.31,0,0,.481,0,.088,.061);
      oval(g,0xffeb8c,0,.451,0,.071,.073,.073);
      for(const s of [-1,1])box(b,snow,s*.136,.3,-.228,.062,.29,.046,-s*.095);
      return
    }
    if(role==='ghostWes'||role==='ghostKit'){
      const wes=role==='ghostWes',c=wes?0x52d4e7:gold;
      collar(wes?gold:0x3465ac);
      // A pair of skis and a single wooden race sled have different runners.
      for(const s of [-1,1]){
        const x=s*(wes?.22:.161),a=wes?s*.34:0;
        box(b,slate,x,.481,.408,.135,wes?1.59:1.12,.081,-a);
        box(b,c,x,.482,.419,.103,wes?1.59:1.12,.085,-a);
        const u=x+sin(a)*(wes?.795:.56),v=.48+cos(a)*(wes?.795:.56);
        rod(b,c,u,v,.409,u+.034*s,v+.092,.517,.062,.042,7);
        box(b,snow,u-.05*s,v-.137,.41,.147,.057,.094,-a)
      }
      if(!wes)for(let i=0;i<6;i++)box(b,i%2?orange:0xc4532a,0,.056+.161*i,.494,.397,.126,.062);
      else{
        const g=grip(.4,.29,.31);
        rod(g,slate,0,-.7,0,0,.191,0,.024);
        rod(g,c,0,-.62,0,0,-.59,0,.097);
        rod(g,orange,0,.075,0,0,.168,0,.047)
      }
      return
    }
    if(role==='ghostFen'){
      collar(orange);
      for(const s of [-1,1]){
        const x=s*.073;
        rod(b,slate,x,.245,-.255,x,.206,-.408,.056,.079);
        rod(b,aqua,x,.209,-.405,x,.206,-.431,.055)
      }
      box(b,ink,0,.225,-.314,.171,.036,.037);
      return
    }
    if(role==='ghostMari'||role==='polarClinic'){
      box(h,snow,0,.251,-.389,.208,.187,.016);
      const g=grip(.36,.32,.192);
      ring(g,ink,0,-.043,0,.094,.019);
      box(g,slate,0,-.214,0,.391,.292,.207);
      box(g,snow,0,-.214,0,.37,.25,.226);
      for(const [x,y] of [[.144,.05],[.05,.144]]){
        box(h,red,0,.251,-.407,x,y,.026);
        box(g,red,0,-.214,-.119,x,y,.026)
      }
      return
    }
    if(role==='ghostOrin'||role==='frost_sion'){
      knit(slate,orange);
      ring(b,gold,-.169,.25,-.237,.136,.023);
      ring(b,gold,-.161,.248,-.241,.102,.019);
      const g=grip(.53,.236,.293);
      rod(g,slate,0,-.492,0,0,.322,0,.03);
      rod(g,frost,-.159,.3,0,.113,.3,0,.056,.039);
      spike(g,frost,.105,.298,0,.236,.211,0,.048);
      box(g,red,0,.168,0,.087,.162,.075);
      return
    }
    if(role==='ghostVale'){
      collar(purple);
      for(const s of [-1,1])ring(h,slate,s*.119,-.041,-.342,.095,.013);
      box(h,slate,0,-.024,-.342,.072,.014,.014);
      const g=grip(.653,.494,.107);
      box(g,0x513390,0,.056,-.082,.312,.401,.115);
      box(g,white,-.024,.056,-.083,.281,.373,.09);
      box(g,gold,.114,.055,-.149,.042,.399,.019);
      star(g,-.016,.057,-.155,.084,gold);
      return
    }
    // Captain Mira, Challenger Flint, Tactician Nova, Courier Ash and Sailor Kit.
    if(role==='auroraRival0'){
      for(const s of [-1,1])box(b,gold,s*.255,.434,0,.19,.057,.251);
      star(h,0,.254,-.396,.099,gold);
      collar(snow)
    }else if(role==='auroraRival1'){
      collar(0x952341);
      for(const s of [-1,1])oval(h,gold,s*.335,-.017,-.028,.079,.12,.101);
      star(b,.128,.292,-.249,.072,gold)
    }else if(role==='auroraRival2'){
      collar(0x4562b7);
      const g=grip(.71,.483,.15);
      box(g,ink,0,.033,-.089,.369,.232,.048);
      box(g,aqua,0,.033,-.117,.321,.181,.019);
      for(let j=0;j<3;j++)box(g,slate,-.077+j*.076,.046,-.129,.036,.088-j*.014,.009)
    }else if(role==='auroraRival3'){
      box(b,0x8d5331,0,.25,-.252,.065,.573,.035,.83);
      box(b,0xbe763a,-.17,.083,-.276,.285,.18,.124);
      box(b,white,-.17,.092,-.345,.196,.121,.018);
      for(const s of [-1,1])box(b,slate,-.17+.043*s,.115,-.357,.111,.012,.016,s*.614)
    }else{
      rod(h,slate,0,.148,0,0,.239,0,.363,.374,16);
      oval(h,snow,0,.307,0,.424,.152,.395);
      star(h,0,.248,-.399,.079,gold);
      collar(red);
      ring(b,snow,.109,.224,-.27,.121,.028);
      for(const s of [-1,1])for(const t of [-1,1])box(b,orange,.109+s*.081,.224+t*.082,-.274,.056,.068,.057,-s*t*.785)
    }
  }
  function stormKit(role,h,b,grip){
    const dark=0x19273e,tin=0x93b6cc,light=0xc2ffff,rust=0xbc683b,dawn=0xff9c2d;
    const badge=(part,x,y,z,c)=>{
      box(part,dark,x,y,z,.152,.152,.028,PI/4);
      box(part,c,x,y,z-.018,.108,.108,.03,PI/4);
      box(part,white,x,y,z-.038,.064,.021,.024,-.9)
    };
    const lamp=(g,lightColor)=>{
      rod(g,dark,0,-.34,0,0,.22,0,.045);
      rod(g,lightColor,0,.22,0,0,.455,0,.098,.065);
      rod(g,tin,0,.45,0,0,.49,0,.078);
      for(let j=0;j<3;j++)box(g,lightColor,0,-.162-.052*j,-.04,.038,.023,.014)
    };
    if(role==='stormMedic'){
     for(const [a,b] of [[.168,.054],[.054,.175]])box(h,0xdf3650,0,.274,-.386,a,b,.024);
     for(const [a,c] of [[.146,.045],[.045,.146]])box(b,0xdf3650,-.103,.28,-.258,a,c,.043);
     return
    }
    if(role==='spire_nia'){
     oval(h,0xfcd481,0,.18,0,.5,.038,.48);
     oval(h,0xf0b762,0,.255,0,.374,.22,.374);
     rod(h,0xec4569,0,.212,0,0,.27,0,.375,.374,16);
     for(let j=0;j<6;j++)oval(h,white,-.22+.073*cos(j*PI/3),.26+.073*sin(j*PI/3),-.313,.047,.047,.048);
     oval(h,gold,-.22,.26,-.353,.052,.052,.029);return
    }
    if(role==='finch'||role==='spire_otto'){
     badge(h,0,.283,-.399,gold);
     for(let j=0;j<3;j++)box(b,gold,.083,.126+.09*j,-.237,.038,.039,.023,PI/4);
     box(b,rust,0,.275,-.265,.066,.59,.038,.8);
     if(role==='finch'){
      const g=grip(1.06,.19,.102);
      box(g,0xa46b36,0,0,0,.48,.31,.326);
      box(g,0xfde6ad,0,0,0,.067,.322,.333);
      box(g,white,0,.03,-.172,.256,.142,.014);
      for(let i=0;i<6;i++)box(g,dark,.028*i-.07,.03,-.184,i%2?.012:.019,.09,.008)
     }else lamp(grip(.373,.169,.44),aqua);
     return
    }
    if(['juno','lineChief','spire_tesla','spire_din'].includes(role)){
     const c=role==='lineChief'?0x55d6e5:gold;
     if(role==='lineChief'){
      oval(h,dawn,0,.235,.013,.406,.233,.398);
      oval(h,dawn,0,.184,-.03,.459,.054,.47);
      box(h,dark,0,.25,-.391,.183,.119,.043);
      box(h,light,0,.25,-.421,.134,.082,.037)
     }
     for(const side of [-1,1]){
      box(b,dark,.157*side,.281,-.202,.107,.401,.068,-.15*side);
      box(b,c,.151*side,.307,-.251,.099,.095,.026,-.15*side);
      box(b,light,.151*side,.307,-.27,.099,.026,.02,-.15*side)
     }
     const g=grip(.74,.39,.317);
     if(role==='juno'){
      box(g,dark,0,.073,0,.269,.346,.108);
      box(g,aqua,0,.1,-.066,.216,.215,.018);
      for(let i=0;i<6;i++)box(g,0x12597c,-.076+.031*i,.04,-.083,.021,.061+.086*Math.abs(sin(4*i)),.019);
      rod(g,tin,.086,.221,0,.086,.418,0,.019);oval(g,gold,.086,.42,0,.032,.032,.032)
     }else{
      rod(g,tin,0,-.27,0,0,.34,0,.047);
      for(const side of [-1,1])rod(g,tin,0,.327,0,.117*side,.464,0,.072,.041);
      oval(g,dark,0,-.236,0,.034,.034,.061)
     }
     return
    }
    if(role==='spire_lux')lamp(grip(.24,.177,.48),gold);
    if(role==='spire_ren'){
     const g=grip(.85,.22,.42);
     rod(g,dark,0,.05,.146,0,.199,-.196,.077,.114);
     rod(g,gold,0,.199,-.196,0,.215,-.241,.117);
     rod(g,light,0,.215,-.241,0,.224,-.251,.082)
    }
    if(role==='spire_asha')for(const side of [-1,1])for(let i=0;i<3;i++)box(b,white,side*.216,.274+i*.065,.219,.32-i*.039,.043,.132,.43*side);
    badge(b,-.147,.266,-.238,role==='stormVendor'?gold:aqua)
  }
  function copperKit(role,h,b,grip){
    const coal=0x23233c,teal=0x0c5965,rust=0xab4429,dark=0x673734,copper=0xe47138,
       jade=0x32eaba,lemon=0xffed99,steel=0x9ea9bc,storm=0x483558,red=0xe03042;
    // Brass wings on station caps and the courier's postal uniform.
    function badge(part,x,y,z){
      for(const s of [-1,1])for(let j=0;j<2;j++)
        box(part,j?copper:gold,x+s*(.109-.02*j),y+.014-.04*j,z,.128-.034*j,.035,.025,s*.21);
      box(part,gold,x,y,z-.018,.105,.105,.027,PI/4);
      box(part,jade,x,y,z-.035,.059,.059,.015,PI/4)
    }
    function peakedCap(top,band){
      oval(h,top,0,.355,.022,.431,.121,.409);
      rod(h,top,0,.15,0,0,.367,0,.376,.407,18);
      rod(h,band,0,.146,0,0,.254,0,.385,.404,18);
      rod(h,gold,0,.14,0,0,.171,0,.389,.395,18);
      oval(h,coal,0,.149,-.328,.317,.034,.195);
      badge(h,0,.258,-.402);
      for(const s of [-1,1]){
        oval(b,band,s*.251,.434,0,.142,.089,.146);
        box(b,gold,s*.259,.44,-.124,.17,.046,.052);
        box(b,white,s*.08,.369,-.241,.065,.231,.045,-s*.67);
        for(let j=0;j<3;j++)oval(b,gold,s*.076,.133+j*.058,-.249,.021,.021,.019)
      }
      box(b,red,0,.324,-.274,.105,.107,.026,PI/4)
    }
    function helmet(c){
      oval(h,c,0,.246,.022,.416,.248,.431);
      oval(h,c,0,.144,-.043,.446,.066,.467);
      box(h,c,0,.383,-.006,.119,.255,.28);
      box(h,coal,0,.24,-.391,.25,.17,.061);
      rod(h,steel,0,.246,-.418,0,.246,-.474,.105);
      rod(h,lemon,0,.246,-.478,0,.246,-.489,.08)
    }
    function vest(c){
      for(const s of [-1,1]){
        box(b,c,s*.147,.264,-.205,.119,.382,.074,-s*.123);
        box(b,lemon,s*.155,.294,-.251,.118,.07,.026,-s*.123);
        box(b,coal,s*.158,.156,-.239,.102,.075,.027)
      }
      box(b,c,0,.322,.227,.337,.247,.063);
      box(b,lemon,0,.33,.274,.345,.059,.023)
    }
    switch(role){
      case 'copperStation':{
        peakedCap(teal,coal);
        const p=grip(.277,1.226,.46);
        ring(p,gold,0,.263,-.027,.193,.027);
        rod(p,white,0,.263,0,0,.263,-.043,.176);
        ring(p,gold,0,.024,-.032,.045,.012);
        for(let j=0;j<4;j++)oval(p,dark,.143*sin(j*PI/2),.263+.143*cos(j*PI/2),-.051,.012,.012,.012);
        rod(p,coal,0,.263,-.066,-.081,.349,-.066,.015);
        rod(p,coal,0,.263,-.066,.084,.29,-.066,.016);
        oval(p,red,0,.263,-.073,.023,.023,.023);
        break
      }
      case 'copperKeeper':{
        vest(copper);
        for(const s of [-1,1])oval(h,dark,.075*s,-.128,-.26,.103,.053,.068);
        const p=grip(.084,.743,.558);
        ring(p,coal,0,-.05,0,.109,.016);
        rod(p,teal,0,-.171,0,0,-.127,0,.174,.101);
        rod(p,coal,0,-.401,0,0,-.162,0,.151);
        for(const [i,c] of [red,lemon,jade].entries()){
          rod(p,c,0,-.39+.076*i,0,0,-.324+.076*i,0,.155)
        }
        for(const s of [-1,1])box(p,coal,.142*s,-.286,-.062,.025,.26,.038);
        rod(p,teal,0,-.434,0,0,-.393,0,.167);
        break
      }
      case 'copperEngineer':{
        vest(teal);
        const p=grip(.188,.855,.468);
        box(p,steel,0,.081,0,.089,.663,.086);
        box(p,coal,0,-.082,0,.102,.29,.104);
        box(p,red,0,-.178,0,.108,.052,.107);
        box(p,steel,0,.41,0,.26,.114,.097);
        for(const s of [-1,1]){
          box(p,steel,s*.114,.492,0,.067,.207,.11,-s*.13);
          box(p,white,s*.114,.512,-.061,.028,.145,.022,-s*.13)
        }
        break
      }
      case 'copperPax':{
        helmet(gold);vest(copper);
        for(let i=0;i<3;i++)ring(b,dark,0,.254,.332+i*.065,.242,.036);
        const p=grip(.211,.95,.363);
        for(let i=0;i<3;i++)ring(p,i===1?rust:copper,0,-.158,.052*i,.203,.032);
        for(const s of [-1,1])box(p,gold,.178*s,-.07,.051,.096,.063,.196,.44*s);
        rod(p,copper,.162,-.271,.05,.293,-.081,.04,.022);
        rod(p,coal,.284,-.096,.055,.34,.011,.054,.038);
        break
      }
      case 'copperKite':{
        // A folded canvas glider on Kite’s harness.
        box(b,dark,0,.206,.272,.34,.382,.122);
        for(const s of [-1,1]){
          rod(b,coal,s*.102,.046,.331,s*.672,.834,.393,.025);
          for(let j=0;j<3;j++)spike(b,[gold,white,teal][j],s*.204,.28-.102*j,.322,s*(.67-.108*j),.826-.231*j,.372,.153-.017*j);
          box(h,white,s*.204,-.113,-.243,.077,.022,.026,s*.27)
        }
        break
      }
      case 'copperBrix':{
        oval(h,dark,0,-.236,-.155,.203,.151,.118);
        box(b,dark,0,.109,-.254,.408,.543,.071);
        for(const s of [-1,1]){
          box(b,rust,s*.134,.392,-.172,.06,.202,.095,-s*.33);
          oval(b,gold,s*.125,.333,-.299,.027,.027,.027)
        }
        box(b,copper,0,.161,-.303,.143,.143,.044,PI/4);
        const p=grip(.12,.833,.473);
        rod(p,dark,0,-.215,0,0,.362,0,.048);
        box(p,coal,0,.38,0,.455,.189,.191);
        for(const s of [-1,1]){
          box(p,steel,s*.239,.38,0,.077,.235,.221);
          box(p,gold,s*.117,.38,0,.041,.202,.2)
        }
        break
      }
      case 'copperPip':{
        badge(h,0,.226,-.359);
        box(b,dark,0,.233,.328,.484,.491,.31);
        box(b,copper,0,.249,.481,.428,.42,.055);
        for(const s of [-1,1]){
          box(b,gold,s*.138,.235,.521,.044,.49,.028);
          spike(h,white,s*.26,.136,.017,s*.562,.348,.125,.092)
        }
        const p=grip(.239,1.307,.303);
        box(p,0xe59949,0,.102,0,.431,.327,.265);
        box(p,lemon,0,.104,0,.047,.353,.281);
        box(p,lemon,0,.107,0,.44,.047,.286);
        box(p,white,.113,.181,-.142,.147,.084,.027);
        for(let i=0;i<5;i++)box(p,coal,.066+.024*i,.183,-.158,i%2?.008:.015,.048,.009);
        break
      }
      case 'copperSola':{
        peakedCap(storm,0x911550);
        for(const s of [-1,1])box(h,jade,s*.31,-.123,-.076,.057,.095,.04,PI/4);
        const p=grip(.198,.973,.446);
        rod(p,coal,0,-.144,0,0,.258,0,.032);
        rod(p,gold,0,.358,.041,0,.358,-.017,.167);
        rod(p,jade,0,.358,-.02,0,.358,-.04,.139);
        box(p,white,0,.358,-.05,.154,.056,.025);
        break
      }
      default:
        // The rail crew pin a punched brass pass to each returning rival's lapel.
        box(b,copper,-.204,.25,-.226,.13,.188,.026,-.28);
        box(b,lemon,-.204,.25,-.251,.1,.163,.021,-.28);
        box(b,coal,-.213,.217,-.267,.051,.043,.017,-.28);
        oval(b,teal,-.191,.292,-.269,.021,.021,.021);
        break
    }
  }
  function hollowKit(role,h,b,grip){
    const bark=0x633728,amber=0xc87224,sun=0xffdc57,leaf=0x7fc94b,lime=0xd4ed73,fern=0x287044,
      blue=0x175875,pink=0xf592b7,teal=0x269e97;
    function sprout(part,x,y,z){
      spike(part,leaf,x,y,z,x-.16,y+.109,z,.063);
      spike(part,lime,x,y,z,x+.11,y+.17,z,.056);
      oval(part,gold,x,y,z-.026,.041,.041,.03)
    }
    function hat(c,band){
      oval(h,c,0,.174,.018,.515,.053,.524);
      rod(h,c,0,.158,.02,0,.452,.02,.387,.215,14);
      rod(h,band,0,.201,.02,0,.27,.02,.379,.341,14);
      sprout(h,-.26,.246,-.264)
    }
    function flower(x,y,z,c){
      for(let i=0;i<5;i++)oval(h,c,x+cos(i*PI*.4)*.074,y+sin(i*PI*.4)*.074,z,.053,.052,.034);
      oval(h,gold,x,y,z-.022,.061,.061,.04)
    }
    function apron(c){
      box(b,c,0,.145,-.22,.335,.444,.047);
      box(b,bark,0,.057,-.253,.25,.125,.028);
      for(const s of [-1,1])box(b,c,.131*s,.388,-.16,.058,.181,.064,-s*.29)
    }
    function bell(p,x,y,z,r){
      oval(p,amber,x,y-r*.87,z,r*.28,r*.36,r*.28);
      rod(p,gold,x,y-r*.81,z,x,y+.023,z,r,r*.52);
      rod(p,sun,x,y-r*.84,z,x,y-r*.67,z,r*1.03)
    }
    switch(role){
    case 'terra':{
      // Layered leaf epaulettes and green cloak from the Guardian portrait.
      rod(b,0x3e652d,0,-.32,.244,0,.48,.103,.352,.254);
      oval(b,0x467233,0,.47,.014,.399,.117,.282);
      for(const s of [-1,1]){
        for(let i=0;i<3;i++)spike(b,[fern,leaf,lime][i],s*.143,.425,-.177-i*.033,s*(.463-.076*i),.119+.078*i,-.159-i*.043,.089);
        box(b,gold,s*.125,.416,-.257,.312,.027,.035,s*.38);
        spike(h,fern,s*.242,.162,-.255,s*.482,.378,-.198,.095);
        spike(h,leaf,s*.254,.159,-.261,s*.251,.455,-.184,.086);
        oval(h,gold,s*.277,.16,-.268,.045,.045,.035)
      }
      box(b,gold,0,.354,-.277,.114,.114,.033,PI/4);
      box(b,lime,0,.354,-.298,.073,.073,.035,PI/4);
      const p=grip(.24,1.25,.58);
      rod(p,bark,0,-.837,0,0,.798,0,.032,.043);
      for(let i=0;i<3;i++)rod(p,gold,0,.62+i*.062,0,0,.65+i*.062,0,.051);
      for(let s of [-1,1])spike(p,leaf,0,.733,0,s*.199,1.042,0,.095);
      oval(p,sun,0,.911,0,.084,.157,.086);
      break
    }
    case 'rivenTree':
      sprout(b,-.179,.301,-.24);
      break;
    case 'ivy':{
      const p=grip(.25,1.43,.37);
      box(p,bark,-.068,.118,-.06,.351,.422,.092,.093);
      box(p,fern,-.068,.118,-.119,.336,.41,.038,.093);
      box(p,gold,-.068,.119,-.146,.178,.178,.026,.88);
      sprout(p,-.066,.087,-.166);
      break
    }
    case 'seedKeeper':
    case 'hollowVendor':{
      const seed=role==='seedKeeper',p=grip(.196,.89,.55);
      hat(seed?0xffd677:fern,seed?fern:gold);
      if(seed)oval(h,0xd6dbec,0,-.222,-.178,.193,.161,.123);
      else apron(blue);
      rod(p,amber,0,-.214,0,0,.017,0,.116,.175);
      rod(p,bark,0,-.014,0,0,.038,0,.185);
      for(let i=-1;i<=1;i++)oval(p,seed?gold:i===0?leaf:0xee4444,i*.089,.069-.04*i*i,0,.081,.092,.085);
      if(seed)sprout(p,0,.141,0);
      sprout(b,-.117,.315,-.269);
      break
    }
    case 'nursery':{
      hat(0xf2bb62,teal);apron(0xffe5b3);
      const p=grip(.074,.57,.545);
      ring(p,blue,0,-.062,0,.127,.022);
      rod(p,teal,0,-.357,0,0,-.129,0,.161,.156);
      rod(p,blue,0,-.14,0,0,-.113,0,.166);
      rod(p,teal,.078,-.318,0,.331,-.09,0,.064,.035);
      rod(p,gold,.312,-.11,0,.369,-.052,0,.039,.078);
      break
    }
    case 'hollow_tess':{
      flower(-.303,.165,-.198,white);apron(fern);
      const p=grip(.2,1.17,.44);
      rod(p,amber,0,-.089,0,0,.13,0,.103,.148);
      rod(p,bark,0,.081,0,0,.136,0,.154);
      sprout(p,0,.143,0);
      for(let i=-2;i<=2;i++)spike(p,i===0?pink:white,0,.237,0,i*.065,.415-.027*i*i,0,.066);
      break
    }
    case 'hollow_lev':{
      const p=grip(.19,1.03,.435);
      for(let s of [-1,1]){
        rod(p,ink,s*.079,.04,.059,s*.079,.04,-.185,.066,.083);
        rod(p,aqua,s*.079,.04,-.183,s*.079,.04,-.19,.053)
      }
      box(p,bark,0,.06,-.064,.152,.061,.08);
      spike(h,amber,-.268,.186,-.219,-.478,.475,-.141,.078);
      break
    }
    case 'hollow_uma':{
      flower(.295,.151,-.231,0xd086ff);
      const p=grip(.172,1.256,.436);
      oval(p,teal,0,.031,-.039,.143,.162,.141);
      rod(p,aqua,0,.098,-.038,0,.237,-.038,.064);
      rod(p,amber,0,.234,-.038,0,.299,-.038,.061);
      sprout(p,0,.282,-.038);
      oval(p,white,.073,.081,-.154,.02,.036,.017);
      break
    }
    case 'hollow_elio':
      for(const s of [-1,1]){
        rod(b,bark,0,.12,.227,s*.826,.781,.229,.027);
        spike(b,0xf89921,s*.238,.162,.245,s*.819,.794,.245,.17);
        spike(b,white,s*.316,.083,.242,s*.731,.49,.253,.126);
        spike(b,teal,s*.287,.03,.24,s*.612,.264,.237,.107)
      }
      break;
    case 'hollow_nora':{
      const p=grip(.185,1.194,.418);
      rod(p,bark,0,-.188,0,0,.082,0,.031);
      bell(p,0,-.146,0,.177);
      for(const s of [-1,1])bell(h,.301*s,-.096,-.139,.078);
      apron(0x9b4320);break
    }
    case 'hollow_aldan':{
      const p=grip(.188,1.222,.526);
      oval(h,0x51362a,0,-.237,-.154,.212,.17,.128);
      for(let s of [-1,1])oval(b,teal,s*.281,.42,0,.147,.112,.189);
      rod(p,blue,0,-.795,0,0,.516,0,.034);
      ring(p,gold,0,.657,0,.156,.028);
      box(p,aqua,0,.657,0,.126,.126,.126,PI/4);
      break
    }
    case 'hollowMedic':
      rod(h,white,0,.202,0,0,.415,0,.369,.31);
      rod(h,teal,0,.184,0,0,.233,0,.372);
      box(h,0xe33f78,0,.316,-.343,.162,.041,.038);
      box(h,0xe33f78,0,.316,-.343,.041,.152,.038);
      sprout(b,-.126,.313,-.225);break;
    case 'hollowResidentA':
      flower(.267,.214,-.278,sun);break;
    case 'hollowResidentB':
      for(let s of [-1,1])ring(h,ink,s*.112,-.036,-.334,.101,.012);
      box(h,ink,0,-.026,-.334,.049,.018,.014);
      sprout(h,-.276,.191,-.222);break
    }
  }
  function fernKit(role,h,b,grip){
    const leaf=0x5fba3e,lime=0xc4ed51,wood=0x6c3528,stem=0x176346,
      brass=0xd98724,red=0xe5414a,linen=0xffe4a8,blue=0x19406b;
    function flower(part,x,y,z,c){
      for(let i=0;i<5;i++){
        const a=i*PI*.4;
        oval(part,c,x+cos(a)*.064,y+sin(a)*.064,z,.047,.046,.032)
      }
      oval(part,gold,x,y,z-.026,.049,.049,.027)
    }
    function hat(c,band,r){
      oval(h,c,0,.271,.035,.396,.219,.41);
      oval(h,c,0,.153,-.021,r,.048,r);
      rod(h,band,0,.174,.03,0,.265,.03,.401,.395,14);
      spike(h,leaf,-.236,.211,-.312,-.433,.362,-.379,.068);
      spike(h,lime,-.253,.235,-.312,-.277,.459,-.367,.062)
    }
    function basket(p){
      rod(p,brass,0,-.336,0,0,-.142,0,.141,.219,10);
      for(let j=0;j<3;j++)rod(p,wood,0,-.32+j*.08,0,0,-.3+j*.08,0,.157+j*.034);
      for(const s of [-1,1])rod(p,wood,s*.199,-.148,0,0,.076,0,.022);
    }
    function mantle(c){
      oval(b,c,0,.464,0,.349,.081,.284);
      for(let i=-2;i<=2;i++)spike(b,i%2?leaf:c,.126*i,.464,-.233+.024*Math.abs(i),.176*i,.292,-.271+.022*Math.abs(i),.092);
      box(b,gold,0,.426,-.298,.099,.099,.033,PI/4)
    }
    function pack(c){
      box(b,wood,0,.184,.341,.434,.462,.229);
      box(b,c,0,.126,.462,.398,.221,.043);
      for(const s of [-1,1])box(b,linen,s*.111,.18,.493,.045,.369,.026);
      rod(b,c,-.274,.409,.395,.274,.409,.395,.102)
    }
    switch(role){
      case 'fernWren':{
        hat(0xffbd40,stem,.594);flower(h,.244,.236,-.331,white);
        const p=grip(.199,1.237,.418);
        rod(p,0xb44933,0,.017,0,0,.214,0,.111,.167);
        rod(p,0xf98949,0,.199,0,0,.241,0,.184);
        rod(p,stem,0,.241,0,0,.472,0,.027);
        for(const s of [-1,1])spike(p,s<0?leaf:lime,0,.318,0,.186*s,.433,0,.074);
        flower(p,0,.526,0,red);break
      }
      case 'fernDell':{
        oval(h,0x933b37,0,-.215,-.165,.184,.122,.125);
        for(const s of [-1,1])oval(h,wood,s*.078,-.121,-.278,.109,.049,.071);
        box(b,linen,0,.131,-.249,.386,.534,.045);
        box(b,wood,0,.102,-.276,.361,.137,.027);
        const p=grip(.179,1.091,.403);
        oval(p,linen,0,.198,0,.199,.222,.188);
        rod(p,linen,0,.371,0,0,.458,0,.063,.124);
        rod(p,red,0,.359,0,0,.398,0,.117);
        for(let i=-1;i<=1;i++){
          rod(p,wood,0,.374,0,i*.143,.603,0,.011);
          for(let j=0;j<3;j++)oval(p,gold,i*(.111+.021*j),.526+.054*j,0,.036,.042,.037)
        }
        break
      }
      case 'fernGuide':{
        mantle(stem);pack(0xe89f35);
        const p=grip(.19,.24,.34);
        rod(p,wood,0,-.588,0,0,.886,.016,.048,.064);
        rod(p,gold,0,.699,.016,0,.762,.016,.078);
        for(const s of [-1,1])spike(p,wood,0,.75,0,s*.173,.97,.03,.068);
        box(p,aqua,0,.997,.031,.213,.213,.121,PI/4);
        box(p,white,0,1.016,-.033,.083,.083,.018,PI/4);break
      }
      case 'fernLyle':{
        hat(0xa82c4c,0xffa443,.49);
        for(let i=-2;i<=2;i++)oval(h,linen,.29*sin(i),.413+.051*cos(i*4),-.29*cos(i),.057,.038,.054);
        const p=grip(.225,1.119,.387);basket(p);
        for(let i=-1;i<=1;i++){
          rod(p,white,.111*i,-.15,.091*i,.111*i,-.029,.091*i,.028);
          oval(p,i===0?red:gold,.111*i,-.053,.091*i,.087,.069,.087)
        }
        break
      }
      case 'fernHazel':{
        pack(0xdf6630);flower(h,-.272,.232,-.263,0xf5abda);
        const p=grip(.361,1.169,.335);
        box(p,stem,0,.106,0,.313,.389,.064);
        box(p,linen,0,.102,-.043,.265,.342,.025);
        for(const s of [-1,1])box(p,leaf,s*.058,.201,-.063,.062,.118,.015,-s*.628);
        for(let i=0;i<3;i++)box(p,wood,0,.087-i*.041,-.063,.175,.017,.013);
        break
      }
      case 'fernSyl':{
        mantle(0x288764);
        for(const s of [-1,1]){
          rod(h,brass,s*.227,.184,-.096,s*.345,.46,-.14,.063,.034);
          spike(h,brass,s*.312,.374,-.14,s*.492,.477,-.147,.041);
          spike(h,gold,s*.345,.46,-.14,s*.295,.649,-.159,.034);
          flower(h,.237*s,.139,-.269,s>0?white:0xff8f8a)
        }
        const p=grip(.294,1.123,.411);
        rod(p,brass,0,-.063,0,0,.093,0,.063,.089);
        oval(p,aqua,0,.227,0,.135,.159,.135);
        oval(p,white,-.048,.269,-.113,.045,.056,.018);
        break
      }
      case 'fernArlo':{
        pack(stem);
        const p=grip(.451,1.305,.328);
        for(const s of [-1,1]){
          rod(p,blue,.108*s,.072,.153,.108*s,.072,-.17,.062,.112);
          rod(p,gold,.108*s,.072,-.134,.108*s,.072,-.186,.113);
          rod(p,aqua,.108*s,.072,-.189,.108*s,.072,-.199,.091)
        }
        break
      }
      case 'fernRival2':{
        oval(h,white,0,.305,0,.427,.139,.431);
        rod(h,white,0,.129,0,0,.257,0,.367,.395,18);
        rod(h,blue,0,.151,0,0,.209,0,.388,.394,18);
        box(h,gold,0,.196,-.398,.108,.108,.028,PI/4);
        for(let j=0;j<3;j++)ring(b,brass,0,.229,.289+.053*j,.196,.027);
        const p=grip(.21,1.138,.246);
        rod(p,blue,0,-.162,.147,0,.163,-.145,.071,.096);
        rod(p,brass,0,.13,-.114,0,.23,-.209,.12);
        rod(p,aqua,0,.23,-.209,0,.243,-.222,.097);
        break
      }
      case 'fernRival3':{
        hat(stem,wood,.548);
        mantle(0x7d3c23);pack(0x469054);
        for(const s of [-1,1]){
          box(h,white,s*.203,-.109,-.256,.093,.018,.018,.355*s);
          box(h,red,s*.203,-.137,-.247,.076,.018,.018,.355*s)
        }
        const p=grip(.231,1.15,.32);
        ring(p,brass,0,.183,-.068,.145,.03);
        oval(p,blue,0,.183,-.071,.138,.14,.031);
        spike(p,red,0,.181,-.101,.055,.292,-.104,.039);
        spike(p,white,0,.181,-.101,-.055,.07,-.104,.039);
        break
      }
    }
  }
  function moonKit(role,h,b,grip){
    const navy=0x223763,red=0xf23b45,lime=0xa8ff83,bronze=0xd78329,amber=0xffd24d;
    const gear=k=>coastKit(k,h,b,grip);
    switch(role){
      case 'skipper':
        gear('captain');
        ring(b,white,0,.211,.316,.191,.045);
        for(const s of [-1,1])box(b,red,s*.186,.211,.316,.096,.078,.096);
        break;
      case 'nella':{
        // Voltrix insignia on the east key holder.
        box(b,navy,0,.271,-.263,.281,.275,.028,PI/4);
        for(const s of [-1,1]){
          box(b,amber,-.022*s,.27+.055*s,-.291,.062,.146,.028,-.614);
          spike(h,gold,s*.395,.035,-.006,s*.479,.252,.063,.05)
        }
        box(b,amber,0,.269,-.296,.133,.046,.028);
        ring(h,gold,-.29,-.162,-.097,.052,.015);
        break
      }
      case 'moon_aya':
        // Straw hat with a coral ribbon and the hook of a lure.
        oval(h,amber,0,.139,.009,.473,.034,.449);
        rod(h,gold,0,.134,0,0,.454,0,.358,.239,16);
        rod(h,red,0,.164,0,0,.242,0,.359,.331,16);
        ring(h,gold,.291,-.137,-.092,.063,.014);
        spike(h,red,.278,-.169,-.092,.244,-.259,-.094,.034);
        break;
      case 'moon_ivo':
        gear('tideRen');
        for(const s of [-1,1])box(b,white,.187*s,.086,-.16,.091,.163,.059,s*.32);
        break;
      case 'moon_lux':
      case 'moon_sol':{
        // A pair of wardens guard opposite terraces. One bears a lunar
        // staff, the other a solar disk struck from the same bronze.
        const west=role==='moon_lux',c=west?aqua:amber,metal=west?0xd5ecff:bronze;
        rod(h,navy,0,.086,0,0,.173,0,.374,.38,20);
        rod(h,metal,0,.099,0,0,.126,0,.378,.384,20);
        box(h,metal,0,.162,-.383,.131,.131,.039,PI/4);
        box(h,c,0,.162,-.409,.082,.082,.021,PI/4);
        for(const s of [-1,1]){
          spike(h,metal,.252*s,.136,-.199,.389*s,.395,-.163,.077);
          oval(b,navy,.227*s,.427,.033,.159,.099,.153);
          box(b,c,.237*s,.415,-.124,.078,.078,.021,PI/4)
        }
        const p=grip(.297,1.073,.535);
        rod(p,navy,0,-.71,0,0,.74,0,.034);
        for(const y of [-.661,.51,.686])rod(p,metal,0,y,0,0,y+.062,0,.058);
        ring(p,metal,0,.875,0,.178,.034);
        if(west){
          ring(p,aqua,.044,.891,0,.107,.019);
          box(p,white,.041,.889,0,.073,.073,.046,PI/4)
        }else{
          oval(p,c,0,.875,0,.116,.116,.069);
          for(let i=0;i<8;i++){
            const u=sin(i*PI/4),v=cos(i*PI/4);
            spike(p,c,.143*u,.875+.143*v,0,.262*u,.875+.262*v,0,.044)
          }
        }
        break
      }
      case 'moonResidentA':
        gear('stormTowerHost');
        oval(h,0x7d3527,0,-.238,-.118,.173,.103,.159);
        break;
      case 'moonResidentB':
        gear('coastResidentA');
        break;
      case 'moonMara':{
        // A torn knot and the striped bait label point to the reef lab.
        const p=grip(.267,1.304,.461);
        rod(p,bronze,0,-.197,0,0,.321,0,.036);
        for(let n=0;n<=4;n++)rod(p,n%2?aqua:white,0,.102+.039*n,0,0,.14+.039*n,0,.108);
        box(p,white,-.122,.026,-.051,.222,.16,.039,.12);
        for(let i=0;i<7;i++)box(p,ink,-.191+.023*i,.024,-.081,i%3?.009:.021,.091,.021);
        rod(p,white,.029,.201,-.067,-.123,.083,-.056,.013);
        break
      }
      case 'moonFinn':{
        // Pennant keeper at the arena.
        const p=grip(.32,1.076,.369);
        rod(p,navy,0,-.17,0,0,.587,0,.022);
        oval(p,amber,0,.59,0,.044,.043,.044);
        for(let i=0;i<5;i++)
          box(p,i%2?red:white,.04+.074*i,.386,0,.077,.291-.043*i,.022);
        for(const s of [-1,1])rod(b,white,s*.127,.438,-.229,0,.246,-.291,.016);
        ring(b,navy,0,.197,-.298,.064,.021);
        oval(b,amber,0,.197,-.302,.053,.053,.021);
        break
      }
      case 'moonLost':
        gear('lifeboatHost');
        oval(h,0x8d96ac,0,-.227,-.148,.205,.134,.136);
        break;
      case 'moonDoctor':{
        for(const s of [-1,1])ring(h,navy,s*.123,-.034,-.338,.096,.014);
        box(h,navy,0,-.025,-.344,.077,.021,.016);
        const p=grip(.355,1.291,.392);
        box(p,navy,-.042,.078,-.051,.321,.293,.043);
        box(p,0x008eae,-.042,.078,-.075,.296,.257,.022);
        for(let i=0;i<9;i++)box(p,i===6?lime:aqua,-.168+i*.031,.078,-.097,.017,.081+.05*sin(2*i),.023);
        break
      }
      case 'moonNurse':gear('surfClinicHost');break;
      case 'moonVendor':gear('vendorHal');break;
      case 'moonFisher':gear('sailLoftHost');break
    }
  }
  function character(l,role='',scale=1,hue){
    const root=bone();root.name=role||'Seeker';
    const masked=role==='ghostMask';
    const npc=!!role,skin=masked?ink:colors.skinColor[l.skinColor],pants=colors.trousers[l.trousers],boots=colors.boots[l.boots],bootEdge=bootTrim[l.boots];
    const hair=role==='pierAngler'?0x9454cf:role==='roadRival1'?0x376ed3:Object.hasOwn(localHair,role)?localHair[role]:colors.hairColor[l.hairColor],brown=shade(hair,.51);
    const coat=hue||colors.jacket[l.jacket],navy=hue?shade(hue,.53):edges[l.jacket],trim=role==='nurse'?0xe73c63:role==='lyra'?0xeab25e:trims[l.jacket],zip=l.jacket===3?0x74c9ec:white;
    const hip=bone(root,0,.72,0),body=bone(hip),head=bone(body,0,.78,-.012);
    const waist=l.sex?.193:.219, shoulder=l.sex?.214:.239;
    oval(hip,pants,0,.013,0,.217,.145,.15);
    rod(body,coat,0,.04,0,0,.461,0,waist,shoulder);
    rod(body,trim,0,.028,0,0,.062,0,waist+.013);
    rod(body,navy,0,.056,0,0,.138,0,waist+.018);
    box(body,ink,0,.25,-.2,.189,.403,.06);
    if(l.jacket===0||l.jacket===1||role==='postmaster'){
      box(body,zip,0,.275,-.236,.051,.409,.018,-.58);
      box(body,zip,0,.25,.218,.063,.439,.033,-.79);
    }else box(body,trim,0,.272,-.236,.021,.324,.018);
    box(body,trim,0,.102,-.239,.111,.071,.025);box(body,ink,0,.102,-.254,.071,.039,.012);
    rod(body,skin,0,.44,0,0,.598,0,.101);
    if(l.jacket===3||role==='lyra'){
      rod(body,coat,0,.211,0,0,-.096,0,waist+.006,.264);
      box(body,jet,0,.065,-.231,.182,.32,.048);
      box(body,trim,0,.114,-.268,.096,.051,.028);
    }
    const hood=l.jacket===1||role==='lyra'||role==='nurse'?.071:.139;
    oval(body,navy,0,.424,.095,.25,hood,.188);
    oval(body,l.jacket===2?trim:zip,0,.48,.096,.252,hood*.78,.182);
    oval(body,navy,0,.517,.079,.196,.074,.168);
    if(!npc||l.waist==='pouch'){
      box(body,navy,0,.201,.244,.248,.196,.105);
      box(body,trim,0,.231,.303,.235,.023,.014);
      box(body,aqua,0,.233,.315,.06,.06,.013,PI/4)
    }
    if(l.neck==='scarf'){
      const scarf=role==='marina'?0x43c2e2:l.jacket===2?0x46c3ff:0xe6344d;
      oval(body,scarf,0,.481,-.025,.28,.087,.275);
      box(body,scarf,-.148,.342,-.236,.114,.291,.055,.23);
      box(body,scarf,-.157,.331,.291,.087,.315,.035,-.35)
    }
    if(l.waist==='pouch'){
      box(body,0x683529,-.182,.076,-.187,.156,.165,.116);
      box(body,0xad6032,-.182,.11,-.232,.159,.091,.057);
      box(body,gold,-.182,.092,-.265,.044,.037,.015)
    }
    let tail;
    const eyes=bone(head),lips=bone(head);
    if(masked)tail=bone(head);
    else{
      oval(head,skin,0,0,-.03,.307,.305,.287);
      tail=locks(head,l,hair,brown);
      headwear(head,l,role==='roadRival'||role==='pierRen'?0xe97521:Object.hasOwn(capPaint,role)?capPaint[role]:coat,trim);
      const mouth=0x772d2d;
      rod(lips,mouth,-.044,-.152,-.27,0,-.16,-.271,.008);
      rod(lips,mouth,.044,-.152,-.27,0,-.16,-.271,.008);
    }
    const limbs=[];
    for(const s of [-1,1]){
      if(!masked){
        oval(head,skin,s*.292,-.043,-.029,.053,.074,.052);
        eye(eyes,s,.115,-.04,-.29,l.sex?.062:.058,role==='roadRival1'?0xff896b:role==='pierAngler'?aqua:Object.hasOwn(localEyes,role)?localEyes[role]:colors.eyeColor[l.eyeColor]);
        if(l.sex)box(eyes,ink,.136*s,.002,-.316,.064,.014,.016,.27*s);
        box(head,(role==='riven'||role==='rivenTree'||role==='ghostRiven')?jet:brown,s*.116,.046,-.295,.096,.018,.014,((role==='riven'||role==='rivenTree'||role==='ghostRiven')?.32:.125)*s);
      }
      box(body,trim,s*.105,.252,-.221,.022,.418,.025);
      if(l.jacket===1)box(body,navy,s*.169,.21,-.17,.119,.111,.065);
      if(l.jacket===5||l.jacket===2)box(body,trim,s*.208,.341,.122,.072,.113,.047,-.41*s);
      const arm=bone(body,s*(shoulder+.009),.393,0),wrist=bone(arm,0,-.282,0);
      oval(arm,coat,0,-.079,0,.102,.178,.113);
      rod(arm,navy,0,-.113,0,0,-.284,0,.099,.103);
      rod(arm,trim,0,-.067,0,0,-.107,0,.107,.108);
      rod(arm,zip,0,-.245,0,0,-.289,0,.108);
      const long=[2,3,5].includes(l.jacket)&&role!=='lyra';
      rod(wrist,long?coat:skin,0,.009,0,0,-.191,0,long?.101:.073,long?.077:.052);
      oval(wrist,skin,0,-.228,-.008,.074,.086,.081);
      if(l.gloves==='fingerless'){
        rod(wrist,ink,0,-.16,0,0,-.258,-.007,.076,.086);
        rod(wrist,trim,0,-.165,0,0,-.193,-.004,.081);
      }
      if(s===1&&l.wrist==='scanner'){
        rod(wrist,ink,0,-.072,0,0,-.165,0,.094);
        box(wrist,jet,.08,-.107,0,.041,.139,.139);
        box(wrist,aqua,.102,-.107,0,.017,.094,.111);
        box(wrist,white,.111,-.109,0,.01,.057,.016)
      }
      const leg=bone(hip,.112*s,0,0),shin=bone(leg,0,-.301,0);
      rod(leg,pants,0,0,0,0,-.325,0,.113,.093);
      box(leg,shade(pants,.64),s*.091,-.181,0,.072,.163,.138);
      box(leg,trims[l.trousers],s*.092,-.136,0,.082,.025,.146);
      oval(shin,pants,0,0,0,.101,.108,.108);
      rod(shin,pants,0,0,0,0,-.21,0,.096,.086);
      const foot=bone(shin);
      const top=l.boots===3?-.09:l.boots===2?-.216:-.181;
      rod(foot,boots,0,top,0,0,-.365,0,.104,.098);
      rod(foot,bootEdge,0,top,0,0,top-.028,0,.11);
      oval(foot,boots,0,-.333,-.043,.103,.079,.162);
      box(foot,ink,0,-.389,-.039,.186,.055,.267);
      box(foot,bootEdge,0,-.361,-.036,.191,.016,.271);
      for(let i=0;i<2;i++)box(foot,bootEdge,0,-.245-i*.037,-.099-i*.029,.095,.016,.026);
      limbs.push({s,arm,wrist,leg,shin,foot});
    }
    if((role==='riven'||role==='rivenTree'||role==='ghostRiven')){
      rod(head,0x9b594b,-.182,.019,-.256,-.169,-.164,-.213,.009);
      for(let s of [-1,1])box(body,0xc7293d,s*.158,.461,-.137,.123,.259,.08,-s*.81);
    }
    if(role==='lyra'){
      box(body,jet,-.157,.293,-.181,.118,.142,.074);box(body,white,-.157,.287,-.223,.094,.102,.021);
      box(body,0x1886b1,-.151,.275,-.237,.079,.018,.013);
      const a=limbs[0].wrist;
      box(a,0x11355d,-.041,-.267,.001,.264,.074,.33);
      box(a,aqua,-.041,-.311,.001,.228,.019,.295);
      for(let i=0;i<3;i++)box(a,0x00869c,-.051,-.326,-.084+i*.062,.166,.016,.021)
    }
    if(role==='nurse'||role==='baker'||role==='sailor'){
      const n=role==='nurse',b=role==='baker';
      rod(head,white,0,.206,0,0,b?.502:.425,0,.359,.344);
      rod(head,n?trim:navy,0,.189,0,0,.235,0,.363);
      if(n){box(head,trim,0,.318,-.358,.128,.033,.029);box(head,trim,0,.318,-.359,.033,.126,.029)}
      if(b)for(let i=-1;i<=1;i++)oval(head,white,i*.166,.49,0,.192,.171,.282)
    }
    if(role==='lightkeeper'||role==='quayTom')oval(head,brown,0,-.233,-.145,.172,.123,.088);
    if(role==='curator')for(let s of [-1,1]){ring(head,gold,s*.123,-.038,-.332,.093,.011);box(head,gold,0,-.025,-.334,.084,.016,.012)}
    if(role==='marina'){
      for(let s of [-1,1]){
        oval(body,0xd4e5f3,.244*s,.401,0,.122,.102,.163);
        box(head,aqua,s*.297,-.145,-.067,.043,.058,.033,PI/4)
      }
      box(body,aqua,0,.383,-.266,.083,.083,.028,PI/4)
    }
    if(npc){
      pierKit(role,head,body,limbs);

      /* town6 cast */
      // Counter orders, courier post and the artisan’s mallet move with the wrist.
      const activity=role==='lyra'?'study':role==='quayKit'||role==='postmaster'?'mail':
        role==='quayMia'||role==='merchant'||role==='curator'?'ledger':role==='quayTom'?'tool':'';
      const residentRig={hip,body,head,tail,limbs,eyes,lips,scanner:true,role,activity};
      if(activity==='mail'&&!limbs[0].grip){
        const letter=bone(limbs[0].wrist,0,-.233,-.049);
        letter.rotation.x=-1.41;
        box(letter,0xb06e39,0,0,0,.33,.243,.072);
        box(letter,0xffebbf,0,0,-.044,.31,.222,.018);
        for(const side of [-1,1])box(letter,0xb98952,.072*side,.04,-.059,.171,.014,.014,.52*side);
        oval(letter,0xe33036,0,-.005,-.061,.035,.036,.017)
      }else if(activity==='ledger'&&!limbs[0].grip){
        const pad=bone(limbs[0].wrist,-.013,-.238,-.037);
        pad.rotation.x=-1.82;
        box(pad,0x153352,0,0,0,.25,.325,.049);
        box(pad,0xffedac,0,.126,-.033,.193,.054,.02);
        box(pad,0x78e1cf,0,.006,.028,.2,.277,.014);
        for(let i=0;i<3;i++)box(pad,0x185775,-.018,.086-i*.06,.038,.122,.016,.012)
      }else if(activity==='tool'&&!limbs[1].grip){
        const wood=bone(limbs[1].wrist,0,-.235,-.03);
        rod(wood,0x8f492a,0,-.12,0,0,.067,-.389,.028);
        box(wood,0x44546a,0,.057,-.307,.149,.201,.119);
        box(wood,0xe2ae56,0,.133,-.304,.15,.04,.124)
      }
      Object.defineProperty(root.userData,'seekerRig',{value:residentRig});
    }
    bake(root);
    root.scale.setScalar(scale);
    if(!npc){
      let mask,pack;
      Object.defineProperty(root.userData,'seekerRig',{value:{hip,body,head,tail,limbs,eyes,lips,scanner:l.wrist==='scanner'}});
      root.userData.setDiveGear=enabled=>{
        if(!pack){
          if(!enabled)return;
          mask=bone(head);pack=bone(body);
          diveGear(mask,pack,trim===white?gold:trim,0xd4ebf4);
          bake(mask);bake(pack)
        }
        mask.visible=pack.visible=!!enabled
      }
    }
    root.userData.animate=(t=0,m=0,p=0)=>{
      const step=sin(p),sway=sin(t*2.54+role.length);
      hip.position.y=.72+.012*sway*(1-m)+.059*m*step*step;
      body.rotation.set(-.158*m+.016*sway,.18*m*step,-.032*m*cos(p));
      head.rotation.set(.105*m+.014*sin(p*2)*m,.139*sin(t*1.33)*(1-m)-.122*m*step,.021*sway);
      tail.rotation.set(-.16*m+.132*sin(2*p)*m,.134*sway+.11*m*step,0);
      for(const {s,arm,wrist,leg,shin,grip} of limbs){
        const swing=s*step,held=role==='lyra'&&s===-1;
        arm.rotation.set(held?.47:-.192-.71*m*swing+.037*sway,0,s*(.17+.088*m));
        wrist.rotation.x=held?1.02:.29+.97*m-.14*m*swing;
        if(grip){
          arm.rotation.set(grip.arm+.032*sway,0,grip.out);
          wrist.rotation.x=grip.bend-.021*sway;
        }
        leg.rotation.x=m*(.24+.72*swing);
        shin.rotation.x=-.035-m*(.23+.9*Math.max(0,-s*cos(p)));
      }
    };
    root.userData.animate();
    return root;
  }
  function makeHero(look){return character(clean(look))}
  function makeNPC(kind){
    const id=Object.hasOwn(aliases,kind)?aliases[kind]:kind,arr=Object.hasOwn(residents,id)?residents[id]:residents.guide;
    const [sex,hair,hairColor,skinColor,eyeColor,jacket,trousers,boots,headgear,detail,scale,hue]=arr;
    const l=clean({sex,hair,hairColor,skinColor,eyeColor,jacket,trousers,boots,headgear,
      neck:detail==='scarf'?'scarf':'none',waist:detail==='pouch'?'pouch':'none',wrist:detail==='scanner'||(id==='riven'||id==='rivenTree'||id==='ghostRiven')?'scanner':'none',gloves:detail==='gloves'||detail==='fingerless'?'fingerless':'none'});
    return character(l,id,scale,hue)
  }
  let opened;
  function edit(initialLook,onSave,onClose){
    if(opened)return;
    let look=clean(initialLook),section=0,timer,ending=false,actor,drag=0,rot=PI-.24;
    const returning=document.activeElement,dialog=document.createElement('dialog'),frame=document.createElement('div');
    const root=frame.attachShadow({mode:'open'});
    dialog.style.cssText='position:fixed;inset:0;left:0;top:0;display:block;width:100vw;max-width:none;height:100%;height:100dvh;max-height:none;margin:0;padding:0;outline:0;border:0;border-radius:0;overflow:hidden;z-index:2147483646;background:#0d2035;color:white;';
    dialog.setAttribute('aria-label','Customise your Seeker');
    frame.style.cssText='width:100%;height:100%;display:block;position:relative;';
    dialog.append(frame);document.body.append(dialog);
    const css=`
      :host{all:initial;display:block;color-scheme:dark;-webkit-text-size-adjust:100%;text-size-adjust:100%}
      *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      .studio{height:100%;width:100%;position:relative;color:#f5fcff;font:600 16px/1.25 system-ui,-apple-system,Arial,sans-serif;letter-spacing:0;background:#0b1f33;display:flex;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);user-select:none;-webkit-user-select:none;overscroll-behavior:none}
      button,input,select{font:inherit;color:inherit;background:#193652;border:1px solid #385569;min-height:44px;padding:8px 12px;border-radius:12px;appearance:none;-webkit-appearance:none;width:100%;min-width:0;text-align:left;cursor:pointer;touch-action:manipulation;outline-offset:2px}
      button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #70f3df}
      button:active{filter:brightness(1.26)}
      button{font-size:15px;text-align:center;white-space:nowrap}
      header{display:flex;align-items:center;gap:12px;padding:6px 16px;flex:0 0 auto;border-bottom:1px solid #2b4960}
      .icon{height:30px;width:30px;color:#52e1cf;flex:none}
      h1{font-size:20px;line-height:1.1;font-weight:840;letter-spacing:-.55px;flex:1;margin:0}
      .close{display:grid;place-items:center;flex:none;font:400 28px/1 system-ui;width:44px;border:0;padding:0;background:transparent;color:#bce5ed}
      main{display:grid;grid-template-columns:1fr;grid-template-rows:38% 1fr;min-height:0;flex:1;isolation:isolate}
      .stage{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 50% 60%,#39758e 0%,#215070 43%,#153248 87%);border-bottom:1px solid #3d667e}
      .stage:before{content:"";position:absolute;inset:0;background-image:radial-gradient(#85edff36 1px,transparent 1.2px);background-size:18px 18px;mask-image:linear-gradient(100deg,#000,transparent 46%,transparent 54%,#000)}
      canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;z-index:1}
      .hint{color:#b0dbe7;font-weight:600;font-size:12px;position:absolute;bottom:11px;left:16px;z-index:2;pointer-events:none}
      .spin{position:absolute;right:13px;bottom:10px;border-radius:50%;background:#0c273fc9;border:1px solid #72bed588;width:44px;padding:0;z-index:2;display:grid;place-items:center}
      .stage svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      aside{min-height:0;min-width:0;display:flex;flex-direction:column;gap:0}
      nav{display:flex;gap:6px;padding:9px 14px 6px;border-bottom:1px solid #315068}
      nav button{padding:0;font-size:14px;flex:auto;min-height:42px;color:#b3ccdb;border:1px solid transparent;background:none}
      nav button[aria-pressed=true]{background:#1b4457;color:#8af6df;border-color:#50b9ae}
      .scroll{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;scroll-padding-block:16px;padding:12px 17px 18px}
      .rows{margin:auto;max-width:500px;display:grid;gap:12px}
      .row{display:flex;align-items:center;gap:12px;width:100%;min-height:43px}
      .row label,.row span{flex:none;width:30%;font-size:14px;color:#dcebf2}
      .field{flex:1;position:relative;min-width:0}
      select{padding-right:26px;font-size:16px;text-overflow:ellipsis}
      .pick:after{content:'';position:absolute;right:14px;top:calc(50% - 6px);height:7px;width:7px;transform:rotate(45deg);border:solid #83d7e3;border-width:0 2px 2px 0;pointer-events:none}
      .outfit select{padding-left:41px}
      .sample{display:block;position:absolute;top:calc(50% - 10px);left:11px;width:20px;height:20px;border:1px solid #ffffff53;border-radius:7px;pointer-events:none}
      input{cursor:text;user-select:text;-webkit-user-select:text;background:#112b41;font-size:16px}
      .colors{display:flex;gap:0;justify-content:space-between;min-width:0;margin:0 -3px;flex:1}
      .colors button{width:16.66%;min-height:43px;background:none;border:0;padding:0;display:grid;place-items:center}
      .colors i{display:block;width:min(7.3vw,32px);aspect-ratio:1;border-radius:50%;border:1.5px solid #ffffff61}
      .colors button[aria-pressed=true] i{outline:2.5px solid #70efdc;outline-offset:2px}
      .colors button[aria-pressed=true] i:after{display:block;content:"";height:36%;width:18%;margin:21% auto 0;transform:rotate(45deg);border:2.5px solid white;border-width:0 2.5px 2.5px 0;filter:drop-shadow(0 1px 1px black)}
      .tip{text-align:left;margin:2px 0 0;color:#b0c8da;font-weight:450;font-size:14px}
      footer{display:flex;gap:9px;padding:10px 14px;flex:none;border-top:1px solid #315068}
      footer button{padding:8px 6px;flex:1;min-height:47px}
      .save{background:#6ceada;border:1px solid #90eadd;color:#092c3a;font-weight:850;flex:1.55}
      .warning{color:#fbcd72;font-size:14px;margin:0;padding:0 16px 10px}
      @media(min-width:700px),(min-aspect-ratio:6/5){
        main{grid-template-columns:minmax(215px,1fr) minmax(353px,1fr);grid-template-rows:100%}
        .stage{border-right:1px solid #315068;border-bottom:0}
        .colors i{width:min(4.15vw,32px)}
        .rows{gap:14px}
        .scroll{padding-top:17px}
        nav,footer{max-width:532px;width:100%;margin:auto}
        aside{border-left:1px solid #36536e}
      }
      @media(max-height:520px) and (orientation:landscape){
        header{position:absolute;top:calc(env(safe-area-inset-top) + 1px);left:calc(env(safe-area-inset-left) + 2px);z-index:3;background:transparent;border:none;padding:2px;gap:5px}
        .icon{display:none}
        h1{font-size:16px;order:2}
        nav{padding:5px 11px}
        nav button{min-height:37px}
        .scroll{padding:9px 16px 13px}
        footer{padding:7px 12px}
        footer button{min-height:42px}
        .rows{gap:6px}
      }
      @media(max-width:510px) and (max-height:747px){main{grid-template-rows:34% 1fr}.rows{gap:6px}.hint{font-size:11px}.scroll{padding-top:7px}}
      @media(max-width:375px){.row label,.row span{font-size:13px}.row{gap:7px}footer button{font-size:14px}.hint{display:none}.scroll{padding-inline:12px}nav button{font-size:13px}}
      @media(max-height:510px) and (max-width:571px){main{grid-template-columns:1fr;grid-template-rows:0 1fr}header{position:static}.stage{display:none}}
    `;
    root.innerHTML='<style>'+css+'</style>'+ `
    <section class="studio">
      <header>
        <svg class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 11V5Q3 3 5 3H11 M21 3H27Q29 3 29 5V11 M29 21V27Q29 29 27 29H21 M11 29H5Q3 29 3 27V21 M10 10V22 M14 10V22 M17 10V22 M22 10V22"/></svg>
        <h1>Customise your Seeker</h1>
        <button class="close" aria-label="Cancel changes">×</button>
      </header>
      <main>
        <div class="stage">
         <canvas aria-label="3D Seeker preview"></canvas>
         <div class="hint">Drag to rotate</div>
         <button class="spin" aria-label="Turn around"><svg viewBox="0 0 24 24"><path d="M8 18C4 17 2 15 2 12C2 8.7 6.4 6 12 6S22 8.7 22 12S17.6 18 12 18M15 14L11 18L15 22"/></svg></button>
        </div>
        <aside>
          <nav aria-label="Customisation"><button>Appearance</button><button>Clothing</button><button>Accessories</button></nav>
          <div class="scroll"><div class="rows"></div></div>
          <p class="warning" hidden role="alert">Enter your Seeker name.</p>
          <footer><button class="random">Shuffle</button><button class="reset">Reset</button><button class="save">Save Seeker</button></footer>
        </aside>
      </main>
    </section>`;
    const find=q=>root.querySelector(q);
    const canvas=find('canvas'),stage=find('.stage'),rows=find('.rows'),tabs=Array.from(root.querySelectorAll('nav button'));
    const view=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,35);
    let draw;
    try{draw=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{
      try{draw=window.Cpu3(canvas)}catch{dialog.remove();onClose?.();return;}
    }
    opened=dialog;
    const floor=new T.Group();view.add(floor);
    rod(floor,0x173d58,0,-.105,0,0,-.015,0,.692,.655,48);
    rod(floor,0x46d3cc,0,-.095,0,0,-.069,0,.695,.695,48);
    rod(floor,0x174563,0,-.021,0,0,-.002,0,.565,.576,48);
    oval(floor,0x10293d,0,.003,0,.399,.011,.272);
    bake(floor);
    const hemi=new T.HemisphereLight(0xfffff1,0xdce5ff,1.83),sun=new T.DirectionalLight(0xfff4df,1.93),rim=new T.DirectionalLight(0x96e7ff,1.16);
    sun.position.set(-4,6,4);rim.position.set(2,4,-5);view.add(hemi,sun,rim);
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function resize(){
      const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
      const ratio=w/h,sy=Math.max(1.23,.81/ratio),sx=sy*ratio,compact=innerHeight<520&&innerWidth>570;
      lens.top=sy;lens.bottom=-sy;lens.left=-sx;lens.right=sx;
      lens.position.set(0,1.62,5.83);lens.lookAt(0,compact?1.09:.965,0);lens.updateProjectionMatrix();
      draw.setPixelRatio(Math.min(2,window.devicePixelRatio||1));draw.setSize(w,h,false);
    }
    function discard(a){if(!a)return;view.remove(a);a.traverse(m=>m.geometry?.dispose())}
    function remake(){
      discard(actor);actor=makeHero(look);view.add(actor);
      actor.rotation.y=rot;
    }
    let last=0;
    function animate(ms){
      if(ending)return;
      if(!last||ms-last>30){
        last=ms;
        if(!document.hidden&&actor){
          actor.rotation.y=rot;actor.userData.animate(reduced?0:ms/1000,0,0);
          draw.render(view,lens)
        }
      }
      timer=requestAnimationFrame(animate)
    }
    const watch=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;watch?.observe(stage);
    window.addEventListener('resize',resize);
    const stop=(saved)=>{
      if(ending)return;
      if(saved&&!look.name.trim()){tab(0);find('.warning').hidden=false;find('input').focus();return}
      ending=true;cancelAnimationFrame(timer);watch?.disconnect();window.removeEventListener('resize',resize);
      discard(actor);discard(floor);draw.dispose();draw.forceContextLoss?.();
      if(dialog.open)dialog.close();dialog.remove();opened=null;
      if(returning?.isConnected)returning.focus?.({preventScroll:true});
      if(saved)onSave?.(clean(look));else onClose?.()
    };
    function elem(p,tagName,value,cls){
      const el=document.createElement(tagName);p.append(el);
      if(cls)el.className=cls;if(value!==undefined)el.textContent=value;
      return el
    }
    const labelName=v=>v==='scanner'?'Rift Scanner':v==='fingerless'?'Fingerless gloves':v.charAt(0).toUpperCase()+v.slice(1);
    const hex=n=>'#'+n.toString(16).padStart(6,'0');
    function field(label,key,choices){
      const row=elem(rows,'div',undefined,'row');
      const text=elem(row,'label',label);text.htmlFor='gs-'+key;
      const slot=elem(row,'div',undefined,key==='name'?'field':colors[key]?'field pick outfit':'field pick');
      if(key==='name'){
        const input=elem(slot,'input');input.id=text.htmlFor;input.value=look.name;
        input.placeholder='Seeker name';input.maxLength=24;input.type='text';input.autocomplete='off';
        input.oninput=()=>{look.name=input.value;find('.warning').hidden=true};
        input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
        return;
      }
      const select=elem(slot,'select');select.id=text.htmlFor;
      choices.forEach((v,i)=>{elem(select,'option',labelName(v)).value=gear[key]?v:i});
      select.value=look[key];let chip;
      if(colors[key]){chip=elem(slot,'i',undefined,'sample');chip.style.background=hex(colors[key][look[key]])}
      select.onchange=()=>{
        look[key]=gear[key]?select.value:select.selectedIndex;
        if(chip)chip.style.background=hex(colors[key][look[key]]);
        if(key==='sex'){
          const list=find('#gs-hair');hairNames[look.sex].forEach((n,i)=>list.options[i].textContent=n)
        }
        remake()
      }
    }
    function swatches(label,key,choices){
      const row=elem(rows,'div',undefined,'row');elem(row,'span',label);
      const group=elem(row,'div',undefined,'colors');
      group.setAttribute('role','group');group.setAttribute('aria-label',label);
      choices.forEach((str,i)=>{
        const b=elem(group,'button');b.setAttribute('aria-label',str);b.title=str;
        const chip=elem(b,'i');chip.style.background=hex(colors[key][i]);
        b.setAttribute('aria-pressed',i===look[key]);
        b.onclick=()=>{
          look[key]=i;Array.from(group.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
          remake()
        }
      })
    }
    function tab(i){
      section=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));rows.replaceChildren();
      find('.scroll').scrollTop=0;
      if(i===0){
        field('Name','name');field('Base','sex',['Masculine','Feminine']);field('Hairstyle','hair',hairNames[look.sex]);
        swatches('Hair colour','hairColor',hairColors);swatches('Skin tone','skinColor',skinColors);swatches('Eye colour','eyeColor',eyeColors)
      }else if(i===1){
        field('Jacket','jacket',styles);field('Trousers','trousers',styles);field('Boots','boots',styles);
        elem(rows,'p','Mix pieces from any of the six outfits.','tip')
      }else{
        field('Headwear','headgear',gear.headgear);field('Neckwear','neck',gear.neck);field('Wrist','wrist',gear.wrist);field('Waist','waist',gear.waist);field('Gloves','gloves',gear.gloves)
      }
    }
    tabs.forEach((b,i)=>b.onclick=()=>tab(i));
    find('.spin').onclick=()=>{rot+=PI};
    find('.random').onclick=()=>{
      look.sex=Math.floor(Math.random()*2);
      for(const k of keys)look[k]=Math.floor(Math.random()*6);
      for(const k in gear)look[k]=gear[k][Math.floor(Math.random()*gear[k].length)];
      tab(section);remake()
    };
    find('.reset').onclick=()=>{look={...defaults(),name:look.name};rot=PI-.24;tab(section);remake()};
    find('.save').onclick=()=>stop(true);find('.close').onclick=()=>stop(false);
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,angle:rot}});
    canvas.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)rot=drag.angle+(e.clientX-drag.x)*.016});
    canvas.addEventListener('lostpointercapture',()=>{drag=null});
    dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();stop(false)}});
    dialog.addEventListener('cancel',e=>{e.preventDefault();stop(false)});
    dialog.addEventListener('close',()=>stop(false));
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    tab(0);remake();resize();timer=requestAnimationFrame(animate);
    return {close:()=>stop(false)}
  }
  window.GenPeople=Object.freeze({makeHero,makeNPC,defaults,toProfile,edit,normalize:clean});
})();
;

// beasts.js
/* Genesis companions. Local forward -Z. Bake the coloured surfaces into each moving joint. */
(function(T){
'use strict';
const {sin,cos,PI,abs,max,min}=Math,up=new T.Vector3(0,1,0),sides=[-1,1];
const orb=new T.SphereGeometry(1,9,6).toNonIndexed(),stone=new T.DodecahedronGeometry(1),cut=new T.OctahedronGeometry(1);
const skin=new T.MeshLambertMaterial({vertexColors:true}),lit=new T.MeshBasicMaterial({vertexColors:true});
const ink=0x181525,bone=0xfce4c1,snow=0xf3f7ff,gold=0xffba36,flame=0xff5815,sky=0x43dfff,teal=0x1372a3;
function node(p,x=0,y=0,z=0,glow=false){
 const b=new T.Group();if(p)p.add(b);b.position.set(x,y,z);if(glow)b.lightSurface=true;return b;
}
function piece(b,g,c,x,y,z,w,h,d,q){
 const m=g.index?g.toNonIndexed():g.clone();m.scale(w,h,d);if(q)m.applyQuaternion(q);m.translate(x,y,z);
 const data=b.bits||(b.bits={position:[],normal:[],color:[]});
 for(const key of ['position','normal'])data[key].push(...m.attributes[key].array);
 const col=new T.Color(c);for(let i=0;i<m.attributes.position.count;i++)data.color.push(col.r,col.g,col.b);
}
function bake(b){
 b.children.slice().forEach(bake);if(!b.bits)return;
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(b.bits))g.setAttribute(k,new T.Float32BufferAttribute(a,3));
 b.add(new T.Mesh(g,b.lightSurface?lit:skin));delete b.bits;delete b.lightSurface;
}
function ball(b,c,x,y,z,w,h=w,d=w,a=0){
 piece(b,orb,c,x,y,z,w,h,d,a?new T.Quaternion().setFromEuler(new T.Euler(0,0,a)):null);
}
function rock(b,c,x,y,z,w,h=w,d=w,a=0){
 piece(b,stone,c,x,y,z,w,h,d,a?new T.Quaternion().setFromEuler(new T.Euler(0,0,a)):null);
}
function gem(b,c,x,y,z,w,h,d,a=0){
 piece(b,cut,c,x,y,z,w,h,d,new T.Quaternion().setFromEuler(new T.Euler(0,0,a)));
}
function rod(b,c,x,y,z,X,Y,Z,r,R=0,n=7){
 const v=new T.Vector3(X-x,Y-y,Z-z);
 piece(b,new T.CylinderGeometry(R,r,v.length(),n),c,(x+X)/2,(y+Y)/2,(z+Z)/2,1,1,1,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
}
function path(b,c,P,n=7){
 for(let i=1;i<P.length;i++){
  const [x,y,z,r]=P[i-1],[X,Y,Z,R]=P[i],color=Array.isArray(c)?c[(i-1)%c.length]:c;
  rod(b,color,x,y,z,X,Y,Z,r,R,n);if(i>1)rock(b,color,x,y,z,r*1.09);
 }
}
function shard(b,c,x,y,z,X,Y,Z,r){
 const u=x+(X-x)*.72,v=y+(Y-y)*.72,w=z+(Z-z)*.72;
 rod(b,c,x,y,z,u,v,w,r*.73,r,5);rod(b,c,u,v,w,X,Y,Z,r,0,5);
}
function eye(h,s,x,y,z,r,c,brow){
 ball(h,ink,s*x,y,z,r*1.12,r*.86,r*.64,s*.46);
 ball(h,c,s*x,y,z-.37*r,.92*r,.67*r,r*.47,s*.46);
 ball(h,ink,s*x,y,z-.76*r,r*.22,r*.51,r*.18);
 ball(h,snow,s*x+.14*r,y+.25*r,z-.91*r,.17*r);
 rod(h,brow,(x-r*1.04)*s,y+.16*r,z-.77*r,s*(x+r*1.52),y+r*1.22,z+.34*r,r*.28,r*.41);
}
function arch(b,s,x,y,z,r,c,t,antler){
 const p=[];
 for(let i=0;i<=9;i++){
  const a=-.7+i*.62,v=r*(1-i*.052);
  p.push([s*(x+.044*i),y+v*sin(a),z+v*cos(a),.134-i*.011]);
 }
 path(b,[c,c,t],p,6);
 if(antler)for(let i=2;i<6;i++){
  const [u,v,w]=p[i];path(b,c,[[u,v,w,.057],[u+.094*s,v+.125,w+.077,.042],[u+.14*s,v+.235,w+.023,0]]);
 }
}
function claws(b,c,x,y,z,w,n=3,len=.19){
 for(let i=0;i<n;i++){
  const u=(i-(n-1)/2)*w;
  rod(b,c,x+u,y,z,x+u*1.25,y-.063,z-len+.023*abs(i-1),w*.58);
 }
}
function plume(b,c,t,x,y,z,X,Y,Z,r){
 const u=x+(X-x)*.52,v=y+(Y-y)*.52,w=z+(Z-z)*.52;
 rod(b,c,x,y,z,u,v,w,r*.45,r);rod(b,t,u,v,w,X,Y,Z,r);
}
function fire(b,x,y,z,c,t,k,animate){
 const f=node(b,x,y,z,true);
 for(let i=-1;i<=1;i++){
  const a=i*.09*k;
  plume(f,c,c,a,0,0,a*2,(.49-abs(i)*.17)*k,.14*k,.116*k);
  plume(f,t,t,a,.015,-.055*k,a*1.7,(.334-abs(i)*.09)*k,.024*k,.08*k);
 }
 animate.push((t,v,p,q)=>{f.scale.y=.93+.12*sin(9*t+x)+q*.31;f.rotation.x=.11*sin(6*t)-.4*v;f.rotation.z=.13*sin(t*7+z)});
}
function membrane(b,c,A,B,C){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...C,...B,...A],3));g.computeVertexNormals();piece(b,g,c,0,0,0,1,1,1);
}
const names='Emberfang Blazetail Infernodrake Frosthorn Frosttitan Glacierfang Volcanox Lavabastion Lavathan Cindercub Bouldrake Monolithorn Cragclaw Tremormaw Gravolith Terravex Thundermaw Thundoraptor'.split(' ');
window.makeBeast3=function(name,radiant=false){
 const id=names.findIndex(n=>n.toLowerCase()===String(name).toLowerCase());
 if(id<0)return null;
 const R=!!radiant;
 if(id===9)return cub(R);
 const root=node(),pivot=node(root),body=node(pivot),legs=[],arms=[],tails=[],animate=[];
 root.name=names[id];let head,base=.57,size=1.44,flying=false,slither=false;
 // Palette order: coat, shadow, trim, energy, claws.
 const schemes=[
 [0x392939,0x211d29,0xe91920,0xff8b19,bone, 0x272439,0x0f1029,0x3c4dfa,sky,0xd7ddff],
 [0x322339,0x191424,0xe83c16,0xc342ff,ink, 0xf8eeff,0xa690c4,0xae084f,0xce3bfa,0x492e63],
 [0x382936,0x1f1822,0xdf8f2c,0xff630e,0xffbc54, 0x292139,0x161631,0xffdaa0,0xffaf11,0xffeed1],
 [0xe6eaff,0x91a3d3,0x1a98e4,sky,0x383756, 0x2b255d,0x211742,0xfd83d8,0x56fff5,0x45334b],
 [0xf6f8ff,0x877c76,0x48c3ee,sky,0x444557, 0xc4d2e3,0x273551,0x0f84cb,sky,0x1c293c],
 [0x282037,0x100e1f,0x8fc3ff,0xc3ecff,0x80c5f8, 0x181421,0x100f1c,0x306baa,sky,sky],
 [0x422b2b,0x221b20,0xa92818,0xff7a00,0x563e36, 0xf1e5ec,0x4d2638,0x9a001a,0xfa1a28,0x482b33],
 [0xb52d24,0x522736,0xffbd60,0xff8c15,bone, 0x252248,0x131329,0xb5cbeb,0xaaff00,0xc1d7eb],
 [0xb62a17,0x391c22,0xffe8b5,flame,0x4b3236, 0x11234d,0x0a132c,0xe2dbce,0x268bff,0x1f2644],
 [],
 [0xac5a31,0x713b2c,0xffc36d,0xee5a28,bone, 0x497352,0x294f40,0x869760,0x93d731,bone],
 [0x9b5632,0x522f26,0x756878,0xffc755,0x817269, 0x403236,0x1c181f,0x503f43,0xc68a57,0xb1978f],
 [0xf36c10,0x973722,0x87665d,0xffb23d,0xc9b3a6, 0x99401f,0x401f16,0x402c2c,0xe28d34,0xe2c7ab],
 [0x914124,0x52241a,0xffc36f,0xffaa34,bone, 0x7a1318,0x3e141e,0xe9c194,0xffad46,bone],
 [0x8134a3,0x3a1a67,0xe5ad75,0xe768ff,0xaf7db7, 0xffefd5,0x3b2d3c,0xffcd7a,0xfff4db,0xd5c2b3],
 [0xd89a5f,0x70402c,0xffdda0,0xffb43b,0x706059, 0x281c21,0x120e16,0xcc843e,0xd91538,0x181420],
 [0xfff8ed,0xcfc0cd,0xffb819,0xfff435,0xf7b32e, 0x1f1c35,0x100d19,0xcd0035,0xf20841,0xdddbea],
 [0x39407b,0x242550,0xffda21,0x12cddc,0x414259, 0x102036,0x03091c,0xffb430,0x009fff,0x191421]
 ];
 const [a,b,c,e,k]=schemes[id].slice(R?5:0),iv=R&&id===6?0xe7dbe9:bone;
 function wings(x,y,z,dragon){
  for(const s of sides){
   const w=node(body,s*x,y,z),u=dragon?.92:1;
   w.scale.set(u,u,u);w.fieldJoint="wing";
   const elbow=[.34*s,.38,.14],tip=[.77*s,.88,.23],end=[1.38*s,.89,.39];
   const arc=[[.16*s,.04,.19],[.7*s,.029,.57],[1.07*s,.30,.55],[1.27*s,.61,.445],end];
   const leather=dragon?R?0xffb119:0xbb3020:R?0xc8daff:0xec1524;
   path(w,b,[[0,0,0,.106],[...elbow,.083],[...tip,.072],[...end,.008]]);
   for(let i=1;i<arc.length;i++){
    const A=arc[i-1],B=arc[i],M=[(A[0]+B[0])*.5,(A[1]+B[1])*.5+.12,(A[2]+B[2])*.5];
    membrane(w,leather,tip,A,M);membrane(w,leather,tip,M,B);
    rod(w,b,...tip,...A,.044,.014);
    rod(w,dragon?c:e,...A,...M,.02,.008);
    if(R)rod(w,e,...B,B[0]+.118*s,B[1]+.06,B[2]+.003,.047);
   }
   membrane(w,leather,elbow,tip,arc[0]);rod(w,dragon?c:b,...tip,.926*s,1.03,.17,.084);
   animate.push((t,v,p,q)=>{w.rotation.z=s*(dragon?.072+.092*sin(t*3)+.26*q:.27*sin(t*6)+.13*q);w.rotation.y=-s*(dragon?.23:.145)});
  }
 }
 function leg(s,x,y,z,w,direction,coat=a,foot=a,hoof=false){
  const l=node(body,s*x,y,z),h=base+y,X=s*w*.34;
  ball(l,coat,.09*s*w,-h*.21,direction*.036,w*1.03,h*.48,w*1.14);
  rod(l,coat,0,-h*.33,.02,X,-h*.853,.026,w*.71,w*.58);
  ball(l,foot,X,-h+w*.57,-.031,w*.86,w*.605,w*1.12);
  if(hoof){
   rod(l,k,X,-h+w*.68,-.053,X,-h,-.057,w*.64,w*.96,6);
   rod(l,foot,X,-h+w*.98,0,X,-h+w*.54,0,w*.71,w*.91,6);
  }else claws(l,k,X,-h+.082,-w*.88,w*.49,3,w*.94);
  legs.push([l,s*direction,h]);return l;
 }
 function arm(s,x,y,z,w,len,coat=a,glove=a){
  const o=node(body,s*x,y,z);
  ball(o,coat,s*w*.51,-.094,0,w*1.13,w*1.34,w);
  rod(o,coat,s*w*.54,-.102,0,s*w*1.16,-len,-.16,w*.85,w*.685);
  rock(o,glove,s*w*1.18,-len,-.16,w*1.16,w*1.27,w*1.12);
  arms.push([o,s]);return o;
 }
 function beastHead(x,y,z,color=a,muzzle=iv,nose=ink,open=false){
  const h=head=node(body,x,y,z);
  const drake=id===2||id===10;
  (drake?rock:ball)(h,color,0,0,0,.278,.251,.27);
  if(drake){
   rock(h,id===10?c:a,0,-.026,-.245,.179,.093,.266);
   rock(h,muzzle,0,-.173,-.274,.156,.041,.193);
   for(const s of sides){
    rock(h,b,s*.072,.014,-.436,.028,.024,.051);
    for(let j=0;j<5;j++)rod(h,bone,s*(.103+j*.012),-.056,-.424+j*.046,s*(.104+j*.012),-.127+.021*(j%2),-.44+j*.046,.023);
    shard(h,id===2?c:a,s*.107,.106,-.142,s*.387,id===2?.301:.212,.226,.081);
   }
  }else if(id===11){
   ball(h,a,0,-.058,-.214,.164,.14,.122);
  }else{
  ball(h,muzzle,0,-.062,-.213,.182,.097,.201);
  ball(h,nose,0,-.035,-.393,.072,.045,.047);
  if(open){
   ball(h,0x4b1526,0,-.15,-.252,.151,.102,.112);
   ball(h,0xf06066,0,-.202,-.303,.096,.048,.052);
   ball(h,muzzle,0,-.232,-.241,.145,.057,.145);
  }
  }
  for(const s of sides){
   eye(h,s,.142,.031,-.214,.067,id===1||id===16||id===12?gold:e,color);
   if(open&&!drake)rod(h,snow,s*.107,-.094,-.349,s*.109,-.186,-.344,.033);
  }
  return h;
 }
 function ears(h,long,outer=a,inner=b){
  for(const s of sides){
   rod(h,outer,s*.158,.132,.024,s*(long?.295:.264),long?.542:.351,.116,.113);
   rod(h,inner,s*.172,.172,-.041,s*(long?.292:.244),long?.502:.317,.071,.058);
  }
 }
 function mane(h,outer,inner,scale=1){
  for(const s of sides)for(let i=0;i<5;i++){
   const y=.203-i*.11,X=(.363+.064*sin(i*.8))*s*scale;
   plume(h,outer,outer,.121*s,y,.022,X,y+.116*scale,.375*scale,.118*scale);
   rod(h,inner,.151*s,y-.03,-.088,X*.94,y+.06,.197,.074);
  }
 }
 function crest(h,c1,c2,n=3,ht=.414){
  for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*.094;
   plume(h,c1,c2,u,.14,-.105,u*1.93,ht-abs(u)*.59,.285,.092);
  }
 }
 function trail(x,y,z,P,color=a){
  const o=node(body,x,y,z);path(o,color,P);tails.push([o,x]);return o;
 }
 if(id===0){
  flying=true;size=1.55;base=.762;
  ball(body,a,0,.036,0,.313,.31,.448);ball(body,snow,0,.036,-.232,.245,.299,.266);
  const h=beastHead(0,.246,-.37,R?b:c,snow,ink,true);
  ears(h,false,R?b:a);h.scale.set(1.04,1.13,.99);mane(h,R?b:c,R?0xb1cbf3:0xab141b,.99);crest(h,c,R?b:c,3,.329);
  for(const s of sides){
   rod(h,snow,s*.122,-.09,-.321,s*.132,-.329,-.344,.043);
   const l=leg(s,.169,0,.09,.148,1,a,R?b:e);
   l.rotation.z=s*.055;
   if(R)fire(body,s*.214,.249,.12,0x1247db,sky,.54,animate);
  }
  wings(.201,.106,.01,false);
 }else if([1,2,3,4,5,6,10,11,12,16].includes(id)){
  const cat=id===1||id===5||id===16,stock=!cat,ram=id===3||id===6,upright=id===4&&R||id===12;
  const depth=cat?.435:id===11?.582:.493;
  base=cat?.598:id===11?.758:upright?.564:.646;size=cat?1.29:id===11?1.585:id===4||id===2?1.515:1.43;
  const breadth=cat?.215:id===3?.282:id===11?.448:.371;
  ball(body,a,0,upright?.249:.024,0,breadth,upright?.494:cat?.25:ram?.327:.379,upright?.311:depth+.113);
  const belly=id===1&&R?snow:id===16&&R?b:cat||id===3||id===4?snow:iv;
  ball(body,belly,0,upright?.24:-.058,upright?-.144:-.115,breadth*.844,upright?.41:cat?.189:.268,upright?.213:depth*.924);
  const h=beastHead(0,upright?.649:cat?.232:id===3?.307:.168,upright?-.157:-depth,a,belly,ink,cat||id===4||id===12||id===2||id===10);
  if(stock&&id!==12)h.scale.setScalar(1.12);
  if(id===1)h.scale.set(.947,.903,1.14);
  if(id===5)h.scale.set(1.04,.884,.998);
  if(id===6){
   h.scale.set(1.12,1.054,.989);
   for(let j=-2;j<=2;j++)rod(h,iv,.052*j,-.124,-.224,.077*j,-.416+.044*abs(j),-.177,.065);
  }
  if(id===3){
   h.scale.set(.95,1.121,.949);
   for(const s of sides)plume(h,snow,R?0xfaa4ef:0xb3bbeb,s*.13,.083,-.068,s*.419,.223,-.043,.081);
   if(R)for(let j=0;j<5;j++)plume(h,snow,j%2?0x86ffe8:c,.036*(j-2),.037,-.08,.046*(j-2),.438-.08*abs(j-2),.266,.079);
  }
  if(id===16)h.scale.set(1.19,1.122,1.117);
  if(id===2)h.scale.set(1.09,.988,1.29);
  if(id===10)h.scale.set(1.058,.933,1.167);
  for(const s of sides){
   for(const d of [-1,1]){
    if(upright&&d===-1)continue;
    const w=cat?.126:id===3?.127:id===11?.182:.177;
    const thick=d===-1&&(id===2||id===4);
    const l=leg(s,breadth*.787,0,upright?.026:d*depth*.667,w*(thick?1.24:1),d,a,cat?(id===1&&!R?e:belly):id===3?(R?snow:0x779cd5):id===11?c:a,ram||id===11);
    if(cat||id===3){
     const trim=id===1&&!R&&d===1?b:c;
     rod(l,trim,w*.54*s,-.39,.018,w*.93*s,-.131,.127,w*.58);
     rod(l,trim,w*.38*s,-.395,0,w*.4*s,-.431,-.01,w*.738,w*.855);
     if(id===16||id===1&&R)rod(l,trim,w*.73*s,-.207,-.036,w*.45*s,-.39,-.173,.054);
    }else if(id===2||id===11||id===10||id===4){
     const cl=id===2?b:id===11?c:id===4?0xb9d4f2:c;
     rock(l,cl,s*.047,-.315,.013,w*1.17,.17,w*1.27);
     rod(l,id===4?e:id===2?e:id===11?e:a,s*.039,-.368,0,s*.038,-.407,.023,w*1.076,w*1.168);
     if(id!==11)shard(l,c,s*w,-.305,.01,s*w*1.56,-.119,.152,.072);
    }else if(id===6)rod(l,e,s*.122,-.25,.02,s*.087,-.406,-.094,.049);
   }
  }
  if(cat){
   ears(h,id===5,a,id===1?c:b);mane(h,id===16?c:id===1?a:belly,id===16?belly:id===5?a:belly,id===16?1.28:.89);
   crest(h,a,id===16?c:a,id===16?5:3,id===16?.496:.328);
   if(id===1){
    const o=trail(0,.03,.353,[[0,0,0,.115],[.04,.028,.316,.092],[.066,.157,.59,.152],[.092,.309,.683,.207],[.079,.523,.611,.126],[.04,.659,.422,0]],R?0x692098:0xe43b11);
    fire(o,.063,.239,.574,R?0x9b1ee9:flame,R?0xfea6ff:0xffec21,1.09,animate);
    for(let j=0;j<4;j++){
     const v=.36+.088*j;
     plume(o,R?0x7421ac:c,R?0xdf46ff:gold,.042,.075,.415,.035,.33+j*.127,v-.339,.092);
     plume(body,c,R?e:gold,0,.212,-.206+.135*j,.023,.414,.041+.136*j,.068);
    }
    if(R)for(const s of sides)rod(h,c,s*.128,.147,-.119,s*.241,.456,.097,.072);
   }else if(id===5){
    for(const s of sides){
     rod(h,e,.146*s,-.082,-.311,s*.124,-.364,-.354,.056);
     plume(h,b,e,s*.268,.399,.076,s*.347,.637,.194,.044);
     for(let j=0;j<4;j++)shard(body,c,s*.123,.171,-.305+j*.182,s*.262,.414-j*.047,.031+j*.18,.113);
    }
    for(const x of R?[-.078,.078]:[0]){
     const n=Math.sign(x),u=n||1;
     const o=trail(x,.037,.315,[[0,0,0,.089],[.109*u,.234,.313,.089],[.153*u,.378+n*.151,.48,.091],[.216*u,.423+n*.14,.698,.114],[.252*u,.341+n*.153,.829,.072]],R?[a,0x594c70,a,0x685881]:[a,b]);
     if(R)ball(o,0xc9b5df,.26*u,.319+n*.153,.848,.104,.133,.115);
     else plume(o,a,c,.09,.194,.24,.083,.632,.611,.115);
    }
   }else{
    const o=trail(0,.02,.32,[[0,0,0,.072],[.033,-.083,.38,.054],[.083,.002,.679,.052],[.116,.242,.747,.057],[.081,.451,.631,.081]],a);
    for(let i=-1;i<=1;i++)plume(o,c,R?b:gold,.1,.313,.738,.134*i,.546+i*.061,.397,.094);
    for(let j=0;j<6;j++){
     const z=-.362+j*.09;
     plume(body,a,c,0,.195,z,.022,.715-j*.066,z+.428,.126);
    }
    for(const s of sides){
     for(let i=0;i<3;i++)plume(body,c,R?0xe50633:gold,s*.131,.082,-.32+.113*i,s*.515,.547-i*.077,-.013+.113*i,.122);
     if(R)path(h,snow,[[s*.116,.066,-.147,.038],[s*.262,.13,-.088,.024],[s*.341,.11,-.076,.019],[s*.484,.241,.09,0]]);
     else rod(h,gold,.054*s,.21,-.06,.179*s,.521,.03,.082);
    }
   }
  }else if(ram){
   if(id===3){mane(h,snow,R?0xcdbdeb:snow,.946);crest(h,snow,snow,3,.346)}
   const wool=id===3?snow:a;
   for(let i=0;i<13;i++){
    const v=i*2.399,u=.34*sin(v),y=.322*cos(v);
    ball(body,wool,u,y+.073,-.315,.163,.16,.169);
    if(id===3)ball(body,wool,u*.73,y*.61+.026,.223,.159,.187,.202);
   }
   for(const s of sides){
    arch(h,s,.104,.092,.056,.272,id===3?c:R?0x301420:0x6d2616,id===3?R?0xffbbfb:sky:e,id===3&&R);
    if(id===3){
     gem(body,e,s*.287,.125,-.212,.073,.196,.109,s*.244);
     gem(body,e,0,.052,-.59,.103,.166,.074);
     if(R)plume(body,a,e,s*.197,.082,.119,s*.462,.358,.426,.09);
    }else{
     for(let j=0;j<4;j++){
      const z=-.153+j*.164;
      rod(body,j%2?a:c,s*.27,.103,z,s*.437,-.13,z+.211,.126);
      if(R)shard(body,b,s*.172,.21,z,s*.324,.494,z+.192,.083);
     }
    }
   }
   ball(body,wool,0,.104,.526,.175);
   if(id===6){
    rod(body,b,0,.218,.101,0,.51,.166,.368,.242,10);
    rod(body,e,0,.504,.166,0,.531,.166,.199,.199,10);
    for(let j=0;j<10;j++){
     const x=.241*sin(j*.628),z=.166+.241*cos(j*.628);
     rock(body,b,x,.473,z,.093,.12,.086);
     rod(body,e,x,.486,z,x*1.437,.241,z*1.438-.076,.022);
    }
    fire(body,.008,.528,.167,R?0xd42a17:flame,R?0xff6f4c:gold,.446,animate);
   }
  }else if(id===2){
   wings(.262,.188,.066,true);crest(h,a,c,3,.355);
   for(const s of sides){
    path(h,c,[[.181*s,.104,0,.084],[.267*s,.23,.213,.043],[.283*s,.282,.448,0]]);
    if(R){
     path(h,c,[[s*.166,.084,.073,.082],[s*.374,.119,.432,.043],[s*.455,.247,.584,0]]);
     for(let j=0;j<3;j++)shard(h,c,s*.18,.117-j*.097,-.079,s*.444,.227-j*.125,.174,.077);
    }
    for(let j=0;j<4;j++){
     const z=-.392+j*.208;
     shard(body,c,s*.189,.229,z,s*.309,.483,z+.123,.093);
     path(body,e,[[s*.184,.274,z,.021],[s*.339,.167,z+.053,.019],[s*.387,.07,z-.025,.016],[s*.361,-.146,z+.038,.005]]);
    }
   }
   for(let j=0;j<4;j++)rock(body,R?c:0xb6602e,0,.192-j*.116,-.463+.03*j,.203,.128,.117);
   const o=trail(0,0,.304,[[0,0,0,.218],[.167,-.15,.404,.149],[.34,-.139,.723,.11],[.535,.049,.786,.066],[.615,.276,.69,0]],[a,b]);
   for(let j=0;j<4;j++)rod(o,c,.139*j,.004,.167+j*.207,.139*j+.09,.184,.322+.207*j,.068);
  }else if(id===4||id===12){
   const bear=id===4;
   mane(h,a,bear?snow:iv,.835);
   if(bear){
    h.scale.set(1.223,1.093,1.083);
    for(const s of sides)ball(h,a,s*.179,.171,.048,.081);
    crest(h,a,c,3,.313);
   }else{
    h.scale.set(.977,.893,1.122);
    ball(h,0xc6522e,0,-.029,-.422,.066,.041,.049);
    for(const s of sides)for(let j=0;j<3;j++)rod(h,iv,s*.104,-.123+j*.037,-.284,s*(.316-.033*j),-.156+j*.094,-.154,.027);
    for(let j=0;j<5;j++)shard(body,c,0,.603-j*.06,.095+j*.051,0,.939-j*.108,.268+j*.067,.128);
   }
   for(const s of sides){
    const y=upright?.449:.166;
    const o=upright?arm(s,.299,y,-.021,.199,.353,a,bear?c:a):body;
    if(upright){
     for(let i=-1;i<=1;i++)path(o,k,[[s*.243+i*.102,-.39,-.282,.064],[s*.263+i*.112,-.519,-.416,.047],[s*.251+i*.108,bear?-.638:-.753,-.457,0]]);
     if(bear||R)for(let j=0;j<3;j++)rock(o,bear?c:b,s*(.166+.034*j),-.148-j*.074,-.09-j*.044,.244,.169,.206);
    }
    for(let j=0;j<3;j++){
     const x=s*(.319+j*.023),z=upright?.026:-.237;
     rock(body,j===1?(bear?e:R?e:c):bear?b:c,x,y+.05-j*.093,z,.266,.193,.321);
     if(R&&!bear)rock(body,b,x,y+.081,.078+j*.1,.279,.223,.17);
     if(bear)shard(body,c,x,y+.113,z-.235+j*.199,x+s*.149,y+.396-.03*j,z-.123+j*.203,.106);
    }
   }
  }else if(id===10){
   for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
    const z=-.306+.196*j,x=.219*i,y=.333-.072*abs(i);
    rock(body,c,x,y,z,.225,.159,.241);
    if(!R)shard(body,j%2?c:0xe6944b,x,y,z,x*1.455,y+.244,z+.233,.122);
    else{
     rock(body,0x80b12d,x,y+.1,z,.21,.073,.213);
     if(!i)ball(body,0x4fd7be,0,y+.156,z,.153,.031,.144);
    }
   }
   for(const s of sides){
    if(R){
     path(h,c,[[s*.169,.194,.013,.078],[s*.354,.308,.219,.059],[s*.488,.333,.128,.035],[s*.476,.394,.047,0]]);
     for(let j=0;j<2;j++)path(body,sky,[[s*.161,.469,.073+j*.097,.024],[s*.409,.393,.073+j*.097,.024],[s*.431,.071,.073+j*.097,.015]]);
    }else shard(h,c,s*.086,.129,-.231,s*.366,.291,.147,.112);
   }
   const o=trail(0,.026,.367,[[0,0,0,.165],[.185,.006,.26,.123],[.339,.218,.432,.112],[.308,.483,.453,.088],[.233,.621,.353,.063],[.102,.714,.275,0]],[a,c]);
   for(let j=0;j<4;j++)rock(o,c,.284,.086+j*.133,.403,.135,.139,.131);
  }else if(id===11){
   h.scale.setScalar(1.285);mane(h,a,b,.966);
   const trunk=node(h,0,.009,-.288);
   path(trunk,[c,b],[[0,0,0,.098],[0,-.12,-.144,.089],[0,-.082,-.322,.077],[0,.127,-.426,.067],[0,.236,-.501,.058]]);
   animate.push((t,v,p,q)=>{trunk.rotation.set(.075*sin(t*2)+.505*q,.166*sin(t*2.2),0)});
   for(const s of sides){
    ball(h,b,.265*s,0,.09,.136,.199,.092);
    path(h,iv,[[s*.138,-.072,-.197,.083],[s*.211,-.285,-.409,.071],[s*.227,-.306,-.628,.045],[s*.22,-.211,-.771,.025],[s*.184,-.024,-.823,0]]);
    if(!R)rod(h,e,s*.196,-.239,-.355,s*.208,-.28,-.41,.081,.081);
    const x=.376*s;
    rock(body,c,x,.179,-.222,.249,.276,.241);
    for(let j=0;j<(R?2:1);j++){
     const z=j*.433-.215;
     rod(body,c,x,.311,z,x,.924-j*.125,z,.134,.082,4);rod(body,R?e:0xd3c7ba,x,.919-j*.125,z,x,1.034-j*.125,z,.085,0,4);
     rod(body,e,x,.331,z,x,.418,z,.167,.157,4);
     if(!R)gem(body,e,x,.721,z-.108,.053,.087,.027);
    }
   }
   trail(0,0,.534,[[0,0,0,.087],[0,-.15,.274,.076],[0,-.056,.421,0]],a);
  }
 }else if(id===7){
  base=.379;size=1.146;
  rock(body,a,0,.109,0,.662,.431,.618);
  ball(body,b,0,.167,.035,.637,.444,.573);
  rock(body,iv,0,-.034,-.319,.331,.21,.33);
  head=node(body,0,.053,-.438);
  rock(head,a,0,.084,0,.367,.158,.273);
  for(const s of sides){
   eye(head,s,.156,-.019,-.192,.076,e,a);
   rod(head,iv,.09*s,-.047,-.202,.13*s,-.186,-.264,.034);
   rod(head,a,s*.148,.057,-.07,s*.534,.194,-.151,.133);
   path(body,c,[[s*.102,.55,.061,.022],[s*.334,.503,-.08,.021],[s*.389,.428,-.193,.022],[s*.463,.394,-.154,.026],[s*.521,.324,-.17,.024]]);
   for(let j=0;j<3;j++){
    const l=node(body,s*.436,-.046,-.168+j*.219);
    path(l,[b,a,k],[[0,0,0,.079],[s*.179,.023,.019,.079],[s*(.3-j*.019),-.145,-.049+j*.095,.063],[s*(.413-j*.03),-.333,-.137+j*.19,0]]);
    legs.push([l,s*(j===1?-1:1),.33]);
   }
   const claw=node(body,s*.446,.023,-.268);
   rod(claw,a,0,0,0,s*.156,0,-.267,.086,.112);
   rock(claw,b,s*.185,0,-.349,.271,.236,.322);
   rock(claw,a,s*.185,.05,-.356,.267,.222,.308);
   const pinc=node(claw,s*.091,.076,-.413);
   path(pinc,[a,c],[[0,0,0,.104],[-s*.071,.103,-.186,.075],[-s*.037,.042,-.306,0]]);
   path(claw,[b,a],[[s*.241,-.015,-.445,.149],[s*.259,-.073,-.609,.096],[s*.088,-.073,-.807,0]]);
   for(let i=0;i<2;i++)gem(claw,e,s*(.197+.093*i),-.017,-.654,.032,.088,.057,s*.163);
   path(claw,c,[[s*.047,.126,-.563,.022],[s*.17,.161,-.604,.025],[s*.197,.132,-.618,.024],[s*.291,.167,-.539,.026],[s*.353,.043,-.53,.03]]);
   animate.push((t,v,p,q)=>{claw.rotation.set(.106+.174*s+.11*sin(t*3.8+s)+.47*q,.103*s*sin(t*2.4+s),0);pinc.rotation.x=.145+.229*sin(t*4.114+s)+.181*q});
  }
  const tail=trail(0,.147,.385,[[0,0,0,.16],[0,.097,.212,.132],[0,.28,.389,.113],[0,.491,.543,.058],[0,R?.705:.651,.593,0]],[a,b,a,c]);
  for(let j=0;j<3;j++)rod(tail,R?e:a,0,.065+j*.162,.186+j*.141,0,.104+j*.162,.209+j*.141,.151-j*.031,.143-j*.031);
  for(const j of [-1,0,1]){
   const x=j*.361,h=.788-abs(j)*.172,z=.023+.156*abs(j);
   rod(body,b,x,h-.396,z,x,h-.064,z,.179-abs(j)*.037,.136-abs(j)*.03,9);
   rod(body,e,x,h-.254,z,x,h-.076,z,.151-abs(j)*.026,.139-abs(j)*.031,9);
   rod(body,b,x,h-.077,z,x,h,z,.182-abs(j)*.038,.179-abs(j)*.038,9);
   for(let i=0;i<6;i++){
    const u=x+sin(i*PI/3)*(.148-.037*abs(j)),v=z+cos(i*PI/3)*(.148-.037*abs(j));
    rod(body,b,u,h-.229,v,u,h+.045,v,.031,.032,5);
   }
   if(R)fire(body,x,h-.023,z,0x66f509,0xddff0e,.34-abs(j)*.121,animate);
  }
 }else if(id===8||id===13){
  const snake=id===13;
  base=snake?.221:.655;size=snake?1.433:1.495;
  slither=snake;
  if(snake){
   // Coiled torso, overlapping belly plates, and a separate lifted tail.
   for(let j=0;j<14;j++){
    const u=.111+j*.387,x=.595*cos(u),z=.333+.518*sin(u),y=.017*sin(u*2);
    const sc=node(body,x,y,z);sc.rotation.y=-u;
    rock(sc,a,0,0,0,.242,.227,.214);
    rock(sc,c,.117,-.043,.006,.157,.188,.149);
    rock(sc,R?c:b,-.067,.164,-.023,.173,.131,.196);
    if(j%2===0)shard(sc,c,0,.131,.024,.061,.333,-.155,.072);
    animate.push((t,v,p,q)=>{sc.position.y=y+.012*sin(t*3+u*2)+.043*v*sin(2*p+u);sc.position.x=x+.067*v*sin(p+u*2)});
   }
   trail(.582,.014,.439,[[0,0,0,.167],[.154,.16,.181,.154],[.261,.382,.174,.122],[.233,.609,.039,.093],[.151,.804,.02,.066],[.041,.9,-.107,0]],[a,c,a,c,c]);
   for(let j=0;j<6;j++){
    const y=j*.173,z=-.222-.149*cos(j*.926),x=-.041-.105*cos(j*.828);
    rock(body,a,x,y,z,.266,.247,.274);
    rock(body,R?a:c,x,y,z-.141,.206,.177,.188);
    for(const s of sides)shard(body,R?c:b,x+s*.156,y,z,x+s*.301,y+.127,z+.193,.102);
   }
  }else{
   ball(body,a,0,.21,.035,.328,.465,.29);
   ball(body,b,0,.284,-.02,.277,.387,.291);
   ball(body,e,0,.247,-.077,.223,.344,.261);
   rod(body,c,0,-.026,-.276,0,.521,-.242,.047,.057);
   for(const s of sides){
    const l=leg(s,.233,0,.038,.182,1,b,c);
    rock(l,a,s*.034,-.097,.006,.182,.249,.228);
    rock(l,c,s*.11,-.334,.039,.159,.129,.179);
    path(l,b,[[s*.096,-.281,.061,.092],[s*.118,-.456,.112,.076],[s*.078,-.549,.014,.074]]);
    for(let i=0;i<4;i++){
     const y=.461-i*.106;
     path(body,c,[[s*.264,y,.001,.048],[s*.229,y-.031,-.218,.041],[s*.119,y-.074,-.304,.033],[0,y-.076,-.346,.025]]);
    }
    const o=arm(s,.256,.423,-.071,.108,.272,b,a);
    o.rotation.z=.712*s;
    rock(o,c,.033*s,-.061,0,.154,.136,.125);
    for(let j=-1;j<=1;j++)path(o,[c,k],[[s*.144+j*.071,-.279,-.192,.049],[s*.151+j*.097,-.356,-.26,.037],[s*.154+j*.125,-.452,-.256,0]]);
    rod(o,c,s*.111,-.132,-.054,s*.216,.083,.17,.087);
    for(let j=0;j<4;j++)rod(body,c,.153*s,.235+j*.099,.129,.244*s,.434+j*.082,.413,.104);
   }
   const o=trail(0,-.014,.192,[[0,0,0,.199],[.163,-.123,.353,.155],[.365,-.083,.635,.133],[.578,.098,.749,.109],[.608,.332,.745,.089],[.536,.521,.64,.054],[.426,.604,.579,0]],[b,a,b,c,b,a]);
   for(let j=0;j<5;j++)rod(o,R?c:b,.114*j,.011,.186+j*.139,.065+.114*j,.241+j*.027,.229+j*.136,.084);
  }
  const h=head=node(body,0,snake?1.033:.674,snake?-.284:-.24);
  if(snake)h.scale.set(R?1.31:1.16,R?1.241:1.15,R?1.328:1.18);
  if(snake&&R){
   for(const s of sides){
    for(let i=0;i<4;i++){
     shard(h,c,s*.149,.157-i*.077,.011,s*(.39-.021*i),.254-.089*i,.375,.078);
     shard(body,c,s*.115,.092+i*.181,-.096,s*.37,.216+i*.173,-.03,.076);
    }
    path(h,c,[[s*.162,.021,-.244,.054],[s*.227,-.103,-.442,.045],[s*.241,-.285,-.558,.019],[s*.206,-.38,-.618,0]]);
   }
  }
  rock(h,a,0,0,0,.281,.263,.288);
  rock(h,b,0,-.046,-.251,.249,.146,.302);
  rock(h,c,0,.034,-.224,.232,.126,.355);
  ball(h,0x420e23,0,-.142,-.223,.193,.151,.182);
  const jaw=node(h,0,-.107,-.041);
  rock(jaw,c,0,-.084,-.205,.207,.063,.305);
  rock(jaw,R?0x295ace:0xc0333d,0,-.041,-.201,.161,.032,.266);
  animate.push((t,v,p,q)=>{jaw.rotation.x=-.254-.057*cos(t*3.12)-.29*q});
  for(const s of sides){
   eye(h,s,.181,.077,-.22,.064,e,c);
   for(let j=0;j<6;j++){
    const z=-.517+j*.061,x=s*(.081+.086*sin((j+.2)*.446));
    rod(h,bone,x,-.018,z,x,-.127+.024*(j%2),z-.018,.03,0,5);
    rod(jaw,bone,x,-.052,z+.062,x,.045-.019*(j%2),z+.051,.026,0,5);
   }
   if(snake){
    path(h,c,[[.161*s,-.046,-.283,.077],[.263*s,-.124,-.469,.058],[.256*s,-.239,-.626,.028],[.235*s,-.316,-.679,0]]);
    for(let i=0;i<3;i++)shard(h,R?c:a,.124*s,.144-i*.098,-.109,.343*s,.251-i*.108,.256,.088);
   }else{
    path(h,c,[[.085*s,.109,-.285,.065],[.207*s,.154,-.162,.053],[.253*s,.161,.056,.047],[.383*s,.233,.256,0]]);
    for(let j=0;j<3;j++){
     const y=.124-j*.104;
     rod(h,c,.163*s,y,.064,.362*s,y+.09,.482,.096);
    }
    if(R)shard(h,c,.103*s,.187,.014,.317*s,.477,.357,.093);
    else fire(h,s*.112,.177,.019,flame,gold,.664,animate);
   }
  }
  crest(h,c,snake?c:e,3,snake?.272:.396);
 }else if(id===14){
  base=.521;size=1.49;
  rock(body,b,0,.168,0,.34,.44,.245);
  rock(body,a,0,.33,-.024,.377,.272,.262);
  rock(body,b,0,-.054,-.018,.382,.198,.281);
  for(let j=0;j<19;j++){
   const u=j*PI*2/19;
   rock(body,bone,.346*sin(u),.063+.013*sin(2*u),.243*cos(u),.085,.067,.063,.513);
  }
  for(let i=-1;i<=1;i++){
   gem(body,c,.162*i,-.131,-.262,.172,.277-.054*abs(i),.039,.235*i);
   gem(body,b,.162*i,-.131,-.296,.135,.21-.051*abs(i),.023,.235*i);
  }
  gem(body,c,0,-.186,-.321,.046,.079,.012);
  if(R){
   ball(body,0x08071a,0,.297,-.218,.187,.187,.135);
   for(let i=0;i<24;i++){
    const u=i*PI/12;
    rod(body,c,.221*sin(u),.297+.039*sin(u)+.051*cos(u),-.242+.159*cos(u),.221*sin(u+.262),.297+.039*sin(u+.262)+.051*cos(u+.262),-.242+.159*cos(u+.262),.009,.009,5);
   }
  }else gem(body,e,0,.262,-.239,.165,.155,.124);
  head=node(body,0,.598,-.041);
  rock(head,a,0,0,0,.209,.201,.166);rock(head,a,0,.172,.072,.143,.108,.122);
  for(const s of sides){
   eye(head,s,.067,.017,-.132,.046,snow,c);
   shard(head,c,s*.024,.09,-.109,s*.174,.218,-.017,.052);
   const l=leg(s,.259,0,0,.181,1,a,a,true);l.rotation.z=s*.384;
   rock(l,c,.07*s,-.254,.002,.179,.148,.159);
   rock(l,a,s*.053,-.239,-.076,.14,.121,.112);
   const o=node(body,.273*s,.383,0);
   rock(o,c,s*.096,0,0,.167,.164,.166);
   path(o,[a,c],[[0,0,0,.134],[s*.226,-.08,-.164,.124],[s*.286,-.017,-.319,.146]]);
   const fist=node(o,.311*s,0,-.337);
   rock(fist,a,0,0,-.09,.15,.164,.113);
   for(let i=0;i<4;i++){
    const x=i*.067-.098;
    rock(fist,a,x,s===1?.019:.127,-.157,.042,s===1?.079:.11,.058);
    if(s!==1)rock(fist,a,x,.237,-.178,.039,.063,.044);
   }
   rock(fist,a,-s*.118,-.037,-.19,.075,.098,.072);
   animate.push((t,v,p,q)=>{o.rotation.set(.081*s+.086*sin(2*t+s)+.681*q+.31*v*s*cos(p),.158+.09*cos(1.52*t),0)});
  }
  for(let j=0;j<7;j++){
   const u=(j-3)*.416,x=.879*sin(u),y=.428+.623*cos(u);
   const o=node(body,x,y,.06);
   rock(o,a,0,0,0,.101,.124,.134,-u);rock(o,R?bone:c,0,.061,0,.098,.077,.127,-u);
   animate.push((t,v,p,q)=>{o.rotation.set(.19*sin(t+j),t*.72+j,0);o.position.y=y+.055*cos(t*3+j)+q*.14});
  }
 }else if(id===15||id===17){
  const runner=id===15;
  base=runner?.734:.557;size=runner?1.493:1.33;
  ball(body,a,0,.056,0,.241,.244,.39);
  ball(body,runner?c:R?c:snow,0,.097,-.127,.228,.242,.281);
  const y=runner?.722:.399;
  path(body,runner?R?a:c:a,[[0,.093,-.199,.176],[0,.318,-.281,.117],[0,y,-.254,.088]]);
  for(let i=0;i<(runner?6:3);i++)rod(body,runner?bone:R?c:snow,0,.188+i*.083,-.291,0,.061+i*.083,-.454,.078);
  head=node(body,0,y,-.29);
  ball(head,a,0,0,0,.146,.153,.194);
  const beak=runner?R?ink:0x784333:ink;
  path(head,beak,[[0,-.026,-.138,.093],[0,-.039,-.317,.053],[0,-.115,-.393,0]]);
  rod(head,0xbd4b43,0,-.082,-.14,0,-.132,-.331,.057);
  for(const s of sides){
   eye(head,s,.088,.018,-.141,.046,gold,runner?bone:c);
   for(let i=0;i<3;i++)plume(head,runner?b:a,R&&runner?e:c,.055*s,.011+.042*i,.027,s*(.147-.039*i),-.017+.151*i,.392+(R?.19:0),.081);
   const l=node(body,s*.128,0,.041);
   const foot=R&&runner?c:runner?b:a;
   ball(l,a,s*.048,-.064,.012,.115,.187,.139);
   path(l,foot,[[s*.044,-.137,.019,.069],[s*.061,-base*.477,.148,.044],[s*.081,-base*.851,-.037,.032],[s*.086,-base*.926,-.068,.052]]);
   if(R||!runner)for(let j=0;j<3;j++)rod(l,c,.066*s,-base*(.514+j*.095),.081-j*.059,.066*s,-base*(.601+j*.095),.035-j*.059,.069,.044,6);
   for(let i=-1;i<=1;i++){
    const u=.086*s+i*.108;
    path(l,[foot,k],[[.086*s,-base+.058,-.052,.036],[u,-base+.062,-.188,.041],[u+i*.031,-base,-.256,0]]);
   }
   legs.push([l,s,base]);
   if(runner){
    for(let j=0;j<4;j++)plume(body,j%2?a:c,R?b:c,.183*s,.129-j*.046,-.103,.249*s,.161-j*.051,.337-j*.04,.099);
   }else{
    const w=node(body,.126*s,.176,.038);
    for(let i=0;i<(R?8:6);i++){
     const x=1.029-i*.039,y=.858-.145*i,z=.493+i*.027;
     plume(w,a,c,0,0,0,s*x,y,z,.102);
     plume(w,R?b:snow,e,-.02*s,-.043,-.038,s*(x-.173),y-.082,z-.094,.084);
    }
    ball(w,b,s*.46,.332,.116,.152,.173,.079);
    for(let i=0;i<12;i++){
     const u=i*PI/6;
     rod(w,c,s*.46+.065*sin(u),.332+.065*cos(u),.041,s*.46+.145*sin(u+.23),.332+.164*cos(u+.23),.069,.011,.003);
    }
    ball(w,e,s*.46,.332,.028,.037);
    const o=arm(s,.199,.106,-.063,.074,.176,a,c);
    claws(o,k,s*.082,-.173,-.191,.059,3,.143);
    animate.push((t,v,p,q)=>{w.rotation.z=s*(.09*sin(t*3)+.186*v*sin(2*p)+.185*q);o.rotation.z=s*(.72-.16*v+.44*q)});
   }
  }
  const o=trail(0,.029,.241,[[0,0,0,.082],[0,.113,.279,.057],[0,.187,.483,.047]],a);
  if(R&&!runner){
   for(const s of sides){
    path(o,[0x1843de,e,sky],[[0,0,.169,.077],[s*.118,.025,.514,.067],[s*.166,.177,.81,.05],[s*.227,.424,.948,.037],[s*.204,.607,.915,0]]);
    plume(head,c,gold,s*.056,.026,-.131,s*.127,.348,.246,.056);
   }
  }
  for(let j=-2;j<=2;j++){
   const x=.084*j;
   plume(o,R?runner?b:e:a,R?runner?e:sky:c,0,0,.052,x,runner?.589-.107*abs(j):.33-.046*abs(j),runner?.667-.092*abs(j):.853-.054*abs(j),.077);
   if(R&&runner)plume(o,b,bone,0,0,.052,x*.81,.426-.087*abs(j),.523-.069*abs(j),.077);
  }
 }
 bake(root);
 body.position.y=base;
 const bounds=new T.Box3().setFromObject(root,true),span=bounds.getSize(new T.Vector3()),scale=min(size/span.y,2.228/span.x,2.451/span.z);
 // Size the rig beneath the root so the engine can still scale the model.
 pivot.scale.setScalar(scale);pivot.position.z=-scale*(bounds.min.z+bounds.max.z)*.5;
 const ground=(flying?.218:-bounds.min.y)*scale;
 body.fieldJoint="body";if(head)head.fieldJoint="head";for(const [a] of legs)a.fieldJoint="leg";for(const [a] of arms)a.fieldJoint="arm";for(const [a] of tails)a.fieldJoint="tail";root.fieldHover=flying;
 const tilt=new Map(arms.map(([o,s])=>[o,o.rotation.z]));
 root.userData.animate=function(t=0,v=0,p=0,q=0){
  const breath=sin(t*3.175),walk=v*sin(p),hop=.049*v*sin(p)**2;
  pivot.position.y=ground+scale*(flying?.084*sin(t*6):slither?0:hop)+q*.164;
  body.scale.y=1+.017*breath+.041*q;
  body.rotation.set(-.042*v+.081*q,(slither?.115*sin(t*1.7):.051*walk),.024*walk+.011*breath);
  if(head)head.rotation.set(.033*sin(2.9*t)+q*.26,.17*sin(1.52*t)*(1-v)+walk*.066,.037*cos(t*2.1)+.088*q);
  for(const [l,s,h] of legs){
   l.rotation.x=s*walk*(id===7?.421:.63)+(flying?.24+.093*sin(t*6+s):.154*q);
   l.position.y=(id===7?-.046:0)+(flying?0:v*.096*max(0,s*cos(p))-.031*walk*walk+.02*v);
  }
  for(const [o,s] of arms){
   o.rotation.x=.092*cos(t*3.21+s)+.59*q-.51*walk*s+(id===8?.65:.152);
   o.rotation.z=tilt.get(o)+s*(.083+.064*sin(t*3)+.276*q);
  }
  for(const [o,x] of tails)o.rotation.set(.071*sin(3*t+x)+.11*walk-.26*q,.197*sin(2.7*t+x*6)+.152*walk,.097*cos(t*3+x*8));
  for(const f of animate)f(t,v,p,q);
 };
 root.userData.animate();return root;
};
function cub(R){
 const fur=R?0x293691:0xc44e31,red=R?0x181653:0xab3724,tip=R?0x5166ed:0xe36332,brown=R?0x2a194a:0x763129,cream=0xffdfad,ink=0x34181e;
 const sphere=new T.SphereGeometry(1,12,8).toNonIndexed(),yAxis=new T.Vector3(0,1,0);
 const hot=lit;
 const parts=new Map();
 function joint(parent,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);if(parent)parent.add(o);return o;
 }
 function shape(b,c,g,x,y,z,a=1,h=1,d=1,q){
  const geo=g.index?g.toNonIndexed():g.clone();geo.scale(a,h,d);if(q)geo.applyQuaternion(q);geo.translate(x,y,z);
  const colour=new T.Color(c);
  if(!parts.has(b))parts.set(b,{position:[],normal:[],color:[]});
  const data=parts.get(b);data.position.push(...geo.attributes.position.array);data.normal.push(...geo.attributes.normal.array);
  for(let i=0;i<geo.attributes.position.count;i++)data.color.push(colour.r,colour.g,colour.b);
 }
 const ball=(b,c,x,y,z,a,h,d,rz=0)=>shape(b,c,sphere,x,y,z,a,h,d,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),rz));
 function tuft(b,c,x,y,z,X,Y,Z,r,s=0,n=8){
  const v=new T.Vector3(X-x,Y-y,Z-z);
  shape(b,c,new T.CylinderGeometry(s,r,v.length(),n),(x+X)/2,(y+Y)/2,(z+Z)/2,1,1,1,new T.Quaternion().setFromUnitVectors(yAxis,v.normalize()));
 }
 const root=joint(),rig=joint(root),body=joint(rig,0,.52),head=joint(body,0,.533,-.07),tail=joint(body,0,.006,.145);rig.scale.setScalar(.944);
 root.name='Cindercub';if(R){for(const s of [-1,1])for(let i=0;i<3;i++)tuft(head,i?fur:tip,.225*s,.156-i*.093,0,.479*s,.274-i*.152,.217,.107);tuft(head,tip,0,.21,.03,.132,.555,.207,.117);}
 ball(body,red,0,.027,.031,.24,.222,.22);
 ball(body,fur,0,.14,0,.236,.287,.211);
 ball(body,cream,0,.11,-.138,.153,.177,.087);
 tuft(body,cream,0,.035,-.173,0,-.108,-.183,.077);
 ball(tail,red,0,.039,.138,.108,.102,.149);
 tuft(tail,fur,0,.04,.138,.025,.179,.28,.106);
 ball(head,fur,0,0,0,.332,.299,.299);
 ball(head,cream,0,-.096,-.199,.222,.152,.137);
 ball(head,ink,0,-.145,-.321,.087,.066,.024);
 ball(head,0xf77f80,0,-.169,-.34,.048,.029,.01);
 ball(head,cream,0,-.088,-.309,.143,.071,.068);
 ball(head,ink,0,-.059,-.369,.066,.039,.035);
 tuft(head,ink,0,-.055,-.37,0,-.103,-.382,.035);
 ball(head,0xffca9d,.018,-.049,-.398,.017,.008,.006);
 tuft(head,fur,-.063,.214,-.078,-.112,.445,.124,.113);
 tuft(head,tip,.024,.23,-.107,.069,.483,.09,.109);
 tuft(head,fur,.073,.212,-.034,.157,.401,.122,.096);
 const limbs=[];
 for(const s of [-1,1]){
  ball(head,red,s*.259,.205,.02,.144,.152,.082);
  ball(head,brown,s*.259,.205,-.047,.09,.092,.033);
  ball(head,R?0xff8b9a:0xf09b56,s*.26,.18,-.073,.062,.056,.016);
  for(let i=0;i<3;i++)tuft(head,i===2?red:fur,.248*s,.098-.093*i,.023,(.404-i*.015)*s,.179-.121*i,.197,.097);
  ball(head,cream,.131*s,.002,-.208,.134,.172,.093,-s*.45);
  tuft(head,cream,.144*s,.073,-.228,.258*s,.184,-.145,.072);
  tuft(head,cream,.16*s,-.036,-.224,.29*s,.032,-.133,.068);
  ball(head,ink,.133*s,.006,-.285,.071,.094,.032,-s*.42);
  ball(head,R?0xd11262:0xd05114,.13*s,.001,-.303,.052,.076,.025,-s*.42);
  ball(head,R?0xff66ba:0xffba2f,.123*s,-.032,-.318,.04,.034,.013);
  ball(head,ink,.126*s,.023,-.326,.03,.055,.012,-s*.42);
  ball(head,0xffffff,.126*s+.011,.042,-.338,.014,.017,.008);
  tuft(head,ink,.062*s,.027,-.321,.231*s,.133,-.25,.024,.004);
  tuft(head,0xfffae4,.057*s,-.13,-.341,.048*s,-.164,-.349,.018);
  tuft(body,cream,s*.084,.116,-.154,s*.203,.177,-.128,.068);
  tuft(body,cream,s*.083,.067,-.154,s*.165,-.02,-.149,.071);
  const leg=joint(rig,.134*s,.448,0);
  ball(leg,fur,s*.1,-.124,-.003,.141,.222,.153,s*.69);
  tuft(leg,brown,.149*s,-.147,0,.237*s,-.363,.027,.125,.09);
  ball(leg,red,.251*s,-.352,-.03,.132,.096,.149);
  for(let i=-1;i<=1;i++)tuft(leg,cream,.25*s+i*.071,-.36,-.131,.253*s+i*.087,-.439,-.244,.047);
  const arm=joint(body,.182*s,.246,0);
  tuft(arm,red,0,0,0,.267*s,-.036,-.062,.107,.096);
  ball(arm,fur,.073*s,.016,-.013,.137,.12,.112);
  tuft(arm,fur,.19*s,-.037,-.044,.333*s,.035,-.207,.102,.111);
  tuft(arm,brown,.209*s,-.024,-.07,.12*s,-.152,-.026,.075);
  const hand=joint(arm,.363*s,.041,-.251),lava=joint(hand);
  // Each pentagonal plate is inset to reveal molten seams underneath.
  const crust=new T.DodecahedronGeometry(.223),p=crust.attributes.position;
  for(let i=0;i<p.count;i+=9){
   const centre=new T.Vector3().fromBufferAttribute(crust.attributes.normal,i).multiplyScalar(.191);
   const geo=new T.BufferGeometry(),pts=[];
   for(let j=i;j<i+9;j++){
    const v=new T.Vector3().fromBufferAttribute(p,j).lerp(centre,.122+.027*sin(i));
    pts.push(v.x,v.y,v.z);
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
   shape(hand,[0x47202b,0x672b32,0x54232e,0x56222b][i%4],geo,0,0,0);
  }
  shape(lava,R?0xff6981:0xff961d,new T.DodecahedronGeometry(.22),0,0,0);
  const flames=[];
  for(let i=-1;i<=1;i++){
   const flame=joint(hand,.091*i,.149,.022*i);
   ball(flame,R?0xff3a76:0xff5f14,0,.029,0,.048,.061,.051);
   tuft(flame,R?0xff5079:0xff7218,0,.049,0,.034,.183,.034,.046);
   tuft(flame,0xffda2c,0,.037,-.027,.011,.132,-.023,.033);
   flames.push(flame);
  }
  limbs.push({s,leg,arm,hand,lava,flames});
 }
 for(const [b,data] of parts){
  const geo=new T.BufferGeometry();
  for(const k of ['position','normal','color'])geo.setAttribute(k,new T.Float32BufferAttribute(data[k],3));
  b.add(new T.Mesh(geo,limbs.some(l=>l.lava===b||l.flames.includes(b))?hot:skin));
 }
 parts.clear();
 body.fieldJoint="body";head.fieldJoint="head";tail.fieldJoint="tail";for(const a of limbs){a.leg.fieldJoint="leg";a.arm.fieldJoint="arm"}
 root.userData.animate=function(t=0,move=0,phase=0,q=0){
  const breath=sin(t*3.9),step=sin(phase)*move;
  body.position.y=.52+.132*q+.016*breath+.05*Math.abs(step);
  body.rotation.y=.116*sin(t*2.62)+.26*step;
  body.scale.y=1+.018*breath;
  head.rotation.set(.218*q+.06*cos(t*3.9),.187*sin(t*1.86)-.21*step,.053*sin(t*2.86));
  tail.rotation.set(-.17+.14*breath,.66*sin(t*6),0);
  for(const {s,leg,arm,hand,lava,flames} of limbs){
   leg.rotation.x=s*step*.68;leg.position.y=.448+.047*move*Math.max(0,s*cos(phase))+.04*move+.074*q;
   arm.rotation.set(.08+.775*q+s*.146+sin(t*4.21+s)*.115-s*step*.52,.164+sin(t*2.87+s)*.11,s*.058+.105*cos(t*3.9));
   hand.rotation.y=s*.24+.088*cos(t*3.21);
   lava.scale.setScalar(.996+.011*sin(t*14+s));
   flames.forEach((f,i)=>{
    f.scale.y=(R?1.21:.69)+.6*q+.218*sin(t*14+i*4+s)+.129*cos(t*21+i+s);
    f.rotation.z=.23*sin(t*11+i*2.72+s);
   });
  }
 };
 root.userData.animate(0);return root;
};

})(window.THREE);
;

// wings.js
/* Genesis companions. Local front -Z. Joint-local geometry is baked once. */
(function(){
'use strict';
const T=THREE, V=T.Vector3, {sin,cos,PI}=Math, sides=[-1,1];
const W=0xfffaf4,I=0x191931,D=0x30305d,G=0xffbf35,L=0xfff3ae,C=0x37f5fa,S=0xd7e8ff,B=0x174698,F=0xfe4b74;
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const sphere=new T.SphereGeometry(1,9,6).toNonIndexed(), dot=new T.SphereGeometry(1,7,4).toNonIndexed(),gem=new T.OctahedronGeometry(1);
function joint(parent,x=0,y=0,z=0){
 const b=new T.Group();if(parent)parent.add(b);b.position.set(x,y,z);return b;
}
function part(b,verts,colors){
 if(!b.xyz){b.xyz=[];b.rgb=[]}
 b.xyz.push(...verts);b.rgb.push(...colors)
}
function finish(b){
 b.children.slice().forEach(finish);
 if(!b.xyz)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));g.computeVertexNormals();
 b.add(new T.Mesh(g,mat));delete b.xyz;delete b.rgb
}
function ball(b,c,x,y,z,a,h=a,d=a,rz=0,geo){
 const xyz=[],rgb=[],q=new T.Color(c),co=cos(rz),si=sin(rz),p=(geo||(Math.max(a,h,d)<.113?dot:sphere)).attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)*a,v=p.getY(i)*h;xyz.push(x+u*co-v*si,y+u*si+v*co,z+p.getZ(i)*d);rgb.push(q.r,q.g,q.b)}
 part(b,xyz,rgb)
}
function jewel(b,c,x,y,z,w=.059,h=w*1.42,d=w){ball(b,c,x,y,z,w,h,d,0,gem)}
const V3=p=>new V(p[0],p[1],p[2]),X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
// Loft a tapered, optionally flattened and striped vane along a spine.
// The side guide is transported through turns to keep curls continuous.
function loft(b,colors,knots,axis=null,thin=1,n=6){
 let side=V3(axis||X),prev,old;
 const xyz=[],rgb=[],k=knots.length-1;
 for(let j=0;j<=k;j++){
  const o=V3(knots[j]),t=V3(knots[Math.min(k,j+1)]).sub(V3(knots[Math.max(0,j-1)])).normalize();
  side.addScaledVector(t,-t.dot(side));
  if(side.lengthSq()<.00001)side.crossVectors(t,Math.abs(t.y)>.8?new V(0,0,1):new V(0,1,0));
  side.normalize();
  const normal=new V().crossVectors(t,side),ring=[],r=knots[j][3];
  for(let i=0;i<n;i++){const a=2*PI*i/n;ring.push(o.clone().addScaledVector(side,r*cos(a)).addScaledVector(normal,r*sin(a)*thin))}
  const c=new T.Color(Array.isArray(colors)?colors[Math.min(colors.length-1,Math.floor(j*colors.length/(k+1)))]:colors);
  function v(p,m){xyz.push(p.x,p.y,p.z);rgb.push(m.r,m.g,m.b)}
  if(r&&(j===0||j===k))for(let i=1;i<n-1;i++){
   v(ring[0],c);v(ring[j?i:i+1],c);v(ring[j?i+1:i],c)
  }
  if(j)for(let i=0;i<n;i++){
   const l=(i+1)%n;
   if(knots[j-1][3]){v(prev[i],old);v(prev[l],old);v(ring[l],c)}
   if(r){v(prev[i],old);v(ring[l],c);v(ring[i],c)}
  }
  prev=ring;old=c
 }
 part(b,xyz,rgb)
}
function spike(b,c,a,d,w,end=0){loft(b,c,[[...a,w],[...d,end]])}
function vane(b,c,a,m,d,w,axis=Z,h=.36){
 const p=V3(m).lerp(V3(d),.57);
 loft(b,c,[[...a,w*.23],[...m,w],[p.x,p.y,p.z,w*.77],[...d,0]],axis,h)
}
function sheet(b,c,center,edge){
 let pts=[],cols=[];
 for(let i=1;i<edge.length;i++)for(let j=0;j<3;j++){
  const p=j===0?center:edge[i-2+j],co=new T.Color(Array.isArray(c)?c[j===0?0:1]:c);
  pts.push(...p);cols.push(co.r,co.g,co.b)
 }
 part(b,pts,cols)
}
function eye(b,s,x,y,z,r,c,angry=true){
 ball(b,I,s*x,y,z,r*.99,r*.98,r*.66,s*.28);
 ball(b,c,s*x,y-.004,z-r*.33,r*.78,r*.8,r*.52,s*.28);
 ball(b,I,s*x,y,z-r*.76,r*.29,r*.65,r*.19);
 ball(b,W,s*x-.012,y+r*.31,z-r*.85,r*.25);
 if(angry)spike(b,I,[s*(x-.93*r),y+.28*r,z-.75*r],[s*(x+1.35*r),y+r*1.19,z+.04],r*.29)
}
function toe(b,s,x,y,z,w,c){
 for(let i=-1;i<=1;i++)spike(b,c,[x+i*w*.56,y,z],[x+i*w*.82,y-w*.42,z-w*(1.12-.17*Math.abs(i))],w*.28)
}
function ring(b,c,x,y,z,r,t,start=0,end=PI*2,steps=24){
 const a=[];for(let i=0;i<=steps;i++){
  const ang=start+(end-start)*i/steps;a.push([x+r*cos(ang),y+r*sin(ang),z,t])
 }
 loft(b,c,a,Z,1,5)
}
function rig(name,R,h,flight=0){
 const root=joint(),pivot=joint(root),b=joint(pivot,0,h,0),f=[];
 b.fieldJoint="body";root.fieldHover=flight>.25;root.name=name+(R?' · Radiant':'');
 function bone(parent,x,y,z,act){const o=joint(parent,x,y,z);if(act)f.push((t,v,p,e)=>act(o,t,v,p,e));return o}
 function head(x,y,z){const joint=bone(b,x,y,z,(a,t,v,p,e)=>a.rotation.set(.044*sin(t*2.37)+.19*e-.045*v,.185*sin(1.93*t)*(1-.68*v),.052*cos(2.45*t)+.1*e));joint.fieldJoint="head";return joint}
 function tail(x,y,z,amp=.38){const joint=bone(b,x,y,z,(a,t,v,p,e)=>a.rotation.set(.095*sin(t*3.2)+.07*v*cos(p)-.22*e,amp*(.7*sin(3.5*t)+.55*v*sin(p)),.09*sin(t*2.4)));joint.fieldJoint="tail";return joint}
 function wing(s,x,y,z,amp=.58){const joint=bone(b,s*x,y,z,(a,t,v,p,e)=>{a.rotation.z=s*(amp*((flight?.53:.16)*cos(t*3.6)+v*.57*sin(p))+.38*e);a.rotation.y=-s*v*.21});joint.fieldJoint="wing";return joint}
 function leg(s,x,y,z,phase=1,stride=.62){const joint=bone(b,s*x,y,z,(a,t,v,p,e)=>{a.rotation.x=phase*s*stride*v*sin(p)+e*(phase>0?.32:-.32)+flight*.09*cos(3*t+s);a.position.y=y+.08*v*Math.max(0,phase*s*cos(p))});joint.fieldJoint="leg";return joint}
 function done(){
  finish(root);
  const animate=(t,v=0,p=0,e=0)=>{
   b.position.y=h+(.012+.052*flight)*sin(t*(2.9+flight))+v*(.042+.051*sin(p)**2)+.135*e;
   b.rotation.set(.02*sin(t*2.6)-v*(flight?.19:.038)+.08*e,.054*v*sin(p),.02*sin(2.2*t)+.029*v*cos(p));
   for(const fn of f)fn(t,v,p,e)
  };
  root.userData.animate=animate;animate(0,0,0);
  const box=new T.Box3().setFromObject(root,true),size=box.getSize(new V());
  // Resting wings are pitched up. Bound the horizontal arc, not just the pose at t=0.
  const span=({Stormvex:1.82,Gustrel:1.48,Tempestalon:1.63,Aquavelle:2.12})[name]||2.19;
  const scale=Math.min(span/size.x,2.35/size.z,1.48/(size.y+flight*.19),1.31);
  const clearance=name==='Stormvex'?.447:flight*.227;
  pivot.scale.setScalar(scale);pivot.position.y=(clearance+.025-box.min.y)*scale;pivot.position.z=-(box.min.z+box.max.z)*scale/2;
  return root
 }
 return {root,b,bone,head,tail,wing,leg,done}
}
function paw(o,s,c,nail,h,w=.106,armor,hoof=false){
 const knee=[.062*s,-h*.49,.04],heel=[.057*s,-h+.096,-.026];
 loft(o,c,[[0,.04,0,w],[s*.04,-h*.23,-.037,w*1.21],[...knee,w*.75],[...heel,w*.63]]);
 if(armor)spike(o,armor,[...knee],[.06*s,-h+.133,-.013],w*1.07,w*.79);
 ball(o,hoof?nail:c,.06*s,-h+.072,-.063,w*.93,.078,w*1.27);
 if(!hoof)toe(o,s,.06*s,-h+.069,-.129,w,nail)
}
function plume(b,s,col,x,y,z,w=.27){
 for(let j=0;j<3;j++)vane(b,col,[s*x,y+.052*j,z],[s*(x+w*.29),y+.069*j,z+w*.38],[s*(x+w*.65),y+w*(.41*j-.31),z+w*(.98-.11*j)],w*.31,Y,.64)
}
function lightning(b,c,points,w){
 for(let j=1;j<points.length;j++)spike(b,c,points[j-1],points[j],w,j===points.length-1?0:w*.8)
}
// Tideclaw and Voltrix have independent, responsive ears, forepaws and tails.
function runners(name,R,guide=false){
 const otter=name==='Tideclaw',q=rig(name,R,otter?(R?.54:.48):.37),{b}=q;
 const fur=otter?(R?0x991432:0x11a99e):(R?0xe8e4ff:0xffcb00),pale=otter?0xffe5be:0xffefd4;
 const edge=otter?(R?0x19d9d5:0x6cefd2):(R?0xc2fe18:0xfff396),mane=otter?(R?0x006b7d:0x086271):I;
 const h=q.head(0,otter?(R?.378:.565):.254,otter?(R?-.373:-.077):-.23);
 ball(b,fur,0,.12,0,.227,otter&&!R?.327:.202,otter&&!R?.21:.352);
 ball(b,pale,0,.13,-.105,.167,.244,.183);
 ball(h,fur,0,0,0,.288,.232,.25);
 ball(h,pale,0,-.072,-.109,.239,.132,.2);
 ball(h,pale,0,-.065,-.246,.131,.085,.121);
 ball(h,I,0,-.031,-.352,.039,.029,.039);
 for(let j=-1;j<=1;j++)vane(h,[otter&&R?edge:fur,mane],[.065*j,.121,-.147],[.087*j,.204,0],[.11*j,.285-.034*Math.abs(j),.263],.081,X,.77);
 const tail=q.tail(0,.087,otter&&!R?.077:.204,.51);
 if(otter){
  loft(tail,[fur,fur,edge],[[0,0,0,.107],[.018,-.11,.262,.121],[.06,-.105,.502,.145],[.11,.088,.69,.129],[.08,.343,.726,.087],[.03,.54,.601,R?.056:0]]);
  if(R)for(const s of sides){
   vane(tail,[B,C],[.03,.51,.605],[s*.119,.67,.581],[s*.314,.8,.741],.124,Y,.56);
   vane(tail,[C,W],[.03,.51,.605],[s*.157,.599,.581],[s*.348,.569,.741],.096,Y,.49)
  }
  // Only wild Tide wears a scarf. Record its collar within the body
  // batch so a new dye never touches the sash, fur or owned Tideclaw.
  if(guide){
   const amber=0xe78313,gold=0xffb61d,sun=0xffdd42;
   const first=b.rgb.length/3;
   ball(b,amber,0,.315,-.012,.266,.086,.257,.08);
   ball(b,gold,0,.346,-.017,.274,.082,.267,-.08);
   ball(b,sun,0,.385,-.014,.264,.052,.246,.08);
   ball(b,gold,-.223,.352,.089,.106,.091,.1);
   const last=b.rgb.length/3;
   let active=null,cloth;
   const knot=q.bone(b,-.215,.361,.119,(o,t,v,p)=>{
    const next=typeof tideScarf==='function'?tideScarf():null;
    if(next!==active){
     // The articulated joint and collar share three shades. Cache their
     // vertex indices once and only upload buffers when the scarf changes.
     const original=[amber,gold,sun];
     cloth??=[[b,first,last],[o,0]].map(([node,from,to])=>{
      const colours=node.children.find(m=>m.isMesh).geometry.attributes.color;
      const shade=new T.Color(),slots=[];
      for(let i=from;i<(to??colours.count);i++)slots.push(original.indexOf(shade.fromBufferAttribute(colours,i).getHex()));
      return {colours,from,slots}
     });
     const shades=(next?[next.O,next.G,next.Y]:original).map(hex=>new T.Color(hex));
     for(const {colours,from,slots} of cloth){
      slots.forEach((index,i)=>{if(index>=0){const c=shades[index];colours.setXYZ(from+i,c.r,c.g,c.b)}});
      colours.needsUpdate=true
     }
     active=next
    }
    o.rotation.set(.08*sin(3*t)+v*(.31+.079*sin(p)),.07*cos(3*t),.085*sin(4*t)+v*.145*cos(p))
   });
   knot.name='Lyra scarf';
   loft(knot,[amber,gold,sun],[[0,0,0,.049],[-.125,.066,.123,.084],[-.228,.036,.267,.091],[-.306,.064,.398,.07],[-.371,.126,.441,0]],Y,.37);
   loft(knot,[gold,sun],[[0,0,0,.041],[-.115,-.037,.095,.063],[-.181,-.106,.193,.073],[-.274,-.082,.262,0]],Y,.38)
  }
  spike(b,B,[0,.019,0],[0,.125,0],.239,.214);
  if(R)ball(b,B,0,.15,.14,.254,.226,.105);
  ball(b,B,0,.132,.214,.083);
  for(const s of sides){
   loft(tail,[B,0x3897ee,W],[[0,.034,.06,.05],[.171*s,.06,.117,.077],[s*.337,.015,.19,.093],[s*.532,.09,.29,.063],[s*.61,.053,.32,0]],Y,.38);
   ring(tail,W,.346*s,.015,.222,.038,.012,.28,4.84,8);
   ball(h,mane,s*.215,.147,.039,.085,.094,.064);ball(h,pale,s*.218,.158,-.004,.049,.051,.033)
  }
 }else{
  const a=R?I:fur;
  lightning(tail,a,[[0,0,0],[.091,.08,.278],[.111,.316,.362]],.043);
  if(R)for(const s of sides)lightning(tail,edge,[[.11,.304,.353],[.11+s*.141,.426,.452],[.111+s*.264,.59,.668]],.05);
  else lightning(tail,fur,[[.112,.298,.355],[-.137,.34,.336],[.245,.5,.439],[-.135,.569,.552],[.299,.791,.667]],.069);
  for(let j=0;j<3;j++)spike(b,j===1?I:fur,[0,.228,j*.091-.085],[0,.375,.19+j*.104],.11);
 }
 for(const s of sides){
  eye(h,s,.139,.021,-.207,.063,otter?C:(R?edge:G));
  plume(h,s,otter?(R?[edge,mane]:[fur,edge]):[fur,edge],.169,-.061,.008,.261);
  if(!otter){
   const ear=q.bone(h,s*.105,.102,.01,(o,t,v,p,e)=>o.rotation.set(.26+.31*v+.091*sin(4*t+s)-.13*e,0,-s*(.32+.087*sin(4*t+s))));
   loft(ear,[fur,fur,I,I],[[0,0,0,.06],[0,.247,0,.135],[0,.441,.034,.106],[0,R?.792:.639,.151,0]],X,.54);
   vane(ear,[pale,R?W:L],[0,.055,-.021],[0,.27,-.066],[0,.475,-.024],.078,X,.34);
   if(R)lightning(ear,edge,[[-.074,.439,.003],[.006,.541,.034],[-.047,.566,.036],[.033,.661,.089]],.018);
  }
  const hind=q.leg(s,.139,0,R&&otter?.232:.08,-1);
  paw(hind,s,fur,otter?(R?W:I):I,otter?(R?.54:.48):.37,otter?.137:.108,otter?mane:pale);
  if(!otter)lightning(hind,R?edge:I,[[.12*s,-.027,-.09],[.16*s,-.134,-.071],[.164*s,-.062,-.013],[.17*s,-.185,.012]],.025);
  const arm=q.leg(s,.177,otter?(R?.141:.292):.143,otter?(R?-.24:-.008):-.17,1,otter?.68:.41);
  if(otter&&R){
   paw(arm,s,fur,W,.681,.142,0xd92442);
   for(let j=0;j<3;j++)spike(arm,j===2?G:0xff4358,[s*.019,-.13*j,0],[s*.064,-.13*j-.087,0],.171,.183);
   vane(arm,[B,C],[s*.128,-.456,0],[s*.186,-.363,.071],[s*.224,-.259,.191],.092,Z)
  }else{
   const len=otter?.37:.209,xx=s*(otter?.18:.066);
   spike(arm,fur,[0,0,0],[xx,-len,-.111],otter?.095:.071,otter?.071:.039);
   if(otter){
    spike(arm,D,[s*.106,-.209,-.062],[xx,-len,-.11],.087,.099);
    for(const a of [.62,1])spike(arm,G,[xx*a,-len*a,-.11*a],[xx*a,-len*a-.024,-.11*a],.107,.107);
    ring(arm,C,xx*.83,-len*.82,-.19,.036,.012,0,PI*1.62,9)
   }
   ball(arm,otter?edge:pale,xx,-len-.034,-.125,otter?.089:.053);
   toe(arm,s,xx,-len-.07,-.128,otter?.077:.046,I)
  }
 }
 return q.done()
}
// The shore hunters share a gait but carry different jaws, fins and armour.
function hunters(name,R){
 const saw=name==='Reefrazor',shark=name==='Razorfinn',angler=name==='Abyssalord',dragon=name==='Riptalon';
 const q=rig(name,R,shark?.703:dragon?.636:.48,dragon?.49:0),{b}=q;
 const scales=angler?(R?0x0c4751:0x33246b):dragon?(R?0x712c98:0x184ead):saw?(R?0x141c60:0x15458b):(R?0x454455:0x4263a5);
 const plate=angler?(R?0xfff3d9:0x241548):dragon?(R?0xaf53cc:0xc7d7f5):saw?(R?0x292468:0x9daed2):(R?0x716e7c:0x9bb5db);
 const accent=angler?(R?0xef3526:0xaa39f9):dragon?(R?G:W):saw?(R?G:S):(R?0xb51a31:C);
 const fin=R?(dragon?0xc457fc:0xc11e27):(angler?0x983de7:0x47ccf9),belly=R?0xf2ded6:(saw?0xffe5ad:0xe6f4ff);
 const h=q.head(0,.128,saw?-.431:-.352),tail=q.tail(0,.097,.295,saw?.26:.39);
 ball(b,scales,0,.088,0,.335,.296,.524);
 ball(b,belly,0,-.029,-.137,.301,.211,.409);
 ball(h,plate,0,.047,.008,.331,.228,.363);
 ball(h,belly,0,-.112,-.117,.281,.128,.295);
 ball(h,0x52162b,0,-.089,-.24,angler?.25:.219,angler?.161:.111,.229);
 ball(h,0xee4161,0,-.144,-.351,.187,.047,.099);
 ball(h,plate,0,.083,-.176,.281,.127,.26);
 if(!angler)loft(h,[plate,plate,accent],[[0,.088,-.188,.233],[0,.062,-.382,.197],[0,.037,saw?-.51:shark?-.702:-.62,0]],X,.46,8);
 for(const s of sides){
  eye(h,s,.197,.079,-.329,.059,R?G:(angler?0xc147fb:C));
  vane(h,[plate,accent],[.093*s,.11,-.383],[.217*s,.148,-.21],[.366*s,.185,.104],.069,Y,.76);
  for(let j=0;j<4;j++){
   const x=s*(.028+.057*j),z=-.456+.016*j*j*.57;
   spike(h,W,[x,.009,z],[x,-.07-(angler?.064:0),z-.009],.026);
   spike(h,belly,[x,-.164,z+.014],[x,-.11,z],.02)
  }
  for(let j=0;j<3;j++)spike(h,angler?fin:I,[.307*s,.064,.071-j*.044],[.298*s,-.09,.145-j*.044],.027);
  const leg=q.leg(s,.202,0,.192,-1);
  paw(leg,s,scales,belly,shark?.703:dragon?.636:.48,.131,plate);
  if(!shark&&!dragon){
   const arm=q.leg(s,.234,.066,-.218);
   paw(arm,s,scales,W,.546,.134,plate);
   if(R||saw)for(const j of [0,1])spike(arm,accent,[s*.04,-.132-j*.173,0],[s*.049,-.154-j*.173,0],.145,.146);
   if(angler||R)spike(arm,plate,[s*.112,-.205,.051],[s*.212,-.161,.196],.086)
  }
  if(dragon||shark){
   const arm=q.wing(s,.257,.085,-.165,.36);
   vane(arm,[plate,plate,belly],[0,0,0],[s*.372,-.156,-.163],[s*.636,-.485,-.343],.148,Y,.61);
   vane(arm,[scales,accent],[s*.1,-.077,-.225],[s*.368,-.147,-.279],[s*.575,-.387,-.347],.043,Y);
   if(R||dragon){
    for(let j=0;j<4;j++)vane(arm,[scales,fin],[s*(.105+j*.086),-.049-j*.056,-.05],[s*(.15+j*.091),-.163-j*.051,.076],[s*(.209+j*.096),-.258-j*.06,.152],.076,X)
   }
  }
  if(dragon){
   const wing=q.wing(s,.163,.249,.032,.47);
   const contour=[[0,0,0],[s*.26,.367,.104],[s*.83,.706,.276],[s*.696,.431,.337],[s*.899,.403,.582],[s*.833,.198,.592],[s*.932,.044,.874],[0,0,.232]];
   sheet(wing,[scales,fin],[s*.286,.217,.297],contour);
   for(let j=0;j<3;j++){
    const end=contour[j*2+2];
    vane(wing,R?[scales,accent,accent]:[plate,W],[0,.07,.021],[s*(.425+.058*j),.451-.132*j,.079+j*.184],end,R?.048:.116,Y,.48);
    if(R)spike(wing,G,[s*(.425+.058*j),.451-.132*j,.079+j*.184],[end[0]+s*.151,end[1]+.061,end[2]],.031)
   }
   for(let j=0;j<2;j++)vane(h,[plate,accent],[s*.059,.15,-.276],[s*(.082+j*.107),.292,-.017],[s*(.104+j*.18),.485-j*.117,.246],.088,X,.54)
  }
  if(angler){
   const x=.332*s;
   if(R){
    ball(b,G,x,.144,0,.096,.192,.197);ball(b,0x10bfd3,x*1.1,.151,0,.078,.148,.147);
    plume(h,s,[plate,fin],.262,-.003,.029,.339)
   }else{
    for(const [z,r] of [[-.045,.181],[.24,.112]]){
     ball(b,0xc78130,x,.15,z,r*.54,r,r);ball(b,0x1469a6,x+s*.058,.15,z,r*.32,r*.78,r*.78);
     spike(b,G,[x+s*.114,.15-r*.72,z],[x+s*.114,.15+r*.72,z],.014,.014);
     spike(b,G,[x+s*.114,.15,z-r*.74],[x+s*.114,.15,z+r*.74],.013,.013)
    }
   }
  }
 }
 if(angler){
  const rod=q.bone(h,0,.225,-.022,(o,t)=>o.rotation.z=.19*sin(3*t));
  loft(rod,scales,[[0,0,0,.037],[0,.214,.024,.031],[0,.345,-.106,.028],[0,.334,-.31,.025],[0,.222,-.426,.018]]);
  ball(rod,R?G:accent,0,.183,-.433,.092,.114,.091);jewel(rod,R?L:0xffa2ff,0,.148,-.476,.067);
  if(!R){spike(b,0xca8a32,[0,.365,.062],[0,.488,.059],.128,.096);ring(b,G,0,.523,.059,.076,.022)}
 }
 if(saw){
  const tip=R?-.997:-.98;
  loft(h,[plate,S],[[0,.087,-.236,.079],[0,.071,-.594,.065],[0,.066,tip,.009]],X,.55);
  for(const s of sides)for(let j=0;j<8;j++)spike(h,accent,[s*.028,.067,-.387-j*.075],[s*(.147-.01*j),.066,-.43-j*.075],.028);
 }
 if(!dragon){
  const count=angler&&R?5:saw?2:1;
  for(let j=0;j<count;j++){
   const z=-.159+j*(count===2?.346:.143);
   vane(b,[angler?accent:scales,fin],[0,.291,z],[0,.475-j*.026,z+.024],[0,.704-j*.079,z+.225],.139,Z,.31)
  }
 }
 if(saw||R)for(let j=0;j<4;j++){
  const z=-.232+j*.174,f=1-.063*j;
  for(const s of sides){
   vane(b,[plate,plate,accent],[0,.35,z-.135],[s*.231*f,.292*f,z],[s*.362*f,.076,z+.084],.159,Z,.62);
   spike(b,accent,[.184*s,.323*f,z],[.226*s,.428*f,z+.026],.044)
  }
 }
 if(saw||angler){
  loft(tail,[scales,plate,scales],[[0,0,0,.139],[.093,.021,.246,.112],[.167,.122,.456,.1],[.15,.318,.589,.085],[.116,.496,.514,.07],[.094,.578,.372,.053]]);
  if(angler&&R){
   loft(tail,[fin,fin,G],[[.141,.198,.531,.075],[.153,.413,.691,.091],[.118,.629,.539,.107],[.102,.694,.326,.079],[.114,.673,.135,0]],Z,.47)
  }else for(const s of sides)vane(tail,[scales,fin],[.094,.568,.385],[.094+s*.134,.632,.31],[.09+s*.296,.743,.243],.112,Y,.52);
  for(let j=0;j<4;j++)spike(tail,plate,[.16,.126+j*.09,.493],[.185,.191+j*.09,.702-.023*j],.064)
 }else{
  loft(tail,scales,[[0,0,0,.179],[0,.026,.26,.111],[0,.149,.523,.061]]);
  for(const s of sides)vane(tail,[scales,fin],[0,.121,.439],[0,.149+s*.14,.564],[0,.178+s*.361,.777],.098,Z,.43)
 }
 return q.done()
}
function coral(name,R){
 const q=rig(name,R,.53),{b}=q;
 const dark=R?0x24213b:0x9f184c,red=R?0xd40f62:0xe22d5c,top=R?0xff47a9:0xff6d86,foam=R?0x22b7a9:0x3bdfd5,bone=0xffddbb;
 const h=q.head(0,.49,-.085);
 ball(b,dark,0,.188,.019,.322,.347,.207);
 for(let j=0;j<3;j++)jewel(b,bone,0,.29-j*.157,-.148,.241-.037*j,.177,.136);
 ball(h,red,0,0,0,.242,.181,.204);
 ball(h,bone,0,-.035,-.088,.222,.113,.184);
 ball(h,I,0,-.075,-.235,.093,.046,.066);
 function branch(parent,a,d,w){
  spike(parent,[red,top],a,d,w,w*.62);ball(parent,top,...d,w*.68)
 }
 for(const s of sides){
  const leg=q.leg(s,.169,0,.05,-1);
  paw(leg,s,dark,bone,.53,.165,red);
  const arm=q.bone(b,s*.322,.284,.002,(o,t,v,p,e)=>o.rotation.x=.35+.14*sin(t*2.8+s)+v*.52*s*sin(p)+e*.85);arm.fieldJoint="arm";
  spike(arm,dark,[0,0,0],[s*.224,-.245,0],.154,.118);
  ball(arm,dark,s*.279,-.279,-.044,.199,.18,.162);
  for(let j=0;j<3;j++){
   const x=s*(.161+.101*j),y=-.269+.077*(j%2);
   spike(arm,red,[x,y,0],[x,y+.065,-.234],.091,.085);
   ball(arm,top,x,y+.065,-.235,.089,.089,.031);ball(arm,0x6c1643,x,y+.065,-.256,.062,.065,.02)
  }
  for(const [o,x,y] of [[arm,.032,.068],[leg,.098,-.258]]){
   for(let j=-1;j<=1;j++)ball(o,foam,x*s+.086*j,y-.031*Math.abs(j),-.057,.104,.064,.157);
   ball(o,W,x*s,y-.028,-.057,.193,.047,.16)
  }
  eye(h,s,.135,.018,-.184,.051,C);
  vane(h,red,[.015*s,.05,-.234],[.176*s,.134,-.181],[.347*s,.123,-.036],.078,Y,.69);
  for(let j=0;j<2;j++){
   const x=s*(.17+.16*j),y=.277-.154*j,z=.05+.042*j;
   branch(h,[s*.073,.009,.01],[x,y,z],.084);
   branch(h,[x,y,z],[x+.225*s,y+.14,z+.03],.061);
   branch(h,[x,y,z],[x-.01*s,y+.201,z-.035],.053);
   branch(h,[x+.096*s,y+.064,z],[x+.141*s,y+.236,z],.039);
   if(R){
    branch(h,[x+.123*s,y+.179,z],[x+.219*s,y+.228,z],.03);
    loft(h,[red,foam],[[x,y,z,.03],[s*.37,y+.03,.35,.02],[.53*s,y-.145,.52,0]])
   }
  }
 }
 return q.done()
}
function kraken(name,R){
 const q=rig(name,R,.58,.79),{b}=q;
 const base=R?0x1a174a:0x009f91,light=R?0xd8cbfa:0x2bf7c4,spot=R?0xb42aff:0xff2279;
 loft(b,[base,base,light,base],[[0,-.045,-.301,.09],[0,.059,-.208,.271],[0,.211,-.056,.344],[0,.307,.21,.307],[0,.436,.434,.167],[0,.559,.714,0]],X,.86,10);
 for(const s of sides){
  eye(b,s,.154,.052,-.399,.069,R?G:0xff88c3);
  spike(b,spot,[s*.175,.043,-.156],[s*.351,.026,-.322],.083,.095);
  ball(b,0x65104e,s*.353,.029,-.335,.071,.062,.048);
  for(let j=0;j<3;j++){
   const z=-.181+.196*j,y=.263+.09*j;
   if(R){
    vane(b,[light,W],[0,y+.059,z-.226],[.21*s,y+.085,z],[.325*s,y-.04,z+.187],.135,Z,.56);
    spike(b,light,[.116*s,y+.117,z],[.194*s,y+.311,z+.198],.075)
   }else {
    jewel(b,spot,.276*s,y,z,.07,.091,.067);
    ball(b,spot,(.173-j*.031)*s,y+.172,z+.166,.067,.047,.085)
   }
  }
  vane(b,[base,spot],[s*.116,.295,.057],[s*.311,.383,.316],[s*.465,.562,.613],.159,Z,.46)
 }
 for(let j=0;j<8;j++){
  const a=j*PI/4+PI/8,sign=j%2?1:-1;
  const arm=q.bone(b,0,.014,-.047,(o,t,v,p,e)=>o.rotation.set(-.09+.14*sin(t*3+j*1.91)+.13*v*cos(p+j)-.37*e,a+.13*cos(t*2.4+j),.057*sin(t+j),'YXZ'));arm.fieldJoint="arm";
  const end=sign===1?-.046:-.234;
  loft(arm,[base,base,base,spot],[[0,0,.061,.124],[0,-.17,.237,.11],[0,-.343,.443,.094],[sign*.063,-.32,.636,.078],[sign*.148,end,.731,.053],[sign*.255,end+.06,.65,.037],[sign*.264,end,.583,0]],X,1,7);
  for(const [x,y,z,r] of [[.057,-.212,.185,.056],[.079,-.329,.309,.051],[.095,-.377,.434,.048],[.115,-.364,.559,.043],[.153,-.314,.711,.038]]){
   ball(arm,spot,sign*x,y,z,r,r*.83,r);
   ball(arm,0x731654,sign*(x+r*.54),y-r*.34,z,r*.56,r*.44,r*.47)
  }
 }
 return q.done()
}
function ray(name,R){
 const q=rig(name,R,.714,.93),{b}=q;
 const royal=R?0x993cb2:0x0d35c8,sky=R?0xe6a9f8:0x00adff,pearl=R?0xffbdd0:0xffeb91;
 const trail=R?[royal,sky,0x7cfff5,0xb092fa,0xffb2e5]:[royal,royal,sky,C];
 ball(b,royal,0,0,-.068,.311,.17,.472);
 ball(b,W,0,-.032,-.204,.275,.152,.373);
 ball(b,royal,0,.032,-.267,.302,.14,.291);
 ball(b,W,0,-.004,-.488,.217,.051,.144);
 for(const s of sides){
  eye(b,s,.143,.043,-.513,.048,R?0x46fff4:0x3aefff);
  vane(b,W,[s*.104,.018,-.515],[s*.237,.066,-.436],[s*.424,.295,-.361],.055,X,.67);
  const fin=q.wing(s,.151,0,-.143,.52);
  for(let j=0;j<6;j++){
   const z=-.219+.151*j;
   const ripple=R?.099*cos(PI*j):0;
   loft(fin,trail,[[0,0,z,.11],[s*.302,.047,z+.057,.153],[s*.576,.164,z+.093,.144],[s*(.895-.017*j*j),.151+.061*j,z+.138,.106],[s*(.986-.016*j*j+ripple),.061+.106*j+ripple,z+.161,0]],Z,.44)
  }
  loft(fin,pearl,[[0,.011,-.31,.038],[.33*s,.085,-.264,.033],[.69*s,.206,-.216,.027],[.982*s,.071,-.058,0]]);
  for(const k of [0,1]){
   loft(fin,trail,[[0,.032,.053,.031],[.265*s,.237,.019+k*.197,.051],[s*.319,.411,.151+k*.19,.038],[s*.493,.466,.217+k*.162,.058],[.588*s,.386,.149+k*.146,0]],X,.63);
   loft(fin,trail,[[0,0,.083,.026],[s*(.213+.38*k),-.134,.181,.043],[s*(.21+.54*k),-.192,.457,R?.096:.042],[s*(.061+.61*k),-.207,.68,R?.159:.065],[s*(.131+.64*k),-.256,.787,0]],Y,.48)
  }
  if(R)loft(b,[royal,pearl,W],[[.088*s,.126,-.343,.039],[.132*s,.245,-.314,.047],[.153*s,.413,-.192,.054],[.026*s,.479,.001,0]],Z,.51);
  for(let i=0;i<4;i++)jewel(fin,pearl,s*(.198+.152*i),.133+.051*i,-.165+.115*i,.038,.018,.074)
 }
 jewel(b,pearl,0,-.104,-.553,.079,.127,.046);jewel(b,C,0,-.104,-.597,.049,.086,.027);
 ball(b,pearl,0,.16,-.4,.103);ball(b,sky,0,.192,-.422,.091);ball(b,W,.019,.232,-.467,.036);
 const tail=q.tail(0,.018,.232,.41);
 loft(tail,trail,[[0,0,0,.088],[0,-.177,.299,.076],[-.216,-.197,.524,.046],[-.231,-.062,.689,.059],[0,-.061,.824,.043],[.127,-.181,.923,.074]]);
 for(let j=-1;j<=1;j++)vane(tail,trail,[.076,-.132,.891],[.141+j*.145,-.239,1.027],[.15+j*(R?.439:.311),-.16+.05*j,R?1.329:1.194],R?.152:.106,X);
 return q.done()
}
function shell(o,s,r,c,mid,edge,pearl){
 for(let j=-3;j<=3;j++){
  const a=j*.351,dx=s*sin(a)*r,dy=cos(a)*r;
  const wx=dx*.87,wy=dy*.87;
  vane(o,[edge,c,mid],[0,0,0],[dx*.682,dy*.682,.045],[dx,dy,.026],r*.18,[cos(a),-s*sin(a),0],.34);
  ball(o,edge,wx,wy,.049,r*.166,r*.166,r*.066);
  ball(o,mid,wx,wy,.024,r*.147,r*.146,r*.063);
  spike(o,c,[0,0,-.036],[wx,wy,-.041],.013,.004)
 }
 ball(o,edge,0,0,-.036,r*.165);ball(o,pearl,0,0,-.083,r*.131)
}
function pearl(name,R){
 const q=rig(name,R,.601,R?.86:0),{b}=q;
 const skin=R?0xd9bdf5:0xece6ff,mid=R?0x963bc9:0xffcfed,edge=R?0xf8c574:0xffdfa8,gemstone=R?0x241039:W,teal=R?0x2fc9d2:0x69d5f3,deep=R?0x211852:0x198eb1;
 const h=q.head(0,.57,-.019);
 ball(b,deep,0,.228,0,.169,.268,.132);
 ball(b,skin,0,.342,-.012,.192,.111,.128);
 ball(h,skin,0,0,0,.219,.21,.203);
 ball(h,0x9c87c2,0,.05,.083,.233,.211,.186);
 shell(q.bone(h,0,.122,-.122),1,.227,teal,mid,edge,gemstone);
 for(const s of sides){
  eye(h,s,.106,-.027,-.171,.052,teal);
  vane(h,[teal,mid],[s*.14,0,0],[s*.243,.023,.05],[s*.345,.105,.104],.081,Y);
  for(let j=0;j<3;j++){
   const y=.104-j*.084,x=s*(.178+j*.031);
   loft(h,[skin,mid,W],[[s*.086,.109,.032,.071],[x,y,.184,.104],[s*.156,y-.095,.312,.072],[x,y-.133,.375,.048],[s*.31,y-.042,.356,0]]);
   vane(b,[deep,teal,mid],[0,.179,0],[s*.161,.051,j*.073-.059],[s*(.209+.034*j),-.087,.157*j-.112],.114,Z)
  }
  ball(h,gemstone,s*.186,-.088,-.064,.035);
  const arm=q.bone(b,s*.151,.353,0,(o,t,v,p,e)=>o.rotation.set(.14*sin(t*2.88+s)+v*.22*cos(p),s*.29,s*(.085*sin(3*t)+.2*e-.15)));arm.fieldJoint="arm";
  loft(arm,skin,[[0,0,0,.063],[s*.147,-.095,0,.047],[s*.322,-.043,-.01,.031],[s*.405,.006,-.035,.049]]);
  ball(arm,skin,.41*s,.013,-.039,.061);
  const fan=q.bone(arm,.409*s,.023,-.024,(o,t,v,p,e)=>o.rotation.z=-s*(.53+.196*cos(t*2.61+s)+.173*v*sin(p)-.35*e));
  shell(fan,s,.389,teal,mid,edge,gemstone);
  jewel(b,edge,s*.064,.304,-.133,.085,.086,.035);
  if(!R){
   const leg=q.leg(s,.112,0,0,-1);
   loft(leg,skin,[[0,.084,0,.089],[s*.052,-.199,0,.063],[s*.166,-.388,-.015,.051],[s*.222,-.547,-.064,.038]]);
   jewel(leg,teal,.204*s,-.461,-.051,.068,.135,.081);
   ball(leg,teal,s*.225,-.553,-.089,.068,.059,.111);
   ball(leg,W,s*.219,-.468,-.132,.031)
  }
 }
 ball(b,gemstone,0,.31,-.164,.053);
 if(R){
  const tail=q.tail(0,.077,0,.37);
  loft(tail,[deep,0x4d2067,teal,deep],[[0,.044,0,.158],[.092,-.135,.053,.145],[.126,-.26,.17,.113],[.022,-.409,.236,.086],[-.127,-.479,.378,.058],[-.116,-.414,.518,.051]]);
  for(let i=0;i<6;i++)ball(tail,W,.217*cos(i*.73),-.054-i*.081,.191+.179*sin(i*.73),.029);
  const fan=q.bone(tail,-.119,-.443,.468,(o,t)=>o.rotation.x=1.04+.22*sin(t*3));shell(fan,-1,.369,teal,mid,edge,gemstone)
 }else{
  const tail=q.tail(0,.093,.084);
  for(let i=-1;i<=1;i++)vane(tail,[teal,mid,W],[0,0,0],[i*.135,-.142,.221],[i*.294,-.201,.561],.139,X)
 }
 return q.done()
}
function kelpie(name,R){
 const q=rig(name,R,.557,.27),{b}=q,body=R?0x242041:0xf5f2ed;
 const rim=R?0xffda8d:G,crest=R?0x6a7fb9:0x89e0f5,cap=R?0x202963:0xffaf20,trail=R?[0x252045,crest,0xffebc6]:[0x63cdf1,W,G];
 ball(b,body,0,.055,0,.167,.164,.369);
 loft(b,body,[[0,.014,-.234,.141],[0,.243,-.333,.119],[0,.458,-.322,.108]]);
 const h=q.head(0,.45,-.327);
 ball(h,body,0,-.04,-.048,.188,.184,.229);
 ball(h,body,0,-.093,-.171,.134,.1,.171);
 for(const s of sides){
  eye(h,s,.119,-.072,-.217,.048,rim);
  plume(h,s,[crest,W],.094,-.152,.038,.164);
  for(const i of sides){
   const leg=q.leg(s,.102,0,i*.253,i,.57);
   const d=i<0?-.079:.063;
   loft(leg,body,[[0,.062,0,.084],[s*.041,-.16,d,.061],[s*.054,-.305,.042,.039],[s*.116,-.461,-.05,.053]]);
   for(const j of [-1,0,1])vane(leg,trail,[s*.043,-.272,.033],[s*.095+j*.039,-.376,.021],[s*.12+j*.078,-.461,.114],.043,Z,.61);
   jewel(leg,R?G:crest,s*.117,-.456,-.066,.061,.111,.067)
  }
 }
 const span=R?1.15:1;
 ball(h,cap,0,.122,.028,.413*span,R?.279:.241,.389*span);
 for(let j=0;j<12;j++){
  const a=PI*j/6,x=sin(a)*span,z=cos(a)*span;
  ball(h,crest,.357*x,.067,.037+.316*z,.112,.077,.104);
  loft(h,[L,rim],[[0,R?.409:.359,.033,.011],[x*.219,R?.361:.321,.033+z*.2,.009],[x*.352,.247,.033+z*.321,.008],[x*.415,.075,.032+z*.373,.012]]);
  if(R){
   ball(h,L,x*.303,.285,.032+z*.284,.014);
   ball(h,W,x*.136,.388,.032+z*.12,.009);
   vane(h,[crest,L],[.246*x,.125,.036+.223*z],[.363*x,.075,.036+.336*z],[.448*x,.019,.037+.43*z],.083,[cos(a),0,-sin(a)],.47)
  }
  if(j!==6){
   const r=.25+.043*(j%4);
   const tendril=q.bone(h,.382*x,.04,.036+.319*z,(o,t,v,p)=>o.rotation.set(-.147+.13*sin(3*t+j)-v*.46,0,.113*cos(2.8*t+j)));
   loft(tendril,[L,rim],[[0,0,0,.01],[x*.062,-r*.48,.079+z*.077,.011],[x*.139,-r,.155+z*.112,.014]]);
   ball(tendril,rim,x*.139,-r,.155+z*.112,.029,.047,.029)
  }
 }
 if(!R)for(let j=0;j<5;j++)jewel(h,L,.076*cos(j*1.257),.369,.032+.076*sin(j*1.257),.038,.02,.041);
 else for(let j=0;j<5;j++)jewel(b,L,-.111+j*.056,.216-.011*Math.abs(j-2),-.143+.079*j,.019);
 const tail=q.tail(0,.105,.246,.301);
 for(let j=-3;j<=3;j++)loft(tail,trail,[[0,0,0,.046],[.067*j,.097-.051*Math.abs(j),.245,.096],[.101*j,.048-.083*Math.abs(j),.414,.107],[.129*j,.069-.078*Math.abs(j),.591,.07],[.157*j,.208-.117*Math.abs(j),R?.972-.06*Math.abs(j):.748,0]],Y,.59);
 return q.done()
}
function birds(name,R){
 const owl=name==='Gustrel',rider=name==='Zephyris';
 const light=owl?(R?0xeee5ff:0xffe8c1):rider?W:R?G:0xdac8ff;
 const breast=owl?light:rider?(R?0xfff0dd:W):R?0x16192f:0x542470;
 const dark=owl?(R?0x321d55:0x0b5756):rider?(R?0x9a2138:0x006463):R?0x121124:0x361052;
 const mid=owl?(R?0x8e5aae:0xb58b6a):rider?(R?0xe83916:0x00968a):R?0x343044:0x852db2;
 const trim=owl?(R?0xc1a0ee:0x13786e):rider?(R?0xffac38:0x27efde):G;
 const q=rig(name,R,rider?.583:.641,rider?.16:.98),{b}=q;
 const h=q.head(0,rider?.564:.321,rider?-.046:owl?-.158:-.339);
 ball(b,breast,0,.115,0,rider?.175:.239,rider?.317:.257,rider?.144:.299);
 ball(b,dark,0,.166,.109,rider?.162:.209,.233,.208);
 ball(b,breast,0,.17,-.073,.202,.248,.184);
 ball(h,breast,0,0,0,owl&&R?.268:.219,owl&&R?.234:.189,.207);
 if(!rider){
  loft(h,R&&owl?I:G,[[0,-.04,-.159,.077],[0,-.04,-.242,.062],[0,-.093,-.298,.04],[0,-.149,-.278,0]],X,.97);
  if(owl&&R)for(const s of sides)ball(h,W,.103*s,-.018,-.108,.143,.144,.112)
 }else{
  spike(h,light,[0,-.01,-.091],[0,-.042,-.344],.106);
  jewel(b,G,0,.29,-.257,.084,.118,.043);jewel(b,trim,0,.29,-.281,.055,.077,.046)
 }
 for(const s of sides){
  eye(h,s,.105,0,owl&&R?-.201:-.17,.052,owl?trim:rider?G:0xff7e37);
  for(let j=0;j<3;j++){
   const x=(.128+.044*j)*s;
   vane(h,[light,j===0?dark:mid],[s*.066,.042,-.164],[x,.144,.015],[x*(owl?.98:1.39),.267-j*.091,.285+.051*j],.08,Y,.51);
   vane(b,[breast,j===1?light:mid],[s*.027,.326-j*.128,-.181],[s*.092,.24-j*.137,-.188],[s*.063,.119-j*.138,-.199],.066,X,.46)
  }
  if(rider){
   plume(h,s,[light,mid],.14,-.055,.072,.243);
   const arm=q.leg(s,.176,.298,0,1,.49);
   loft(arm,[light,mid,dark],[[0,0,0,.078],[s*.129,-.189,0,.077],[s*.233,-.368,-.053,.057]]);
   ball(arm,dark,s*.244,-.373,-.05,.072);toe(arm,s,.236*s,-.392,-.103,.066,G)
  }
  const leg=q.leg(s,rider?.096:.127,.013,.012,-1,.69);
  if(rider){
   paw(leg,s,light,G,.596,.096,D);
   vane(leg,[mid,trim],[s*.014,.018,-.086],[s*.085,-.14,-.139],[s*.087,-.267,-.087],.05,X,.49)
  }else{
   const claw=owl&&!R?0xd08a3b:dark;
   loft(leg,[breast,mid,claw],[[0,.072,0,.104],[s*.029,-.073,-.033,.088],[s*.046,-.203,-.006,.046],[s*.071,-.298,-.097,.053]]);
   ball(leg,claw,s*.064,-.29,-.109,.075,.062,.091);
   for(let j=-1;j<=1;j++){
    const x=s*.071+j*.054;
    loft(leg,R&&owl?I:G,[[x,-.26,-.13,.028],[x+j*.017,-.269,-.209,.027],[x+j*.029,-.32,-.255,.021],[x+j*.021,-.376,-.245,0]])
   }
  }
  const wing=q.wing(s,.159,rider?.338:.206,.064,rider?.44:.65);
  const outer=owl?.95:rider?(R?.932:.881):R?1.089:1.153;
  loft(wing,mid,[[0,0,0,.102],[s*.319,.088,.034,.099],[s*.571,.253,.076,.059],[s*outer,.626,.2,0]]);
  for(let j=0;j<8;j++){
   const k=j/7,dx=outer*(.783+.194*sin(k*PI)-.25*k),
    y=.696-.846*k+(R?(rider?.167-.27*k:owl?-.16+.07*k:.132-.073*k):0),z=.173+.37*k;
   const colors=owl?[light,light,trim,dark,dark]:rider?[light,light,mid,j===0?G:trim,mid]:[mid,mid,dark,R?I:0x9810d1];
   loft(wing,colors,[[s*.05,.005,0,.043],[s*.321,.192-.199*k,.065+.211*k,.114],[s*dx*.781,y*.688,z*.695,.105],[s*dx*.917,y*.83,z*.844,.069],[s*dx,y,z,0]],Y,.57);
   if(j<6){
    vane(wing,[breast,light,owl?light:mid],[0,.023,-.049],[s*.272,.135-.204*k,.035+.195*k],[s*dx*.641,y*.509,z*.557],.089,Y,.56)
   }
  }
  if(!owl&&!rider){
   for(let j=0;j<5;j++)ball(wing,R?0x5e5463:0xb77ae8,s*(.312+j*.115),.166+j*.094,.073+j*.014,.102,.106,.122);
   for(const dir of sides)lightning(wing,G,[[.151*s,.066,.113*dir],[s*.416,.217,.143*dir+.031],[s*.332,.082,.153*dir+.038],[s*.644,.325,.165*dir+.069],[s*.583,.215,.162*dir+.072],[s*.819,.511,.068*dir+.097]],.024)
   if(R)for(let j=0;j<5;j++)vane(wing,[dark,G],[s*.248,.082,.009],[s*(.368+j*.112),.177+.093*j,.047],[s*(.356+.104*j),.322+.114*j,.091],.059,X,.57)
  }
  if(rider&&R)for(let j=0;j<3;j++)vane(h,[L,trim,mid],[0,.074+j*.027,0],[s*.169,.149+.032*j,.203],[s*.275,.137+j*.124,.45],.083,X,.57)
 }
 const tail=q.tail(0,.059,.126,.239);
 if(rider){
  for(const s of sides)loft(tail,[dark,mid,trim],[[0,0,0,.037],[s*.19,-.153,.163,.064],[s*.305,-.22,.392,.068],[s*.337,.015,.569,.078],[s*.237,.126,.739,0]],X,.46)
 }else{
  for(let j=-3;j<=3;j++){
   const a=j*.23,z=(owl?.66:.971)*cos(a),x=(owl?.732:.82)*sin(a);
   const pal=owl?[light,dark,light,dark]:[mid,dark,j%2===0?G:light,dark];
   loft(tail,pal,[[0,0,0,.054],[x*.44,-.063,z*.47,.116],[x*.76,-.123,z*.763,.122],[x*.919,-.116,z*.91,.101],[x,-.046,R&&!owl?z+.27-.077*Math.abs(j):z,0]],X,.46)
  }
 }
 if(!owl&&!rider){
  for(let j=-1;j<=1;j++)vane(h,[light,G,mid],[0,.039,-.18],[.068*j,.214,.01],[.128*j,.283,.308],.068,X,.57)
 }
 return q.done()
}
function squirrel(name,R){
 const q=rig(name,R,.714,.95),{b}=q;
 const gray=R?0x421f52:0x413e52,light=R?0x9e4e92:0x797489,flash=R?0xff9622:0xd6ff11,cloud=R?0xb69ad3:0xb7b2c1;
 const h=q.head(0,.182,-.306),tail=q.tail(0,.067,.253,.51);
 ball(b,gray,0,0,0,.208,.187,.404);ball(b,W,0,-.066,-.044,.174,.14,.303);
 ball(h,gray,0,0,0,.241,.219,.225);
 ball(h,W,0,-.077,-.082,.223,.135,.177);
 ball(h,I,0,-.046,-.244,.035,.029,.03);
 for(const s of sides){
  eye(h,s,.127,.017,-.189,.059,flash);
  plume(h,s,[W,flash],.161,-.059,-.095,.222);
  vane(h,[gray,flash],[s*.117,.051,0],[s*.215,.214,.015],[s*.273,.41,.098],.097,X,.6);
  const wing=q.wing(s,.128,0,-.21,.719);
  const tip=R?1.019:.754;
  const edge=[[0,.013,-.096],[s*tip,.251,-.236],[s*.794,.135,.081],[s*(R?.902:.689),.083,.377],[s*.602,.042,.276],[s*.349,-.092,.542],[0,0,.445],[0,.013,-.096]];
  sheet(wing,[gray,R?light:flash],[.369*s,.026,.138],edge);
  for(let j=0;j<2;j++){
   const x=s*(j?.351:tip),y=j?-.087:.258,z=j?.523:-.222;
   loft(wing,gray,[[0,0,j*.355,.072],[x*.67,y*.64,z*.8,.057],[x,y,z,.033]]);
   ball(wing,gray,x,y,z,.057);toe(wing,s,x,y,z,.055,flash)
  }
  lightning(wing,flash,[[s*.072,.061,.224],[s*.495,.109,.031],[.327*s,.132,.211],[tip*s,.252,-.194]],.051);
  if(R){
   for(let j=0;j<5;j++)ball(wing,j%2===0?cloud:light,s*(.396+j*.128),.103+.032*j,-.137-j*.015,.116,.082,.062);
   lightning(wing,flash,[[.965*s,.239,-.126],[s*.567,.18,.022],[s*.627,.149,.128],[s*.294,.103,.211]],.024);
   vane(wing,[cloud,light,G],[s*.734,.182,-.092],[s*.891,.24,-.161],[s*.979,.407,-.213],.085,Z,.64)
  }
 }
 loft(tail,[gray,light,gray],[[0,0,0,.104],[.113,.038,.182,.141],[.175,.176,.197,.174],[.146,.346,.252,.167],[.014,.544,.331,.207],[-.166,.554,.308,.116],[-.229,.419,.212,0]]);
 for(let j=0;j<8;j++){
  const a=j*.495,x=.229*cos(a),y=.357+.221*sin(a);
  ball(tail,j%2===0?cloud:light,x,y,.298,.155,.168,.163);
  if(R&&j%2===0)spike(tail,G,[x*.82,y,.361],[x*1.34,y+.139,.552],.04)
 }
 lightning(tail,flash,[[.137,.086,.258],[.212,.366,.44],[.067,.266,.421],[.062,.589,.48],[-.176,.582,.401]],.048);
 for(let j=0;j<3;j++)ball(h,cloud,.087*(j-1),.167+.034*j,-.127+.044*j,.085,.071,.14);
 return q.done()
}
function hoofed(name,R){
 const q=rig(name,R,R?.572:.628),{b}=q;
 const fur=R?0x252450:0xfff4db,horn=R?0x9094b4:0xffbe17,trim=R?0xd5d8ed:L;
 const h=q.head(0,R?.316:.476,R?-.39:-.352),tail=q.tail(0,.096,.321);
 ball(b,fur,0,.034,0,R?.298:.183,R?.28:.196,R?.504:.443);
 loft(b,fur,[[0,-.039,-.227,.153],[0,.196,-.302,R?.294:.118],[0,.389,-.347,.112]]);
 ball(h,fur,0,0,0,.201,.203,.239);
 ball(h,R?0x9b9eb6:fur,0,-.074,-.176,.147,.118,.179);
 ball(h,I,0,-.058,-.327,.066,.035,.041);
 vane(tail,[horn,trim,W],[0,0,0],[0,.108,.159],[0,.293,.25],.119,X,.83);
 for(const s of sides){
  eye(h,s,.117,.009,-.187,.048,R?C:G);
  vane(h,[fur,I,horn],[s*.119,.071,-.06],[s*.223,.141,.061],[s*.318,.247,.217],.079,Y,.69);
  const antler=q.bone(h,s*.099,.108,-.101,(o,t,v,p,e)=>o.rotation.x=.028*sin(3*t+s)-.059*e);
  loft(antler,[horn,trim,horn],[[0,0,0,.072],[s*.064,.132,.073,.061],[s*.115,.24,.198,.067],[s*.154,.315,.377,.058],[s*.153,.333,.611,.037],[s*.094,.298,R?.943:.757,0]],X,1,8);
  if(!R){
   jewel(antler,G,s*.118,.25,.242,.082,.131,.081);
   jewel(antler,W,s*.143,.244,.178,.032,.058,.019);
   lightning(b,horn,[[0,.2,-.287],[.165*s,.148,-.222],[.149*s,.078,-.079],[.16*s,.113,.079],[.101*s,.089,.383]],.067);
   lightning(b,I,[[.166*s,.119,-.23],[.176*s,.027,-.05],[.166*s,.077,.102],[.159*s,.036,.274]],.029)
  }else{
   for(let j=0;j<6;j++){
    const x=s*(.046+.022*j),z=.034+j*.056;
    spike(antler,trim,[x,.109+.034*j,z],[x,.092+.034*j,z+.037],.072,.067);
    const angle=j*.31;
    vane(h,[W,trim,horn],[s*.084,.064,-.05],[s*(.073+.17*sin(angle)),-.109+.11*cos(angle),-.036+j*.039],[s*(.096+.209*sin(angle)),-.472+j*.046,.002+j*.088],.128,X,.79)
   }
   plume(b,s,[trim,W],.117,.023,.106,.209)
  }
  plume(h,s,[fur,horn],.144,-.087,.034,.193);
  for(const j of sides){
   const height=R?.572:.628;
   const leg=q.leg(s,R?.178:.104,0,.293*j,j,.628);
   loft(leg,[fur,fur,R?horn:I],[[0,.091,0,R?.143:.083],[s*.029,-.12,-.058,R?.158:.083],[s*.039,-.326,.052,R?.103:.049],[s*.073,-height+.086,-.028,R?.088:.052]]);
   if(R){
    for(let i=0;i<2;i++)spike(leg,i?horn:trim,[s*.049,-.239-i*.082,.03],[s*.059,-.32-i*.079,.01],.107,.125)
   }else jewel(leg,horn,s*.062,-.473,-.03,.053,.102,.054);
   for(const k of sides)ball(leg,R?I:G,s*.075+k*(R?.053:.035),-height+.058,-.081,R?.064:.041,.068,.102)
  }
 }
 if(R)for(let j=-1;j<2;j++)vane(h,[W,trim],[.051*j,.024,-.193],[.066*j,-.138,-.192],[j*.13,-.48+.059*Math.abs(j),-.15],.089,X,.79);
 return q.done()
}
function yogi(name,R){
 const q=rig(name,R,.796,1),{b}=q;
 const cloth=R?0x211332:0x631996,edge=R?0xe49028:G,petal=R?0x352038:0xffefdb,stone=R?0xff8d17:0xb838ff;
 const h=q.head(0,.478,0);
 ball(b,cloth,0,.1,0,.151,.292,.119);
 ball(h,cloth,0,0,-.018,.198,.217,.159);
 for(const s of sides){
  eye(h,s,.084,-.013,-.145,.045,R?G:C);
  for(let i=0;i<3;i++){
   vane(h,[edge,petal],[0,-.097+i*.051,-.056],[s*(.17-.033*i),-.009+i*.096,.022],[s*(.314-.023*i),.04+.128*i,.128],.097,Y,.51);
   vane(b,[edge,petal],[0,.126,0],[s*(.09-.017*i),.211+i*.05,-.086],[s*(.338-.079*i),.316+i*.051,0],.09,Y,.48)
  }
  const arm=q.bone(b,s*.288,.116,-.113,(o,t,v,p,e)=>{
   o.position.y=.128+.088*sin(t*2.47+s)+.12*e+.041*v*cos(p+s);
   o.rotation.z=s*(.263+.19*sin(t*2.8+s)+.368*e)
  });
  arm.fieldJoint="arm";spike(arm,edge,[-.03*s,0,0],[.057*s,0,0],.072,.084);
  jewel(arm,stone,s*.012,0,-.065,.033);
  ball(arm,W,s*.112,.002,0,.088,.039,.059);
  for(let j=-1;j<=2;j++)loft(arm,W,[[s*.137,0,.026*j,.014],[s*.198,.011,.034*j,.016],[s*(.237-.017*Math.abs(j)),.051,.031*j,.008]]);
  if(R){ball(arm,L,s*.174,.137,.028,.057);ring(arm,G,.174*s,.137,.028,.089,.006)}
 }
 const halo=q.bone(h,0,.054,.144,(o,t)=>o.rotation.z=t*.437);
 if(R){
  ball(halo,0x160e28,0,0,0,.359,.359,.041);
  ring(halo,edge,0,0,.001,.38,.016);ring(halo,L,0,0,-.017,.349,.009)
 }else for(let i=0;i<8;i++){
  const a=i*PI/4;
  ring(halo,G,0,0,0,.339,.028,a+.075,a+.712,5);
  spike(halo,edge,[.334*cos(a),.334*sin(a),0],[.511*cos(a),.511*sin(a),0],.044)
 }
 jewel(h,edge,0,.157,-.151,.068,.119,.058);jewel(h,stone,0,.152,-.178,.042,.072,.041);
 jewel(b,G,0,.243,-.121,.096,.114,.039);jewel(b,L,0,.259,-.146,.066,.073,.036);
 const ribbons=q.tail(0,.023,.013,.233);
 for(let i=-2;i<=2;i++){
  const z=.62-.033*Math.abs(i);
  loft(ribbons,[cloth,petal,edge,petal],[[0,0,0,.053],[.126*i,-.195,.145,.114],[.191*i,-.222+.091*cos(i*2),.425,.121],[.212*i,-.136+.167*cos(i*2),z,.095],[.198*i,-.075+.238*cos(i*2),z+.182,0]],X,.44)
 }
 loft(b,[cloth,petal,edge],[[0,.063,0,.083],[0,-.094,0,.106],[0,-.231,0,.169],[0,-.382,0,.082],[0,-.446,0,0]],X,.94,8);
 const pendant=q.bone(b,0,-.478,0,(o,t)=>{o.rotation.y=t*2.41;o.position.y=-.487+.028*sin(t*4)});
 jewel(pendant,stone,0,-.05,0,.066,.118,.066);
 return q.done()
}
function newt(name,R){
 const q=rig(name,R,.348,R?.85:.41),{b}=q;
 const skin=R?0x312257:0xffeff6,base=R?0x582663:0xe4cbee,tips=R?0x645dca:0xffcedf,petals=R?[0x6e2c9f,0xb43c94,0xff814d,0xffe681]:[0xe795ca,0xffbcd7,0xffe288,W];
 const h=q.head(0,.195,-.335);
 ball(b,base,0,.026,0,.176,.154,.417);ball(b,skin,0,.047,-.032,.183,.161,.378);
 ball(h,skin,0,0,0,.266,.196,.25);ball(h,skin,0,-.059,-.127,.213,.119,.201);
 const crown=q.bone(h,0,.245,.047,(o,t)=>o.rotation.x=-1.263+.136*sin(2.41*t));ring(crown,G,0,0,0,.217,.009);
 if(!R){
  jewel(h,G,0,.335,-.15,.063,.124,.06);
  for(const s of sides)jewel(h,G,s*.179,.274,-.068,.034,.074,.031)
 }
 for(const s of sides){
  eye(h,s,.124,.017,-.215,.055,R?G:0xd24db2,false);
  for(let j=0;j<3;j++){
   const dy=.21-j*.146;
   loft(h,petals,[[s*.153,-.032,.005,.051],[s*.309,dy*.43,.059,.077],[s*.425,dy,.115,.066],[s*.499,dy+.088,.209,0]],Y,.59);
   spike(h,L,[s*.207,-.028,-.015],[s*.391,dy,.11],.022)
  }
  for(const j of sides){
   const leg=q.leg(s,.119,.022,.234*j,j,.59);
   loft(leg,[skin,tips],[[0,.032,0,.06],[s*.074,-.128,.028,.057],[s*.113,-.228,-.008,.037],[s*.124,-.294,-.052,.044]]);
   for(let k=-1;k<=1;k++)spike(leg,tips,[s*.109,-.267,-.017],[s*.124+.078*k,-.361,-.137+.035*Math.abs(k)],.041);
   for(let i=0;i<3;i++)ball(leg,tips,s*(.106+.023*i),-.084-.046*i,0,.022)
  }
  if(R){
   const wing=q.wing(s,.112,.133,-.109,.559);
   for(let j=0;j<3;j++)loft(wing,petals,[[0,0,0,.041],[s*.246,.118-.058*j,.091+j*.044,.108],[s*(.39+.051*j),.306-.116*j,.119+.147*j,.143],[s*(.476+.104*j),.433-.121*j,.153+.194*j,.087],[s*(.462+.154*j),.641-.179*j,.198+.231*j,0]],Z,.51)
  }
 }
 jewel(b,G,0,.02,-.389,.206,.137,.064);jewel(b,L,0,.014,-.443,.069,.111,.044);
 const tail=q.tail(0,.047,.284,.381);
 loft(tail,skin,[[0,0,0,.114],[.057,.119,.273,.094],[.138,.086,.434,.115],[.134,-.05,.648,.139],[0,-.088,.882,.076]]);
 for(let j=-2;j<=2;j++){
  loft(tail,R?petals:[base,skin,skin,G],[[.113,.027,.429,.056],[.121+.125*j,-.033,.638,.111],[.024+j*.17,-.078,.912,.138],[j*.197,-.041+.087*cos(j*1.9),1.141,.091],[.12*j,.091+.09*cos(j*1.83),1.273,0]],X,.44);
  jewel(tail,R?L:G,.112+.124*j,.034,.703,.041,.042,.072)
 }
 if(R)for(let j=0;j<11;j++)ball(b,L,.111*sin(j*2.12),.206-.024*Math.abs(j-5),-.25+j*.055,.012);
 return q.done()
}
const types={
 Tideclaw:runners,Voltrix:runners,Riptalon:hunters,Abyssalord:hunters,Razorfinn:hunters,Reefrazor:hunters,
 Coralith:coral,Krakenor:kraken,Aquavelle:ray,Pearlora:pearl,Tidalume:kelpie,Gustrel:birds,
 Zephyris:birds,Tempestalon:birds,Stormvex:squirrel,Luminala:hoofed,Solmystra:yogi,Astralume:newt
};
window.makeLyraGuide3=()=>runners('Tideclaw',false,true);
window.makeWings3=function(name,radiant=false){return Object.hasOwn(types,name)?types[name](name,!!radiant):null};
})();
;

// signal.js
// Scanborn companions. Build a static coloured mesh for each moving joint.
// Local -Z faces the path, local +Y points up.
(function(){
'use strict';
const T=window.THREE, {sin,cos,PI,max,min,abs}=Math;
const up=new T.Vector3(0,1,0), X=new T.Vector3(1,0,0), white=0xfff6eb,cream=0xffe5be,ink=0x161733,black=0x11111e,gold=0xffbd27,ice=0x73e6ff,teal=0x19f6de,lime=0xc3fc36,pink=0xff165e,red=0xe11b43,blue=0x243990,purp=0x552682,sea=0x04797e,amber=0xff7f12,lav=0xcabfff,leaf=0x68ae19,navy=0x102958;
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
const sphere=new T.SphereGeometry(1,9,7).toNonIndexed(), gem=new T.IcosahedronGeometry(1,0), cube=new T.BoxGeometry().toNonIndexed();
function node(b,x=0,y=0,z=0){
 let u=new T.Group();u.position.set(x,y,z);if(b)b.add(u);return u
}
function add(b,g,c,x,y,z,w,h,d,q){
 let p=b.buf||(b.buf=[]),v=new T.Vector3(),a=g.attributes.position.array;
 const col=new T.Color(c);
 for(let i=0;i<a.length;i+=3){
   v.set(a[i]*w,a[i+1]*h,a[i+2]*d);if(q)v.applyQuaternion(q);
   p.push(v.x+x,v.y+y,v.z+z,col.r,col.g,col.b)
 }
}
function bake(b){
 b.children.forEach(bake);if(!b.buf)return;
 const a=b.buf,p=[],c=[];for(let i=0;i<a.length;i+=6){p.push(a[i],a[i+1],a[i+2]);c.push(a[i+3],a[i+4],a[i+5])}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 b.add(new T.Mesh(g,material));delete b.buf;
}
const ball=(b,c,x,y,z,w,h=w,d=w)=>add(b,sphere,c,x,y,z,w,h,d);
const rock=(b,c,x,y,z,w,h=w,d=w)=>add(b,gem,c,x,y,z,w,h,d);
const box=(b,c,x,y,z,w,h,d)=>add(b,cube,c,x,y,z,w,h,d);
const tubeCache=new Map();
function stick(b,c,a,e,r,d=r,n=7){
 const v=new T.Vector3(e[0]-a[0],e[1]-a[1],e[2]-a[2]),len=v.length();if(len<.0001)return;
 const key=n+':'+(d/r).toFixed(3);
 if(!tubeCache.has(key))tubeCache.set(key,new T.CylinderGeometry(d/r,1,1,n).toNonIndexed());
 add(b,tubeCache.get(key),c,(a[0]+e[0])*.5,(a[1]+e[1])*.5,(a[2]+e[2])*.5,r,len,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
}
function spike(b,c,x,y,z,i,j,k,r){stick(b,c,[x,y,z],[i,j,k],r,0,6)}
function path(b,colors,...pts){
 for(let j=0;j<pts.length-1;j++){
  const a=pts[j],e=pts[j+1],c=Array.isArray(colors)?colors[j%colors.length]:colors;
  stick(b,c,a,e,a[3],e[3]);
  if(j<pts.length-2&&e[3]>.001)ball(b,c,e[0],e[1],e[2],e[3]*.985)
 }
}
function blade(b,c,a,u,e,w){
 const p=b.buf||(b.buf=[]),n=new T.Vector3().fromArray(a).sub(new T.Vector3().fromArray(u)).cross(new T.Vector3().fromArray(e).sub(new T.Vector3().fromArray(u))).normalize();
 const top=[0,1,2].map(i=>(a[i]+u[i]+e[i])/3+n.getComponent(i)*w),lo=top.map((z,i)=>z-n.getComponent(i)*2*w);
 const col=new T.Color(c),v=[a,u,e];for(let j=0;j<3;j++)for(const t of [lo,top])for(const k of [v[j],v[(j+1)%3],t])p.push(...k,col.r,col.g,col.b)
}
function ring(b,c,x,y,z,r,t,side=false){
 const geo=new T.TorusGeometry(r,t,5,16).toNonIndexed();
 add(b,geo,c,x,y,z,1,1,1,side?new T.Quaternion().setFromAxisAngle(up,PI*.5):null)
}
function tuft(b,c,x,y,z,r,amount=9){
 for(let j=0;j<amount;j++){let a=j*2*PI/amount;
 stick(b,c,[x+r*sin(a)*.44,y,z+r*cos(a)*.44],[x+r*sin(a),y-.74*r+(j%2?.06:0),z+r*cos(a)],r*.39,0)}
}
function eyes(b,z,y,x,r,c,angry=true){
 for(let s of [-1,1]){
  ball(b,ink,s*x,y,z,r,r*.96,r*.55);ball(b,c,s*x,y,z-r*.22,r*.77,r*.78,r*.51);
  ball(b,black,s*x,y,z-r*.72,r*.27,r*.56,r*.12);
  ball(b,white,s*x-r*.2,y+r*.23,z-r*.82,r*.17);
  if(angry)stick(b,ink,[s*(x-r*.92),y+r*.18,z-r*.7],[s*(x+r*1.19),y+r*1.21,z-r*.4],r*.34,0);
 }
}
function build(name,R){
 const root=node(),body=node(root),sides=[-1,1],motions=[];
 body.fieldJoint="body";let hover=false, height=1.4;
 function head(x,y,z){const u=node(body,x,y,z);u.fieldJoint="head";motions.push((t,v,p,h)=>{u.rotation.x=.048*sin(t*2.4)+v*.063*cos(p*2)+h*.35;u.rotation.y=.135*sin(t*1.86)*(1-v)});return u}
 function flap(x,y,z,s,n=1,axis='z',base=0){const u=node(body,x,y,z);u.fieldJoint="wing";motions.push((t,v,p,h)=>u.rotation[axis]=s*(base+(.17+v*.15)*n*sin(t*(n>1?10:4)+v*p*.5)+.31*h));return u}
 function tail(x,y,z,w=.23){const u=node(body,x,y,z);u.fieldJoint="tail";motions.push((t,v,p,h)=>{u.rotation.y=w*sin(t*3+p*v*.6);u.rotation.x=.072*cos(t*4+p*v)+.28*h});return u}
 function limb(s,x,y,z,shift=0,arm=false){
  const u=node(body,s*x,y,z);u.fieldJoint=arm?"arm":"leg";motions.push((t,v,p,h)=>{
   const gait=sin(p+shift)*s;
   u.rotation.x=(arm?-.71:.82)*gait*v+(arm?.085*sin(t*3)+.84*h:0);
   u.position.y=y+v*.079*max(0,s*cos(p+shift))+(arm?.026*sin(t*3.4):0);
   u.rotation.z=s*(arm?.23*h+.04*sin(t*3):.018*sin(t*3))
  });return u
 }
 function claws(u,s,c,x,y,z,r=.04,n=3){
  for(let i=0;i<n;i++){const e=i-(n-1)*.5;stick(u,c,[x+e*r*1.52,y,z],[x+e*r*1.99,y-.039,z-r*3],r,0)}
 }
 function leg(s,x,y,z,c,foot,cclaw=white,thick=.105,shift=0,heel=.09){
  const q=limb(s,x,y,z,shift),r=thick,k=s*.086;
  ball(q,c,k*.74,-y*.24,0,r*1.37,y*.35,r*1.32);
  stick(q,c,[k,-.45*y,0],[k*1.48,-y+heel,0],r,r*.77);
  ball(q,foot,k*1.48,-y+heel,-.044,r*1.31,heel,r*1.52);
  if(cclaw)claws(q,s,cclaw,k*1.48,-y+heel*.86,-r*1.29,.037);
  return q
 }
 function ear(u,s,x,y,z,c,i,size=.25){
  stick(u,c,[x*s,y,z],[s*(x+size*.5),y+size,z+.05],size*.477,0);
  stick(u,i,[x*s,y,z-.08],[s*(x+size*.46),y+size*.84,z+.013],size*.31,0)
 }
 function feel(u,s,c,tip){
  path(u,c,[s*.078,.21,0,.028],[s*.126,.391,-.075,.023],[s*.211,.448,-.221,.018]);
  ball(u,tip,s*.211,.448,-.221,.049,.042,.066)
 }
 switch(name){
 case 'Knockturn':{
  const c=R?0x1e247c:0x482163,accent=R?teal:0xb258ff,shade=R?0x172254:0x281436;
  const u=head(0,1.246,-.031);
  ball(u,shade,0,0,0,.241,.216,.211);
  path(u,c,[0,.084,.029,.182],[.051,.191,.231,.097],[.115,.252,.47,0]);
  eyes(u,-.209,.019,.092,.068,R?teal:gold);
  for(let ss of sides)blade(u,R?teal:amber,[.035*ss,-.001,-.266],[.164*ss,.062,-.24],[.107*ss,-.033,-.252],.01);
  stick(body,shade,[0,.596,0],[0,1.106,0],.139,R?.319:.258);
  for(let s of sides){
   const a=limb(s,R?.339:.289,1.015,0,0,true);
   ball(a,c,s*.06,-.078,0,R?.145:.116,.195,.139);
   const elbow=node(a,s*.097,-.219,0),glove=node(elbow,-s*.097,.219,0);elbow.fieldJoint="elbow";
   stick(glove,c,[s*.097,-.219,0],[s*.016,-.099,-.298],.112,.099);
   ball(glove,accent,s*.016,-.032,-.32,.153,.111,.147);
   ball(glove,c,0,.115,-.351,R?.196:.18,.192,.189);
   ball(glove,c,-s*.105,.052,-.44,.095);
   ring(glove,accent,0,.123,-.401,R?.171:.151,.017);
   path(glove,accent,[.112*s,.005,-.213,.036],[.246*s,.04,-.172,.026],[.3*s,.12,-.061,0]);
   path(body,c,[.058*s,1.101,.109,.142],[.196*s,1.178,.412,.137],[s*.331,1.285,.75,0]);
   stick(body,c,[.094*s,1.098,.153],[s*.41,1.006,.516],.082,0);
   if(R){ball(body,c,s*.138,1,-.219,.145,.11,.092);for(let i=0;i<3;i++)ball(body,c,s*.07,.874-.083*i,-.174,.068,.058,.035)}
   const l=leg(s,.174,.626,.016,c,c,lav,R?.139:.119);
   ball(l,c,.108*s,-.406,.007,.105,.148,.097)
  }height=1.5;break
 }
 case 'Rimebell':{
  hover=true;
  const c=R?0x4be1d7:0x40abf3,d=R?0x431e74:0x182559;
  const u=head(0,.993,.014);
  ball(u,d,0,0,0,.286,.235,.274);
  eyes(u,-.282,.006,.107,.068,R?pink:amber);
  tuft(u,white,0,.201,.043,.316,11);
  for(const s of sides){
    path(u,c,[s*.14,.149,0,.081],[s*.252,.277,0,.104],[s*.22,.435,R?.155:.021,.018]);
    if(R)stick(u,teal,[s*.189,.219,.092],[s*.271,.342,.38],.091,0);
    const arm=limb(s,.28,.89,0,0,true);
    stick(arm,d,[0,0,0],[s*.172,R?.16:-.046,-.089],.077,.088);
    ball(arm,white,s*.146,R?.14:-.025,-.092,.125);
    const y=R?.186:-.117;
    ball(arm,d,s*.232,y,-.178,.107,.123,.118);
    for(let j=-1;j<=1;j++)path(arm,c,[s*(.224+j*.07),y,-.224,.039],[s*(.248+j*.079),y+(R?.112:.026),-.289,.047],[s*(.272+j*.084),y+(R?.179:-.093),-.357,.001])
  }
  const bell=tail(0,.89,0,.084);
  if(R)motions.push((t,v,p,h)=>bell.rotation.x=.67+.083*sin(t*3)+.38*h);
  stick(bell,c,[0,.025,0],[0,-.444,0],.213,.436,12);
  stick(bell,gold,[0,-.412,0],[0,-.49,0],.423,.452,12);
  stick(bell,d,[0,-.488,0],[0,-.504,0],.414,.422,12);
  stick(bell,gold,[0,-.494,0],[0,-.625,0],.038);
  rock(bell,R?pink:amber,0,-.676,0,.111,.157,.11);
  for(let k=0;k<8;k++){let a=k*PI/4;rock(bell,white,.347*sin(a),-.292,.347*cos(a),.067,.073,.062)}
  if(R)path(body,lav,[0,.86,.15,.113],[.019,.659,.435,.14],[.035,.691,.77,.025]);
  break
 }
 case 'Frillure':{
  const skin=0x145042, bloom=0xdc1645,berry=0x8c123a;
  const u=head(0,R?.812:.895,-.111);
  ball(u,berry,0,0,-.079,.243,.232,.218);eyes(u,-.268,.012,.098,.061,gold);
  for(let s of sides){
    if(!R){
      ball(u,bloom,s*.118,.415,.196,.213,.229,.127);
      ball(u,lime,s*.121,.534,.232,.159,.128,.097);
      stick(u,cream,[s*.118,.599,.131],[s*.109,.454,.029],.043,.001)
    }
    stick(u,white,[s*.076,-.09,-.263],[s*.073,-.149,-.28],.023,0);
    path(u,leaf,[s*.028,.145,-.168,.038],[s*.086,.281,-.183,.064],[s*.178,.293,-.265,.002]);
    for(let j=0;j<5;j++){
      let a=-1.11+j*.516,xx=s*(.212+.224*cos(a)),yy=.336*sin(a)+.045,zz=R?-.022+.06*cos(a):.15;
      let k=node(u,xx,yy,zz);k.rotation.y=R?-s*.98:-s*.29;
      stick(k,leaf,[0,0,.071],[s*.148,0,.065],.15,.132);
      ball(k,bloom,0,0,0,.23,.167,.101);rock(k,0xff9b58,s*.055,0,-.103,.064,.034,.022);
      stick(k,cream,[s*.187,0,-.034],[s*.141,-.006,-.196],.044,0)
    }
    const arm=limb(s,.137,.605,0,0,true);
    path(arm,skin,[0,0,0,.035],[s*.216,-.011,0,.041],[s*.323,.042,-.074,.037]);
    path(arm,leaf,[s*.316,.046,-.07,.054],[s*.461,-.019,-.137,.113],[s*.632,-.212,-.223,0]);
    blade(arm,lime,[s*.313,.091,-.104],[s*.468,.004,-.24],[s*.632,-.212,-.223],.021);
    leg(s,R?.251:.157,R?.387:.426,.052,skin,0x633240,null,.103);
  }
  ball(body,skin,0,.525,.043,.209,.288,.22);ball(body,leaf,0,.488,-.089,.142,.211,.141);
  if(R)motions.push((t,v,p)=>u.rotation.x=.17+sin(t*2)*.086);
  height=R?1.08:1.29;break
 }
 case 'Wreckhelm':{
  const c=R?0xe5e5db:0x197778,d=R?0x224b93:0x99502b;
  const h=head(0,1.046,.02);
  ball(h,c,0,0,0,.352,.341,.337);ball(h,ink,0,-.01,-.212,.302,.285,.149);ring(h,gold,0,0,-.281,.29,.037);
  eyes(h,-.363,0,.117,.089,teal);
  for(let j=0;j<8;j++)ball(h,d,.294*sin(j*PI/4),.294*cos(j*PI/4),-.31,.023);
  for(let s of sides){
   stick(h,d,[s*.296,0,0],[s*.38,0,0],.161,.138,12);
   ring(h,gold,s*.376,0,0,.13,.024,true);
   if(R)stick(h,cream,[s*.27,.102,.045],[s*.429,.176,.205],.099,0);
   else{stick(h,gold,[s*.38,0,0],[s*.477,0,0],.031);for(let j=0;j<4;j++)stick(h,gold,[s*.453,0,0],[s*.453,.094*sin(j*PI/2),.094*cos(j*PI/2)],.018)}
   if(!R){let u=leg(s,.117,.465,.02,ink,c,null,.089,0,.127);ball(u,gold,.116*s,-.361,-.104,.129,.108,.116)}
  }
  stick(h,gold,[0,.268,0],[0,.354,0],.165,.123,10);path(h,teal,[0,.355,0,.065],[.064,.44,.071,.056],[.023,.486,.222,.01]);
  if(R){
    hover=true;const q=tail(0,.722,0,.34);
    path(q,teal,[0,.004,0,.189],[0,-.23,.03,.201],[0,-.482,.211,.126],[0,-.458,.554,.087],[0,-.292,.736,0])
  }else{
    ball(body,ink,0,.567,0,.215,.237,.212);stick(body,d,[0,.428,0],[0,.486,0],.219);
    box(body,gold,0,.456,-.206,.128,.096,.041)
  }
  ball(body,red,0,.739,.01,.279,.086,.254);stick(body,red,[0,.746,.126],[.176,.797,.597],.084,0);
  for(let s of sides){
   const a=limb(s,.178,.699,0,0,true);
   if(s>0){
     for(let j=0;j<4;j++)ring(a,0x545168,s*.071*(j+1),-.069*j,0,.071,.021,j%2===0);
     stick(a,gold,[.289,-.207,0],[.443,-.483,0],.04);
     stick(a,d,[.241,-.399,0],[.549,-.257,0],.025);
     for(let i of sides)path(a,ink,[.443,-.482,0,.051],[.444+i*.142,-.475-i*.061,0,.04],[.434+i*.196,-.352-i*.061,0,0])
   }else{
     stick(a,R?teal:ink,[0,0,0],[-.281,-.083,-.177],.073);
     ball(a,R?teal:ink,-.278,-.083,-.205,.101);
     for(let j=0;j<4;j++)stick(a,R?teal:ink,[-.278,-.083,-.197],[-.285+.131*sin(j*1.6),-.088+.131*cos(j*1.6),-.338],.032)
   }
  }
  height=1.53;break
 }
 case 'Hypnook':{
  const c=R?0x763f8d:0x252242,d=R?lav:0x185865,k=R?lime:amber;
  const u=head(0,R?.974:.605,R?-.09:-.388);
  ball(u,c,0,0,0,.32,.261,.228);ball(u,c,0,-.095,-.133,.162,.127,.146);
  ball(u,ink,0,-.096,-.283,.033,.022,.02);
  for(let s of sides){
   const x=s*.14;
   ball(u,c,s*.283,.205,.042,.18,.272,.101);
   ball(u,0xec839b,s*.294,.209,-.019,.144,.212,.073);
   spike(u,c,s*.285,.296,.044,s*.393,.495,.098,.108);
   ball(u,ink,x,.022,-.213,.156,.169,.067);
   ball(u,k,x,.022,-.245,.131,.134,.045);
   for(let j=0;j<23;j++){
     const a=j*.562,b=a+.562,r=.009+j*.0049;
     stick(u,ink,[x+r*sin(a),.022+r*cos(a),-.298],[x+(r+.005)*sin(b),.022+(r+.005)*cos(b),-.298],.011,.011,4)
   }
   stick(u,cream,[s*.059,-.136,-.235],[s*.055,-.204,-.263],.026,0);
   for(let j=0;j<3;j++)spike(u,R?white:c,s*.098,.193,.011,s*(.07+j*.075),.442-j*.045,.202,.091);
   let l=leg(s,.132,R?.42:.301,R?.054:.228,c,c,null,.088);
   const a=limb(s,.161,R?.685:.336,R?-.026:-.243,PI,true),dx=R?.333:.136,y=R?.094:-.258;
   path(a,c,[0,0,0,.07],[s*dx*.52,y*.48-.05,0,.065],[s*dx,y,-.153,.049]);
   for(let j=-1;j<=1;j++){
    const xx=s*(dx+j*.072),yy=y+(R?.112:.004);
    stick(a,c,[s*dx,y,-.153],[xx,yy,-.254],.022);ball(a,teal,xx,yy,-.254,.027);
    ball(l,teal,s*(.12+.066*j),-(R?.386:.262),-.157,.026)
   }
  }
  ball(body,c,0,R?.569:.379,0,.196,R?.324:.198,R?.176:.411);
  tuft(body,R?white:cream,0,R?.758:.469,R?0:-.196,.226);
  const q=tail(0,R?.367:.397,.149,.265);
  path(q,c,[0,0,0,.066],[.202,.056,.381,.089],[.219,.316,.626,.101]);
  let prev=[.219,.316,.626,.105];
  for(let i=0;i<14;i++){
   const ang=i*.611,r=.286-i*.015;
   const b=[.219,.312+r*sin(ang),.36+r*cos(ang),.104-i*.005];
   stick(q,i>0&&i<4?d:c,prev,b,prev[3],b[3]);prev=b
  }
  height=R?1.34:1.02;break
 }
 case 'Sicklecap':{
  const c=R?0x362382:0x572386,k=R?pink:lime;
  const u=head(0,.994,0);
  ball(u,c,0,-.024,0,.265,.212,.221);
  eyes(u,-.185,-.016,.104,.069,k);
  for(let j=-2;j<=2;j++)spike(u,white,.043*j,-.109+.008*abs(j),-.203,.043*j,-.166+.013*abs(j),-.193,.026);
  const cap=node(u,0,.149,0);cap.rotation.z=R?-.21:.225;
  stick(cap,R?purp:0xa12543,[0,-.091,0],[0,.073,0],.311,.601,18);
  stick(cap,R?0x2262e0:0xef2a13,[0,.069,0],[0,.293,0],.618,.211,16);
  ball(cap,R?ice:white,0,.261,0,.396,.124,.361);
  for(let j=0;j<12;j++){
    let x=sin(j*.524),z=cos(j*.524);
    stick(cap,ice,[.546*x,.035,.546*z],[.578*x,-.109-(j%3)*.064,.578*z],.037,0);
    ball(cap,R?teal:gold,.456*x,.154,.456*z,.056,.046,.062);
    if(R&&j%2===0)path(cap,purp,[.446*x,.118,.446*z,.094],[.603*x,.229,.603*z,.103],[.699*x,.164,.699*z,0])
  }
  ball(body,c,0,.586,0,.171,.281,.159);tuft(body,cream,0,.789,0,.228);
  for(let s of sides){
    leg(s,.068,.379,0,c,c,lav,.067);
    let a=limb(s,.149,.707,0,0,true);
    stick(a,c,[0,0,0],[s*.239,-.111,-.027],.058,.049);
    path(a,ice,[s*.224,-.107,-.027,.098],[s*.355,-.237,-.098,.087],[s*.401,-.366,-.169,.068],[s*.318,-.498,-.339,.001]);
    blade(a,k,[s*.226,-.115,-.109],[s*.398,-.299,-.194],[s*.32,-.477,-.352],.019);
    if(R)for(let i=0;i<3;i++)spike(a,teal,s*(.24+i*.049),-.188-i*.084,-.077,s*(.159+i*.05),-.241-i*.094,-.193,.042);
  }
  break
 }
 case 'Phantarc':{
  hover=true;const c=R?0x4b287a:0x273257,k=R?ice:gold,h=R?0xe6dafa:0xffe4c2;
  const u=head(0,.737,-.46);
  ball(u,h,0,0,0,.216,.154,.218);ball(u,h,0,-.049,-.169,.132,.089,.121);eyes(u,-.176,.023,.106,.068,R?ice:lime);
  for(let s of sides){
    path(u,h,[s*.126,-.026,-.11,.068],[s*.209,-.119,-.225,.045],[s*.146,-.194,-.312,0]);
    for(let i=0;i<2;i++)spike(u,h,s*(.041+i*.062),-.077,-.207,s*(.043+i*.062),-.178,-.226,.021)
    const a=flap(s*.13,.769,-.19,s,1.22,'z',.09);
    const cap=R?1.08:1;
    for(let j=0;j<3;j++){
      const p=[s*.004,.021,.176+j*.1],p1=[s*(cap-j*.168),.139+j*.035,-.305+j*.45],p2=[s*(.716-j*.15),-.01,.093+j*.375];
      blade(a,c,p,p1,p2,.092);
      blade(a,c,p,p2,[s*.026,0,.472+j*.109],.047);
      stick(a,h,p,p1,.034,.012);
      if(j>0||R)spike(a,R?0xaa65ef:0x57baab,p2[0],.051,p2[2],p1[0]*.949,p1[1],p1[2]+.206,.024)
    }
  }
  ball(body,ink,0,.772,.014,.239,.213,.496);
  for(let j=0;j<5;j++)ring(body,h,0,.806,-.267+.119*j,.236-abs(2-j)*.024,.031);
  for(let j=0;j<4;j++)stick(body,k,[0,.989,-.233+j*.119],[.042*(j%2-.5),1.019,-.114+j*.119],.026);
  let q=tail(0,.811,.293,.3);
  for(let i=0;i<8;i++){
    const y=i*i*.0085,z=i*.09;
    stick(q,h,[0,y,z],[0,(i+1)**2*.0085,z+.093],.082-i*.005,.049-i*.003);
    if(R)spike(q,h,0,y,z,.111,y+.055,z+.072,.047);
  }
  path(q,R?h:k,[0,.544,.712,.081],[0,.692,.641,.067],[0,.771,.448,0]);
  height=1.42;break
 }
 case 'Spartant':{
  const c=0x007760,d=0x252439,k=R?gold:cream;
  const u=head(0,1.067,-.114);
  ball(u,c,0,0,0,.303,.277,.294);eyes(u,-.237,-.021,.128,.091,amber);
  for(let s of sides){
    path(u,cream,[s*.172,-.124,-.129,.059],[s*.115,-.198,-.248,.049],[s*.078,-.25,-.221,0]);
    feel(u,s,ink,amber);stick(u,R?gold:c,[0,.034,-.29],[s*.284,.163,-.14],.061,.088);
    if(R){box(u,gold,s*.233,-.04,-.155,.068,.244,.099);box(u,gold,0,0,-.312,.051,.244,.039)}
  }
  for(let j=0;j<6;j++){
   const a=j*.385;
   blade(u,R?red:0xfe4b22,[0,.189,.133],[0,.19+.316*cos(a),.097+.488*sin(a)],[0,.168+.326*cos(a+.44),.084+.499*sin(a+.44)],.093)
  }
  ball(body,c,0,.678,0,.218,.296,.182);ball(body,c,0,.497,.277,.199,.171,.294);
  for(let i=0;i<2;i++)stick(body,d,[0,.486,.279+.134*i],[0,.486,.353+.134*i],.193-.016*i,.185-.019*i);
  for(let s of sides){
    const arm=limb(s,.166,.775,0,0,true);stick(arm,d,[0,0,0],[s*.216,.011,-.051],.081);
    ball(arm,k,s*.352,0,-.121,.211,.332,.168);ball(arm,c,s*.373,0,-.14,.201,.316,.171);
    blade(arm,gold,[s*.195,.081,-.249],[s*.523,.109,-.264],[s*.354,-.099,-.326],.025);
    const b=limb(s,.156,.624,-.06,PI,true);
    path(b,d,[0,0,0,.047],[s*.132,-.062,-.131,.055],[s*.061,-.12,-.269,.065]);
    if(R){stick(b,gold,[s*.058,-.107,-.259],[s*.088,-.133,-.414],.039);box(b,gold,s*.091,-.131,-.35,.189,.044,.037);spike(b,lav,s*.083,-.125,-.391,s*.281,.067,-.733,.075)}
    const l=leg(s,.134,.471,0,d,c,lav,.091);ball(l,c,s*.118,-.307,.018,.119,.136,.121)
  }
  height=1.49;break
 }
 case 'Ginkata':{
  const c=0x075153,u=head(0,1.114,0);
  ball(u,c,0,0,0,.248,.215,.252);ball(u,cream,0,-.026,-.129,.223,.249,.16);
  eyes(u,-.247,-.025,.103,.058,gold);rock(u,red,0,.122,-.288,.034,.077,.017);
  for(let j=-2;j<=2;j++)spike(u,R?(j%2?red:amber):(j%2?c:leaf),j*.068,.143,.079,j*.211,.417-abs(j)*.058,.391,.121);
  for(let s of sides){
   spike(u,cream,s*.137,.037,-.191,s*.291,.243,-.143,.098);
   if(R)stick(u,red,[s*.061,-.134,-.27],[s*.149,-.058,-.24],.019,.009);
   const a=limb(s,.116,.801,0,0,true);stick(a,c,[0,0,0],[s*.291,-.126,-.091],.061);ball(a,leaf,s*.298,-.124,-.096,.079);
   for(let j=-3;j<3;j++){
     const v=t=>[s*(.287+.386*cos(t*.38)),-.118+.382*sin(t*.38),-.147];
     blade(a,j%2?0xffd223:0xff9823,[s*.286,-.12,-.079],v(j),v(j+1),.032);
     if(R)stick(a,white,v(j),[s*(.298+.544*cos(j*.38)),-.128+.507*sin(j*.38),-.235],.048,0)
   }
   const legA=leg(s,.081,.523,0,c,c,gold,.071);stick(legA,gold,[s*.121,-.317,0],[s*.121,-.347,0],.091)
  }
  stick(body,c,[0,.412,0],[0,.872,0],.117,.16);tuft(body,leaf,0,.559,0,.224,7);
  const a=tail(0,R?.545:.894,.024);
  for(let s of sides)path(a,R?ink:red,[0,0,0,.061],[.032*s,.051*s,.273,.072],[.116*s,.116*s,.713,0]);
  height=1.38;break
 }
 case 'Wickid':{
  hover=true;
  const c=R?0x49175b:0x113739,k=R?pink:teal;
  const u=head(0,.889,-.418);
  ball(u,ink,0,0,0,.251,.209,.217);
  eyes(u,-.178,-.016,.103,.076,k);
  for(let s of sides){
   ear(u,s,.128,.095,0,c,k,.186);
   path(u,c,[s*.089,.131,0,.031],[s*.157,.343,-.014,.022],[s*.289,.441,.172,.014]);ball(u,amber,s*.29,.444,.168,.041);
   const a=flap(s*.072,.925,-.155,s,1.65,'z',.32);
   for(let j=0;j<2;j++){
    let pt=[s*(.875-.14*j),.262,.461+j*.411];
    const tint=R?(j?lav:ice):(j?0x61a5a1:0x70dacb);
    blade(a,tint,[0,0,0],[s*(.513-j*.126),.193,-.108+.303*j],pt,.038);
    blade(a,tint,[0,0,0],pt,[s*.184,.073,.429+j*.294],.035);
    stick(a,c,[0,0,0],pt,.018,.004)
   }
   for(let j=0;j<3;j++)path(body,ink,[s*.121,.811,-.282+j*.121,.03],[s*(.223+j*.039),.618,-.423+j*.109,.035],[s*(.19+j*.051),.497,-.478+j*.114,0])
  }
  tuft(body,R?lav:0x71c9a4,0,.899,-.302,.26);ball(body,c,0,.812,0,.18,.187,.312);
  const q=tail(0,.724,.171,.169);
  ball(q,amber,0,-.17,.201,.315,.344,.331);
  for(let i=0;i<8;i++){let a=i*.785;stick(q,c,[0,.169,.201],[sin(a)*.312,-.082,.201+.31*cos(a)],.069,0)}
  for(let s of sides){
   for(let x of [-1,1])blade(q,c,[s*.302,-.124,.21],[s*.286,-.159,.21+.17*x],[s*.298,-.051,.21+.17*x],.029);
   for(let j=0;j<5;j++)spike(q,c,s*.302,-.237,.07+j*.063,s*.306,-.314+j%2*.042,.093+j*.061,.045)
   if(R)path(q,0x8d21a4,[s*.108,-.297,.037,.071],[s*.238,-.398,-.074,.089],[s*.369,-.351,-.237,0]);
  }
  spike(q,c,0,-.441,.191,0,-.631,.195,.117);
  height=1.28;break
 }
 case 'Tundrum':{
  const c=0x302958,k=R?teal:red,mane=R?0xa6ffef:white;
  ball(body,c,0,.696,0,.427,.447,.383);
  const u=head(0,1.177,0);
  ball(u,c,0,0,-.071,.259,.229,.207);eyes(u,-.244,-.021,.111,.062,R?purp:gold);
  for(let s of sides){
    ball(u,ink,s*.258,.071,.002,.105);ball(u,k,s*.253,.073,-.041,.08);
    spike(u,white,s*.086,-.112,-.25,s*.085,-.158,-.268,.026);
    spike(u,mane,s*.024,.087,-.243,s*.176,.191,-.24,.046);
    for(let j=0;j<4;j++)spike(u,mane,s*.193,.169-j*.095,.012,s*(.479-.017*j),.377-j*.203,.323,.154);
  }
  tuft(u,mane,0,-.135,-.011,.336);
  path(u,R?gold:red,[0,.152,-.071,.064],[0,.289,-.079,.087],[0,.45,.089,.01]);
  const drum=R?.418:.348;
  stick(body,R?purp:0xac3733,[0,.692,-.252],[0,.692,-.465],drum,drum,18);
  stick(body,R?teal:cream,[0,.692,-.466],[0,.692,-.478],drum*.946,drum*.953,18);
  ring(body,R?gold:0x87303c,0,.692,-.481,drum,.033);
  for(let j=0;j<7;j++){
    let a=j*PI*2/7;rock(body,R?gold:white,drum*sin(a),.692+drum*cos(a),-.493,.061,.061,.054);
    if(R)path(body,white,[.142*sin(a),.692+.142*cos(a),-.483,.011],[.227*sin(a+.18),.692+.227*cos(a+.18),-.483,.009],[drum*sin(a),.692+drum*cos(a),-.484,.004])
  }
  stick(body,R?purp:red,[0,.692,-.482],[0,.692,-.494],.144,.144,16);
  for(let s of sides){
    const a=limb(s,.312,.932,0,0,true);
    ball(a,c,s*.133,-.111,0,.179,.196,.186);
    stick(a,c,[s*.16,-.146,0],[s*.185,-.331,-.343],.138,.165);
    ball(a,k,s*.183,-.264,-.234,.188);
    tuft(a,mane,s*.164,-.115,-.112,.18,6);
    const crystal=R&&s>0;
    for(let i=0;i<3;i++){
      const x=s*(.101+i*.099);
      rock(a,crystal?0xa041dc:ice,x,-.293,-.391,.11,crystal?.252:.192,.172);
      if(crystal)spike(a,i%2?lav:0xa652ea,x,-.175,-.357,x+.06,.106-(i%2)*.082,-.34,.089)
    }
    motions.push((t,v,p,h)=>a.rotation.y=s*(.12+.24*h+.083*cos(t*2.5)));
    const l=leg(s,.202,.415,.071,c,c,null,.125);
    tuft(l,mane,.129*s,-.227,0,.125,6)
  }
  height=R?1.73:1.51;break
 }
 case 'Maplance':{
  hover=true;
  const c=R?0x221c43:0x104358,k=R?gold:0xe11826;
  const u=head(0,.791,-.517);
  ball(u,c,0,0,0,.224,.154,.193);
  eyes(u,-.123,-.017,.097,.081,ice,false);
  tuft(u,R?cream:gold,0,-.094,0,.181,7);
  for(let s of sides){
   spike(u,k,.048*s,.133,-.069,.249*s,.297,.045,.079);
   const b=flap(s*.087,.86,-.242,s,1.69,'z',.175);
   for(let j=0;j<2;j++){
     const x=.929-.096*j,z=-.246+.791*j;
     stick(b,gold,[0,0,0],[s*x,.12,z],.014,.005);
     for(let i=0;i<4;i++){
      const a=i/4,wide=i===0?.132:.211;
      for(const v of sides){
       blade(b,i%2?k:(R?0xffda49:0xf64916),[s*x*a,.12*a,z*a],[s*x*(a+.254),.12*(a+.25),z*(a+.25)],[s*x*(a+.26),.12*(a+.26),z*(a+.26)+wide*v],.018);
       stick(b,gold,[s*x*a,.12*a+.021,z*a],[s*x*(a+.235),.12*(a+.22)+.011,z*(a+.236)+wide*.78*v],.008,.003,4)
      }
     }
     spike(b,k,x*s*.969,.119,z,x*s*1.197,.134,z+.06,.054)
   }
   for(let j=0;j<3;j++)path(body,c,[s*.061,.761,-.397+j*.108,.019],[s*.162,.648,-.426+j*.108,.022],[s*.186,.53,-.484+j*.118,0])
  }
  ball(body,c,0,.799,-.193,.141,.139,.325);
  const q=tail(0,.774,0,.222);
  let a=[0,0,0,.081];
  for(let i=1;i<=9;i++){
    const y=-.086*sin(i*.47)+(R?.23:.093)*(i/9)**3,b=[0,y,i*.126,.081-i*.0043];
    stick(q,R?lav:c,a,b,a[3],b[3]);ball(q,gold,0,y,b[2],b[3]*1.1);a=b
  }
  for(let s of sides){
    blade(q,k,[0,a[1],1.12],[s*.151,a[1]+.109,1.281],[0,a[1]+.211,1.429],.033);
    if(R)spike(q,gold,0,a[1]-.01,1.147,s*.181,a[1]+.189,1.403,.039)
  }
  height=1.27;break
 }
 case 'Galemur':{
  const c=R?0x181426:0x312149,d=R?red:0x2bcac0;
  const u=head(0,.959,-.089);ball(u,cream,0,0,0,.253,.209,.238);
  ball(u,cream,0,-.074,-.174,.147,.08,.143);ball(u,ink,0,-.061,-.302,.051,.031,.033);
  for(let s of sides){
    ear(u,s,.201,.113,.01,c,0xe86a6b,.181);
    ball(u,c,s*.123,.028,-.152,.133,.091,.092);
    for(let j=0;j<3;j++)spike(u,j===1?c:cream,s*.113,-.055+j*.093,.07,s*.307,.019+j*.122,.247,.091);
    spike(u,d,s*.066,.128,-.108,s*.153,.302,.169,.074);
  }
  eyes(u,-.221,.019,.123,.056,R?ice:amber);
  ball(body,c,0,.613,.019,.214,.263,.178);
  ball(body,cream,0,.609,-.112,.118,.224,.107);tuft(body,white,0,.811,-.042,.235);
  for(let s of sides){
    const a=limb(s,.14,.705,0,0,true);
    path(a,c,[0,0,0,.074],[.205*s,-.116,0,.088],[s*.295,.016,-.268,.083]);
    ball(a,d,s*.232,-.051,-.112,.077);
    stick(a,gold,[s*.269,-.02,-.234],[s*.304,.013,-.293],.094);
    ball(a,black,s*.317,.053,-.339,.094,.117,.078);
    for(let i=-1;i<=1;i++)stick(a,black,[s*(.319+i*.05),.098,-.355],[s*(.312+i*.053),.212,-.376],.027);
    let l=leg(s,.172,.456,0,c,black,null,.111);
    ball(l,d,.081*s,-.128,-.108,.083,.047,.042)
  }
  const q=tail(0,.424,.102,.23);
  let a=[0,0,0,.067];
  for(let j=0;j<10;j++){
    let v=(j+1)*.353,b=[.229*sin(v*.912),.56*(1-cos(v)),.451*sin(v)+.134,.139];
    b[3]=j===9?0:.114+.061*sin(v);
    stick(q,j>=8?d:(j%2?c:cream),a,b,a[3],b[3],10);if(j<9)rock(q,j>=8?d:(j%2?c:cream),b[0],b[1],b[2],b[3]*1.1);a=b;
  }
  if(R){q.scale.set(.96,1.064,1.17);spike(q,red,.071,1.062,.217,-.197,1.124,-.116,.104)}
  height=1.39;break
 }
 case 'Solotl':{
  const c=R?0x1c286a:0xb02653,k=R?ice:amber,d=R?lav:cream;
  const u=head(0,.61,-.439);
  ball(u,c,0,0,0,.315,.232,.28);ball(u,d,0,-.113,-.078,.297,.139,.219);
  eyes(u,-.232,.016,.131,.062,R?gold:teal,false);
  for(let s of sides){
    for(let j=-1;j<=1;j++){
      const b=[s*(.594-.046*abs(j)),.067+.223*j,.237];
      path(u,[R?purp:red,k],[s*.222,j*.097,.033,.04],[s*.419,.05+.179*j,.104,.085],b.concat(.001));
      stick(u,R?teal:gold,[s*.259,j*.098,-.011],[s*.467,.049+.195*j,.115],.022,.013);
      ball(u,R?white:gold,s*(.217+j*.019),-.038,-.198,.015)
    }
    for(let j=0;j<2;j++){
      const legA=limb(s,.17,.323,j?.383:-.312,PI*j);
      path(legA,c,[0,0,0,.118],[s*.129,-.095,.059,.099],[s*.228,-.248,-.045,.076]);
      ball(legA,d,s*.23,-.271,-.061,.117,.05,.093);
      for(let i=-1;i<=1;i++)ball(legA,k,s*(.229+i*.083),-.282,-.167+abs(i)*.039,.037);
    }
  }
  ball(body,d,0,.346,0,.281,.181,.642);
  ball(body,c,0,.413,.084,.257,.193,.567);
  for(let i=0;i<6;i++)ball(body,k,.059*sin(i),.594-i*.004,-.147+.088*i,.03);
  ball(body,gold,0,.327,-.635,.151,.145,.082);
  ball(body,R?ink:0xffffb1,0,.327,-.683,.11,.11,.088);
  if(!R)for(let i=0;i<7;i++)spike(body,gold,.051*sin(i*.898),.327+.051*cos(i*.898),-.765,.106*sin(i*.898),.327+.106*cos(i*.898),-.742,.012);
  const q=tail(0,.392,.474,.46);
  path(q,c,[0,0,0,.151],[0,.055,.368,.101],[.018,.241,.642,.081],[-.074,.574,.811,0]);
  const hi=R?.47:.283;
  blade(q,k,[0,.031,0],[0,hi,.394],[0,.176,.621],.087);
  blade(q,R?0x5268ee:0xff7522,[0,hi,.331],[0,.178,.627],[-.074,.574,.814],.059);
  if(R)path(q,teal,[0,.371,.305,.044],[0,.482,.543,.045],[-.026,.676,.609,0]);
  height=1.065;break
 }
 case 'Brontide':{
  hover=true;
  const c=R?0xbac4ec:0x113c98,k=R?red:gold,d=R?0x542a6e:0x18bade;
  const u=head(0,.68,-.382);
  ball(body,cream,0,.621,-.099,.348,.163,.541);ball(body,c,0,.727,-.092,.32,.134,.523);
  ball(u,c,0,.008,-.032,.281,.116,.166);
  eyes(u,-.151,.006,.153,.059,R?ice:amber);
  for(let s of sides){
    path(u,[c,k],[s*.088,.001,-.079,.065],[s*.152,.001,-.265,.039],[s*.101,-.064,-.316,.016]);
    const a=flap(s*.126,.691,-.191,s,1.44,'z',.11);
    const pt=[s*1.057,.122,.266];
    blade(a,c,[0,.039,-.316],[0,-.026,.688],pt,.115);
    blade(a,d,[0,.023,.634],[s*.71,.064,.476],pt,.038);
    blade(a,c,[s*.421,.075,.022],[s*.906,.094,.181],[s*1.043,.281,.294],.049);
    const edge=[s*.964,.158,.283];
    path(a,k,[s*.024,.107,-.14,.041],[s*.431,.164,.123,.042],[s*.344,.16,.034,.041],edge.concat(.001));
    if(R)path(a,red,[s*.263,.138,.244,.024],[s*.491,.159,.341,.035],[s*.451,.164,.239,.027],[s*.815,.152,.341,.001]);
    for(let j=0;j<4;j++)ball(body,ice,s*.082,.842-j*.011,-.073+.088*j,.022)
  }
  const q=tail(0,.737,.303,.31);
  path(q,[c,c,d,c],[0,0,0,.071],[.022,.089,.219,.039],[-.037,.118,.619,.029],[.018,.237,.858,.026],[.035,.315,1.029,.021]);
  spike(q,k,.031,.31,1.001,.042,.525,1.232,.082);
  if(R)for(let s of sides)spike(q,pink,.021,.303,1,s*.117,.405,1.098,.046);
  height=1.21;break
 }
 case 'Spirlock':{
  const d=R?0x181727:0x233a55,k=R?red:teal,c=R?0xfff5ed:0x81327c,f=R?0xddddea:gold;
  const u=head(0,.768,-.493);
  ball(u,c,0,0,0,.182,.161,.181);ball(u,c,0,-.033,-.102,.166,.101,.131);
  eyes(u,-.142,.034,.083,.048,k);
  for(let s of sides){
    path(u,c,[s*.061,.121,0,.026],[s*.151,.257,-.067,.022],[s*.143,.341,-.067,.026]);
    rock(u,k,s*.143,.36,-.067,.056,.058,.056);
    stick(u,f,[0,.09,-.19],[s*.178,.157,-.054],.039,.043);
    for(let j=0;j<2;j++)ball(u,k,s*.156,-.009-.05*j,-.105+j*.072,.023)
  }
  ball(body,c,0,.184,.072,.297,.173,.788);ball(body,c,0,.471,-.471,.184,.306,.173);
  stick(body,d,[0,.426,-.456],[0,.538,-.48],.224,.203);
  stick(body,f,[0,.416,-.454],[0,.441,-.456],.231);
  const shell=tail(0,.675,.118,.046);
  ball(shell,d,0,0,0,.319,.494,.506);
  for(let s of sides){
    const x=s*.288;
    ring(shell,f,s*.169,0,0,.431,.033,true);
    ring(shell,k,x,0,0,.262,.019,true);
    ring(shell,f,s*.331,0,0,.162,.034,true);
    ball(shell,ink,s*.332,0,0,.026,.15,.151);ball(shell,k,s*.361,.043,0,.013,.057,.057);
    stick(shell,k,[s*.362,.039,0],[s*.362,-.085,0],.021,.049);
    const n=R?8:5;
    for(let j=0;j<n;j++){
      const a=j*2*PI/n;
      rock(shell,f,s*.354,.191*cos(a),.191*sin(a),.031,.06,.057);
      if(R)rock(shell,red,s*.389,.19*cos(a),.19*sin(a),.015,.024,.024)
    }
    for(let j=0;j<7;j++)ball(body,c,s*(.181-.029*abs(3-j)),.102,.181*j-.518,.162,.094,.176);
    for(let j=0;j<6;j++)ball(body,k,s*(.319-.021*abs(3-j)),.101,.181*j-.427,.033,.039,.068)
  }
  motions.push((t,v,p)=>{body.scale.z=1+.047*v*cos(p);shell.rotation.x+=.09*v*sin(p)});
  height=1.17;break
 }
 case 'Skirmusk':{
  const c=R?0x172353:0x2a1d31,k=R?red:lime;
  const u=head(0,R?1.054:.59,R?-.124:-.394);
  ball(u,c,0,0,0,.292,.24,.258);ball(u,cream,0,-.097,-.117,.258,.134,.179);
  eyes(u,-.221,.015,.118,.068,R?ice:gold);
  ball(u,ink,0,-.081,-.293,.049,.032,.042);
  for(let s of sides){
    ball(u,c,s*.239,.122,.034,.119);ball(u,pink,s*.241,.129,-.031,.063);
    for(let j=0;j<3;j++)spike(u,j===1?white:c,s*.119,-.116+j*.088,.025,s*(.321-j*.026),-.094+j*.142,.196,.12);
    spike(u,white,s*.051,.114,-.167,s*.102,.332,.176,.136);
    spike(u,white,s*.071,-.128,-.246,s*.077,-.209,-.271,.027);
    const l=leg(s,.153,R?.435:.301,R?.051:.271,c,c,white,.109);
    for(let i=0;i<3;i++)rock(l,k,s*.203,-.082-.059*i,-.061,.028,.042,.032);
    if(R){
      const a=limb(s,.192,.826,.017,0,true);
      ball(a,c,s*.152,-.027,-.016,.179,.172,.182);
      stick(a,c,[s*.148,-.045,-.08],[s*.244,-.172,-.35],.118,.171);
      ball(a,c,s*.243,-.171,-.337,.182);
      for(let i=0;i<2;i++)stick(a,k,[s*.261,-.04-i*.021,-.177-i*.087],[s*.421,-.132-i*.037,-.257-i*.092],.039,.019);
      claws(a,s,white,s*.241,-.095,-.467,.039)
    }else{
      const f=leg(s,.118,.304,-.328,c,c,cream,.088,PI);
      stick(f,k,[s*.104,-.145,0],[s*.105,-.184,0],.113)
    }
  }
  ball(body,c,0,R?.626:.354,.031,.261,R?.358:.171,R?.205:.436);
  tuft(body,white,0,R?.894:.483,R?-.035:-.204,R?.352:.209);
  const q=tail(0,R?.51:.313,R?.135:.293,.324);
  let a=[0,0,0,.105];
  for(let i=1;i<=9;i++){
    const rad=i*.382,pt=[.187*sin(rad),.533*(1-cos(rad)),.646*sin(rad)+.081,i===9?.008:.12+.185*sin(rad*.841)];
    stick(q,c,a,pt,a[3],pt[3],11);
    if(i<9)rock(q,c,pt[0],pt[1],pt[2],pt[3]*1.1);
    for(let s of sides){
     const start=[a[0]+s*a[3]*.894,a[1],a[2]],end=[pt[0]+s*pt[3]*.912,pt[1],pt[2]];
     stick(q,white,start,end,a[3]*.28,pt[3]*.28,7);
     if(i>4)spike(q,k,start[0]+.049*s,start[1],start[2],end[0]+.041*s,end[1],end[2],.056);
     if(R&&i>1&&i<8)spike(q,c,pt[0]+s*.151,pt[1],pt[2],pt[0]+s*.328,pt[1]+.211,pt[2]-.039,.113)
    }
    a=pt
  }
  height=R?1.52:1.265;break
 }
 case 'Aureign':{
  height=R?1.72:1.63;
  const c=R?0x21122c:0xffeee0,k=R?0x782db3:0x106e81,d=R?lav:0x154274;
  ball(body,c,0,.893,.028,.299,.315,.593);
  stick(body,c,[0,.909,-.324],[0,1.408,-.422],.26,.162);
  const u=head(0,1.41,-.527);
  ball(u,c,0,0,0,.184,.204,.228);
  stick(u,c,[0,0,-.048],[0,-.104,-.324],.162,.107);
  ball(u,R?ink:white,0,-.105,-.319,.119,.094,.081);
  for(let s of sides){
    ear(u,s,.106,.096,.074,c,k,.201);
    ball(u,k,s*.138,.041,-.092,.068,.052,.104);
    ball(u,gold,s*.162,.037,-.127,.041,.026,.039);
    stick(u,gold,[s*.076,.073,-.12],[s*.201,.167,.127],.035,.016);
    for(let j=0;j<2;j++){
      const x=.199,z=j?.412:-.339;
      const a=limb(s,x,.841,z,j*PI+(s>0?PI:0));
      const front=!j&&s<0,knee=front?-.256:-.468,dz=front?-.317:j?.129:-.069;
      ball(a,c,0,-.149,0,.117,.23,.125);
      stick(a,c,[0,-.193,0],[0,knee,dz],.097,.079);
      stick(a,c,[0,knee,dz],[0,front?-.415:-.754,front?-.139:0],.069,.054);
      const y=front?-.464:-.789,ez=front?-.151:0;
      tuft(a,R?lav:cream,0,y+.153,ez,.117,6);
      stick(a,gold,[0,y+.068,ez],[0,y-.052,ez-.046],.063,.101)
    }
    for(let j=0;j<5;j++){
      const y=1.384-j*.109,z=-.411+j*.027;
      stick(body,gold,[s*.125,y,z],[s*.185,y-.102,z-.105],.082,.068);
      spike(body,R?gold:k,s*.174,y,z,s*.252,y-.189,z-.054,.089)
    }
    for(let j=0;j<4;j++)path(u,[d,k,R?white:gold],[s*.044,.113-j*.036,.071,.109],[s*(.117+.043*j),.214-j*.109,.343,.109],[s*.214,.139-j*.112,.526,.073],[s*.286,.216-j*.099,.671,.001]);
    if(R){
      const a=flap(s*.171,1.093,-.191,s,.79,'z',.089);
      blade(a,k,[0,0,0],[s*.511,.181,.081],[s*.981,.792,.609],.067);
      for(let j=0;j<7;j++){
        let end=[s*(.934-.044*j),.706-.121*j,.226+.128*j];
        const start=[s*(.116+j*.034),.047,.086*j],mid=end.map((n,i)=>.86*n+.14*start[i]);
        stick(a,gold,mid,end,.048,0);
        stick(a,k,start,mid,.116,.061);
        stick(a,white,[start[0],start[1],start[2]-.089],[mid[0]*.807,mid[1]*.777+.031,mid[2]*.788-.088],.07,.006);
        stick(a,lav,[start[0],start[1],start[2]+.107],[mid[0]*.773,mid[1]*.728+.039,mid[2]*.77+.106],.063,.007)
      }
    }
  }
  spike(u,gold,0,.131,-.151,0,.496,-.588,.069);
  stick(u,gold,[0,.144,-.104],[0,.165,-.222],.081,.058);
  const q=tail(0,.956,.457,.324);
  for(let j=-2;j<=2;j++)path(q,[j%2?k:d,j%2?d:k,j?d:gold],[.027*j,.027,.017,.068],[j*.071,.091,.241,.107],[.071*j,-.103,.458,.115],[.051*j,-.363,.576,.079],[.088*j,-.309,.824,0]);
  break
 }
 default:return null
 }
 bake(body);
 const box3=new T.Box3().setFromObject(body),dims=box3.getSize(new T.Vector3());
 const factor=min(height/box3.max.y,2.245/dims.x,2.245/dims.z,1.084)*(R?1.025:1);
 body.scale.setScalar(factor);
 root.fieldHover=hover;const floor=hover?max(0,.179-box3.min.y*factor):-box3.min.y*factor;
 root.name=(R?'Radiant ':'')+name;
 root.userData.animate=function(t=0,v=0,p=0,cheer=0){
  const breath=sin(t*2.83),hop=abs(sin(p));
  body.position.y=floor+((name==='Solotl'||name==='Spirlock')?.032*v:0)+(hover?.059*breath:.007*(1+breath))+v*(hover?.041*hop:.064*hop)+.18*cheer;
  body.rotation.set(-v*.074+.073*cheer,0,(hover?.042:.018)*breath+.047*v*cos(p));
  body.scale.y=factor*(1+.013*breath+.035*cheer);
  for(const fn of motions)fn(t,v,p,cheer);
 };
 root.userData.animate();return root
}
window.makeSignal3=build;
})();
;

// wilds.js
// Genesis companion rigs. Colours are baked per joint. All local fronts point along -Z.
(function(T){
'use strict';
const names='Briarhorn Cindergeist Elderbloom Ferravex Gearmantis Mossback Mourveil Nebuloom Oaklord Prismwing Psionyx Scorpionyx Smokewraith Steelarchon Venomcoil Virofang Orcaldera Pangavolt'.split(' ');
const {sin,cos,PI}=Math, sides=[-1,1],up=new T.Vector3(0,1,0);
const unit=new T.SphereGeometry(1,10,7).toNonIndexed(),facet=new T.IcosahedronGeometry(1,0),prism=new T.OctahedronGeometry(1),rod=new Map();
const white=0xfff4dc,black=0x170f28,gold=0xffb532,moon=0xe0e3ff,coal=0x343044,cyan=0x57faff,pink=0xff357e;
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
window.makeWild3=function(name,r){
 if(!names.includes(name))return null;
 const data=new Map(),moves=[];
 function joint(parent,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);if(parent)parent.add(a);return a}
 function bake(o,g,c,x,y,z,w,h,d,q){
  const copy=g.clone();copy.scale(w,h,d);if(q)copy.applyQuaternion(q);copy.translate(x,y,z);
  if(!data.has(o))data.set(o,{p:[],n:[],c:[]});
  const v=data.get(o);v.p.push(...copy.attributes.position.array);v.n.push(...copy.attributes.normal.array);
  const col=new T.Color(c);for(let k=0;k<copy.attributes.position.count;k++)v.c.push(col.r,col.g,col.b)
 }
 const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
 const ball=(o,c,x,y,z,w,h=w,d=w,a=0,b=0,k=0)=>bake(o,unit,c,x,y,z,w,h,d,rot(a,b,k));
 const gem=(o,c,x,y,z,w,h=w,d=w,a=0,b=0,k=0)=>bake(o,prism,c,x,y,z,w,h,d,rot(a,b,k));
 const rock=(o,c,x,y,z,w,h=w,d=w,a=0,b=0,k=0)=>bake(o,facet,c,x,y,z,w,h,d,rot(a,b,k));
 function stem(o,c,A,B,w,end=0){
  const v=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),len=v.length();
  if(len<.0001)return;
  const f=end/w;if(!rod.has(f))rod.set(f,new T.CylinderGeometry(f,1,1,7).toNonIndexed());
  bake(o,rod.get(f),c,(B[0]+A[0])/2,(B[1]+A[1])/2,(B[2]+A[2])/2,w,len,w,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function path(o,c,w,...pts){for(let j=1;j<pts.length;j++)stem(o,Array.isArray(c)?c[(j-1)%c.length]:c,pts[j-1],pts[j],w[j-1],w[j]||0)}
 function flower(o,c,x,y,z,k){for(let i=0;i<5;i++)rock(o,c,x+.064*k*sin(i*1.257),y+.064*k*cos(i*1.257),z,.064*k,.066*k,.048*k);ball(o,gold,x,y,z-.04*k,.046*k)}
 function eyes(o,x,y,z,c,k=1,slant=.23){
  for(const s of sides){
   const q=-s*slant;ball(o,black,x*s,y,z,.083*k,.109*k,.049*k,0,-.4*s,q);
   ball(o,c,x*s,y+.003*k,z-.017*k,.066*k,.089*k,.05*k,0,-.4*s,q);
   ball(o,black,x*s,y,z-.056*k,.029*k,.069*k,.023*k,0,-.4*s,q);
   ball(o,white,x*s-.016*k,y+.037*k,z-.074*k,.019*k)
  }
 }
 const root=joint();root.name=name;
 let rise=.58,fly=0,pace=1;
 const b=joint(root),ahead=joint(b);b.fieldJoint="body";ahead.fieldJoint="head";
 function gait(a,s,k=1){a.fieldJoint="leg";let angle=a.rotation.x;moves.push((t,v,p,e)=>{a.rotation.x=angle+s*k*(.47*v*sin(p)+.13*e);a.position.y=Math.max(0,cos(p)*s)*v*.105})}
 function flap(a,s,k=.32,rate=5){a.fieldJoint=["Orcaldera","Prismwing"].includes(name)||rate>=6?"wing":"arm";let angle=a.rotation.z;moves.push((t,v,p,e)=>a.rotation.z=angle+s*(k*(.51+v*.7)*sin(t*rate+p*.18)+e*.42))}
 function curl(a,k=.23){a.fieldJoint="tail";moves.push((t,v,p,e)=>{a.rotation.y=k*(sin(t*2.6)+.85*v*sin(p));a.rotation.x=.11*sin(t*3.1)-.38*e})}
 function rearLeg(x,z,y,s,main,paw,w=.14,claws=true){
  const o=joint(b,s*x,0,z);gait(o,z<0?s:-s);
  const f=z<0?1:-1;
  path(o,main,[1.28*w,.96*w,.70*w],[0,0,0],[s*.036,-y*.51,f*.072],[s*.085,.105-y,-.02]);
  ball(o,paw,s*.085,.101-y,-.042,w*1.12,.101,w*1.36);
  if(claws)for(const j of [-1,0,1])stem(o,white,[s*.085+j*w*.58,.091-y,-w],[s*.085+j*w*.7,.008-y,-w*1.92],w*.33);return o
 }
 function hood(o,c,trim,eye,fang=false){
  ball(o,c,0,0,0,.337,.31,.331);eyes(o,.155,.022,-.278,eye);
  for(const s of sides){
    stem(o,trim,[s*.076,.09,-.278],[s*.33,.192,-.22],.054,.016);
    if(fang)stem(o,white,[s*.104,-.148,-.347],[s*.113,-.292,-.348],.041)
  }
 }
 function leaf(o,c,x,y,z,X,Y,Z,w){
  const v=new T.Vector3(X-x,Y-y,Z-z),len=v.length();bake(o,facet,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len*.64,w*.37,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 if(['Mossback','Briarhorn','Psionyx','Virofang','Nebuloom'].includes(name)){
  const moss=name==='Mossback',rhino=name==='Briarhorn',cat=name==='Psionyx',ferret=name==='Virofang',shell=name==='Nebuloom';
  const fur=moss?(r?0x913d29:0x413432):rhino?(r?0xd5ccdc:0x987252):cat?(r?0x191e4e:0x663588):ferret?(r?0xe7e3e4:0xc6ec29):(r?0xffdbc1:0xedcbff);
  const trim=moss?(r?0xd75313:0x56972b):rhino?(r?0x2e283d:0xbb581e):cat?(r?0xe89055:0xe6abff):ferret?(r?0x302236:0x941894):(r?0x1291a9:0x592699);
  const accent=r?(cat?cyan:ferret?pink:rhino?0xdb0e41:shell?0x56e2f0:0xffbb25):(cat?0xd77cff:ferret?0xdb2281:rhino?0x93bd19:shell?0xf468e7:0xb9e52d);
  rise=cat?.707:ferret?.397:.548;
  const w=cat?.248:ferret?.23:.373,h=cat?.29:ferret?.21:.34;
  ball(b,fur,0,.053,0,w,h,.516);ball(b,white,0,.019,-.245,.84*w,.9*h,.29);
  for(const s of sides)for(const d of sides){
   const leg=rearLeg(w*.7,d*.302,rise,s,fur,(moss||rhino)?(r?0x60353c:coal):trim,cat||ferret?.089:.135,!shell);
   if(rhino)rock(leg,trim,0,-.143,0,.221,.189,.217);
   if(shell)gem(leg,gold,s*.112,-.238,0,.038,.086,.108)
  }
  ahead.position.set(0,cat?.339:ferret?.135:.183,-.452);
  hood(ahead,fur,cat?white:trim,accent,ferret);
  ball(ahead,white,0,-.105,-.29,.18,.114,.126);
  ball(ahead,black,0,-.079,-.403,.07,.048,.044);
  for(const s of sides){
   const L=cat?.62:ferret?.24:.16;
   stem(ahead,fur,[s*.207,.184,.03],[s*(cat?.315:.413),.222+L,.15],cat?.153:.111);
   stem(ahead,cat?trim:accent,[s*.213,.22,-.035],[s*(cat?.31:.397),.21+L,.105],.075);
   for(let i=0;i<(cat||ferret?3:1);i++)stem(ahead,i===1?white:fur,[s*.19,.11-.114*i,-.061],[s*.442,.136-.143*i,.124],.099)
  }
  const tail=joint(b,0,.066,.37);curl(tail,.39);
  if(cat||ferret){
   for(let j=0;j<(cat&&r?2:1);j++){
    const a=j===1?-.32:cat&&r?.32:0;
    path(tail,[fur,trim,fur,trim],[.09,.14,.197,.15,.098],[0,0,0],[a,.118,.314],[a*1.4,.383,.54],[a*1.3,.638,.518],[a,.759,.348],[a,.794,.161]);
    for(let i=0;i<3;i++)stem(tail,i===1?fur:trim,[a,.274+i*.15,.439],[a+.11,.461+i*.123,.748],.121);
   }
   if(cat){
    for(let i=0;i<4;i++){const f=joint(b,(i%2?1:-1)*(.56+.06*(i>>1)),.18+.43*(i>>1),-.1+(i>>1)*.32);
     gem(f,black,0,0,0,.084,.083,.208);gem(f,accent,0,.032,-.032,.067,.079,.175);
     moves.push((t,v,p,e)=>{f.rotation.z=t*1.4+i;f.position.y=.2+.44*(i>>1)+.072*sin(t*2.5+i)+.2*e})}
    gem(ahead,accent,0,.162,-.269,.062,.11,.037);
    for(let j=-1;j<2;j++)stem(b,white,[j*.107,.2,-.447],[j*.195,-.13,-.413],.10)
   }else{
    for(let j=0;j<4;j++)stem(b,trim,[0,.145,.18-.152*j],[0,.42,.33-.147*j],.116);
    for(const s of sides)for(let j=0;j<3;j++)rock(b,trim,s*.207,.044+.057*(j%2),j*.142-.16,.043,.058,.1)
   }
  }else if(shell){
   ball(b,trim,0,.245,.184,.48,.526,.564);
   for(const s of sides){
    for(let j=0;j<12;j++){
     const a=PI*j/6,A=[s*.447,.245+sin(a)*.22,.184+.221*cos(a)],B=[s*.441,.245+sin(a+.53)*.22,.184+.221*cos(a+.53)];
     stem(b,gold,A,B,.022,.022);
     if(j%3===0)gem(b,white,s*.458,A[1],A[2],.037,.056,.043)
    }
    gem(b,accent,s*.47,.248,.19,.064,.17,.117);
    path(ahead,[trim,accent],[.032,.054],[s*.122,.25,-.145],[s*.203,.57,-.05],[s*.28,.633,.165]);
    leaf(tail,r?cyan:trim,0,.07,.244,s*.257,.29,.898,.167)
   }
   if(r)for(let i=-1;i<2;i++)stem(b,gold,[i*.199,.633,.18],[i*.22,.923,.397],.074)
  }else{
   if(moss){
    for(let j=0;j<12;j++){
     let x=(j%3-1)*.236,z=.238*(Math.floor(j/3)-1.5);
     rock(b,j%3===2?accent:trim,x,.32-.45*x*x,z,.24,.16,.224);
     leaf(b,j%2?trim:accent,x,.35,z,x*1.5,.525,z+.256,.11);
     if(r&&j%2===0)flower(b,gold,x,.478,z,.71)
    }
    for(const s of sides)stem(ahead,white,[s*.23,.198,-.165],[s*.127,.065,-.259],.094,.05);
    stem(tail,white,[0,0,.06],[0,.221,.501],.122)
   }else{
    for(let j=0;j<4;j++){
     let z=-.26+j*.215;
     rock(b,trim,0,.218,z,.495,.344,.285);
     for(const s of sides)stem(b,r?moon:0xef9135,[s*.31,.33,z],[s*.457,.582,z+.13],.108);
     if(r)flower(b,accent,0,.55,z,1.05)
    }
    path(ahead,[trim,r?moon:0x623621,trim],[.133,.114,.066],[0,.044,-.276],[0,.155,-.561],[0,.479,-.765],[0,.725,-.827]);
    for(const s of sides)for(let i=0;i<3;i++){
     stem(ahead,trim,[0,.19+i*.13,-.58-i*.076],[s*(.213-.041*i),.361+i*.129,-.61-i*.082],.051);
     if(r)flower(ahead,accent,s*.134,.32+i*.103,-.65-i*.067,.51);
     else leaf(ahead,accent,s*.083,.2+i*.131,-.613,s*.208,.319+i*.13,-.623,.035)
    }
   }
  }
 }else if(name==='Cindergeist'||name==='Mourveil'||name==='Smokewraith'){
  const skull=name==='Cindergeist',veil=name==='Mourveil';
  const dark=skull?(r?0x464076:0x62162d):veil?(r?0x5c102e:0x553967):r?0x153238:0x291631;
  const glow=skull?(r?cyan:0xff8824):veil?(r?0xffd4e2:0xf1ccff):r?0x66f0aa:0xe176ff;
  const cloth=skull?(r?0x176193:0xd12714):veil?(r?0xae2245:0xb190df):r?0x21704c:0x78258c;
  fly=.092;rise=skull?.749:.934;
  if(skull){
    ball(b,dark,0,0,.023,.395,.37,.44);ahead.position.z=-.269;
    ball(ahead,white,0,0,0,.32,.294,.232);eyes(ahead,.126,.001,-.179,0xff9a0e,1.33,.51);
    for(let j=-2;j<=2;j++)gem(ahead,white,.081*j,-.225,-.129,.066,.133,.049);
    for(const s of sides)stem(ahead,dark,[0,.09,-.222],[s*.296,.231,-.185],.073,.023)
  }else{
    ahead.position.y=.323;hood(ahead,dark,cloth,glow);
    stem(b,cloth,[0,-.42,0],[0,.219,0],.317,.158);ball(b,dark,0,.093,0,.264,.212,.207);
    if(veil){
     ball(ahead,r?moon:0xe1c9ff,0,.11,.092,.353,.263,.297);
     for(const s of sides){
      path(ahead,[r?moon:0xc1acf4,glow],[.119,.102,.06],[s*.208,.144,-.113],[s*.344,-.112,-.156],[s*.337,-.408,-.019],[s*.561,-.53,.106]);
      flower(ahead,r?pink:white,s*.283,.163,-.211,.931)
     }
     for(let i=0;i<3;i++)leaf(ahead,cloth,0,.221,.069,(i-1)*.402,.363,.795,.214)
    }else{
     for(let j=-1;j<2;j++)stem(ahead,cloth,[j*.11,.139,.08],[j*.253,.496,.413],.176);
     stem(b,gold,[0,.18,0],[0,.249,0],.307,.314);
     for(const s of sides)for(let i=0;i<2;i++){
      let o=joint(b,s*(.532+i*.202),.11-.28*i,-.187);
      ball(o,white,0,0,0,.124,.133,.105);stem(o,gold,[0,.077,0],[0,.139,0],.134,.122);
      for(let j=-1;j<2;j++)path(o,white,[.033,.022],[.084*j,0,0],[.106*j,-.052,-.124],[j*.081,-.216,-.102]);
      moves.push((t,v,p,e)=>{o.position.y=.092-.261*i+.076*sin(3*t+s+i)+e*.25;o.rotation.x=.39*sin(2*t+s+i)})
     }
    }
    gem(b,gold,0,.065,-.241,.087,.148,.041);gem(b,glow,0,.068,-.259,.059,.096,.054)
  }
  for(let j=-3;j<=3;j++){
   const o=joint(b,j*.069,skull?.194-.055*Math.abs(j):-.258,0);
   const f=skull?1:-1;
   path(o,[cloth,dark,glow],[.163,.127,.095],[0,0,0],[j*.048,.12*f,.28],[j*.078,.272*f,.516],[j*.138,.33*f+.094*sin(j),.744]);
   moves.push((t,v,p,e)=>{o.rotation.x=.156*sin(3*t+j)+.24*v;o.rotation.y=.119*cos(2.4*t+.7*j)})
  }
 }else if(name==='Oaklord'||name==='Elderbloom'){
  const tree=name==='Oaklord',wood=r?0xe2d1c1:0x7c4722,leaves=r?(tree?0xf987ae:0x242846):0x479628,light=r?(tree?0xffd5e8:0x594774):0x9fc422;
  rise=tree?.673:.704;fly=tree?0:.051;
  stem(b,tree?wood:leaves,[0,-.524,0],[0,.347,0],.31,.184);
  ahead.position.set(0,.377,-.092);
  ball(ahead,tree?wood:0xffdab1,0,0,0,.238,.251,.231);eyes(ahead,.107,0,-.198,tree?0xd5ff13:gold,.68);
  for(let j=0;j<9;j++){
   const a=j*PI*2/9,s=cos(a),c=sin(a),k=.611+.081*sin(5*a);
   path(b,tree?wood:j%2?light:leaves,[.116,.09,.063],[.159*s,.062,.159*c],[.266*s,-.233,.266*c],[k*.703*s,-.49,k*.703*c],[k*s,-.673,k*c]);
   if(tree){
    rock(ahead,j%2?light:leaves,.404*s,.32+.145*cos(a*3),.35*c,.365,.178,.33);
    stem(ahead,wood,[.13*s,.065,.132*c],[.566*s,.377,.458*c],.084,.023)
   }else{
    leaf(b,j%2?leaves:light,.238*s,-.122,.238*c,.544*s,-.524,.517*c,.177);
    leaf(ahead,j%2?light:leaves,s*.158,.194,c*.131,s*.312,-.23,.366+.193*c,.114)
   }
   if(r&&tree)flower(ahead,light,s*.622,.36+.121*sin(a*3),.557*c,.85)
  }
  for(const s of sides){
   const arm=joint(b,.118*s,.181,0);flap(arm,s,.133,2.13);
   path(arm,tree?wood:0xffd4ac,[.102,.067,.056],[0,0,0],[.291*s,-.196,0],[.537*s,.111,-.053],[.491*s,.302,-.101]);
   if(tree){
    for(const i of [-1,1])stem(arm,wood,[s*.503,.063,-.028],[s*(.517+i*.123),.264,-.063],.036);
    leaf(ahead,leaves,0,-.087,-.151,.141*s,-.334,-.303,.106)
   }else{
    path(ahead,wood,[.044,.035,.027],[s*.131,.124,0],[s*.272,.407,.08],[s*.584,.487,0],[s*.707,.309,-.078]);
    flower(ahead,r?white:gold,.247*s,.144,-.129,.857);
    ball(arm,0xffef88,.531*s,.203,-.067,.107);stem(arm,gold,[s*.53,.139,-.067],[s*.53,.173,-.067],.091,.116)
   }
  }
  if(tree)rock(ahead,wood,0,-.037,-.259,.076,.105,.102);
  else ball(ahead,leaves,0,.189,0,.26,.164,.238)
 }else if(name==='Ferravex'||name==='Gearmantis'||name==='Scorpionyx'||name==='Prismwing'){
  const beetle=name==='Ferravex',mantis=name==='Gearmantis',stinger=name==='Scorpionyx',butterfly=name==='Prismwing';
  let main=beetle?(r?0x925226:0xcd2140):mantis?(r?0xd9c5ff:0x396538):stinger?(r?0xffe0cf:0x3a2c44):(r?0x312048:0xffe9ff);
  const trim=stinger?(r?0xff5109:0xc1ef16):butterfly?(r?0xfc368a:0x8861d2):beetle?(r?0x48f914:0xeff2ff):r?0xcc3cff:0xfad97c;
  const edge=beetle&&!r?moon:gold;
  rise=butterfly?.735:mantis?.66:stinger?.37:.436;fly=butterfly?.086:0;
  const h=mantis?.463:butterfly?.181:.067;
  ball(b,coal,0,.006,.126,.248,.202,.54);
  for(let i=0;i<5;i++)rock(b,i%2?main:coal,0,0,.54-i*.153,.223+i*.02,.234,.209);
  if(mantis)path(b,main,[.128,.116,.096],[0,.019,-.21],[0,.228,-.328],[0,.486,-.381]);
  ahead.position.set(0,h,-.421);
  rock(ahead,main,0,0,0,.269,.237,.268);eyes(ahead,.134,.011,-.18,trim,.855,.36);
  for(const s of sides){
   for(let i=0;i<(mantis?2:stinger?4:3);i++){
    const k=joint(b,.154*s,0,(i-1)*.239);
    const mid=butterfly?.289:stinger?.406:.361,y=mantis?.058:butterfly?-.091:.116,l=butterfly?.52:rise;
    path(k,[main,coal,edge],[.062,.093,.036],[0,0,0],[s*mid,y,.121*(i-1)],[s*(mid+.169),.092-l,.21*(i-1)],[s*(mid+.186),-l,.213*(i-1)-.103]);
    rock(k,edge,mid*s,y,(i-1)*.121,.079,.09,.077);gait(k,s*(i%2?-1:1),.61)
   }
   if(mantis||butterfly)path(ahead,[edge,main],[.027,.018],[s*.083,.089,-.133],[s*.163,.431,-.091],[s*.267,.56,.142]);
   if(beetle){
    ball(b,main,s*.167,.11,.126,.231,.257,.478,-.16,0,-.19*s);
    stem(b,edge,[s*.055,.317,-.178],[s*.121,.329,.523],.036,.019);
    if(r)path(ahead,[main,trim],[.066,.042],[s*.119,-.017,-.102],[s*.236,-.107,-.427],[s*.147,-.099,-.681]);
    else stem(ahead,moon,[.102*s,-.06,-.14],[s*.086,-.139,-.359],.058)
   }else if(butterfly){
    const wing=joint(b,.061*s,.14,.081);
    for(const j of [0,1]){
     const x=j?.49:.563,y=j?.219:.421,z=j?.391:-.151;
     ball(wing,gold,s*x,y,z,.191,j?.447:.696,.245,.13,0,-s*(j?1.21:.856));
     ball(wing,main,s*x,y,z,.203,j?.428:.674,.222,.13,0,-s*(j?1.21:.856));
     const colors=r?[0xd62fff,0x327ae0,0x3affd8,0xffb830,pink]:[0x82eeff,0x7df5c4,0xffeb59,0xffb552,0xfb6197];
     for(let i=-2;i<=2;i++){
      const u=(j?.147:.166)*i;
      ball(wing,colors[i+2],s*(x+u),y+(j?.409:.845)*u,z-.021,.165,.071,.245,.1,0,s*.54)
     }
     if(!j)for(const d of sides){
      ball(wing,gold,x*s,y,z+.22*d,.134,.121,.031);
      ball(wing,trim,x*s,y,z+.251*d,.113,.096,.03);gem(wing,white,x*s,y,z+.276*d,.049,.08,.038)
     }
    }
    flap(wing,s,.66,8);
    path(b,[main,gold,trim],[.051,.034,.027],[0,.023,.465],[s*.153,.034,.721],[s*.287,.11,.891],[s*.313,.144,1.056])
   }else if(mantis){
    const arm=joint(b,s*.093,.281,-.339);flap(arm,s,.272,3);
    path(arm,[main,edge],[.059,.078],[0,0,0],[s*.215,-.106,.016],[s*.293,.109,-.219]);
    path(arm,[main,trim],[.126,.099],[s*.293,.109,-.219],[s*.345,-.178,-.303],[s*.298,-.491,-.482]);
    for(let j=0;j<3;j++)stem(arm,white,[s*.305,-.013-.081*j,-.274],[s*.257,-.109-.093*j,-.139],.046);
    const wing=joint(b,.069*s,.093,0);flap(wing,s,.14,7);
    ball(wing,r?0xe890ff:0xc4cb70,s*.209,.103,.421,.198,.058,.484,.212,s*.412);
    const cog=joint(b,s*.173,.328,.107);ball(cog,edge,0,0,0,.068,.193,.193);ball(cog,coal,s*.048,0,0,.046,.129,.129);
    for(let i=0;i<9;i++)gem(cog,gold,0,.202*sin(i*.698),.202*cos(i*.698),.056,.054,.067);
    moves.push((t,v,p,e)=>cog.rotation.x=t*.94+p*.33)
   }else{
    const claw=joint(b,s*.237,.061,-.241);flap(claw,s,.214,3.1);
    stem(claw,coal,[0,0,0],[s*.266,0,-.274],.101,.126);rock(claw,edge,s*.321,.037,-.41,.228,.224,.253);
    for(const d of sides)path(claw,[main,r?trim:0xff9024],[.137,.094],[s*.321,.117*d,-.426],[s*.329,.19*d,-.618],[s*.316,.054*d,-.81]);
    for(let j=0;j<3;j++)stem(b,trim,[.14*s,.123,j*.22-.116],[s*.314,.385,j*.228+.019],.074)
   }
  }
  if(beetle){
    path(ahead,[r?gold:moon,r?0x48f914:0xc1c8d5],[.083,.061],[0,.084,-.132],[0,.156,-.553],[0,.267,-.873]);
    if(r)for(const s of sides)ball(b,trim,.29*s,.275,.233,.092,.131,.133)
  }else if(stinger){
   const sc=joint(b,0,.039,.375);curl(sc,.254);
   const knots=[[0,0,0],[0,.156,.352],[0,.481,.462],[0,.766,.27],[0,.887,-.034],[0,.806,-.299]];
   path(sc,edge,[.113,.108,.118,.128,.093,.096],...knots);
   for(let i=1;i<6;i++)rock(sc,main,...knots[i],.156,.168,.192);
   path(sc,trim,[.098,.082],knots[5],[0,.754,-.453],[0,.555,-.56])
  }
 }else if(name==='Steelarchon'){
  const iron=r?0x513949:0x93a2bf,shield=r?0xb21738:0x157bcf,edge=r?0xff9645:0x65f6ff;
  rise=.641;rock(b,iron,0,.209,0,.481,.481,.352);
  ahead.position.set(0,.604,-.094);rock(ahead,iron,0,0,0,.307,.214,.238);eyes(ahead,.118,-.051,-.186,edge,.72,.41);
  for(const s of sides){
   stem(ahead,gold,[0,0,-.186],[.318*s,.236,.153],.076);
   const leg=rearLeg(.279,0,rise,s,coal,iron,.18);
   rock(leg,iron,.089*s,-.297,-.108,.196,.24,.154);gem(leg,gold,.101*s,-.321,-.212,.082,.161,.086);
   const arm=joint(b,.318*s,.376,0);flap(arm,s,.23,3);
   rock(arm,iron,.185*s,-.011,0,.253,.252,.254);
   ball(arm,coal,.24*s,-.287,-.184,.186,.194,.176);
   for(let j=0;j<3;j++)rock(arm,iron,.24*s,-.212-.084*j,-.328,.124,.058,.074);
   rock(arm,gold,.415*s,-.1,-.061,.26,.513,.425);
   rock(arm,shield,.46*s,-.1,-.061,.269,.462,.379);
   gem(arm,edge,.697*s,-.112,-.104,.067,.365,.143);
   for(let j=-1;j<=1;j++)stem(arm,iron,[.292*s,.163,.146*j],[.61*s,.326,.26*j],.068);
   if(r)stem(arm,edge,[s*.472,-.388,-.14],[s*.615,-.789,-.192],.108)
  }
  gem(b,gold,0,.252,-.318,.185,.442,.11);gem(b,shield,0,.27,-.388,.105,.325,.079);
  if(r)for(let j=0;j<8;j++){const a=j*PI/4;stem(ahead,gold,[.211*cos(a),.279,.21*sin(a)],[.258*cos(a),.395,.26*sin(a)],.04)}
 }else if(name==='Venomcoil'){
  const scale=r?0x035465:0xab0a6a,belly=r?0xffdfaf:0xfea2d1;
  rise=.15;
  for(let i=0;i<20;i++){
   const a=i*PI/10;ball(b,scale,.423*cos(a),.021,.072+.393*sin(a),.167,.145,.163);
   if(i%2===0)gem(b,gold,.423*cos(a),.153,.072+.393*sin(a),.116,.033,.084,0,-a,0)
  }
  const coil=joint(b,-.018,.119,-.149);curl(coil,.308);
  for(let i=0;i<9;i++){
   let z=.175*sin(.46*i),x=.05*sin(i*.56);
   ball(coil,scale,x,i*.091,z,.14,.125,.154);ball(coil,belly,x,.091*i,z-.044,.107,.123,.141);
   if(i%2)for(const s of sides)gem(coil,gold,x+s*.127,i*.091,z,.025,.069,.076,.16)
  }
  coil.add(ahead);ahead.position.set(0,.873,-.218);hood(ahead,scale,gold,r?pink:0xff942e,true);
  ball(ahead,black,0,-.149,-.269,.162,.056,.083);
  for(const s of sides){
   if(r)stem(ahead,white,[s*.147,-.082,-.313],[s*.169,-.379,-.313],.053);
   stem(ahead,gold,[0,.164,-.24],[s*.318,.325,.14],.062);
   stem(ahead,pink,[0,-.176,-.318],[.061*s,-.249,-.535],.02)
  }
  const tail=joint(b,.376,0,.236);curl(tail,.346);
  path(tail,[scale,gold],[.12,.081,.067],[0,0,0],[.279,.16,.05],[.294,.421,.012],[.251,.641,-.088]);
  for(let i=0;i<5;i++)ball(tail,gold,.271-i*.006,.494+i*.073,-.056-i*.015,.124-i*.012,.065,.11-i*.01)
 }else if(name==='Orcaldera'){
  const ink=r?0x34256b:0x18182c,bright=r?0x9af2ff:0xff470c,blue=r?0x523ff7:0x00b1d9;
  rise=.751;fly=.082;
  ball(b,ink,0,0,0,.408,.416,.751);ball(b,white,0,-.131,-.034,.381,.317,.689);
  ball(b,ink,0,.064,-.485,.352,.282,.409);
  ball(b,black,0,-.087,-.721,.25,.119,.198);ball(b,white,0,-.186,-.616,.268,.116,.266);
  for(let j=-3;j<=3;j++)stem(b,white,[.056*j,-.032,-.909+.013*j*j],[.053*j,-.112,-.898+.013*j*j],.025);
  eyes(b,.282,.069,-.692,bright,.795);
  path(b,[ink,bright],[.189,.113],[0,.244,-.057],[0,.684,.011],[0,.893,.17]);
  for(const s of sides){
   const fin=joint(b,.269*s,-.08,-.276);flap(fin,s,.274,5);
   leaf(fin,ink,0,0,0,.59*s,-.29,.238,.15);
   stem(fin,bright,[.068*s,-.038,.141],[.594*s,-.283,.267],.047);
   for(let i=0;i<4;i++)leaf(b,i%2?blue:bright,s*(.301+.025*(i%2)),.167-i*.057,-.43+.167*i,s*.33,.271-i*.033,-.187+i*.167,.051);
   ball(b,white,s*.327,.089,-.531,.062,.066,.133)
  }
  const tail=joint(b,0,0,.381);tail.fieldJoint="tail";
  stem(tail,ink,[0,0,0],[0,.216,.643],.305,.071);
  for(const s of sides){leaf(tail,ink,0,.192,.517,s*.439,.36,.843,.193);leaf(tail,blue,0,.264,.621,s*.362,.419,.821,.102)}
  moves.push((t,v,p,e)=>{tail.rotation.x=.337*sin(t*3.8+p*.53)+e*.52;b.rotation.z=.1*sin(t*2)})
 }else if(name==='Pangavolt'){
  const hide=r?0x2b1837:0x0c4853,bolt=r?0xed62ff:0xffb31c,fur=r?0xebdfec:0xffdfa6;
  rise=.48;ball(b,fur,0,.156,0,.343,.45,.337);
  ahead.position.set(0,.55,-.17);ball(ahead,fur,0,0,0,.281,.233,.276);ball(ahead,fur,0,-.058,-.218,.135,.109,.226);
  ball(ahead,black,0,-.053,-.423,.063,.042,.051);eyes(ahead,.139,.034,-.204,bolt,.661);
  for(let i=-2;i<=2;i++)gem(ahead,hide,.108*i,.17-.03*Math.abs(i),.019,.134,.127,.351,.11);
  for(const s of sides){
   rearLeg(.151,.046,rise,s,hide,hide,.144);const arm=joint(b,s*.244,.269,-.032);flap(arm,s,.32,3.8);
   rock(arm,hide,s*.101,-.099,-.11,.182,.243,.199);
   for(let i=0;i<3;i++)path(arm,white,[.04,.032],[s*(.061+.072*i),-.142,-.23],[s*(.074+.082*i),-.22,-.325],[s*(.084+.072*i),-.299,-.31]);
   for(let i=0;i<3;i++)gem(b,hide,s*.231,.27-i*.126,.154,.188,.185,.263,-.391)
  }
  const tail=joint(b,0,-.076,.224);curl(tail,.327);
  for(let i=0;i<10;i++){
   let f=i*.324,x=.401*(1-cos(f)),y=.331*(1-cos(f)),z=.548*sin(f),k=.248-.014*i;
   ball(tail,bolt,x,y,z,k,k,k);
   for(let j=-1;j<=1;j++)gem(tail,hide,x+j*k*.62,y+k*(.75-.27*Math.abs(j)),z,k*.847,k*1.18,k*1.22,-f*.814,0,-j*.525);
   rock(tail,hide,x,y,z,k*1.22,k*1.13,k*1.13)
  }
 }
 // Form-specific crests and appendages beyond the shared base anatomy.
 if(r){
  for(const s of sides){
   if(name==='Scorpionyx'){
    for(let j=0;j<3;j++)stem(b,j===0?gold:0xffeed6,[s*.192,.103,j*.167],[s*.462,.392,j*.167+.114],.113);
    stem(ahead,moon,[s*.087,.111,-.11],[s*.238,.234,-.331],.057)
   }else if(name==='Cindergeist'){
    path(ahead,[moon,cyan],[.129,.072],[s*.22,.001,-.057],[s*.41,.063,.063],[s*.63,.271,.22]);
    leaf(b,0xa890ff,s*.027,.023,0,s*.534,-.255,.597,.116)
   }else if(name==='Mourveil'){
    path(ahead,[white,moon,white],[.078,.057,.034],[s*.197,.066,-.158],[s*.403,-.128,-.14],[s*.585,.018,.016],[s*.802,.137,.091]);
    stem(ahead,0xe95778,[s*.132,.166,-.045],[s*.256,.43,.213],.084)
   }else if(name==='Elderbloom'){
    leaf(b,0x35305d,0,.107,0,s*.695,-.65,.145,.25);
    leaf(ahead,0x26244d,.119*s,.146,.079,.388*s,-.604,.442,.163);
    flower(ahead,white,s*.227,.109,-.18,.734)
   }else if(name==='Smokewraith'){
    path(ahead,[gold,0x6affc7],[.08,.041],[s*.19,.057,-.163],[s*.385,.082,-.247],[s*.576,.273,-.184]);
    path(b,gold,[.041,.039],[0,.132,-.214],[s*.271,-.125,-.177],[s*.41,-.019,-.115])
   }else if(name==='Gearmantis'){
    leaf(b,0xefbdff,s*.1,.133,-.031,s*.592,.094,.758,.143);
    gem(ahead,0x9d267f,s*.226,.133,0,.092,.125,.146,.219)
   }else if(name==='Prismwing'){
    path(ahead,[gold,0xffea4e],[.043,.048],[s*.116,.144,-.043],[s*.244,.35,-.11],[s*.394,.419,-.281]);
    leaf(b,0xeb5494,.104*s,.119,.199,s*.526,-.128,.831,.097)
   }else if(name==='Virofang'){
    for(let i=0;i<3;i++)stem(ahead,0xf43292,[s*.255,-.062*i,-.047],[s*.448,.213-i*.186,.212],.083);
    stem(ahead,white,[s*.144,-.143,-.325],[s*.148,-.332,-.457],.066)
   }else if(name==='Orcaldera'){
    for(let i=0;i<4;i++)path(b,[0x1b89ff,cyan],[.053,.03],[s*.204,.214,.181-i*.187],[s*.116,.492,.203-i*.157],[s*.181,.598,.224-i*.147]);
    stem(b,0xf2f8ff,[0,.345,.002],[s*.066,.737,.293],.109)
   }else if(name==='Pangavolt'){
    const fist=joint(b,s*.384,.264,-.313);fist.fieldJoint="arm";
    rock(fist,0x25173a,0,0,0,.182,.198,.176);
    for(let j=-1;j<=1;j++)stem(fist,white,[j*.086,0,-.106],[j*.115,.048,-.263],.051);
    moves.push((t,v,p,e)=>{fist.position.y=.258+.059*v*sin(p)*s+.202*e;fist.position.z=-.313-.121*e});
    stem(b,0xaa2ae1,[s*.145,.248,.09],[s*.351,.682,.466],.13)
   }
  }
 }
 root.fieldHover=!!fly;b.position.y=rise;
 root.userData.animate=(t,v,p,e=0)=>{
  const stride=v*Math.abs(sin(p)),breath=sin(t*2.91),lift=fly?fly*sin(t*2.68):.055*stride;
  b.position.y=rise+lift+(.018+.012*breath)*(1-v)+.208*e;
  b.rotation.x=.024*breath+.057*stride-.165*e;
  if(name!=='Orcaldera')b.rotation.z=v*.073*sin(p);
  ahead.rotation.x=.053*sin(2*t+.2)+.084*stride-.159*e;
  ahead.rotation.y=.141*sin(t*1.321)*(1-v);
  for(const move of moves)move(t,v,p,e)
 };
 for(const [parent,a] of data){
  const geo=new T.BufferGeometry();
  for(const [key,x] of [['position',a.p],['normal',a.n],['color',a.c]])geo.setAttribute(key,new T.Float32BufferAttribute(x,3));
  parent.add(new T.Mesh(geo,mat))
 }
 data.clear();root.userData.animate(0,0,0);return root
};
})(window.THREE);
;

// companions.js
(function(T){
'use strict';
const catalogue='Emberfang Blazetail Infernodrake Tideclaw Riptalon Abyssalord Voltrix Stormvex Thundermaw Mossback Briarhorn Elderbloom Terravex Cragclaw Tremormaw Frosthorn Glacierfang Frosttitan Gravolith Bouldrake Monolithorn Zephyris Gustrel Tempestalon Luminala Prismwing Solmystra Ferravex Gearmantis Steelarchon Virofang Venomcoil Scorpionyx Psionyx Nebuloom Astralume Cindercub Lavabastion Volcanox Cindergeist Mourveil Smokewraith Razorfinn Coralith Reefrazor Aquavelle Pearlora Tidalume Lavathan Krakenor Oaklord Thundoraptor Knockturn Rimebell Frillure Wreckhelm Hypnook Sicklecap Phantarc Spartant Ginkata Wickid Tundrum Maplance Galemur Solotl Brontide Spirlock Skirmusk Aureign Orcaldera Pangavolt'.split(' ');
const canonical=n=>n==='Luminox'?'Luminala':n;
const species=new Set(catalogue);
const supports=n=>species.has(canonical(n));
function make(name,rad){
 name=canonical(name);
 const m=window.makeBeast3(name,rad)||window.makeWings3(name,rad)||window.makeSignal3(name,rad)||window.makeWild3(name,rad);
 if(!m)throw Error('No companion for '+name);
 m.name=(rad?'Radiant ':'')+name;
 return m
}
function drop(m){
 const unique=new Set();
 m.traverse(x=>{if(x.geometry)unique.add(x.geometry)});
 for(const g of unique)g.dispose();
}
function cry(name,radiant){
 try{chartHost.cry?.(name,radiant)}catch{}
}
// Only offer available Scanborn. Following a creature is cosmetic, scoped
// to this story frame. Account changes and new sessions start with the lead.
let choice=null;
function owns(roster,member){
 return !!member&&!!roster?.some(m=>canonical(m.name)===member.name&&!!m.radiant===member.radiant)
}
function refresh(roster){
 if(choice&&!owns(roster,choice))choice=null
}
function open(lead,close){
 const available=chartHost.party?.('view')?.roster||[];
 refresh(available);
 const forms=new Map();
 for(const m of available){
  const n=canonical(m.name);
  forms.set(n,(forms.get(n)||0)|(m.radiant?2:1))
 }
 const roster=catalogue.filter(n=>forms.has(n));
 if(!roster.length){
  close();
  toast('You need an available Scanborn to choose a companion.');
  return
 }
 const d=document.createElement('dialog');
 d.className='compass';d.setAttribute('aria-label','Walking companion');
 d.innerHTML=`<section class="comp-shell">
  <header><div><small>YOUR COLLECTION</small><h2>Walking companion</h2></div><button data-c="exit" aria-label="Close">×</button></header>
  <div class="comp-view">
    <canvas aria-label="Rotate your companion" role="img"></canvas>
    <button data-c="prev" aria-label="Previous species">‹</button>
    <button data-c="next" aria-label="Next species">›</button>
    <span>Drag to rotate</span>
  </div>
  <div class="comp-actions">
    <label class="comp-species"><b></b><select aria-label="Choose species"></select><span>⌄</span></label>
    <div class="comp-switch"><button data-c="base">Standard</button><button data-c="shine"><i>✦</i> Radiant</button></div>
    <div class="comp-controls"><button data-c="idle">Idle</button><button data-c="run">Run</button><button data-c="cry"><svg height="17" width="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-5v16l-5-5H4zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg> Call</button></div>
    <p>Choose who walks with you. This keeps your battle team the same.</p>
    <button data-c="walk"></button><button data-c="lead">Follow team lead</button>
  </div>
 </section>`;
 const $=q=>d.querySelector(q),get=k=>$('[data-c="'+k+'"]'),sel=$('select'),canvas=$('canvas'),space=$('.comp-view');
 const orig=choice||lead;let idx=Math.max(0,roster.indexOf(canonical(orig?.name))),rad=!!orig?.radiant;
 const id=i=>String(catalogue.indexOf(roster[i])+1).padStart(3,'0');
 get('next').hidden=get('prev').hidden=roster.length<2;
 roster.forEach((n,i)=>sel.add(new Option(n,String(i))));
 let angle=Math.PI-.62,drag,running=false,raf,done=false,renderer,model,observer,pulse=-10,prev=0,phase=0,speed=0,span=2;
 document.body.appendChild(d);d.showModal();
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
 catch{renderer=window.Cpu3(canvas)}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.06,28);
 const sun=new T.DirectionalLight(0xfff3da,2.03),rim=new T.DirectionalLight(0xb5e7ff,1.38);
 sun.position.set(-3,5,4);rim.position.set(3,3,-4);
 scene.add(new T.HemisphereLight(0xfffbff,0xc9dfff,1.85),sun,rim);
 const stand=new T.Group(),pivot=new T.Group();scene.add(stand,pivot);
 function ring(top,color,r,h){
  const b=new T.Mesh(new T.CylinderGeometry(r,r,h,64),new T.MeshBasicMaterial({color}));
  b.position.y=top-h*.5;stand.add(b);return b
 }
 ring(-.1,0x0a1c38,1.08,.062);
 const neon=ring(-.065,0x75fdda,1.079,.035);
 ring(-.027,0x193c58,1.074,.04);ring(-.019,0x408bab,1,.009);
 ring(-.011,0x1e4868,.989,.011);ring(-.002,0x102d48,.55,.012).scale.z=.73;
 function size(){
  const w=space.clientWidth,h=space.clientHeight;if(!(w&&h))return;
  const ratio=w/h,H=Math.max(span,2.72/ratio);
  cam.top=H/2;cam.bottom=-H/2;cam.left=-ratio*H/2;cam.right=-cam.left;
  const middle=span*.336;cam.position.set(0,middle+1.68,6.26);cam.lookAt(0,middle,0);cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(w,h,false);
 }
 function choose(){
  if(model){pivot.remove(model);drop(model)}
  const n=roster[idx],mask=forms.get(n);
  get('base').disabled=!(mask&1);
  get('shine').disabled=!(mask&2);
  if(mask!==3)rad=mask===2;
  model=make(n,rad);
  model.userData.animate(0,0,0,0);
  // Frame the motion of the extremities from every viewing angle.
  const box=new T.Box3().setFromObject(model,true),dim=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  let maxR=.15,maxY=box.max.y;
  const pt=new T.Vector3();
  for(let i=0;i<7;i++){
   model.userData.animate(i*.531,i<2?0:1,i*1.6,i===1?1:0);
   model.updateMatrixWorld(true);
   model.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.position;
    for(let j=0;j<a.count;j++){
     pt.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);
     maxR=Math.max(maxR,(pt.x-center.x)**2+(pt.z-center.z)**2);
     maxY=Math.max(maxY,pt.y)
    }
   })
  }
  const factor=Math.min(1.9/Math.max(dim.y,1.1),1.086/Math.sqrt(maxR));
  pivot.add(model);pivot.scale.setScalar(factor);model.position.x-=center.x;model.position.z-=center.z;
  span=Math.max(2.32,1.02+box.max.y*factor,(maxY*factor+.23)*1.31);
  neon.material.color.setHex(rad?0xffcf74:0x75fdda);
  d.classList.toggle('radiance',rad);sel.value=String(idx);
  $('label b').textContent='#'+id(idx);
  get('walk').textContent='Walk with '+(rad?'Radiant ':'')+n;
  get('lead').textContent=lead?.name?'Use team lead · '+lead.name:'Use story companion';
  get('lead').disabled=!choice;
  get('base').setAttribute('aria-pressed',String(!rad));get('shine').setAttribute('aria-pressed',String(rad));
  canvas.setAttribute('aria-label',model.name+'. Drag to rotate.');
  pulse=-10;
  size()
 }
 function play(v){running=v;get('idle').setAttribute('aria-pressed',String(!v));get('run').setAttribute('aria-pressed',String(v))}
 function call(){pulse=performance.now()/1000;cry(roster[idx],rad)}
 function animate(ms){
  if(done)return;raf=requestAnimationFrame(animate);
  if(document.hidden||ms-prev<30)return;
  const t=ms/1000,dt=Math.min(.08,(ms-prev)/1000);prev=ms;
  const jump=(t-pulse)/.72,e=jump>0&&jump<1?Math.sin(jump*Math.PI):0;
  speed+=((running?1:0)-speed)*Math.min(1,dt*12);phase+=dt*13.2*speed;
  pivot.rotation.y=angle+(drag||reduced?0:.1*Math.sin(t*.86)+e*.17);
  pivot.position.y=reduced?0:.058*e;
  model.userData.animate(reduced&&!running?0:t,speed,phase,reduced?0:e);
  renderer.render(scene,cam)
 }
 function stop(v){
  if(done)return;done=true;cancelAnimationFrame(raf);observer?.disconnect();window.removeEventListener('resize',size);
  if(model)drop(model);stand.traverse(x=>{x.geometry?.dispose();x.material?.dispose()});renderer.dispose();renderer.forceContextLoss?.();
  if(d.open)d.close();d.remove();
  if(v&& !owns(chartHost.party?.('view')?.roster,v))v=null;
  if(v!==undefined)choice=v;
  close(v)
 }
 const turn=k=>{idx=(idx+k+roster.length)%roster.length;choose()};
 get('next').onclick=()=>turn(1);get('prev').onclick=()=>turn(-1);
 sel.onchange=()=>{idx=Number(sel.value);choose()};
 get('base').onclick=()=>{if(rad){rad=false;choose()}};
 get('shine').onclick=()=>{if(!rad){rad=true;choose()}};
 get('walk').onclick=()=>stop({name:roster[idx],radiant:rad});
 get('lead').onclick=()=>stop(null);get('exit').onclick=()=>stop();
 get('run').onclick=()=>play(true);get('idle').onclick=()=>play(false);get('cry').onclick=call;
 d.oncancel=e=>{e.preventDefault();stop()};
 d.onkeydown=e=>{e.stopPropagation();if(e.target===sel)return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,a:angle,id:e.pointerId}};
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId)angle=drag.a+(e.clientX-drag.x)*.018};
 canvas.onpointerup=e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)<7)call();drag=null};
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
 observer=new ResizeObserver(size);observer.observe(space);
 window.addEventListener('resize',size);play(false);choose();raf=requestAnimationFrame(animate)
}
/* field-motion rig */
window.GenPartners={make,guide:window.makeLyraGuide3,open,drop,cry,refresh,supports,catalogue,get choice(){return choice}};
})(window.THREE);
;

// cpu3.js
// Small depth-buffered fallback for browsers without a WebGL context.
// Uses the same scene, joints, lighting coordinates and camera as the GPU.
window.Cpu3=function Cpu3(canvas){
 'use strict';
 const T=window.THREE,ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)throw Error('No canvas context for software rendering');
 const {abs,max,min,ceil,sqrt,floor}=Math;
 const clipMatrix=new T.Matrix4(),mv=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere(),normal=new T.Matrix3(),sprites=[],transparent=[],cards=new WeakMap(),ranges=new WeakMap();
 let w=1,h=1,image,colors,depth,fx,fy,ox,oy,persp,near,far,density,fogRed,fogGreen,fogBlue,ratio=1,last=0;
 const table=new Uint8Array(4097);
 for(let i=0;i<=4096;i++){const t=i/4096;table[i]=Math.round(255*(t>.0031308?1.055*Math.pow(t,1/2.4)-.055:t*12.92))}
 const rgb=v=>table[min(4096,max(0,(v*4096)|0))];
 const packed=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r;
 const noop=()=>{};
 function setSize(width,height,css=true){
  const fraction=min(1.5,ratio,Math.sqrt(114000/(width*height)));
  w=canvas.width=max(1,Math.round(width*fraction));h=canvas.height=max(1,Math.round(height*fraction));
  if(css){canvas.style.width=width+'px';canvas.style.height=height+'px'}
  image=ctx.createImageData(w,h);colors=new Uint32Array(image.data.buffer);depth=new Float32Array(w*h);last=0;
 }
 // Screen-space depth is reciprocal Z for perspective and -Z for orthographic.
 function fill(x0,y0,z0,x1,y1,z1,x2,y2,z2,pixel,shade){
  if(y1<y0){let q=x1;x1=x0;x0=q;q=y1;y1=y0;y0=q;q=z1;z1=z0;z0=q}
  if(y2<y1){let q=x2;x2=x1;x1=q;q=y2;y2=y1;y1=q;q=z2;z2=z1;z1=q}
  if(y1<y0){let q=x1;x1=x0;x0=q;q=y1;y1=y0;y0=q;q=z1;z1=z0;z0=q}
  const first=max(0,ceil(y0-.5)),end=min(h,ceil(y2-.5));if(first>=end)return;
  const a=x1-x0,b=x2-x0,c=y1-y0,d=y2-y0,det=a*d-b*c;
  if(abs(det)<.0001)return;
  const sx=(d*(z1-z0)-c*(z2-z0))/det,sy=(a*(z2-z0)-b*(z1-z0))/det;
  const left=b/d,top=c>0?a/c:0,bottom=y2>y1?(x2-x1)/(y2-y1):0;
  for(let i=first;i<end;i++){
    let yi=i+.5,xa=x0+left*(yi-y0),xb=yi<y1?x0+top*(yi-y0):x1+bottom*(yi-y1);
    let l=max(0,ceil(min(xa,xb)-.5)),r=min(w,ceil(max(xa,xb)-.5));
    if(l>=r)continue;
    let z=z0+(l+.5-x0)*sx+(yi-y0)*sy;
    for(let n=i*w+l,to=i*w+r;n<to;n++,z+=sx){
      if(z>depth[n]){
        depth[n]=z;
        if(shade){const u=colors[n];colors[n]=0xff000000|((u>>>2)&0x003f3f3f)*3}
        else colors[n]=pixel;
      }
    }
  }
 }
 const clipIn=new Float64Array(9),out=new Float64Array(12);
 function clipped(x,y,z,a,b,c,d,e,f,color,shade){
  const ar=clipIn;ar[0]=x;ar[1]=y;ar[2]=z;ar[3]=a;ar[4]=b;ar[5]=c;ar[6]=d;ar[7]=e;ar[8]=f;
  let k=0;
  for(let i=0,j=6;i<9;j=i,i+=3){
    const iz=ar[i+2],jz=ar[j+2];
    if((iz<near)!==(jz<near)){
      const t=(near-jz)/(iz-jz),q=persp?1/near:1;
      out[k++]=ox+(ar[j]+(ar[i]-ar[j])*t)*q;out[k++]=oy+(ar[j+1]+(ar[i+1]-ar[j+1])*t)*q;out[k++]=persp?q:-near
    }
    if(iz>=near){
      const q=persp?1/iz:1;out[k++]=ox+ar[i]*q;out[k++]=oy+ar[i+1]*q;out[k++]=persp?q:-iz
    }
  }
  for(let i=6;i<k;i+=3)fill(out[0],out[1],out[2],out[i-3],out[i-2],out[i-1],out[i],out[i+1],out[i+2],color,shade)
 }
 function divide(geo,positions,count){
   let a=ranges.get(geo);if(a)return a;
   a=[];
   for(let i=0;i<count;i+=288){
     const hi=min(count,i+288),s=new T.Sphere(),b=new T.Box3(),v=new T.Vector3();
     for(let j=i*3;j<hi*3;j+=3)b.expandByPoint(v.fromArray(positions,j));
     b.getBoundingSphere(s);a.push({i,hi,s})
   }
   ranges.set(geo,a);return a
 }
 const instanceMatrix=new T.Matrix4(),instanceMaterial=new T.MeshBasicMaterial();
 const instanceProxy={geometry:null,material:instanceMaterial,matrixWorld:new T.Matrix4()};
 function object(m,camera){
   if(m.isInstancedMesh){
     const mat=m.material;if(!mat.visible)return;
     instanceMaterial.side=mat.side;instanceMaterial.fog=mat.fog;
     instanceMaterial.transparent=mat.transparent;instanceMaterial.opacity=mat.opacity;
     instanceProxy.geometry=m.geometry;
     for(let i=0;i<m.count;i++){
       m.getMatrixAt(i,instanceMatrix);instanceProxy.matrixWorld.multiplyMatrices(m.matrixWorld,instanceMatrix);
       if(m.instanceColor)m.getColorAt(i,instanceMaterial.color);else instanceMaterial.color.copy(mat.color);
       object(instanceProxy,camera)
     }
     instanceProxy.geometry=null;return
   }
   const geo=m.geometry,mat=m.material;if(!mat?.visible||!geo?.attributes.position)return;
   if(!geo.boundingSphere)geo.computeBoundingSphere();
   if(!frustum.intersectsSphere(sphere.copy(geo.boundingSphere).applyMatrix4(m.matrixWorld)))return;
   const p=geo.attributes.position.array,idx=geo.index?.array,ns=geo.attributes.normal?.array,vc=geo.attributes.color?.array;
   const c=mat.color,flat=mat.isMeshBasicMaterial||mat.isShaderMaterial,shade=!!mat.transparent&&mat.opacity<.65;
   const n=normal.getNormalMatrix(m.matrixWorld).elements;
   const lx=-.47*n[0]+.77*n[1]+.42*n[2],ly=-.47*n[3]+.77*n[4]+.42*n[5],lz=-.47*n[6]+.77*n[7]+.42*n[8];
   const a=mv.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld).elements;
   const x0=a[0]*fx,x1=a[4]*fx,x2=a[8]*fx,x3=a[12]*fx;
   const y0=a[1]*fy,y1=a[5]*fy,y2=a[9]*fy,y3=a[13]*fy;
   const z0=-a[2],z1=-a[6],z2=-a[10],z3=-a[14];
   const count=idx?idx.length:p.length/3,groups=!idx&&count>3200?divide(geo,p,count):null;
   for(let g=0;g<(groups?groups.length:1);g++){
     const group=groups&&groups[g];if(group&&!frustum.intersectsSphere(sphere.copy(group.s).applyMatrix4(m.matrixWorld)))continue;
     const hi=group?group.hi:count;
     for(let j=group?group.i:0;j<hi;j+=3){
       let ia=idx?idx[j]*3:j*3,ib=idx?idx[j+1]*3:ia+3,ic=idx?idx[j+2]*3:ia+6;
       const ax=p[ia],ay=p[ia+1],az=p[ia+2],bx=p[ib],by=p[ib+1],bz=p[ib+2],cx=p[ic],cy=p[ic+1],cz=p[ic+2];
       let za=ax*z0+ay*z1+az*z2+z3,zb=bx*z0+by*z1+bz*z2+z3,zc=cx*z0+cy*z1+cz*z2+z3;
       if((za<near&&zb<near&&zc<near)||(za>far&&zb>far&&zc>far))continue;
       let xa=ax*x0+ay*x1+az*x2+x3,xb=bx*x0+by*x1+bz*x2+x3,xc=cx*x0+cy*x1+cz*x2+x3;
       const clip=za<near||zb<near||zc<near;
       const fogDist=(za+zb+zc)*.3333;
       if(!clip){
         if(persp){za=1/za;zb=1/zb;zc=1/zc;xa*=za;xb*=zb;xc*=zc}
         xa+=ox;xb+=ox;xc+=ox;
         if((xa<0&&xb<0&&xc<0)||(xa>=w&&xb>=w&&xc>=w))continue
       }
       let ya=ax*y0+ay*y1+az*y2+y3,yb=bx*y0+by*y1+bz*y2+y3,yc=cx*y0+cy*y1+cz*y2+y3;
       if(!clip){
         if(persp){ya*=za;yb*=zb;yc*=zc}else{za=-za;zb=-zb;zc=-zc}
         ya+=oy;yb+=oy;yc+=oy;
         if((ya<0&&yb<0&&yc<0)||(ya>=h&&yb>=h&&yc>=h))continue;
         const det=(xb-xa)*(yc-ya)-(yb-ya)*(xc-xa);
         if(mat.side===T.FrontSide?det>=-.019:abs(det)<.019)continue
       }
       let pixel=0xffdfb638;
       if(!mat.isShaderMaterial){
         let light=1;
         if(!flat&&ns)light=.612+.64*max(0,min(1,ns[ia]*lx+ns[ia+1]*ly+ns[ia+2]*lz));
         let r=rgb((vc?vc[ia]:c.r)*light),gr=rgb((vc?vc[ia+1]:c.g)*light),bl=rgb((vc?vc[ia+2]:c.b)*light);
         if(mat.fog!==false&&density&&fogDist>7){
           let f=(fogDist-7)*density;f=min(.87,f*f*.72);
           r+=(fogRed-r)*f;gr+=(fogGreen-gr)*f;bl+=(fogBlue-bl)*f
         }
         pixel=packed(r|0,gr|0,bl|0)
       }
       if(clip)clipped(xa,ya,za,xb,yb,zb,xc,yc,zc,pixel,shade);
       else fill(xa,ya,za,xb,yb,zb,xc,yc,zc,pixel,shade)
     }
   }
 }
 function sprite(m,cam){
   const src=m.material.map?.image;if(!src?.width)return;
   let data=cards.get(src);
   if(!data){
     try{
       let el=document.createElement('canvas');el.width=el.height=128;
       let c=el.getContext('2d');c.drawImage(src,0,0,128,128);data=new Uint32Array(c.getImageData(0,0,128,128).data.buffer);cards.set(src,data)
     }catch{return}
   }
   const a=mv.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld).elements,z=-a[14];
   if(z<=near||z>=far)return;
   const k=persp?1/z:1,d=persp?k:-z;
   const dx=fx*k*Math.hypot(a[0],a[1],a[2]),dy=-fy*k*Math.hypot(a[4],a[5],a[6]);
   const x0=ox+a[12]*k*fx-m.center.x*dx,y0=oy+a[13]*k*fy-(1-m.center.y)*dy;
   for(let y=max(0,ceil(y0)),end=min(h,y0+dy);y<end;y++){
     const v=128*floor((y-y0)*128/dy);
     for(let x=max(0,ceil(x0)),last=min(w,x0+dx);x<last;x++){
       const pos=y*w+x;if(depth[pos]>d)continue;
       const color=data[v+floor((x-x0)*128/dx)];
       if((color>>>24)>88){depth[pos]=d;colors[pos]=color|0xff000000}
     }
   }
 }
 function render(scene,camera){
   if(!image)setSize(canvas.clientWidth||320,canvas.clientHeight||480,false);
   const now=performance.now();if(last&&now-last<31)return;last=now;
   scene.updateMatrixWorld();camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(clipMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const p=camera.projectionMatrix.elements;
   persp=!!camera.isPerspectiveCamera;near=camera.near;far=camera.far;
   fx=p[0]*w*.5;fy=-p[5]*h*.5;// A perspective camera can shift the scene above a dialogue box.
   ox=w*.5*(persp?1-p[8]:1);oy=h*.5*(persp?1+p[9]:1);
   const bg=scene.background;
   fogRed=rgb(bg?.r||0);fogGreen=rgb(bg?.g||0);fogBlue=rgb(bg?.b||0);density=scene.fog?.density||0;
   colors.fill(bg?packed(fogRed,fogGreen,fogBlue):0);depth.fill(-Infinity);
   sprites.length=transparent.length=0;
   scene.traverseVisible(m=>{
     if(m.isSprite)sprites.push(m);
     else if(m.isMesh){if(m.material.transparent)transparent.push(m);else object(m,camera)}
   });
   for(const m of transparent)object(m,camera);
   for(const m of sprites)sprite(m,camera);
   ctx.putImageData(image,0,0);
 }
 return {domElement:canvas,isCPU:true,setPixelRatio(n){ratio=n},setSize,render,dispose(){depth=colors=image=null},forceContextLoss:noop}
};
;

// pier-land3.js
// Sunwake Pier • world coordinates follow buildPier(), including its coves, bridges and blockers.
(function(T){
'use strict';
window.makePierLand3=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,navy=0x213c56,blue=0x278cad,glass=0x5bd2db,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,coral=0xe85342,wood=0x804737,cedar=0xb96d43,pine=0x287f58;
 let seed=950131;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, beach edges, grass and bunting.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }
 function submit(o,x,z,w,d,h){
  return helper.landmark(o,x,z,w,d,h)
 }
 const {world,dynamic}=helper,group=()=>new T.Group();
 const islands=[
  [10,27,7,5.4],[10,20,5,7.6],[10,14,5.5,4.1],[11,32,4.7,6.7],[9,37,6,4.4],
  [26.7,27,6.2,5.8],[26,19,5.2,9],[26.6,13,5.1,4.7],[29,22,3.5,5.4],[26.5,32,4.3,5.3],
  [42,27,5.7,6],[42,20,4.8,8.7],[42,14,5.3,4.1],[42,34,4.8,7.4],[42,39,5,4.3],
  [3,19,1.2,1],[16.7,11,1.1,.8],[15,44,1.5,1.1],[34.4,17,1.4,1.1],[19,35,1.6,1.1],
  [32,46,2,1.4],[50.6,35,1.9,1.4],[54,15,2.4,1.8],[40,6,1.2,.8],[5,46,1.1,.9]
 ],ponds=[[10,20,1.65,2.25],[11,33,1.5,1.55],[24.7,19,1.1,1.8],[42,20,1.35,2.4],[42,34,1.5,1.75],[10.3,37.6,1.3,1]];
 const paths=[
  [[8,26],[7,23],[7,18],[9,15],[12,14],[13,16],[13,22],[11,25],[11,27]],
  [[9,28],[8,32],[8,35],[7,37]],[[12,28],[14,32],[13,36],[12,39],[8,39],[7,37]],
  [[23,26],[23,22],[22.5,18],[24,15],[24,12],[26,12],[27,16],[27,21],[26,26]],
  [[25,28],[24,31],[25,34],[26,35],[28,34],[29,31],[28,28]],
  [[40,26],[39,22],[39,18],[41,15],[43,14],[45,17],[45,22],[44,26]],
  [[40,28],[39,33],[39,37],[41,40],[44,40],[45,36],[45,32],[44,28]]
 ];
 const trees=[[3,19],[17,11],[15,44],[19,35],[34,17],[32,46],[51,35],[54,15],[40,6],[5,46],
  [6,14],[7,13],[14,14],[14,16],[6,21],[9,24],[14,23],[5,23],[14,25],
  [6,30],[10,31],[12,31],[11,36],[5,36],[8,40],[13,38],
  [22,14],[26,14],[29,15],[28,17],[25,23],[22,30],[27,31],[26,32],[30,33],
  [38,14],[40,13],[45,13],[46,15],[41,17],[42,23],[46,24],[38,30],[43,31],[46,32],[38,39],[44,42],[46,38]],lamps=[[6,25],[15,25],[22,25],[31,25],[38,25],[46,25],[54,25],[59,25],[39,39],[44,38],[13,15],[23,15],[23,38],[30,38]];
 const navy2=0x173450,teal=0x0a787f,peach=0xff9966,seafoam=0xabf2d4,grass=0x73bb52;
 const boxes=[[3,26,5,28],[16,26,21,28],[32,26,37,28],[47,26,59,28],[3,25,6,25],[54,25,59,25],[25,34,28,37],[21,38,31,44]];
 const isDeck=(x,z)=>boxes.some(([a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v);
 const coast=(x,z)=>{
  let d=-99;
  for(const [a,b,u,v] of islands)d=Math.max(d,(1-Math.hypot((x-a)/u,(z-b-.25)/v))*Math.min(u,v));
  for(const [a,b,u,v] of ponds)d=Math.min(d,(Math.hypot((x-a)/u,(z-b-.25)/v)-1)*Math.min(u,v));
  return d
 };
 function trail(x,z){
  if(Math.abs(z-27)<1.51)return true;
  for(const route of paths)for(let i=1;i<route.length;i++){
   let [a,b]=route[i-1],u=route[i][0]-a,v=route[i][1]-b;
   const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
   if(Math.hypot(x-a-t*u,z-b-t*v)<.78)return true
  }
  return false
 }
 function tuft(x,z){
  for(let i=-1;i<=1;i++){
   const a=.12+i*.83,h=.15+rnd()*.18;
   tri(pick([0x39864d,0x5ca947,0xb8db4f]),[x-.06,.058,z-.04],[x+.06,.058,z+.04],[x+sin(a)*h,.06+cos(a)*h,z+i*.09])
  }
 }
 const shore=Array.from({length:world.W},(_,x)=>Array.from({length:world.H},(_,z)=>{
  const d=coast(x,z),deck=isDeck(x,z);
  return {d,deck,land:!deck&&(d>.23||!world.blocked.has(x+','+z)||trees.some(([a,b])=>a===x&&b===z))}
 }));
 for(let x=0;x<world.W;x++)for(let z=0;z<world.H;z++){
  const {d,deck,land}=shore[x][z];
  if(deck)continue;
  if(!land){
   if(d>-1.43)rect(d>-.54?0x56d4cb:0x2abac4,x,-.449,z,1,1);
   if(d>-.74&&rnd()<.35)ball(parent,pick([0x557a80,0x628d84,0x94a286]),x,-.42,z,.25+rnd()*.24,.1+rnd()*.18,.32);
   if(rnd()<.34)rect(pick([0x98e9de,0x60d4d9,0xa8ffee]),x,-.442,z,.12+rnd()*.6,.035+rnd()*.04);
   continue
  }
  const cliff=x>=37&&x<=47&&z<24,beach=x<17&&z>30;
  const path=trail(x,z),sandy=path||d<(beach?2.5:cliff?.6:.8);
  const c=path?pick([0xf9d387,0xfad78a,0xfada8e]):sandy?pick([0xffe2a1,0xffde96,0xffe4aa]):pick([0x89c957,0x8dcc5b,0x83c557,0x91cd5a]);
  // Keep the coast blocky but let the paths wind between trees.
  const edge=!sandy||path&&d>(beach?2.5:cliff?.6:.8);
  if(!edge||Math.abs(27-z)<1.5){rect(c,x,.06,z,1,1)}
  else{
   const paint=path?c:0xf9d387,lawn=path?0x8dcc5b:c;
   const rows=[];
   for(let i=0;i<4;i++){
    let row=0;for(let j=0;j<4;j++)if(trail(x+j*.25-.375,z+i*.25-.375))row|=1<<j;
    rows.push(row)
   }
   if(rows.every(v=>v===0)||rows.every(v=>v===15))rect(rows[0]?paint:lawn,x,.06,z,1,1);
   else for(let i=0;i<4;i++)for(let j=0;j<4;){
    let k=j+1;const same=(rows[i]>>j)&1;
    while(k<4&&((rows[i]>>k)&1)===same)k++;
    rect(same?paint:lawn,x-.5+(j+k)*.125,.06,z+i*.25-.375,(k-j)*.25,.25);
    j=k
   }
  }
  for(let i=0;i<4;i++){
   const a=x+rnd()*.85-.425,b=z+rnd()*.85-.425;
   rect(sandy?pick([0xe9b86a,0xffecaf,0xffebb0]):pick([0x72b755,0xa9d855]),a,.061+i*.0005,b,.06+rnd()*.1,.035+rnd()*.06);
   if(!sandy&&rnd()<.12)tuft(a,b)
  }
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const neighbor=shore[x+u]?.[z+v];if(neighbor?.land||neighbor?.deck)continue;
   const edge=(t,y,k=0)=>[x+u*(.5+k)+v*t,y,z+v*(.5+k)-u*t];
   for(const [a,b,tint] of [[.06,-.06,cliff?0xd69967:sandy?0xffc969:grass],[-.06,-.31,cliff?0xa96550:0xd38f58],[-.31,-.51,cliff?0x665467:0x967260]]){
    quad(tint,edge(-.5,a),edge(.5,a),edge(.5,b),edge(-.5,b))
   }
   quad(seafoam,edge(-.5,-.435),edge(.5,-.435),edge(.5,-.435,.13),edge(-.5,-.435,.1+rnd()*.15));
   if(cliff||rnd()<.12)ball(parent,cliff?pick([0xc18057,0xb46b56,0x846261]):0xad8d6f,...edge(.14,-.27,.08),.36,.28+rnd()*.11,.36)
  }
 }
 // Mooring piles, dipped lines, copper edging and ribbed timber decking.
 function pile(x,z){
  cyl(parent,wood,x,.07,z,.112,1.13);cyl(parent,cedar,x,.57,z,.133,.17);
  cyl(parent,gold,x,.64,z,.14,.054);cyl(parent,cream,x,.36,z,.119,.075)
 }
 function rail(x,z,u,v){
  const n=Math.ceil(Math.hypot(x-u,z-v)/1.95),p=(t,h)=>[x+(u-x)*t/n,h,z+(v-z)*t/n];
  for(let i=0;i<=n;i++){
   const [a,,b]=p(i,0);pile(a,b);
   if(i<n)for(let j=0;j<2;j++)beam(parent,0xffd581,p(i+j*.5,j?.31:.48),p(i+(j+1)*.5,j?.48:.31),.05)
  }
 }
 for(const [a,b,u,v] of boxes){
  const x=(a+u)/2,z=(b+v)/2,w=u-a+1,d=v-b+1;
  box(parent,wood,x,-.05,z,w,.217,d);
  for(let s=a-.25;s<=u+.25;s+=.5){
   rect(pick([0xd98a54,0xe69558,0xeaa267,0xe5975a]),s,.06,z,.476,d);
   rect(0xffbf77,s-.195,.062,z,.047,d);
   for(let y=b;y<=v;y++)rect(0xc27848,s+.21*(rnd()-.5),.063,y,.04,.14+rnd()*.41);
   for(const y of [b-.23,v+.23])rect(wood,s,.064,y,.068,.068)
  }
  for(const y of [b-.42,v+.42]){
   rect(0xa85b42,x,.065,y,w,.16);rect(gold,x,.066,y,w,.04)
  }
  if(b===26){
   rail(a-.36,28.45,u+.36,28.45);
   if(a===47)rail(46.64,25.55,53.45,25.55);
   else if(a!==3)rail(a-.36,25.55,u+.36,25.55)
  }
 }
 rail(20.62,37.63,24.36,37.63);rail(28.64,37.63,31.38,37.63);rail(20.62,44.38,31.38,44.38);
 for(const x of [20.62,31.38])rail(x,37.63,x,44.38);
 for(const x of [24.6,28.4])rail(x,35.5,x,37.46);
 const ring=[[3.06,navy],[2.96,gold],[2.84,0xb34342],[2.62,0x903e40],[2.46,0xde6651],[1.5,0xfcc358],[1.25,0xb64343]];
 ring.forEach(([r,c],i)=>ellipse(c,26,.067+i*.001,41,r,r,32));
 for(let i=0;i<8;i++){
  const p=(a,r)=>[26+sin(a)*r,.075,41+cos(a)*r],a=i*pi/4;
  tri(i%2?gold:ivory,p(a-.58,.72),p(a,i%2?1.64:2.33),p(a+.58,.72))
 }
 ellipse(gold,26,.076,41,.69,.69);ellipse(0xf0884a,26,.077,41,.42,.42);
 for(const x of [22,30])for(const z of [39,44]){
  cyl(parent,wood,x,1.05,z,.06,2.1);ball(parent,gold,x,2.16,z,.133);
  tri(z===39?blue:coral,[x,2.06,z],[x,1.34,z],[x+(x===22?1:-1)*1.24,1.62,z+.1])
 }
 for(const [x,z] of [[39,19],[45,19],[41,15]])for(let i=0;i<5;i++){
  rect(0x90756b,x,.065,z+i*.32,1.68,.286);
  rect(0xffdfa2,x,.067,z+i*.32-.03,1.62,.2)
 }
 // Cottages with twin-pitched roofs and a rack of fish.
 for(const [x,z,c] of [[12,23.5,teal],[42,37.5,coral]]){
  const o=group();
  box(o,0xffca75,0,.93,0,2.7,1.78,1.8);
  for(let i=-4;i<=4;i++)box(o,0xe3914d,i*.315,.95,.91,.055,1.81,.08);
  box(o,wood,0,.68,.97,.74,1.28,.12);box(o,navy,0,1.02,1.04,.46,.3,.04);
  ball(o,gold,.24,.56,1.06,.065);
  for(const side of [-1,1]){
   const a=side*.89;
   box(o,ivory,a,1,.96,.68,.79,.11);box(o,blue,a,1,1.03,.54,.63,.06);
   box(o,glass,a,1.15,1.07,.54,.32,.04);box(o,wood,a,.59,1.03,.74,.07,.23);
   for(let i=0;i<4;i++){
    box(o,c,0,2.55-i*.226,side*(.12+i*.31),3.21,.15,.50).rotation.x=side*.61;
    box(o,i===3?gold:0xffbb69,0,2.55-i*.226,side*(.28+i*.31),3.26,.065,.065)
   }
   box(o,wood,side*.72,.41,1.12,.065,.84,.065)
  }
  box(o,gold,0,2.72,0,3.35,.16,.2);
  box(o,navy,0,.8,1.12,1.52,.045,.05);
  for(let j=-1;j<=1;j++){
   low(o,j?glass:peach,j*.41,.44,1.12,.132,.26,.09);
   cyl(o,cream,j*.41,.68,1.12,.03,.18,4,4)
  }
  submit(o,x,z,3.2,2.6,2.76)
 }
 function moving(o,x,y,z){
  const m=helper.batch?helper.batch(o):o;
  m.position.set(x,y,z);dynamic.add(m);return m
 }
 function port(o,x,y,z,r,c){
  cyl(o,navy2,x,y,z,r,.13,10).rotation.x=pi/2;
  cyl(o,c,x,y,z+.085,r*.73,.07,10).rotation.x=pi/2
 }
 function star(o,x,y,z,scale){
  for(let i=0;i<4;i++)box(o,i%2?gold:cream,x,y,z+i*.006,scale*(i%2?1.27:1.76),scale*.17,.05).rotation.z=i*pi/4;
  ball(o,peach,x,y,z+.08,.24*scale)
 }
 // Entrance and maritime arch.
 {
  const o=group();
  for(const side of [-1,1]){
   const a=side*1.38;
   box(o,0xb83c39,a,1.31,0,.28,2.54,.28);
   box(o,coral,a,1.36,.135,.19,2.32,.04);
   for(const h of [.22,.54,2.34,2.71])box(o,h===.22?wood:gold,a,h,0,.40,.15,.40)
  }
  box(o,coral,0,2.39,0,4.09,.32,.34);box(o,gold,0,2.56,0,4.2,.083,.4);
  for(const [size,color] of [[1.04,navy],[.92,gold],[.79,teal]])box(o,color,0,2.56,.66-size*.36,size,size,.1);
  star(o,0,2.56,.46,.38);
  for(let i=-3;i<=3;i++)cyl(o,[aqua,gold,cream][i+3-3*Math.floor((i+3)/3)],i*.36,1.982,0,.01,.48,4,22);
  submit(o,4,25.05,4,.6,3.1)
 }
 for(const x of [58,7]){
  box(parent,wood,x,.65,25,.15,1.18,.14);box(parent,wood,x,1.32,25,1.36,.74,.15);
  box(parent,gold,x,1.68,25,1.46,.1,.21);
  box(parent,cream,x-.06,1.3,25.09,.72,.115,.042);
  for(const j of [-1,1])box(parent,cream,x+.29,1.3+.115*j,25.1,.42,.12,.042).rotation.z=-j*.76
 }
 for(const [x,z] of lamps){
  const o=group();
  cyl(o,navy,0,.73,0,.064,1.35);cyl(o,wood,0,.32,0,.135,.56,6,.81);
  for(const [y,r,c] of [[.58,.127,gold],[1.39,.205,navy],[1.94,.264,navy]])cyl(o,c,0,y,0,r,.1,6);
  cyl(o,warm,0,1.65,0,.19,.48,6,1.14);cyl(o,teal,0,2.078,0,.29,.25,6,.25);
  ball(o,gold,0,2.21,0,.078);submit(o,x,z,.56,.56,2.3)
 }
 // Lighthouse, brass gallery and rotating lens.
 const tower=group();
 cyl(tower,navy,0,.19,0,1.43,.31,12,.91);
 for(let i=0;i<4;i++){
  const r=1.26-.125*i;
  cyl(tower,i%2?cream:coral,0,.965+i*1.25,0,r,1.25,14,(r-.125)/r);
  if(i)port(tower,0,.965+i*1.25,r-.065,.22,i===3?gold:glass)
 }
 box(tower,navy,0,.82,1.2,.82,1.21,.18);box(tower,wood,0,.83,1.29,.66,1.08,.085);
 ball(tower,gold,.2,.82,1.39,.064);
 for(const [h,r,c,t] of [[5.36,1.28,navy,.22],[5.5,1.28,gold,.072],[5.56,.79,navy,.13],[6.22,.68,0xffda63,1.2],[6.86,.92,navy,.15]]){
  cyl(tower,c,0,h,0,r,t,12)
 }
 for(let i=0;i<12;i++){
  const a=i*pi/6,b=a+pi/6;
  box(tower,navy,1.18*sin(a),5.775,1.18*cos(a),.048,.59,.048);
  beam(tower,cream,[1.18*sin(a),6.057,1.18*cos(a)],[1.18*sin(b),6.057,1.18*cos(b)],.072);
  if(i%2)box(tower,navy,.69*sin(a),6.22,.69*cos(a),.081,1.2,.081)
 }
 cyl(tower,coral,0,7.24,0,.95,.67,12,.21);cyl(tower,gold,0,7.65,0,.072,.38);
 ball(tower,warm,0,7.93,0,.13);
 const towerMesh=submit(tower,9,12,2.8,2.8,8.1);
 const lens=group();
 ball(lens,ivory,0,0,.69,.35,.45,.22);ball(lens,warm,0,0,-.69,.32,.38,.18);
 const sweep=moving(lens,9,6.29,12);
 // Mill roof and sail assembly. Keep these separate from the baked hill.
 const mill=group();
 cyl(mill,0xffdf9b,0,1.7,0,1.5,3.32,10,.77);
 cyl(mill,wood,0,.26,0,1.54,.32,10);cyl(mill,wood,0,3.32,0,1.26,.2,10);
 for(let i=0;i<4;i++){
  const r=1.64-i*.36;
  cyl(mill,i%2?aqua:teal,0,3.56+.353*i,0,r,.38,10,(r-.39)/r);
  cyl(mill,i%2?glass:0x3bc2ae,0,3.405+i*.353,0,r+.015,.068,10)
 }
 ball(mill,gold,0,4.94,0,.178);
 box(mill,wood,0,.9,1.39,.85,1.68,.21);port(mill,0,1.32,1.55,.216,warm);
 for(const s of [-1,1]){
  box(mill,navy,s*1.292,1.84,0,.17,.77,.55);box(mill,glass,s*1.395,1.87,0,.07,.6,.38)
 }
 const millMesh=submit(mill,28,11,3.2,3.2,5.5),fans=group();
 for(let j=0;j<4;j++){
  const blade=group();blade.rotation.z=j*pi/2;fans.add(blade);
  box(blade,wood,0,1.13,0,.095,2.28,.12);
  box(blade,cream,.276,1.538,0,.48,1.46,.061);
  for(let k=0;k<5;k++)box(blade,k===4?coral:0xe39e58,.26,.928+k*.296,.044,.52,k===4?.18:.042,.035)
 }
 port(fans,0,0,.078,.274,gold);
 const sail=moving(fans,28,3.2,12.795);
 for(const [x,z] of [[21.6,13.19],[26.2,13.65],[28.5,12.36]])for(let j=0;j<4;j++){
  const a=x+j*.425,b=z+rnd()*.24,h=.55+rnd()*.31;
  box(parent,pine,a,h/2,b,.046,h,.046);low(parent,grass,a+.11,h*.55,b,.17,.055,.096).rotation.z=.46;
  cyl(parent,gold,a,h,b,.207,.074,9).rotation.x=1.26;ball(parent,wood,a,h+.03,b+.057,.116)
 }
 // Power house, paired stacks and an independently spinning turbine.
 const works=group(),on=group(),off=group(),spin=group();
 box(works,navy,0,.3,0,4.95,.5,4.9);
 box(works,0x45647b,0,1.74,0,4.65,2.65,4.2);
 box(works,navy2,0,1.87,2.1,4.46,2.65,.15);
 box(works,0x7eacb6,0,3.19,0,4.83,.28,4.66);
 box(works,navy,0,3.66,0,2.24,.77,3.44);
 box(works,0x527e9a,0,4.07,0,2.54,.2,3.8);
 for(const side of [-1,1]){
  const a=side*1.711;
  cyl(works,0x5582a6,a,2.55,1.51,.57,4.52,10);
  for(const h of [.67,2.97,3.74,4.12,4.5])cyl(works,h===2.97?gold:0xda773d,a,h,1.51,.69,h===2.97?.35:.19,10);
  box(works,0x60839a,a,1.53,2.15,.87,2.15,.51);
  box(works,navy2,a,1.67,2.4,.666,1.84,.078);
  for(const [o,c] of [[on,0x55ffde],[off,coral]]){
   cyl(o,c,a,4.89,1.51,.525,.182,10);
   for(let i=0;i<5;i++)box(o,o===off&&i>0?0x395475:c,a,1+i*.324,2.452,.493,.165,.058)
  }
  for(let i=-1;i<=1;i++){
   box(works,navy2,side*2.32,1.88,-.53+i*.93,.14,1.12,.75);
   for(const [o,c] of [[on,glass],[off,0x294463]])box(o,c,side*2.415,1.91,-.53+i*.93,.07,.9,.59)
  }
 }
 for(let i=-2;i<=2;i++)for(const [o,c] of [[on,seafoam],[off,i===0?coral:navy2]])box(o,c,i*.375,3.698,1.76,.18,.16,.12);
 for(let i=0;i<18;i++)box(works,i%2?navy2:gold,(i-8.5)*.258,.351,2.47,.258,.252,.109);
 port(works,0,1.89,2.258,1.266,0x58859a);port(works,0,1.89,2.37,1.099,navy2);
 for(let j=0;j<4;j++){
  const blade=group();blade.rotation.z=pi/2*j;spin.add(blade);
  box(blade,0xb5723d,0,.59,0,.42,.84,.099);
  box(blade,gold,-.055,.63,.063,.25,.675,.055);
  box(blade,warm,-.082,.706,.084,.116,.421,.039)
 }
 port(spin,0,0,.08,.266,coral);
 const station=submit(works,30,21,5,5.2,5),rotor=moving(spin,30,1.89,23.565);
 const lit=moving(on,30,0,21),idle=moving(off,30,0,21);
 // Small evergreen windbreaks, bright fruit and sea daffodils.
 for(const [x,z] of trees){
  const o=group(),h=2.37+rnd()*.39,palm=x<17&&z>28||x===54||x===51||x===32&&z>40;
  ellipse(z>30&&x<17?0xe8b968:0x69a94c,x+.067,.067,z-.033,.73,.539);
  cyl(o,wood,0,h*.45,0,.18,h,7,.63);
  if(palm){
   for(let i=0;i<5;i++)cyl(o,0xc37a45,0,.32+i*h*.169,0,.178-i*.013,.091,7,.93);
   for(let i=0;i<8;i++){
    const b=group();o.add(b);b.rotation.y=i*pi/4;
    const c=pick([0x4ab250,0x179569,0x68ca4f,0x3ca85f]);
    low(b,c,0,h-.04+i%2*.14,.51,.37,.18,.72).rotation.x=.14+i%2*.31;
    low(b,c,0,h-.08+i%2*.14,.94,.29,.127,.49).rotation.x=.87
   }
   for(let i=-1;i<=1;i++)ball(o,0xa26431,i*.195,h-.46,.165,.142,.172,.142)
  }else{
   const greens=pick([[0x138461,0x29a765,0x4ab557,0x91d54e],[0x227259,0x469a48,0x7bb63b,0xb3d947],[0x137363,0x248f61,0x3db266,0x75c847]]);
   ball(o,greens[0],0,h-.58,0,1.04,.68,.91);
   for(let j=0;j<5;j++){
    const a=j*pi*.4;
    ball(o,greens[1+j%2],sin(a)*.56,h-.22+j%2*.12,cos(a)*.52,.682,.674,.666);
    if(j%2===0)ball(o,gold,sin(a)*1.17,h-.29,cos(a)*1.094,.134)
   }
   ball(o,greens[3],0,h+.239,0,.81,.77,.81)
  }
  for(let i=0;i<5;i++){
   const a=rnd()*pi*2;
   const b=sin(a)*.46,k=cos(a)*.46;
   low(o,pine,b,.167,k,.108,.17,.134);
   low(o,pick([warm,ivory,0xfe7b61]),b,.34,k,.125,.105,.125)
  }
  submit(o,x,z,2.28,2.25,h+1)
 }
 for(const [x,z] of [[6,13],[7,12],[14,15],[14,24]]){
  ball(parent,0x62828c,x,.19,z,.594,.48,.565);
  ball(parent,0x92aba6,x+.19,.49,z+.03,.33,.355,.41)
 }
 // Striped canopies and scallop shells.
 for(const [x,z,c] of [[30,42,aqua],[5,38,coral],[13,37,teal]]){
  const o=group(),p=[],q=[];
  cyl(o,cedar,0,1.114,0,.057,2.15);
  for(let i=0;i<12;i++){
   const a=i*pi/6,b=a+pi/6,t=i%2?p:q,
    A=[1.14*sin(a),1.717,1.14*cos(a)],B=[1.14*sin(b),1.717,1.14*cos(b)];
   t.push(0,2.266,0,...A,...B,...A,1.114*sin(a+pi/12),1.49,1.114*cos(a+pi/12),...B)
  }
  for(const [a,b] of [[p,c],[q,cream]]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();o.add(new T.Mesh(g,mat(b)))
  }
  ball(o,gold,0,2.3,0,.111);submit(o,x,z,2.36,2.36,2.4)
 }
 for(const [x,z] of [[6,36],[8,38],[9,37],[10,39],[12,38],[5,37],[8,35],[12,40],[6,39]]){
  for(let i=-2;i<=2;i++)low(parent,i%2?ivory:peach,x+.23+i*.063,.086,z-.15,.062,.054,.16).rotation.y=-i*.31
 }
 // Lookout on the eastern promontory. The rail hugs the exposed edge.
 rail(39.7,10.56,42.42,10.56);
 box(parent,wood,43.48,-.09,10,1.96,.273,1);
 for(let j=0;j<6;j++)rect(j%2?0xd89868:0xe5aa66,42.68+j*.32,.06,10,.303,1);
 for(const x of [42.68,44.28])pile(x,9.62);
 {
  const o=group();
  for(const a of [0,2.094,4.189])beam(o,wood,[sin(a)*.37,.07,cos(a)*.37],[0,1.04,0],.081);
  cyl(o,gold,0,1,0,.175,.125);const tube=group();o.add(tube);
  tube.position.y=1.21;tube.rotation.y=-.52;tube.rotation.x=.244;
  for(const [z,r,c,h] of [[0,.135,navy,1.117],[-.303,.192,gold,.65],[.543,.076,navy,.32],[-.67,.214,wood,.092],[-.74,.174,glass,.062]]){
   cyl(tube,c,0,0,z,r,h,10).rotation.x=pi*.5
  }
  submit(o,43.43,10.05,.9,1.6,1.7)
 }
 // Towels on the sheltered sand. Flush against the beach for free movement.
 for(const [x,z,c] of [[4.27,37.63,coral],[12.35,36.94,aqua]]){
  for(let i=0;i<9;i++)rect(i%2?cream:c,x,.07,z+i*.17-.68,.73,.17)
 }
 for(const [x,z] of [[5.43,35.69],[9.15,40.24],[14.01,36.34],[4.24,39.09],[11.26,39.32]]){
  for(let i=0;i<5;i++){
   const a=i*2*pi/5;
   tri(i%2?0xfb7754:0xee7150,[x+.083*cos(a),.075,z-.083*sin(a)],[x-.083*cos(a),.075,z+.083*sin(a)],[x+.246*sin(a),.075,z+.246*cos(a)])
  }
 }
 // The channel is framed by basalt bluffs. Keep the navigable water clear.
 for(let i=0;i<24;i++){
  const a=i*pi/12,x=30+cos(a)*(53+rnd()*8),z=26+sin(a)*(43+rnd()*8),h=3+rnd()*7;
  if(x<0&&Math.abs(z-27)<27)continue;
  cyl(parent,0x6c9d97,x,h*.29-1,z,h*.89,h*.86,7,.56);
  cyl(parent,i%2?0x87ba6b:0x7eaf75,x,h*.74-1,z,h*.57,h*.41,7,.31);
  if(i%2===0)for(let j=-1;j<=1;j++)ball(parent,0xfafff9,x*.85+j*2.83,h+4+cos(a),z*.85,3.88,1.53+(j===0?1:0),2.35)
 }
 const boats=[];
 for(const [x,z,c] of [[2,21,coral],[17,32,gold],[35,23,blue],[48,21,coral],[45,45,gold],[53,32,coral]]){
  const o=group();
  cyl(o,navy,0,.1,0,1.188,.49,8,1.34,.377);
  cyl(o,c,0,.331,0,1.595,.211,8,1,.517);
  cyl(o,ivory,0,.47,0,1.627,.092,8,1,.53);cyl(o,wood,0,.52,0,1.403,.083,8,1,.419);
  cyl(o,wood,0,1.668,0,.046,2.576);
  for(const s of [-1,1]){
   const A=[s*.088,2.813,0],B=[s*.091,.828,.061],C=[s*1.183,.828,.131];
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C],3));g.computeVertexNormals();o.add(new T.Mesh(g,mat(s>0?cream:seafoam)));
   box(o,c,s*.5,1.175,.089,.82,.2,.1)
  }
  box(o,c,.291,2.951,0,.57,.26,.042);
  const m=moving(o,x,-.46,z);m.rotation.y=rnd()*.99-.524;boats.push(m)
 }
 // Ferry with red hull, gold boot stripe, pilot house and a hinged ramp.
 const ship=group();
 for(const [h,r,d,y,c,k] of [[.53,3.31,1.39,.241,navy2,1.14],[.809,3.763,1.575,.884,coral,1.08],[.083,3.942,1.657,.842,gold,1],[.36,4.077,1.711,1.36,ivory,1],[.112,4.124,1.74,1.583,navy,1],[.079,4.003,1.695,1.67,0xe9ae68,1]]){
  cyl(ship,c,0,y,0,r,h,12,k,d)
 }
 for(let i=-2;i<=2;i++)port(ship,i*.818,1.345,1.673-Math.abs(i)*.08,.163,blue);
 box(ship,cream,0,2.394,0,4.322,1.441,1.978);
 box(ship,navy,0,3.145,0,4.726,.163,2.278);box(ship,coral,0,3.29,0,4.593,.157,2.231);
 for(const s of [-1,1]){
  for(let i=-1.5;i<=1.5;i++){
   box(ship,navy,i*.935,2.472,s*1,.756,.784,.075);
   box(ship,blue,i*.935,2.527,s*1.045,.62,.613,.046);
   box(ship,glass,i*.935,2.642,s*1.085,.62,.308,.036)
  }
  box(ship,navy,2.181*s,2.47,0,.117,.68,1.73);
  box(ship,glass,2.237*s,2.55,0,.12,.44,1.57);
  box(ship,cream,3.013*s,2.151,0,.124,.089,2.186);
  for(let j=-1;j<=1;j++)box(ship,navy,3.013*s,1.923,j*1.026,.081,.5,.081)
 }
 for(const [y,c,r,h] of [[3.897,coral,.49,1.1],[4.255,cream,.494,.32],[4.55,navy,.567,.23]])cyl(ship,c,-1.278,y,0,r,h,10);
 cyl(ship,navy,.544,4.17,0,.051,1.81);
 box(ship,gold,.981,4.833,0,.89,.412,.062);
 const ferry=moving(ship,55.986,-.46,20.502),rampG=group();
 for(let i=0;i<12;i++){
  const z=-(i+.5)*.245;
  box(rampG,i%2?cedar:0xf5aa64,0,0,z,1.704,.11,.239);
  for(const s of [-1,1])if(i%5===0)box(rampG,navy,.782*s,.345,z,.074,.76,.074)
 }
 for(const s of [-1,1])box(rampG,gold,s*.782,.721,-1.442,.071,.073,2.888);
 const ramp=moving(rampG,56,.125,24.528);
 for(const x of [55,57])pile(x,24.552);
 // Shoals and gulls move independently from the turn-based route state.
 const fish=[],birds=[];
 for(const [x,z] of [[3,17],[18,18],[17,37],[34,33],[36,40],[49,17],[53,38],[51,21]]){
  const o=group();
  for(let j=0;j<3;j++){
   const a=j*2.094,b=group();o.add(b);b.rotation.y=a;
   low(b,navy,0,0,.863,.267,.066,.111);low(b,teal,-.223,0,.863,.128,.051,.166);
   ball(b,seafoam,.128,.045,.863,.034)
  }
  fish.push(moving(o,x,-.414,z))
 }
 for(let i=0;i<6;i++){
  const o=group();
  for(const s of [-1,1]){
   beam(o,ivory,[0,0,0],[0,.155,.315*s],.082);
   beam(o,ivory,[0,.155,.315*s],[0,.063,.551*s],.072);
   beam(o,navy,[0,.063,.551*s],[0,.01,.651*s],.058)
  }
  low(o,ivory,0,.025,0,.28,.115,.12);low(o,gold,.213,.038,0,.11,.055,.067);
  birds.push(moving(o,i*10,4,[16,24,33,38,11,30][i]))
 }
 for(const [c,p] of panels){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  parent.add(new T.Mesh(g,mat(c)))
 }
 let raised;
 return function update(t,power,outage,gate,jammed){
  sweep.rotation.y=t*.72;sweep.visible=towerMesh?.visible!==false;
  sail.rotation.z=-t/2.7;sail.visible=millMesh?.visible!==false;
  rotor.visible=station?.visible!==false;
  rotor.rotation.z=power?-t/.43:.15;
  lit.visible=rotor.visible&&!!power;idle.visible=rotor.visible&&!power;
  for(let i=0;i<boats.length;i++){
   const m=boats[i];m.position.y=-.46+.092*sin(i+t*1.39);m.rotation.z=.057*cos(i+t*1.18)
  }
  ferry.position.y=-.46+.064*sin(t/.59);
  const target=jammed||outage||!power&&Number.isFinite(gate)?1.24:.386;
  raised=raised==null?target:raised+(target-raised)*.099;
  ramp.rotation.x=raised+.018*sin(t/.59);
  for(let i=0;i<fish.length;i++)fish[i].rotation.y=t*.667+i*.65;
  for(let i=0;i<birds.length;i++){
   const b=birds[i];b.position.x=(t*1.69+i*11.223)%71-4;
   b.position.y=3.29+i*.42+.36*sin(t/.74+i);b.rotation.z=.117*sin(t/.191+i)
  }
 }
}
})(window.THREE);
;

// pier-props.js
'use strict';
// Interactive pieces are anchored to the route's own objects and flags.
window.makePierProps3=function(root,{world,batch}){
 const T=window.THREE, {sin,cos,PI}=Math, group=()=>new T.Group(), unit=new T.BoxGeometry(), gem=new T.OctahedronGeometry(1), rock=new T.IcosahedronGeometry(1,0);
 const tones=new Map(), night=0x12304c, gold=0xffb02f, sun=0xffe66d, snow=0xfff1d4, blue=0x127b9d, glow=0x28efc3, coral=0xec4c32, dark=0x583539, wood=0x945033, cedar=0xd67c40;
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!tones.has(c))tones.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,tones.get(c));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
 }
 const block=(g,c,x,y,z,w,h,d)=>mesh(g,unit,c,x,y,z,w,h,d);
 const bake=(g,x,y,z)=>{const m=batch(g);m.position.set(x,y,z);root.add(m);return m};
 const posts=group(),wild=[],gates=[],chests=[],sparks=[];
 // The ferry signs sit just off the travel squares so walkers can reach both.
 for(const [x,dir] of [[4,-1],[58,1]]){
  const z=27.98;
  block(posts,wood,x,.84,z,.15,1.52,.15);
  block(posts,gold,x,1.64,z,.23,.1,.23);
  block(posts,night,x,1.25,z,1.28,.68,.17);
  for(const s of [-1,1]){
   const y=1.25;
   block(posts,blue,x,y,z+s*.095,1.2,.59,.035);
   block(posts,snow,x,y,z+s*.119,.8,.105,.025);
   for(const k of [-1,1])block(posts,snow,x+dir*.268,y+k*.13,z+s*.12,.45,.103,.03).rotation.z=-k*dir*.79
  }
 }
 const a=world.post.x,b=world.post.y-.38;
 for(const s of [-1,1])block(posts,wood,a+s*.51,.73,b,.13,1.46,.12);
 block(posts,dark,a,1.23,b,1.42,.98,.16);block(posts,coral,a,1.75,b,1.6,.14,.34);
 for(const s of [-1,1]){
  block(posts,snow,a,1.24,b+s*.09,1.28,.83,.03);
  for(let j=0;j<5;j++)block(posts,j===2?coral:blue,a-.43+j*.187,1.2+.15*cos(j*1.8),b+s*.122,.12,.085,.03);
  block(posts,gold,a+.43,1.4,b+s*.138,.24,.25,.03).rotation.z=.72
 }
 const note=group();mesh(note,gem,gold,0,0,0,.18,.29,.18);
 const pin=bake(note,a,2.14,b);
 for(const patch of pier.patches){
  const {x,y:z}=patch,g=group();
  for(let i=0;i<11;i++){
   const u=cos(i*2.4),v=sin(i*2.4),k=.28+i%3*.075;
   mesh(posts,rock,i%3?0x698987:0xc2dfb0,x+.38*u,.13,z+.39*v,.15,.104,.14);
   const f=mesh(posts,gem,[0x0f8277,0x27b96f,0x99df54][i%3],x+.25*u,k*.72,z+.25*v,.108,k,.136);
   f.rotation.z=-.56*u;f.rotation.x=.52*v;
  }
  const disk=(c,y,r,h)=>mesh(g,new T.CylinderGeometry(1,1,1,16),c,0,0,y,r,h,r).rotation.x=PI/2;
  disk(glow,0,.404,.082);disk(night,0,.358,.12);
  for(const s of [-1,1]){
   mesh(g,rock,glow,0,-.079,s*.062,.167,.137,.062);
   for(const j of [-1,0,1])mesh(g,rock,glow,j*.162,.16-.07*Math.abs(j),.073*s,.061,.078,.05)
  }
  wild.push(bake(g,x,1.13,z))
 }
 for(const x of [18,34,49]){
  const arm=group(),lamps=group();
  for(const s of [-1,1]){
   const z=27+s*1.375;
   block(posts,night,x,.57,z,.239,1.05,.238);block(posts,gold,x,.87,z,.263,.094,.261);
   block(posts,night,x,1.12,z,.315,.107,.309);
   mesh(lamps,rock,0x2bd9b7,0,1.23,s*1.375,.13,.17,.13);
   mesh(arm,rock,coral,0,1.23,s*1.375,.14,.18,.14)
  }
  block(arm,night,0,.74,0,.159,.37,2.68);block(arm,snow,0,.74,0,.162,.29,2.65);
  for(let j=-3;j<=3;j++)block(arm,coral,0,.74,j*.37,.173,.32,.181).rotation.x=-.41;
  gates.push([x,bake(arm,x,0,27),bake(lamps,x,0,27)])
 }
 bake(posts,0,0,0);
 const cargo=group();
 for(const [z,y] of [[-.404,.48],[.404,.48],[0,1.286]]){
  block(cargo,wood,0,y,z,.773,.782,.785);
  for(const s of [-1,1])for(const u of [-1,1]){
   block(cargo,cedar,0,y+s*.324,z+u*.36,.839,.129,.11);
   block(cargo,cedar,u*.367,y+s*.324,z,.11,.129,.825);
   block(cargo,gold,s*.4,y,z,.045,.08,.944).rotation.x=u*.783;
   block(cargo,gold,0,y,z+s*.4,.944,.08,.045).rotation.z=u*.783;
   block(cargo,cedar,s*.351,y,z+u*.349,.126,.78,.126)
  }
  for(const s of [-1,1]){
   block(cargo,snow,s*.426,y,z,.015,.22,.32);
   for(let j=-2;j<=2;j++)block(cargo,night,s*.437,y,z+j*.057,.018,.164,j%2?.019:.035)
  }
 }
 const crates=bake(cargo,30,0,27);
 for(let n=0;n<3;n++){
  const zig=group();
  for(let j=0;j<4;j++)block(zig,j%2?sun:0xfffcbd,0,j*.238,0,.066,.322,.057).rotation.x=j%2?.706:-.706;
  sparks.push(bake(zig,30,0,27))
 }
 for(const obj of pier.objects().filter(o=>o.type==='treasure')){
  const c=group();
  block(c,dark,0,.38,0,.895,.543,.668);block(c,cedar,0,.36,0,.909,.277,.682);
  block(c,gold,0,.603,0,.96,.145,.736);block(c,coral,0,.72,0,.86,.186,.65);
  for(const s of [-1,1]){
   block(c,gold,s*.32,.466,0,.103,.714,.72);
   block(c,sun,0,.55,s*.372,.213,.22,.047);
   block(c,dark,0,.55,s*.402,.072,.088,.026)
  }
  const jewel=group();mesh(jewel,gem,sun,0,0,0,.143,.228,.143);
  chests.push([obj.n,bake(c,obj.x,0,obj.y),bake(jewel,obj.x,1.3,obj.y)])
 }
 return function(t,gate,hidden,state,cam){
  pin.visible=!progress.roads.notes.includes(0);pin.rotation.y=t*2.2;pin.position.y=2.15+sin(t*3.4)*.08;
  for(const [x,arm,lights] of gates){arm.visible=x>=gate;lights.visible=!arm.visible}
  for(const [n,container,jewel] of chests){
   container.visible=jewel.visible=!state.found.includes(n);
   jewel.rotation.y=t*2.3;jewel.position.y=1.32+.117*sin(t*3+n)
  }
  wild.forEach((m,i)=>{m.position.y=1.18+.089*sin(i+t*3.14);m.quaternion.copy(cam.quaternion)});
  crates.visible=hidden;
  sparks.forEach((m,i)=>{
   m.visible=hidden;
   if(!hidden)return;
   m.position.set(30+.55*cos(2*i),.66+i*.485+.08*sin(8*t+i),27+.72*sin(2*i+t*2.6));
   m.rotation.z=.46*sin(t*9+i);m.scale.setScalar(.78+.18*cos(t*11+i*3))
  })
 }
};
;

// coast-land3.js
// Tidal Coast. Match the island outlines, trails and blocked cells in buildTidalCoast().
// The chart controls all movement and interactions, including the six doorways.
(function(T){
'use strict';
window.makeCoastLand3=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,navy=0x213c56,blue=0x278cad,glass=0x5bd2db,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,coral=0xe85342,wood=0x804737,cedar=0xb96d43,pine=0x287f58;
 let seed=687311;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, beach edges, grass and bunting.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }
 function submit(o,x,z,w,d,h){
  return helper.landmark(o,x,z,w,d,h)
 }
 const {world,dynamic}=helper,group=()=>new T.Group();
 function moving(o,x,y,z){
  const m=helper.batch?helper.batch(o):o;
  m.position.set(x,y,z);dynamic.add(m);return m
 }
 function port(o,x,y,z,r,c){
  cyl(o,navy2,x,y,z,r,.13,10).rotation.x=pi/2;
  cyl(o,c,x,y,z+.085,r*.73,.07,10).rotation.x=pi/2
 }
 const navy2=0x18324e,teal=0x116e7a,seafoam=0xb8fff0,fir=0x17584d;
 const islands=[
  // West port, shell square and palm summit.
  [19,18,11.8,11.1],[19,10,7.5,6],[13,13,5,6],[27,13,4.4,5.7],[25,21,6.2,7.6],
  [13,23,5.4,5.5],[16,30,5.8,7.1],[13,33,5.8,4.4],[21,33,6.2,4.9],[24,30,3.4,5],
  // The laboratory headland and coral garden below the two bridges.
  [40,13,8,9.1],[35,11,4,5.1],[39,18,6.7,5.1],[45,17,5.4,6.4],[49,20,3.7,3.9],
  [34,32,6,6.1],[37,36,6,5.7],[42,29,3.4,4.1],[44,34,5,6.9],
  [48,36,5,8],[49,41,6.3,5.5],[54,31,4.8,5.2],[54,35,3.8,4],
  // The storm bluff, cove road and quiet sand spits beyond it.
  [62.5,15,6.5,10.3],[63,22,6.5,6.4],[67,13.7,2.7,4.8],[59,22,4.4,5.8],[57,18,3.1,5.9],
  [61,32,4.5,5],[68,33,5,5],[71,36,4.6,5.3],[67,39,6.8,5.3],[61,40,3.6,4.9],
  // Small offshore skerries.
  [5,7,2,1.3],[30,4,1.7,1.2],[51,9,2.4,2],[39,46,2.3,1.6],[13,42,2.4,2],
  [8,29,1.1,1.1],[25,43,1.5,1],[53,50,2,1.5],[76,12,3,2.1],[78,43,2.4,1.3]
 ],pools=[[13,10,1.6,1.4],[19.4,26.1,2,1],[22.3,30,1.35,1.9],
  [34.3,14,1.2,1.9],[44.7,11,1.6,1.4],[47,20,1.7,1.3],
  [33,35,2.6,1.3],[38,32,1.4,1.85],[42,37.8,1.5,.9],[51.2,33,1.7,1.5],
  [59.6,16,1.6,2.2],[64.5,32,1.5,2],[69.1,34.4,.65,.72],[62.4,40.3,1.2,1.1]
 ];
 const deckBoxes=[[3,18,10,20],[29,17,34,19],[48,16,56,18],[67,24,79,26],[35,21,37,29,true],[48,22,50,29,true],[24,32,30,34],[55,30,60,32],[66,26,66,26,true],[66,27,68,32,true]];
 const palms=[[10,14],[10,26],[14,26],[24,28],[26,36],[14,35],[9,34],[17,37],[22,37],[27,8],[16,9],
  [31,12],[10,9],[29,23],[39,21],[46,15],[43,8],[35,39],[35,41],[51,43],[53,38],[59,35],[72,39],[66,42],
  [5,7],[13,42],[39,46],[76,12],[51,9],[53,50]],trees=[[16,6],[18,6],[23,7],[24,6],[26,9],[8,14],[18,16],[19,16],[22,16],[30,14],[17,22],[26,20],[28,26],[24,27],[12,30],[10,31],[20,36],
  [33,16],[37,8],[38,7],[42,7],[43,9],[47,11],[44,14],[35,20],[40,21],[44,21],[51,21],
  [56,18],[57,16],[59,12],[62,13],[60,9],[61,7],[64,7],[69,14],[58,26],[62,27],[64,26],[68,23],[68,19],
  [32,28],[29,31],[30,35],[41,28],[44,29],[47,28],[54,29],[52,36],[43,40],[44,42],[62,34],[62,37],[69,31],[73,36],[71,41],[64,42],
  [25,43],[30,4],[78,43]];
 const lamps=[[17,18],[23,18],[28,20],[13,26],[20,33],[30,21],[34,20],[41,16],[47,19],[57,20],[62,19],[68,24],[79,26],[42,35],[49,35],[54,33],[60,33],[63,37],[70,39]],arrows=[[9,21],[32,20],[56,23],[75,26]];
 const reefs=[[8,29,coral],[12,36,gold],[24,38,coral],[27,31,coral],[28,36,gold],[31,35,coral],
  [34,36,coral],[33,34,gold],[36,35,0xfa6972],[37,40,coral],[39,41,gold],[37,32,gold],[39,33,coral],
  [44,39,coral],[50,45,gold],[55,42,coral],[53,33,gold],[57,39,coral],[61,41,gold],
  [63,33,coral],[66,35,gold],[69,35,coral],[73,33,gold],[74,39,coral],[67,9,coral],[47,22,gold],
  [54,12,coral],[48,15,gold],[70,23,coral],[40,22,coral],[32,14,coral],[27,10,gold]],boats=[[73,432,coral],[457,630,gold],[532,379,aqua],[680,405,coral],
  [883,173,gold],[769,142,coral],[906,739,aqua],[1242,552,coral],[375,63,coral]];
 const flights=[[9,12,18],[28,32,17],[74,79,24],[47,51,16]];
 const housePlan=[
 ['surfClinic','Reef Clinic',15,16,80,70],['fishMarket','Fish Market',25,16,88,67],
 ['sailLoft','Sail Loft',18,31,84,72],['tideLab','Tide Lab',39,15,94,80],
 ['lifeboat','Rescue Station',46,34,86,76],['stormTower','Storm Tower',65,18,84,121]
];
 const segments=[];
 function road(width,pts){
  for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[u,v]=pts[i],dx=u-a,dz=v-b;
   segments.push({a,b,dx,dz,k:1/(dx*dx+dz*dz),r:width/16})
  }
 }
 // Main promenade. Walks leading away from the cobbles narrow into sandy paths.
 road(23,[[9,19],[15,19],[22,19],[28,18],[37,18],[45,18],[47,17],[57,17],[57,22],[59,24],[65,24],[69,25]]);
 road(19,[[15,16],[15,24],[18,24],[27,24],[27,21],[25,19],[25,16]]);
 road(18,[[39,15],[39,18]]);road(22,[[65,18],[65,24]]);
 for(const walk of [
  [[11,19],[10,15],[10,12],[11,8],[15,7],[19,7],[20,9],[20,18]],
  [[20,10],[24,9],[28,10],[29,12],[29,17]],[[11,22],[11,25],[14,27],[14,32],[11,33]],
  [[24,24],[24,30],[23,34],[16,34],[14,32]],[[18,34],[18,31]],
  [[36,18],[36,12],[34,9],[37,8],[41,8],[42,10],[43,16],[43,18]],
  [[39,18],[39,21],[36,22],[36,30],[33,31],[31,33],[31,36],[34,37],[38,38],[40,36],[46,36],[46,34]],
  [[48,17],[50,20],[50,24],[48,28],[46,29],[42,29],[40,32],[40,36]],
  [[24,33],[30,33],[33,31],[35,31],[37,29],[41,29]],
  [[46,36],[46,40],[48,42],[50,41],[51,38],[54,36],[55,31],[58,30],[61,32],[61,36],[66,38],[71,39],[72,36],[71,33],[68,32],[68,29],[66,25]],
  [[57,17],[57,12],[60,11],[62,11],[62,17],[61,20],[58,21]],
  [[62,11],[63,8],[65,8],[68,11],[68,17],[66,20]]
 ])road(13,walk);
 // Preserve the occupied cells even at the lance-shaped tips of the islands.
 const solid=new Set([...palms,...trees,...lamps,...arrows].map(a=>a.join(',')));
 for(const [,,x,z,w,h] of housePlan)for(let i=-Math.floor(w/32);i<=Math.floor(w/32);i++)for(let j=1;j<=Math.floor(h/16);j++)solid.add((x+i)+','+(z-j));
 const blocked=(x,z)=>world.blocked.has(x+','+z);
 const deck=(x,z)=>deckBoxes.some(([a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v);
 function height(x,z){
  let d=-99;
  for(const [a,b,w,h] of islands)d=Math.max(d,(1-Math.hypot((x-a)/w,(z-b)/h))*Math.min(w,h));
  for(const [a,b,w,h] of pools)d=Math.min(d,(Math.hypot((x-a)/w,(z-b)/h)-1)*Math.min(w,h));
  return d
 }
 const shoreline=Array.from({length:world.W},(_,x)=>Array.from({length:world.H},(_,z)=>{
  const d=height(x,z),wooden=deck(x,z);
  return {d,wooden,land:!wooden&&(d>.255||!blocked(x,z)||solid.has(x+','+z))}
 }));
 function track(x,z){
  if(((x-20)/5.3)**2+((z-20.8)/3.6)**2<=1)return true;
  for(const {a,b,dx,dz,k,r} of segments){
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)*k));
   if((x-a-dx*t)**2+(z-b-dz*t)**2<=r*r)return true
  }
  return false
 }
 function sandlife(x,z){
  if(rnd()<.33){
   const turn=rnd()*pi;
   for(let j=0;j<5;j++){
    const a=turn+j*.4*pi,u=sin(a),v=cos(a);
    tri(j%2?0xff9264:0xf46c49,[x-v*.066,.065,z+u*.066],[x+v*.066,.065,z-u*.066],[x+u*.216,.065,z+v*.216])
   }
  }else{
   ellipse(cream,x,.065,z,.127,.108,5);rect(0xff9665,x,.066,z,.038,.155)
  }
 }
 function shorelineEdge(x,z,cliff,east,beach){
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n=shoreline[x+u]?.[z+v];if(n?.land||n?.wooden)continue;
   const point=(t,y,k=0)=>[x+u*(.5+k)+v*t,y,z+v*(.5+k)-u*t];
   const edge=(color,a,b)=>quad(color,point(-.5,a),point(.5,a),point(.5,b),point(-.5,b));
   edge(cliff?(east?0x718e9f:0xc48f6b):(beach?0xfddd92:0x88b447),.06,-.085);
   edge(cliff?(east?0x4f6683:0x976357):0xd6985d,-.085,-.503);
   if(cliff&&rnd()<.47)low(parent,east?0x697694:0xb87557,...point(.11,-.203,.073),.39,.275,.36);
   quad(0xa7f5e0,point(-.5,-.432),point(.5,-.432),point(.5,-.432,.136),point(-.5,-.432,.086+rnd()*.09))
  }
 }
 for(let x=0;x<world.W;x++)for(let z=0;z<world.H;z++){
  const {d,wooden,land}=shoreline[x][z];if(wooden)continue;
  if(!land){
   if(d>-1.6)rect(d>-.57?0x56dad4:0x23c5cc,x,-.448,z,1,1);
   if(rnd()<.203)rect(pick([seafoam,glass]),x,-.439,z,.11+rnd()*.49,.045);
   continue
  }
  const east=x>=54,cliff=z<28&&x>30,beach=z>=30||x<12;
  const sandy=(beach&&d<2.72)||(!cliff&&d<.95);
  const grass=cliff&&east?pick([0x6cbc82,0x80c389,0x78c884]):pick([0x95ce5e,0x8dc65c,0x99d460]);
  const lawn=sandy?pick([0xffe2a1,0xffdc8f,0xffde93]):cliff&&d<.86?(east?0x96acac:0xe6b983):grass;
  const paved=x<31&&z>=15&&z<=25||cliff&&x>=55&&z>=18;
  const stone=east?0x407983:0xc27656,sand=pick([0xffdc8b,0xffda83,0xffdf8c]);
  const road=track(x,z),path=paved?stone:sand;
  if(road&&paved){
   rect(stone,x,.06,z,1,1);
   for(let j=0;j<2;j++){
    const col=east?pick([0x7bbcaf,0x87c5b4,0x97cdb2]):pick([0xf0a269,0xf7af73,0xf5b07c]);
    rect(col,x,.062,z+j*.5-.25,.962,.46);rect(east?seafoam:0xffd898,x-.03,.063,z+j*.5-.437,.853,.04)
   }
  }else{
   const bits=(track(x-.25,z-.25)?1:0)|(track(x+.25,z-.25)?2:0)|(track(x-.25,z+.25)?4:0)|(track(x+.25,z+.25)?8:0);
   if(bits===15||!bits||paved)rect(road?path:lawn,x,.06,z,1,1);
   else for(let k=0;k<4;k++)rect(bits&(1<<k)?sand:lawn,x-.25+(k%2)*.5,.06,z+(k<2?-.25:.25),.5,.5);
   for(let i=0;i<2;i++){
    const a=x+rnd()*.758-.38,b=z+rnd()*.758-.38;
    rect(road||sandy?(i?0xffefbb:0xf0be76):(i?0xadce5e:0x77b65e),a,.061+i*.0004,b,.1+rnd()*.13,.055);
    if(!road&&sandy&&i&&rnd()<.28)sandlife(a,b);
    if(!road&&!sandy&&rnd()<.24){
     for(const j of [-1,0,1])tri(j?0x69ae50:0xb7dc59,[a-.067,.06,b],[a+.067,.06,b+.03],[a+j*.165,.32-Math.abs(j)*.075,b+.016])
    }
   }
  }
  shorelineEdge(x,z,cliff,east,sandy)
 }
 // Allow foot traffic across every deck end and each three-way intersection.
 function pile(x,z){
  box(parent,wood,x,.033,z,.19,1.041,.19);box(parent,cedar,x,.5,z,.229,.152,.229);
  box(parent,gold,x,.576,z,.236,.042,.236);box(parent,cream,x,.315,z,.199,.057,.199)
 }
 for(const [a,b,u,v,vertical] of deckBoxes){
  const pt=(i,j)=>vertical?[a+j,b+i]:[a+i,b+j],w=vertical?v-b+1:u-a+1,d=vertical?u-a+1:v-b+1;
  const panel=(c,i,j,h,l,t)=>{
   const [x,z]=pt(i,j);rect(c,x,h,z,vertical?t:l,vertical?l:t)
  };
  for(let i=0;i<w;i++){
   const [x,z]=pt(i,(d-1)*.5);
   box(parent,wood,x,-.041,z,vertical?d:1,.199,vertical?1:d);
   for(const s of [-.25,.25]){
    panel(pick([0xe0985a,0xe7a364,0xe39753]),i+s,(d-1)*.5,.06,.467,d);
    panel(0xffca85,i+s-.183,(d-1)*.5,.061,.041,d);
    for(let j=0;j<d;j++)panel(0xc27444,i+s+rnd()*.238-.13,j,.062,.041,.186+rnd()*.276);
    for(const j of [-.185,d-.815])panel(wood,i+s,j,.063,.066,.066)
   }
   for(const j of [-.413,d-.587]){
    panel(0xa55c39,i,j,.064,1,.16);panel(gold,i,j,.065,1,.045)
   }
   if(i%2===0||i===w-1)for(const side of [-1,1]){
    const [sx,sz]=pt(i,side<0?-1:d);
    if(!blocked(sx,sz)||deck(sx,sz))continue;
    const [px,pz]=pt(i,side<0?-.437:d-.563);
    if(z===19&&px>3&&px<7&&pz<19)continue;
    pile(px,pz)
   }
  }
 }
 // Laboratory promenade and the steps up the headlands.
 for(let i=0;i<11;i++)for(const z of [16.835,19.152]){
  const x=34.69+i*1.1875;
  rect(0xc98154,x,.066,z,.971,.288);rect(0xffdc92,x,.067,z,.918,.226)
 }
 for(const [u,v] of [[580,198],[695,232],[933,187],[938,315],[980,412]])for(let i=0;i<5;i++){
  const x=(u-8)/16,z=(v-8)/16+i*.3125;
  rect(0x846560,x,.067,z,1.62,.298);rect(0xffd690,x,.068,z-.026,1.55,.174)
 }
 for(const [i,[r,c]] of [[1.71,navy],[1.58,gold],[1.43,blue],[1.32,0x68b7b0]].entries())ellipse(c,65,.068+i*.001,22,r,r,24);
 for(let i=0;i<8;i++){
  const p=(a,r)=>[65+sin(a)*r,.073,22+cos(a)*r],a=i*pi*.25;
  tri(i%2?gold:i===4?coral:ivory,p(a-.5,.41),p(a,i%2?.78:1.266),p(a+.5,.41))
 }
 ellipse(gold,65,.074,22,.36,.36,10);
 // The six trades repeat their indoor colours and emblems over each entrance.
 const styles={
  surfClinic:[0x146573,0x18a39a,0x76ebbb],fishMarket:[0x9c3249,0xdc5145,0xff9860],
  sailLoft:[0x59407b,0x8f5ba3,0xe294cd],tideLab:[0x25458a,0x128abe,0x65e1eb],
  lifeboat:[0xa44134,0xf4803f,0xffc552],stormTower:[0x2a3767,0x4160a3,0x7caddb]
 };
 function pennant(o,x,y,z,c=coral){
  cyl(o,wood,x,y+.571,z,.043,1.48,5);
  box(o,c,x+.313,y+1.06,z,.624,.455,.046);
  box(o,c,x+.805,y+.942,z+.053,.385,.417,.046).rotation.y=-.29;
  ball(o,gold,x,y+1.365,z,.096)
 }
 function littleWindow(o,x,z,sign,colors,blooms){
  const [base,accent,light]=colors;
  box(o,base,x,1.336,z,.957,1.18,.147);
  box(o,blue,x,1.326,z+.09,.81,1,.082);
  box(o,glass,x,1.532,z+.14,.81,.551,.043);
  box(o,seafoam,x,1.756,z+.164,.81,.089,.036);
  box(o,ivory,x,1.337,z+.18,.066,1.034,.073);
  box(o,ivory,x,1.337,z+.18,.824,.066,.073);
  box(o,accent,x,.747,z+.081,1.058,.184,.29);
  box(o,light,x,.794,z+.202,1,.036,.08);
  if(blooms)for(let j=-1;j<=1;j++){
   ball(o,pine,x+j*.305,.89,z+.184,.223,.18,.173);
   low(o,j?coral:warm,x+j*.324,1.033,z+.248,.121,.123,.107)
  }
  else{
   box(o,wood,x+sign*.66,1.52,z+.079,.042,1.06,.047);
   ball(o,coral,x+sign*.66,.869,z+.142,.174,.327,.179);
   cyl(o,cream,x+sign*.66,.87,z+.142,.169,.123,6)
  }
 }
 function striped(o,width,x,y,z,colors,n=10){
  const w=width/n;
  for(let j=0;j<n;j++){
   const a=x+(j-(n-1)/2)*w,c=colors[j%2];
   box(o,c,a,y,z,w+.014,.108,.851).rotation.x=.384;
   box(o,c,a,y-.25,z+.367,w+.009,.247,.139);
   cyl(o,c,a,y-.355,z+.367,.061,.12,6,1,w*.507).rotation.y=pi/2
  }
 }
 function badge(o,x,y,z,r,c){
  cyl(o,c,x,y,z,r,.077,16).rotation.x=pi/2
 }
 function lifeRing(o,x,y,z,r){
  badge(o,x,y,z,r*1.072,navy);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   box(o,i%3?ivory:coral,x+sin(a)*r*.767,y+cos(a)*r*.767,z+.063,r*.465,r*.462,.139).rotation.z=-a
  }
 }
 function emblem(o,name,y,z){
  const tower=name==='stormTower',market=name==='fishMarket',sail=name==='sailLoft';
  if(tower||name==='lifeboat'){lifeRing(o,0,y,z,tower?.48:.863);return}
  if(market){
   box(o,navy2,0,y,z,2.22,1.32,.193);box(o,teal,0,y,z+.112,2.078,1.191,.057);
   ball(o,gold,.19,y,z+.19,.66,.385,.114);low(o,gold,-.581,y,z+.19,.32,.428,.089);
   low(o,cream,.269,y-.19,z+.264,.437,.104,.07);ball(o,navy,.515,y+.084,z+.277,.069);
   return
  }
  badge(o,0,y,z,.95,navy);badge(o,0,y,z+.066,.857,gold);badge(o,0,y,z+.124,.748,name==='surfClinic'?cream:navy2);
  if(sail){
   box(o,cedar,0,y-.326,z+.246,1.09,.161,.116);
   box(o,gold,0,y-.235,z+.254,1.235,.069,.124);
   box(o,wood,0,y+.139,z+.207,.055,.825,.1);
   for(let i=0;i<6;i++){
    box(o,i===5?coral:ivory,-.078-i*.032,y+.392-i*.102,z+.232,.093+i*.063,.104,.086);
    box(o,cream,.083+i*.021,y+.319-i*.092,z+.232,.071+i*.046,.093,.086)
   }
   box(o,coral,.165,y+.502,z+.216,.307,.15,.12)
  }else if(name==='tideLab'){
   badge(o,-.077,y+.024,z+.194,.524,gold);
   low(o,warm,.289,y-.228,z+.229,.378,.26,.063).rotation.z=-.63;
   const spiral=i=>[-.067+cos(i*.52)*(.049+i*.021),y+.04+sin(i*.52)*(.049+i*.021),z+.246];
   for(let i=0;i<21;i++)beam(o,wood,spiral(i),spiral(i+1),.066)
  }else{
   box(o,coral,0,y,z+.19,1.12,.346,.11);box(o,coral,0,y,z+.198,.346,1.12,.115)
  }
 }
 function foundation(o,depth,colors,timber,planters){
  const [dark,mid,light]=colors,z=depth/2;
  box(o,timber?0xd88b5e:0xffdc97,0,1.254,0,4.56,2.393,depth);
  box(o,dark,0,.293,0,4.725,.427,depth+.106);
  box(o,light,0,.433,0,4.751,.107,depth+.138);
  for(const s of [-1,1]){
   for(const side of [-1,1]){
    box(o,mid,2.15*s,1.297,side*z,.238,2.31,.203);
    box(o,light,2.129*s,1.315,side*z+.094*side,.082,2.12,.061)
   }
   littleWindow(o,s*1.41,z,s,colors,planters);
   const wing=group();o.add(wing);wing.rotation.y=pi*.5*s;
   for(let j=-1;j<=1;j+=2){
    const x=j*depth*.235;
    box(wing,dark,x,1.359,2.282,.876,1.158,.142);
    box(wing,blue,x,1.344,2.366,.676,.947,.093);
    box(wing,glass,x,1.576,2.415,.676,.464,.055);
    box(wing,cream,x,1.369,2.456,.062,.96,.065)
   }
   port(o,1.093*s,1.424,-z,.411,glass)
  }
  for(const a of [-1,1])for(let i=0;i<6;i++)box(o,timber?0xa05e4c:0xebb778,0,.606+i*.31,a*(z+.004),4.33,.043,.028);
  box(o,0xe9a261,0,1.08,z+.054,1.51,2.082,.154);
  box(o,navy2,0,1.018,z+.151,1.283,1.976,.12);
  for(const a of [-1,1]){
   box(o,mid,a*.283,1.074,z+.213,.509,1.62,.071);
   box(o,glass,a*.283,1.353,z+.264,.409,.847,.063);
   box(o,seafoam,a*.283,1.593,z+.294,.409,.261,.055)
  }
  box(o,warm,0,.838,z+.302,.421,.122,.102);
  box(o,wood,0,.132,z+.159,1.603,.133,.511);box(o,cream,0,.213,z+.135,1.479,.093,.434);
  box(o,dark,0,2.428,0,4.908,.254,depth+.45);box(o,light,0,2.497,0,4.964,.088,depth+.495)
 }
 function tileRoof(o,d,colors,h=1.855){
  const [dark,mid,light]=colors,steps=6;
  for(let j=0;j<steps;j++){
   const w=5.211-j*.393,dep=d+.74-j*(d+.365)/steps,y=2.59+(j+.5)*h/steps;
   box(o,mid,0,y,0,w,h/steps+.004,dep);
   box(o,j%2?light:dark,0,y-.42*h/steps,0,w+.044,.064,dep+.044);
   if(j<4)for(let k=-2;k<=2;k++)box(o,light,k*.753+(j%2?.123:-.126),y,dep*.5,.051,.168,.036)
  }
  box(o,light,0,2.62+h,0,3.354,.123,.987)
 }
 function dome(o){
  const ring=(i,j)=>{
   const a=i*pi/6,b=j*pi/12;
   return [2.29*sin(a)*cos(b),2.749+2.163*sin(b),2.29*cos(a)*cos(b)]
  };
  cyl(o,navy,0,2.637,0,2.36,.175,16);
  for(let j=0;j<6;j++){
   const lo=cos(j*pi/12),hi=cos((j+1)*pi/12);
   const lowY=ring(0,j)[1],highY=ring(0,j+1)[1];
   cyl(o,[0x168eae,0x109bb8,0x37bfc8,0x59dad4,0x83e5d8,0xa4f7dd][j],0,(lowY+highY)/2,0,2.29*lo,highY-lowY,12,hi/lo);
   for(let i=0;i<12;i++)beam(o,i%3?cream:ivory,ring(i,j),ring(i,j+1),.074)
  }
  cyl(o,gold,0,4.924,0,.492,.185,10);low(o,warm,0,5.223,0,.198,.322,.198)
 }
 let towerMesh,lanternPurple,lanternDay,reflector;
 function towerRoof(o){
  const z=.1;
  box(o,0x415b87,0,2.67,0,4.68,.292,6.833);
  for(let i=0;i<4;i++){
   const r=1.679-i*.148;
   cyl(o,i===2?coral:cream,0,3.365+1.14*i,z,r,1.14,14,(r-.148)/r);
   if(i===1||i===3)port(o,0,3.365+i*1.14,z+r-.042,.288,glass);
   for(const s of [-1,1])if(i%2)box(o,navy,r*s,3.347+1.14*i,z,.12,.65,.38)
  }
  for(const [y,c,r,h] of [[7.332,navy,1.795,.259],[7.458,glass,1.804,.058],[7.559,navy2,1.178,.173],[8.856,navy,1.364,.129]]){
   cyl(o,c,0,y,z,r,h,16)
  }
  for(let i=0;i<16;i++){
   const a=i*pi/8,b=a+pi/8;
   box(o,navy,1.656*sin(a),7.799,z+1.656*cos(a),.06,.669,.06);
   beam(o,cream,[1.656*sin(a),8.138,z+1.656*cos(a)],[1.656*sin(b),8.138,z+1.656*cos(b)],.085);
   if(i%2)box(o,navy,1.068*sin(a),8.15,z+1.068*cos(a),.107,1.344,.107)
  }
  cyl(o,coral,0,9.321,z,1.407,.86,12,.156);cyl(o,gold,0,9.75,z,.284,.133);
  pennant(o,0,9.762,z);
  const lens=c=>{const k=group();cyl(k,c,0,0,0,1.05,1.32,16);return moving(k,65,8.15,14.1)};
  lanternPurple=lens(0xab56ff);lanternDay=lens(0xffcf54);
  const k=group();ball(k,ivory,0,0,1.05,.46,.469,.195);ball(k,ivory,0,0,-1.05,.435,.45,.19);
  reflector=moving(k,65,8.15,14.1)
 }
 for(const [kind,,x,y,,h] of housePlan){
  const o=group(),colors=styles[kind],n=Math.floor(h/16),z=y-(n+1)/2,d=n-.542,tower=kind==='stormTower',lab=kind==='tideLab';
  foundation(o,d,colors,kind==='sailLoft',!['fishMarket','lifeboat','stormTower'].includes(kind));
  if(tower)towerRoof(o);
  else if(lab)dome(o);
  else{
   tileRoof(o,d,colors);
   if(kind==='lifeboat')pennant(o,1.191,4.36,0);
   else{
    box(o,0xb7644d,1.355,4.241,.374,.574,1.181,.54);
    box(o,cream,1.355,4.825,.374,.744,.215,.71);box(o,navy2,1.355,4.937,.374,.513,.024,.425)
   }
   if(kind==='fishMarket'||kind==='sailLoft')striped(o,4.86,0,2.396,d*.5+.439,[colors[1],cream],12)
  }
  emblem(o,kind,tower?2.633:3.422,d*.5+(tower?.419:.558));
  const model=submit(o,x,z,5.19,d+.845,tower?11.217:lab?5.65:5.097);
  if(tower)towerMesh=model
 }
 // Stripe shades over produce, festoon ropes and a golden scallop fountain.
 for(const [x,z,c] of [[10,22.5,coral],[24,22.5,aqua]]){
  const o=group();
  for(const j of [-1,1])for(const k of [-1,1])box(o,wood,j*1.22,1.143,k*.677,.125,2.195,.125);
  box(o,cedar,0,.531,.468,2.793,1.028,.858);box(o,wood,0,1.09,-.604,2.458,2.041,.206);
  box(o,0xfece83,0,1.047,.51,2.861,.093,.807);
  for(let i=-3;i<=3;i++){
   box(o,wood,i*.395,.544,.897,.062,.924,.075);
   for(let j=0;j<2;j++)ball(o,pick([coral,gold,0xb2d93f]),i*.367,1.255,.255+j*.327,.189,.204,.194)
  }
  striped(o,2.991,0,2.289,.698,[c,cream],7);
  for(let j=-3;j<=3;j++)box(o,j%2?c:cream,j*.426,2.628,-.275,.427,.12,1.429).rotation.x=.368;
  submit(o,x,z,3.06,2.14,2.999)
 }
 for(const [a,b,z] of flights){
  for(const x of [a,b]){
   box(parent,wood,x,1.642,z,.185,3.161,.185);
   box(parent,gold,x,3.126,z,.284,.275,.282)
  }
  const n=Math.floor((b-a)*1.756);
  for(let j=0;j<n;j++){
   const p=t=>[a+(b-a)*t/n,3.056-.406*sin(pi*t/n),z];
   beam(parent,navy2,p(j),p(j+1),.038);
   const v=p(j+.5);v[1]-=.401;v[2]+=.093;
   tri([coral,cream,aqua,gold][j%4],p(j+.096),p(j+.904),v)
  }
 }
 for(const [x,z] of arrows){
  box(parent,wood,x,.666,z,.14,1.22,.14);box(parent,wood,x,1.404,z,1.33,.753,.17);
  box(parent,gold,x,1.762,z,1.404,.09,.204);
  box(parent,cream,x-.081,1.425,z+.109,.68,.117,.042);
  for(const j of [-1,1])box(parent,cream,x+.296,1.423+.118*j,z+.109,.403,.122,.042).rotation.z=-j*.732
 }
 const shell=group(),spray=[];
 for(const [r,y,h,c] of [[1.677,.179,.24,0x9a5641],[1.586,.335,.166,cream],[1.456,.425,.193,0x276182],[1.322,.511,.096,glass],[1.124,.553,.042,seafoam],[.412,.813,.494,navy],[.479,.946,.217,gold],[.762,1.071,.111,cream]]){
  cyl(shell,c,0,y,0,r,h,14,1,r*.676)
 }
 for(let i=-3;i<=3;i++){
  const a=i*.343;
  cyl(shell,i%2?0xf48234:gold,sin(a)*.717,1.219+cos(a)*.717,0,.078,1.53,7,3.65).rotation.z=-a;
  ball(shell,i%2?0xffac4c:0xffcf53,sin(a)*1.438,1.219+cos(a)*1.438,0,.288,.232,.231)
 }
 ball(shell,ivory,0,1.524,.17,.445,.452,.467);ball(shell,glass,0,1.446,.227,.438,.435,.427);
 const fountain=submit(shell,20,21.5,3.222,2.087,2.913);
 for(let i=0;i<6;i++){
  const o=group();
  for(const s of [-1,1])low(o,i%3?seafoam:ivory,s,0,0,.092,.141,.094);
  spray.push(moving(o,20,1,21.885))
 }
 for(const [x,z] of lamps){
  const o=group();
  box(o,navy,0,.831,0,.111,1.62,.111);
  for(const [y,c,w,h] of [[.351,wood,.221,.572],[.624,gold,.248,.08],[1.638,teal,.39,.091],[1.898,0xffdf72,.345,.46],[2.174,navy,.492,.114]])box(o,c,0,y,0,w,h,w);
  cyl(o,teal,0,2.307,0,.324,.273,4,.134);low(o,gold,0,2.494,0,.074,.128,.074);
  submit(o,x,z,.564,.564,2.611)
 }
 // Palm groves and mangroves. Only the upright trunks occupy blocked tiles.
 for(const [list,palm] of [[palms,true],[trees,false]])for(const [x,z] of list){
  const o=group(),h=palm?2.63+rnd()*.617:2.29+rnd()*.453;
  const shade=shoreline[x][z].d<1.1||z>30?0xe6b673:0x6aa858;
  ellipse(shade,x,.069,z,.538,.372,6);
  if(palm){
   const lean=rnd()-.5;
   beam(o,0xb66b38,[0,0,0],[lean,h,0],.283);
   for(let i=0;i<4;i++)box(o,0xffb964,lean*(i+1)*.2,h*(i+1)*.2,0,.313,.085,.319);
   const phase=rnd()*pi;
   for(let i=0;i<8;i++){
    const a=phase+i*pi*.25,v=i%2?.232:-.345,c=pick([0x248354,0x309e53,0x6bbe44]);
    const blade=group();o.add(blade);blade.rotation.y=a;blade.position.set(lean,h,0);
    low(blade,c,0,.156+v*.46,.562,.407,.156,.765).rotation.x=-.188-v;
    low(blade,c,0,-.062+v,1.116,.287,.124,.621).rotation.x=.795-v
   }
   for(let i=-1;i<=1;i++)low(o,gold,lean+i*.224,h-.29,.19,.157,.179,.154)
  }else{
   cyl(o,wood,0,h*.417,0,.168,h*.831,6,.668);
   const colors=x>55?[0x14625d,0x248d6b,0x59b878]:pick([[0x216953,0x44ae57,0x8acd4c],[0x309364,0x61ba4f,0xaddc47]]);
   ball(o,colors[0],0,h-.464,0,1.028,.658,.963);
   for(let j=0;j<3;j++){
    const a=j*pi/1.5;
    ball(o,colors[1],sin(a)*.426,h-.064,cos(a)*.396,.686,.703,.663);
    low(o,j?cream:coral,sin(a)*.968,h-.179,cos(a)*.964,.127,.162,.128)
   }
   ball(o,colors[2],0,h+.377,0,.68,.597,.671)
  }
  { const tree=submit(o,x,z,palm?2.622:2.135,palm?2.622:2.135,h+1);if(tree)tree.userData.breeze=true }
 }
 // Tidal fans spread from the rocks. Pink tips illuminate in Ren's original order.
 const glints=[];
 for(const [x,z,c] of reefs){
  const ground=shoreline[x][z].land||deck(x,z),y=ground?.185:-.117;
  for(let j=-1;j<=1;j++)low(parent,j?0x567087:0x366079,x+j*.349,y-.086,z,.471,.258,.406);
  const highlights=group(),lit=[[31,35],[34,36],[36,35],[39,33],[37,32],[70,23]].some(([a,b])=>a===x&&b===z);
  for(let j=-2;j<=2;j++){
   const a=j*.283,b=.477+rnd()*.614,f=.085*sin(j*2);
   beam(parent,c,[x+j*.112,y,z],[x+a,y+b,z+f],.119);
   beam(parent,c,[x+a*.812,y+b*.59,z+f*.369],[x+a+.105,y+b*.823,z+f+.082],.083);
   low(parent,c===gold?cream:0xffb090,x+a,y+b,z+f,.09,.122,.087);
   if(lit)low(highlights,ivory,a,0,f,.052,.154,.049)
  }
  if(lit)glints.push([moving(highlights,x,y+1,z),(x%4)*.1+z*.047,y])
 }
 // Beached hull with broken ribs and a torn pennant.
 {
  const o=group();
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)box(o,j===2?cedar:wood,0,.205+j*.156,s*(.41+j*.131),4.132+j*.239,.132,.171);
   for(let j=-3;j<=3;j++)box(o,0xd19056,j*.591,.517,s*.443,.126,.85+rnd()*.413,.113).rotation.x=s*.442
  }
  box(o,wood,0,.17,0,4.316,.219,.89);
  beam(o,cedar,[.111,.131,0],[-1.477,2.483,0],.155);
  for(let i=0;i<8;i++)box(o,i%3?coral:cream,-1.238+.172*i,2.067-i*.051,0,.18,.42+.088*(i%3),.064);
  submit(o,47,44.5,4.866,1.613,2.645)
 }
 // The channel is framed by basalt bluffs. Keep the navigable water clear.
 for(let i=0;i<24;i++){
  const a=i*pi/12,x=41+cos(a)*(62+rnd()*8),z=29+sin(a)*(42+rnd()*8),h=3+rnd()*7;
  if(x>75&&Math.abs(z-25)<28)continue;
  cyl(parent,0x6c9d97,x,h*.29-1,z,h*.89,h*.86,7,.56);
  cyl(parent,i%2?0x87ba6b:0x7eaf75,x,h*.74-1,z,h*.57,h*.41,7,.31);
  if(i%2===0)for(let j=-1;j<=1;j++)ball(parent,0xfafff9,x*.85+j*2.83,h+4+cos(a),z*.85,3.88,1.53+(j===0?1:0),2.35)
 }
 // Ferry with red hull, gold boot stripe, pilot house and a hinged ramp.
 const ship=group();
 for(const [h,r,d,y,c,k] of [[.53,3.31,1.39,.241,navy2,1.14],[.809,3.763,1.575,.884,coral,1.08],[.083,3.942,1.657,.842,gold,1],[.36,4.077,1.711,1.36,ivory,1],[.112,4.124,1.74,1.583,navy,1],[.079,4.003,1.695,1.67,0xe9ae68,1]]){
  cyl(ship,c,0,y,0,r,h,12,k,d)
 }
 for(let i=-2;i<=2;i++)port(ship,i*.818,1.345,1.673-Math.abs(i)*.08,.163,blue);
 box(ship,cream,0,2.394,0,4.322,1.441,1.978);
 box(ship,navy,0,3.145,0,4.726,.163,2.278);box(ship,coral,0,3.29,0,4.593,.157,2.231);
 for(const s of [-1,1]){
  for(let i=-1.5;i<=1.5;i++){
   box(ship,navy,i*.935,2.472,s*1,.756,.784,.075);
   box(ship,blue,i*.935,2.527,s*1.045,.62,.613,.046);
   box(ship,glass,i*.935,2.642,s*1.085,.62,.308,.036)
  }
  box(ship,navy,2.181*s,2.47,0,.117,.68,1.73);
  box(ship,glass,2.237*s,2.55,0,.12,.44,1.57);
  box(ship,cream,3.013*s,2.151,0,.124,.089,2.186);
  for(let j=-1;j<=1;j++)box(ship,navy,3.013*s,1.923,j*1.026,.081,.5,.081)
 }
 for(const [y,c,r,h] of [[3.897,coral,.49,1.1],[4.255,cream,.494,.32],[4.55,navy,.567,.23]])cyl(ship,c,-1.278,y,0,r,h,10);
 cyl(ship,navy,.544,4.17,0,.051,1.81);
 box(ship,gold,.981,4.833,0,.89,.412,.062);
 const ferry=moving(ship,4.24,-.46,13.96);
 ferry.scale.set(.78,.86,.87);
 const rampG=group();
 for(let i=0;i<10;i++){
  const z=-(i+.5)*.252;
  box(rampG,i%2?cedar:0xe4965f,0,0,z,1.56,.117,.242);
  if(i%4===0)for(const side of [-1,1])box(rampG,navy,side*.728,.35,z,.077,.721,.076)
 }
 for(const side of [-1,1])box(rampG,gold,side*.728,.683,-1.239,.064,.071,2.478);
 const ramp=moving(rampG,4.695,.116,17.52);
 const skiffs=[];
 for(const [u,v,c] of boats){
  const o=group();
  cyl(o,wood,0,.121,0,1.076,.316,8,1.172,.432);
  cyl(o,c,0,.311,0,1.327,.085,8,1,.543);
  cyl(o,cream,0,.385,0,1.352,.061,8,1,.561);
  cyl(o,0x9f5b3b,0,.433,0,1.203,.068,8,1,.441);
  for(const s of [-1,1]){
   box(o,0xe5ab62,s*.491,.486,0,.223,.116,.86);
   beam(o,warm,[-.761,.571,s*.771],[.422,.612,-s*.437],.064)
  }
  const m=moving(o,u/16-.5,-.46,v/16-.5);
  m.rotation.y=rnd()*.685-.416;skiffs.push(m)
 }
 // Rescue cutter. Switch the split canvas and distress colours at the story beat.
 function face(o,c,...points){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();o.add(new T.Mesh(g,mat(c)))
 }
 function cutter(clear){
  const o=group(),c=clear?aqua:coral;
  cyl(o,0x863950,0,.23,0,1.852,.52,10,1.165,.589);
  cyl(o,cedar,0,.625,0,2.154,.409,10,1.18,.689);
  cyl(o,gold,0,.838,0,2.536,.127,10,1,.817);
  for(const side of [-1,1])for(let j=-3;j<=3;j++){
   const p=side*(.772-.0405*j*j);
   box(o,navy,j*.519,.579,p,.228,.196,.142);box(o,clear?warm:0x54658b,j*.519,.589,p+.051*side,.138,.122,.123)
  }
  box(o,wood,-1.39,1.071,0,.992,.432,.754);
  box(o,navy,-1.39,1.333,0,1.169,.124,.95);
  for(let i=-1;i<=1;i++)box(o,clear?gold:0x536081,-1.388+i*.29,1.067,.427,.215,.25,.066);
  for(const [a,h,w] of [[.574,4.809,1.721],[-1.061,3.815,1.074]]){
   cyl(o,wood,a,h*.5+.425,0,.058,h-.861,6);
   box(o,c,a-.33,h,0,.737,.324,.051);box(o,cream,a-.345,h+.023,.026,.698,.061,.03);
   const top=h-.238,bottom=1.536;
   for(const side of a>0?[-1,1]:[-1]){
    const f=(i,k)=>[a+side*(.066+k*i*w/9),top+(bottom-top)*i/9,.136*sin(pi*i/9)+side*.032];
    for(let j=0;j<9;j++){
     const color=j===7?c:j===8?0xffd494:ivory,fragment=i=>!clear&&(i===3||i===6)?.624:1;
     face(o,color,f(j,0),f(j+1,0),f(j+1,fragment(j+1)),f(j,0),f(j+1,fragment(j+1)),f(j,fragment(j)))
    }
    beam(o,cedar,[a,bottom,0],[a+side*w,bottom,0],.076)
   }
  }
  return moving(o,71.25,-.46,21.55)
 }
 const stranded=cutter(false),rescued=cutter(true);
 const fish=[],gulls=[];
 for(const [x,z,w] of pools){
  const o=group(),r=w*.427;
  for(let j=-1;j<=1;j++){
   low(o,j?navy:0xff8352,j*.259,0,r+j*.166,.175,.044,.079);
   low(o,blue,j*.259-.167,0,r+j*.166,.089,.047,.122)
  }
  fish.push(moving(o,x,-.411,z))
 }
 for(let i=0;i<8;i++){
  const o=group();
  for(const s of [-1,1]){
   beam(o,ivory,[0,0,0],[0,.154,.306*s],.081);beam(o,cream,[0,.154,.306*s],[0,.049,.61*s],.064);
   beam(o,navy,[0,.049,.61*s],[0,.01,.711*s],.058)
  }
  low(o,cream,0,.024,0,.278,.116,.123);low(o,gold,.221,.032,0,.106,.054,.063);
  gulls.push(moving(o,i*10,4,[10,21,15,25,32,40,12,28][i]))
 }
 for(const [c,p] of panels){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  parent.add(new T.Mesh(g,mat(c)))
 }
 let sailed,previous;
 return function update(t,storm,progress){
  const towerVisible=towerMesh?.visible!==false;
  lanternPurple.visible=towerVisible&&storm;
  lanternDay.visible=towerVisible&&!storm;
  reflector.visible=towerVisible;
  reflector.rotation.y=storm?.66+.12*sin(4*t):t*.726;
  for(let i=0;i<spray.length;i++){
   const m=spray[i],p=(i/6+t*.94)%1;
   m.visible=fountain?.visible!==false;
   m.scale.x=.322+p*.891;
   m.position.y=1.207+.398*sin(pi*p)-.709*p*p
  }
  for(const [m,phase,h] of glints){
   const p=((t+phase)%3.6)/.612;m.visible=p<1;
   if(p<1){m.position.y=h+.972+p*.19;m.scale.y=Math.max(.02,sin(p*pi))}
  }
  const dt=previous==null?0:Math.min(.13,Math.max(0,t-previous));previous=t;
  sailed=storm?0:sailed==null?1:Math.min(1,sailed+dt/3.1);
  stranded.visible=!!storm;rescued.visible=!storm;
  const ship=storm?stranded:rescued;
  ship.position.x=71.25+sailed*(3+1.48*sin(t/5.8));ship.position.y=-.461+.097*sin(t/.52);
  ship.rotation.z=storm?-.116-.037*cos(2*t):.024*sin(1.4*t);
  ferry.position.y=-.456+.071*sin(t/.59);ramp.rotation.x=.368+.029*sin(t/.59);
  for(let i=0;i<skiffs.length;i++){
   const m=skiffs[i];m.position.y=-.45+.062*sin(i+1.357*t);m.rotation.x=.092*cos(t+i)
  }
  for(let i=0;i<fish.length;i++)fish[i].rotation.y=t*.744+i*.746;
  for(let i=0;i<gulls.length;i++){
   const m=gulls[i];m.position.x=(t*1.443+i*11.521)%92-4;
   m.position.y=3.147+i*.362+.293*sin(t/.84+i);m.rotation.z=.089*sin(t/.18+i)
  }
 }
}
})(window.THREE);
;

// brine-land3.js
// Brinebell Cove. Every headland, sloping jetty and canal crossing shares
// its original walking grid with the map and its quest targets.
(function(T){
'use strict';
window.makeBrineLand3=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,navy=0x213c56,blue=0x278cad,glass=0x5bd2db,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,coral=0xe85342,wood=0x804737,cedar=0xb96d43,pine=0x287f58;
 let seed=687311;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, beach edges, grass and bunting.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }
 function submit(o,x,z,w,d,h){
  return helper.landmark(o,x,z,w,d,h)
 }
 const {world,dynamic}=helper,group=()=>new T.Group();
 function moving(o,x,y,z){
  const m=helper.batch?helper.batch(o):o;
  m.position.set(x,y,z);dynamic.add(m);return m
 }
 function port(o,x,y,z,r,c){
  cyl(o,navy2,x,y,z,r,.13,10).rotation.x=pi/2;
  cyl(o,c,x,y,z+.085,r*.73,.07,10).rotation.x=pi/2
 }
 const navy2=0x18324e,teal=0x116e7a,seafoam=0xb8fff0,fir=0x17584d;
 const terraces=[
  [6,3,28,28,64],[8,15,28,36,51],[15,26,27,39,61],[31,2,44,36,48],
  [47,2,70,29,69],[48,9,66,37,51],[56,18,71,35,59],[59,26,65,40,44],
  [19,37,22,41,28],[36,33,47,37,32],[48,30,63,38,37],[47,7,57,27,32]
 ],walks=[
  [5,23,53,25],[11,19,27,21],[13,17,15,25],[24,14,26,21],[20,11,21,23,12],[18,10,21,11,12],
  [8,15,10,24],[12,24,14,33],[13,32,25,34],[23,30,25,34],[18,25,19,34,10],[10,33,16,35],
  [20,33,21,40,10],[26,19,27,32,10],[26,32,33,34],
  [31,22,43,30,48],[35,26,39,37],[31,10,33,33],[42,11,44,36],[32,11,44,13],
  [37,35,51,37],[49,21,51,37],[50,18,52,23],[44,21,58,23],[56,13,58,29],
  [54,10,57,12],[58,12,64,14],[62,12,64,17],[67,15,68,31,14],
  [50,27,69,29],[62,24,64,28],[55,35,57,37],[61,34,63,39],[61,30,68,32]
 ];
 const cypress=[[8,12],[10,19],[17,19],[9,30],[16,32],[21,33],[27,36],[33,16],[41,16],[33,21],[41,21],
  [34,32],[40,32],[31,35],[48,19],[54,19],[52,26],[59,24],[66,25],[65,35],[60,37],[52,35],[68,15],[69,33]];
 const leafy=[[7,15],[7,19],[12,10],[14,10],[16,10],[19,17],[22,15],[27,15],[9,22],[12,22],[17,22],
  [10,28],[9,32],[15,36],[17,36],[19,37],[22,36],[25,36],[21,30],[21,28],[25,26],[22,26],[32,15],[43,17],[43,19],
  [34,26],[40,26],[32,31],[42,31],[33,35],[41,35],[35,14],[39,14],[37,14],[48,11],[50,10],[53,11],[59,16],[64,16],[68,20],
  [70,26],[65,26],[61,26],[57,25],[53,25],[49,31],[52,32],[60,34],[66,34],[64,38],[68,34],[58,37],[53,37]];
 const lamps=[[7,22],[7,26],[16,22],[21,22],[28,22],[28,26],[28,31],[32,22],[41,22],[34,30],[40,30],[35,36],[39,35],[47,20],[47,27],[47,35],[51,20],[55,15],[58,22],[60,29],[14,35],[24,35],[18,31],[20,12],[27,16],[67,28],[59,38]];
 const gardens=[[9,9,5],[21,9,4],[34,9,7],[48,8,6],[59,10,4],[66,10,3],
  [41,33,2],[8,26,3],[18,16,2],[60,18,4],[61,33,3],[69,18,2]];
 const orange=[[7,13],[9,11],[15,9],[22,11],[26,10],[42,9],[48,14],[54,13],[58,10],[66,12],[70,22],[16,27],[9,34],[52,27],[65,36]];
 const casks=[[3,23],[8,25],[15,35],[18,35],[14,38],[24,37],[25,37],[27,42],[47,41],[45,43],
  [50,44],[51,44],[52,37],[53,37],[58,36],[63,42],[65,43],[48,25],[27,27],[55,18]];
 const boats=[[63,302,coral],[114,559,aqua],[201,678,coral],[334,701,gold],[447,757,aqua],[981,708,coral],[1148,559,gold],[1190,270,aqua]];
 const housePlan=[
 ['inn','Tide Inn',14,17,96,85],['forge','Bell Workshop',51,18,98,88],
 ['brineMedic','Harbour Clinic',13,30,84,72],['brineMart','Quay Market',24,31,92,79],
 ['lanternHouse','Lantern Loft',25,14,86,80],['brineArchive','Tide Archive',63,24,94,87],
 ['boatYard','Boathouse',56,35,104,80]
];
 const styles={
  inn:[0x205074,0x16819a,0x54cfbe],forge:[0x6e2c3b,0xc44432,0xff8546],
  brineMedic:[0x13535c,0x0b9e8e,0x7defc1],brineMart:[0xa33c42,0xef6841,0xffbe59],
  lanternHouse:[0x782d63,0xb63975,0xff8d80],brineArchive:[0x3c3977,0x5955ae,0xadb2ff],
  boatYard:[0x20426a,0x276ab1,0x63c3ed]
 };
 const blocked=(x,z)=>world.blocked.has(x+','+z);
 const bridges=[[29.5,11,4],[29.5,24,6],[29.5,33,6],[45.5,12,6],[45.5,22,6],[45.5,29,6]];
 const woodwork=new Map(),footing=new Set();
 function jetty(a,b,u,v,horizontal=false,lean=0){
  const len=horizontal?u-a+1:v-b+1,wide=horizontal?v-b+1:u-a+1;
  for(let i=0;i<len;i++){
   const offset=Math.round(lean*(i+.5)/len/16);
   for(let j=0;j<wide;j++){
    const x=a+(horizontal?i:j+offset),z=b+(horizontal?j+offset:i);
    woodwork.set(x+','+z,[x,z,horizontal,j,wide,i])
   }
  }
 }
 jetty(2,23,8,25,true);jetty(26,36,31,38,true);jetty(26,38,28,44,false,-32);
 jetty(47,37,49,43);jetty(45,42,51,44,true);
 jetty(13,36,15,40,false,-28);jetty(62,39,64,44,false,32);
 for(const [x,z,n] of bridges)for(let a=x-(n-1)/2;a<x+n/2;a++)for(let b=z-1;b<=z+1;b++)footing.add(a+','+b);
 function cut(regions,x,z){
  let high=-100;
  for(const [a,b,u,v,r=16] of regions){
   const k=r/16,dx=Math.max(a-.5+k-x,x-u-.5+k),dz=Math.max(b-.5+k-z,z-v-.5+k);
   const d=k-Math.hypot(Math.max(0,dx),Math.max(0,dz))-Math.min(0,Math.max(dx,dz));
   high=Math.max(high,d)
  }
  return high
 }
 const grid=Array.from({length:world.W},(_,x)=>Array.from({length:world.H},(_,z)=>{
  const d=cut(terraces,x,z),k=x+','+z;
  const built=footing.has(k)||woodwork.has(k);
  return {d,built,land:!built&&(d>.14||!blocked(x,z)||x===47&&z===27)}
 }));
 function stone(x,z,bridge=false){
  rect(bridge?0x95645a:0xce8a65,x,.06,z,1,1);
  for(let i=0;i<2;i++){
   const a=z+(i-.5)*.5;
   rect(bridge?pick([0xe3ab83,0xf2c395]):pick([0xeeb883,0xf5c38d,0xf8c994]),x,.061,a,.951,.458);
   rect(bridge?cream:0xffdda7,x,.062,a-.186,.908,.049)
  }
 }
 for(let x=0;x<world.W;x++)for(let z=0;z<world.H;z++){
  const {d,built,land}=grid[x][z];
  if(built)continue;
  if(!land){
   const canal=z<36&&[29,30,45,46].includes(x);
   if(canal){
    const side=x%2?-1:1;
    rect(0x53d8d2,x+.32*side,-.448,z,.36,1);
    if(z%3!==0)rect(0x8ff0df,x+.101*sin(z*5.19),-.438,z-.137,.149+.186*cos(z*4)**2,.053)
   }else if(d>-2.21)rect(d>-.75?0x65dad4:0x2cc2c9,x,-.448,z,1,1);
   if(rnd()<.244)rect(pick([seafoam,glass]),x,-.439,z,.156+rnd()*.503,.05);
   continue
  }
  if(cut(walks,x,z)>=0)stone(x,z);
  else{
   rect(pick([0x91c962,0x9cd45d,0x90ce5d]),x,.06,z,1,1);
   if(rnd()<.48)for(let j=-1;j<=1;j++){
    const a=x+.15,b=z-.23;
    tri(j?0x5ead4e:0xbadf53,[a-.085,.06,b],[a+.085,.06,b+.06],[a+j*.159,.31-.084*Math.abs(j),b+.007])
   }
   rect(0x7eb653,x-.133,.062,z+.194,.17,.061)
  }
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const n=grid[x+u]?.[z+v];if(n?.land||n?.built)continue;
   const p=(j,y,w=0)=>[x+u*(.5+w)+v*j,y,z+v*(.5+w)-u*j];
   const band=(c,a,b)=>quad(c,p(-.5,a),p(.5,a),p(.5,b),p(-.5,b));
   band(0xffda98,.064,-.094);band(pick([0x9c7b77,0x89747c,0x9c7870]),-.094,-.534);
   quad(cream,p(-.49,.066),p(.49,.066),p(.49,.066,-.192),p(-.49,.066,-.192));
   quad(seafoam,p(-.5,-.433),p(.5,-.433),p(.5,-.433,.118),p(-.5,-.433,.13))
  }
 }
 // Cantilevered jetties follow the sloping edge of the harbour.
 for(const [x,z,h,j,width,i] of woodwork.values()){
  box(parent,wood,x,-.048,z,1,.213,1);
  const plank=(c,u,v,y,w,d)=>rect(c,x+(h?u:v),y,z+(h?v:u),h?w:d,h?d:w);
  for(const a of [-.25,.25]){
   plank(pick([0xd88650,0xe89d60,0xea985d]),a,0,.06,.468,1);
   plank(0xffc680,a-.196,0,.061,.048,1);plank(0xc07548,a+.09,.03,.062,.034,.355);
   if(j===0||j===width-1)plank(wood,a,j?.189:-.189,.064,.075,.077)
  }
  if(j===0||j===width-1){
   const s=j?1:-1;
   plank(wood,0,s*.412,.063,1,.175);plank(gold,0,s*.384,.064,1,.045);
   const a=x+(h?0:s),b=z+(h?s:0);
   if(i%2===0&&blocked(a,b)&&!woodwork.has(a+','+b)){
    const u=x+(h?0:s*.454),v=z+(h?s*.454:0);
    box(parent,wood,u,.016,v,.202,1.092,.202);box(parent,cedar,u,.522,v,.239,.17,.239);
    box(parent,gold,u,.623,v,.237,.044,.237);box(parent,cream,u,.315,v,.212,.068,.212)
   }
  }
 }
 // Arches at six actual crossing points. Keep the corner approaches open.
 for(const [x,z,w] of bridges){
  for(let j=0;j<w;j++)for(let i=-1;i<=1;i++)stone(x-(w-1)/2+j,z+i,true);
  for(const side of [-1,1]){
   const b=z+side*1.48;
   box(parent,0x926559,x,-.031,b,w,.165,.086);
   for(let j=0;j<10;j++){
    const t=-1+j*.2,u=t+.2,H=f=>.313-.79*f*f,K=f=>-.105-.505*f*f;
    const a=x+t*1.12,c=x+u*1.12;
    quad(j%2?0xbd8363:0xd89868,[a,H(t),b],[c,H(u),b],[c,K(u),b],[a,K(t),b]);
    beam(parent,cream,[a,H(t),b],[c,H(u),b],.085)
   }
   for(const s of [-1,1]){
    const a=x+s*.943;
    box(parent,0xb66e53,a,-.079,b,.253,.928,.255);
    box(parent,gold,a,.358,b,.315,.134,.314);
    box(parent,cream,a,.475,b,.375,.09,.376)
   }
  }
 }
 // The Great Bell's sunburst and long mosaic walk to the quays.
 for(const [i,[r,c]] of [[2.86,wood],[2.744,cream],[2.611,0xac7858],[2.454,teal],[2.258,0x63beb6],[2.062,0x328b91]].entries())ellipse(c,37,.063+i*.001,27,r,r,32);
 for(let j=0;j<16;j++){
  const a=j*pi/8,point=(angle,r)=>[37+r*sin(angle),.069,27+r*cos(angle)];
  tri(j%2?gold:cream,point(a-.16,.842),point(a,1.878),point(a+.16,.842))
 }
 for(const [i,c] of [wood,gold,warm,cream].entries())ellipse(c,37,.07+i*.001,27,.976-i*.156,.976-i*.156,16);
 for(const side of [-1,1])for(let i=0;i<13;i++){
  const a=37+side*1.688,b=30+i*.5;
  rect(cream,a,.064,b,.286,.477);rect(teal,a,.065,b,.147,.305)
 }
 for(const [x,z,n] of [[13,21,3],[24,16,2],[36,33,3],[56,16,3],[49,31,2],[67,19,2]])for(let i=0;i<6;i++){
  const a=x+(n-1)/2,b=z-.322+i*.25;
  rect(0xa16955,a,.067,b,n,.243);rect(0xffdfa7,a,.068,b-.027,n-.056,.137)
 }
 // A wooded gorge with twin cascades above the canal heads.
 for(let i=0;i<38;i++){
  const x=i*2+.496;
  if(Math.abs(x-29.5)<1.884||Math.abs(x-45.5)<1.884)continue;
  const height=3.846+rnd()*2.062+sin(i*.451)*.827;
  for(let k=0;k<3;k++){
   const size=height/3,d=6.461-k*.938+rnd()*.407;
   box(parent,pick([0xc78671,0xda996f,0xb37970]),x,size*(k+.5)-.44,2.928,2.034,size+.087,d);
   box(parent,k===2?0x649b47:0x926476,x,size*(k+1)-.445,2.946,2.074,.175,d+.084)
  }
  for(let j=-1;j<=1;j++){
   const a=x+j*.761,h=height+rnd()*.859;
   ball(parent,pick([0x298365,0x1c675b,0x56a855]),a,h-.267,3.005+j*.758,1.36,1.62,1.205);
   ball(parent,pick([0x70bf59,0x42934a]),a,h+.675,3.005+j*.758,1.047,1.016,1.136)
  }
 }
 const falls=[];
 for(const x of [29.5,45.5]){
  box(parent,0x507584,x,2.659,2.469,4.18,6.182,5.787);
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const h=5.954-j*1.316;
   low(parent,pick([0x905977,0x6f646f,0x988174]),x+side*1.407,h-.266,5.01+j*.483,.955,1.857,1.564);
   if(j===0)ball(parent,0x329e65,x+side*1.423,6.463,4.51,1.34,1.167,1.218)
  }
  for(let i=0;i<6;i++){
   const a=x-.893+i*.357,b=5.36+.148*sin(i);
   const c=[0x1d8cae,0x1ec3d2,0x74eceb,0x91f9f3,0x25bfd9,0x119ac0][i];
   box(parent,c,a,5.69,2.535,.384,.251,5.861);
   quad(c,[a-.193,5.809,b],[a+.193,5.809,b],[a+.217,-.312,b+2.286],[a-.217,-.312,b+2.286]);
   for(let j=0;j<2;j++)ball(parent,j?seafoam:cream,a,-.276,b+2.168+j*.169,.323,.353,.475);
   const m=group();
   for(let j=0;j<4;j++){
    const u=(j-1.5)*.047;
    box(m,j%2?ivory:seafoam,u,-j*.495,.185*j,.043,.285+rnd()*.729,.075).rotation.x=-.356
   }
   falls.push([moving(m,a,0,b),b,i])
  }
 }
 function pennant(o,x,y,z,c=coral){
  cyl(o,wood,x,y+.571,z,.043,1.48,5);
  box(o,c,x+.313,y+1.06,z,.624,.455,.046);
  box(o,c,x+.805,y+.942,z+.053,.385,.417,.046).rotation.y=-.29;
  ball(o,gold,x,y+1.365,z,.096)
 }
 function littleWindow(o,x,z,sign,colors,blooms){
  const [base,accent,light]=colors;
  box(o,base,x,1.336,z,.957,1.18,.147);
  box(o,blue,x,1.326,z+.09,.81,1,.082);
  box(o,glass,x,1.532,z+.14,.81,.551,.043);
  box(o,seafoam,x,1.756,z+.164,.81,.089,.036);
  box(o,ivory,x,1.337,z+.18,.066,1.034,.073);
  box(o,ivory,x,1.337,z+.18,.824,.066,.073);
  box(o,accent,x,.747,z+.081,1.058,.184,.29);
  box(o,light,x,.794,z+.202,1,.036,.08);
  if(blooms)for(let j=-1;j<=1;j++){
   ball(o,pine,x+j*.305,.89,z+.184,.223,.18,.173);
   low(o,j?coral:warm,x+j*.324,1.033,z+.248,.121,.123,.107)
  }
  else{
   box(o,wood,x+sign*.66,1.52,z+.079,.042,1.06,.047);
   ball(o,coral,x+sign*.66,.869,z+.142,.174,.327,.179);
   cyl(o,cream,x+sign*.66,.87,z+.142,.169,.123,6)
  }
 }
 function striped(o,width,x,y,z,colors,n=10){
  const w=width/n;
  for(let j=0;j<n;j++){
   const a=x+(j-(n-1)/2)*w,c=colors[j%2];
   box(o,c,a,y,z,w+.014,.108,.851).rotation.x=.384;
   box(o,c,a,y-.25,z+.367,w+.009,.247,.139);
   cyl(o,c,a,y-.355,z+.367,.061,.12,6,1,w*.507).rotation.y=pi/2
  }
 }
 function badge(o,x,y,z,r,c){
  cyl(o,c,x,y,z,r,.077,16).rotation.x=pi/2
 }
 function foundation(o,depth,colors,timber,planters){
  const [dark,mid,light]=colors,z=depth/2;
  box(o,timber?0x99544a:0xffe4b4,0,1.254,0,4.56,2.393,depth);
  box(o,dark,0,.293,0,4.725,.427,depth+.106);
  box(o,light,0,.433,0,4.751,.107,depth+.138);
  for(const s of [-1,1]){
   for(const side of [-1,1]){
    box(o,mid,2.15*s,1.297,side*z,.238,2.31,.203);
    box(o,light,2.129*s,1.315,side*z+.094*side,.082,2.12,.061)
   }
   littleWindow(o,s*1.41,z,s,colors,planters);
   const wing=group();o.add(wing);wing.rotation.y=pi*.5*s;
   for(let j=-1;j<=1;j+=2){
    const x=j*depth*.235;
    box(wing,dark,x,1.359,2.282,.876,1.158,.142);
    box(wing,blue,x,1.344,2.366,.676,.947,.093);
    box(wing,glass,x,1.576,2.415,.676,.464,.055);
    box(wing,cream,x,1.369,2.456,.062,.96,.065)
   }
   port(o,1.093*s,1.424,-z,.411,glass)
  }
  for(const a of [-1,1])for(let i=0;i<6;i++)box(o,timber?0x723a3e:0xe6a36d,0,.606+i*.31,a*(z+.004),4.33,.043,.028);
  box(o,0xe9a261,0,1.08,z+.054,1.51,2.082,.154);
  box(o,navy2,0,1.018,z+.151,1.283,1.976,.12);
  for(const a of [-1,1]){
   box(o,mid,a*.283,1.074,z+.213,.509,1.62,.071);
   box(o,glass,a*.283,1.353,z+.264,.409,.847,.063);
   box(o,seafoam,a*.283,1.593,z+.294,.409,.261,.055)
  }
  box(o,warm,0,.838,z+.302,.421,.122,.102);
  box(o,wood,0,.132,z+.159,1.603,.133,.511);box(o,cream,0,.213,z+.135,1.479,.093,.434);
  box(o,dark,0,2.428,0,4.908,.254,depth+.45);box(o,light,0,2.497,0,4.964,.088,depth+.495)
 }
 function tileRoof(o,d,colors,h=1.855){
  const [dark,mid,light]=colors,steps=6;
  for(let j=0;j<steps;j++){
   const w=5.211-j*.393,dep=d+.74-j*(d+.365)/steps,y=2.59+(j+.5)*h/steps;
   box(o,mid,0,y,0,w,h/steps+.004,dep);
   box(o,j%2?light:dark,0,y-.42*h/steps,0,w+.044,.064,dep+.044);
   if(j<4)for(let k=-2;k<=2;k++)box(o,light,k*.753+(j%2?.123:-.126),y,dep*.5,.051,.168,.036)
  }
  box(o,light,0,2.62+h,0,3.354,.123,.987)
 }
 function dome(o){
  const ring=(i,j)=>{
   const a=i*pi/6,b=j*pi/12;
   return [2.29*sin(a)*cos(b),2.749+2.163*sin(b),2.29*cos(a)*cos(b)]
  };
  cyl(o,navy,0,2.637,0,2.36,.175,16);
  for(let j=0;j<6;j++){
   const lo=cos(j*pi/12),hi=cos((j+1)*pi/12);
   const lowY=ring(0,j)[1],highY=ring(0,j+1)[1];
   cyl(o,[0x4d4692,0x5e58ad,0x776dc7,0x8f85d2,0x948ede,0xa5b1fc][j],0,(lowY+highY)/2,0,2.29*lo,highY-lowY,12,hi/lo);
   for(let i=0;i<12;i++)beam(o,i%3?0xa4a5e8:gold,ring(i,j),ring(i,j+1),.074)
  }
  cyl(o,gold,0,4.924,0,.492,.185,10);low(o,warm,0,5.223,0,.198,.322,.198)
 }
 function lantern(o,x,y,z,c){
  box(o,c,x,y,z,.338,.538,.313);
  box(o,warm,x,y,z+.149,.166,.461,.041);
  for(const s of [-1,1])box(o,navy2,x,y+.281*s,z,.384,.08,.381);
  low(o,gold,x,y-.415,z,.068,.169,.065)
 }
 function sign(o,k,y,z){
  const plate=k==='brineMedic'?cream:navy2;
  badge(o,0,y,z,.966,navy2);badge(o,0,y,z+.057,.891,gold);badge(o,0,y,z+.11,.78,plate);
  z+=.201;
  switch(k){
   case 'inn':
    badge(o,-.057,y,z,.558,warm);badge(o,.106,y+.182,z+.048,.439,plate);
    for(let i=0;i<2;i++)box(o,cream,.356,y+.172,z+.116,.306,.059,.036).rotation.z=i*pi*.5;
    break;
   case 'forge':
    cyl(o,gold,0,y-.045,z,.454,.683,10,.563);
    ball(o,gold,0,y+.242,z,.264,.31,.266);cyl(o,warm,0,y-.321,z,.552,.113,10);
    low(o,0xff8d35,0,y-.469,z,.167,.167,.167);
    break;
   case 'brineMedic':
    box(o,coral,0,y,z,1.15,.381,.086);box(o,coral,0,y,z+.005,.381,1.15,.087);
    break;
   case 'brineMart':
    badge(o,0,y+.174,z,.358,gold);badge(o,0,y+.164,z+.046,.242,navy2);
    for(let i=0;i<4;i++)box(o,i%2?gold:0xd28752,0,y+.058-i*.163,z+.104,1.26-.085*i,.158,.085);
    for(let j=-1;j<=1;j++)box(o,cedar,j*.319,y-.226,z+.139,.083,.462,.055);
    break;
   case 'lanternHouse':
    lantern(o,0,y,z+.041,coral);
    box(o,gold,0,y+.413,z+.069,.059,.19,.055);
    for(const d of [-1,1])low(o,warm,d*.429,y+.079*d,z+.126,.079,.195,.077);
    break;
   case 'brineArchive':
    for(const d of [-1,1]){
     box(o,gold,d*.305,y-.047,z,.587,.841,.099).rotation.z=d*.137;
     box(o,cream,d*.305,y+.062,z+.067,.581,.751,.091).rotation.z=d*.137;
     for(let j=-1;j<=1;j++)box(o,0xeab369,d*.301,y+j*.172,z+.134,.358,.052,.043).rotation.z=d*.137
    }
    break;
   case 'boatYard':
    badge(o,0,y+.371,z,.181,ivory);badge(o,0,y+.371,z+.06,.092,plate);
    box(o,ivory,0,y-.109,z,.129,.809,.106);box(o,gold,0,y+.133,z+.043,.725,.115,.122);
    for(const d of [-1,1]){
     beam(o,cream,[0,y-.444,z],[d*.367,y-.317,z],.146);
     beam(o,cream,[d*.367,y-.317,z],[d*.495,y-.071,z],.146);
     low(o,ivory,d*.49,y-.019,z,.156,.199,.169)
    }
  }
 }
 function gable(o,y,z,colors){
  for(let j=0;j<7;j++)box(o,j%2?cream:0xffcd91,0,y+j*.199,z,2.87-j*.379,.212,.277);
  for(const side of [-1,1]){
   beam(o,colors[0],[0,y+1.626,z+.1],[side*1.693,y-.064,z+.1],.185);
   beam(o,gold,[0,y+1.569,z+.238],[side*1.696,y-.119,z+.238],.1)
  }
  box(o,wood,0,y+.618,z+.178,.169,1.386,.086);
  box(o,colors[0],0,y-.026,z+.144,3.297,.144,.32)
 }
 let forge,steam=[];
 for(const [k,,x,door,w,h] of housePlan){
  const n=Math.floor(h/16),depth=n-.535,z=door-(n+1)*.5,front=depth*.5,colors=styles[k];
  const smith=k==='forge',archive=k==='brineArchive',mart=k==='brineMart',loft=k==='lanternHouse',boat=k==='boatYard',upper=loft||k==='inn';
  const horizontal=smith||boat?1.303:1;
  const o=group(),part=group();part.scale.x=horizontal;o.add(part);
  foundation(part,depth,colors,smith,true);
  for(const s of [-1,1]){
   for(const j of [-1,1])box(part,colors[0],s*1.408+j*.508,1.386,front+.143,.126,1.062,.095);
   box(part,wood,s*2.112,1.378,front+.143,.169,2.283,.123);
   box(part,wood,s*2.114,2.199,front+.245,.039,.316,.031);
   lantern(part,s*2.112,1.711,front+.29,loft?0xc33677:coral)
  }
  badge(o,0,1.819,front+.127,.631,wood);badge(o,0,1.819,front+.182,.537,navy2);
  badge(o,0,1.819,front+.228,.396,warm);box(o,wood,0,1.74,front+.297,1.155,.166,.164);
  if(upper){
   tileRoof(part,depth,colors,.586);
   const top=group();o.add(top);top.position.y=1.487;top.scale.set(.928,1,.855);
   box(o,cream,0,3.492,0,4.216,1.296,depth-.394);
   for(const s of [-1,1]){
    const a=s*1.363,b=front-.153;
    box(o,wood,a,3.502,b,.958,.847,.12);box(o,glass,a,3.534,b+.084,.788,.684,.106);
    box(o,ivory,a,3.546,b+.145,.053,.713,.054);
    box(o,colors[0],a,3.089,b+.156,1.057,.097,.262);
    if(loft)lantern(o,s*1.788,3.701,b+.319,s===1?coral:blue)
   }
   tileRoof(top,depth,colors,1.064);gable(o,3.975,front-.006,colors)
  }else if(archive){
   const upper=group();o.add(upper);upper.position.y=1.261;upper.scale.set(.818,.875,.818);
   tileRoof(o,depth,colors,1.081);dome(upper)
  }else{
   tileRoof(part,depth,colors,smith||boat?1.816:1.59);
   if(smith||boat)gable(o,3.376,front+.117,colors)
  }
  if(mart)striped(o,4.802,0,2.436,front+.475,[coral,ivory],12);
  if(boat)pennant(o,0,4.475,0);
  if(upper||mart){
   const chimney=upper?5.114:4.285;
   box(o,cedar,1.285,chimney-.269,.459,.62,1.277,.639);box(o,cream,1.285,chimney+.38,.459,.789,.186,.768)
  }
  if(smith)for(const side of [-1,1]){
   const a=side*1.897;
   box(o,0x9f4936,a,4.706,.189,.904,2.19,.848);
   for(let i=0;i<5;i++)box(o,wood,a,4.185+i*.303,.193,.914,.058,.886);
   box(o,0x43506a,a,5.917,.176,1.129,.362,1.114);box(o,0x76879c,a,6.105,.176,1.136,.097,1.12);
   for(let i=0;i<3;i++){
    const puff=group();
    ball(puff,i%2?0xe2d6bd:0x99b1bd,0,0,0,.387,.361,.403);
    steam.push([moving(puff,x+a,6.271,z+.175),i/3+(side>0?.17:0),x+a])
   }
  }
  sign(o,k,upper?3.626:smith||boat?3.608:3.445,front+.612);
  const mesh=submit(o,x,z,5.22*horizontal,depth+.93,smith?6.198:upper||archive||boat?5.86:4.758);
  if(smith)forge=mesh
 }
 // Strings of folded festival lanterns and covered vendor carts.
 for(const [a,b,z] of [[8,13,22],[20,25,18],[48,54,21],[59,66,27]]){
  const n=b-a;
  for(const x of [a,b]){
   box(parent,wood,x,1.783,z,.149,3.446,.149);box(parent,gold,x,3.458,z,.254,.229,.254)
  }
  const p=t=>[a+t,3.391-.562*sin(t*pi/n),z];
  for(let j=0;j<n;j++){
   beam(parent,navy2,p(j),p(j+1),.04);
   const [x,h]=p(j+.5);lantern(parent,x,h-.316,z,[coral,gold,aqua][j%3])
  }
 }
 for(const [x,z,c] of [[18,27.5,coral],[23,22.5,blue],[55,25.5,gold],[68,23.5,0xe74578]]){
  const o=group();
  for(const s of [-1,1]){
   box(o,wood,s*1.036,1.342,0,.142,1.96,.142);
   badge(o,s*1.036,.419,.47,.41,navy);badge(o,s*1.036,.419,.53,.307,cedar);badge(o,s*1.036,.419,.581,.123,gold)
  }
  box(o,cedar,0,.71,0,2.407,.483,1.09);box(o,wood,0,.964,0,2.639,.196,1.181);
  for(let j=-3;j<=3;j++)ball(o,j%2?gold:coral,j*.333,1.196,0,.194,.174,.193);
  for(const s of [-1,1]){
   const side=group();side.rotation.y=s===1?0:pi;o.add(side);
   striped(side,2.991,0,2.216,.356,[cream,c],7)
  }
  submit(o,x,z,3.026,1.657,2.459)
 }
 // Low garden beds across the upper lanes.
 for(const [x,z,n] of gardens){
  const a=x+(n-1)/2;
  box(parent,wood,a,.261,z,n-.05,.398,.746);box(parent,0xc9815b,a,.427,z,n,.161,.822);
  for(let j=0;j<n;j++){
   box(parent,0x72aa4f,x+j,.592,z,.989,.263,.677);
   for(const s of [-1,1])low(parent,pick([gold,0xff6774,cream,0xb45abc]),x+j+s*.199,.818,z+s*.067,.141,.173,.156)
  }
 }
 for(const [x,z] of casks){
  cyl(parent,cedar,x,.546,z,.381,.974,8);
  for(const y of [.232,.859])cyl(parent,navy,x,y,z,.409,.116,8);
  cyl(parent,0xffc363,x,1.05,z,.348,.084,8);
  box(parent,wood,x,1.097,z,.527,.044,.073)
 }
 for(const [x,z] of cypress){
  const o=group(),h=2.641+rnd()*.754;
  ellipse(0x6a9f51,x,.069,z,.489,.303);
  box(o,wood,0,.572,0,.237,1.11,.257);
  cyl(o,0x166858,0,.901,0,.382,.605,7,1.68);
  cyl(o,0x288a59,0,h*.556,0,.663,h*.42,7,.728);
  cyl(o,0x52ac64,0,h*.824,0,.571,h*.565,7,.065);
  { const tree=submit(o,x,z,1.32,1.32,h*1.14);if(tree)tree.userData.breeze=true }
 }
 for(const [list,fruit] of [[leafy,false],[orange,true]])for(const [x,z] of list){
  const o=group(),h=2.167+rnd()*.488;
  ellipse(0x76ae57,x,.069,z,.473,.339);
  cyl(o,wood,0,.884,0,.16,1.741,6,.79);
  const colors=fruit?[0x0a7657,0x25985a,0x79bd40]:pick([[0x267653,0x4ca151,0x87cf49],[0x11655d,0x289868,0x50bb58]]);
  ball(o,colors[0],0,h-.571,0,.947,.596,.904);
  for(let i=0;i<3;i++){
   const a=i*pi/1.5,u=sin(a),v=cos(a);
   ball(o,colors[1],u*.381,h-.215,v*.363,.611,.711,.579);
   if(fruit){
    low(o,0xff8a1c,u*.894,h-.355,v*.89,.183,.188,.186);
    low(o,gold,u*.565,h+.196,v*.597,.145,.174,.151)
   }
  }
  ball(o,colors[2],0,h+.257,0,.628,.62,.657);
  if(!fruit)for(let j=-1;j<=1;j++)low(o,pick([coral,cream,gold]),j*.263,.286,.31,.086,.163,.115);
  { const tree=submit(o,x,z,1.945,1.923,h+.922);if(tree)tree.userData.breeze=true }
 }
 // Westbound brass direction board at the landward end of the pier.
 box(parent,wood,5,.736,23,.155,1.421,.149);box(parent,wood,5,1.365,23,1.411,.759,.183);
 box(parent,gold,5,1.701,23,1.496,.093,.222);box(parent,cream,5.086,1.378,23.104,.734,.129,.062);
 for(const s of [-1,1])box(parent,cream,4.717,1.378+s*.116,23.113,.416,.118,.065).rotation.z=s*.784;
 for(const [x,z] of lamps){
  const o=group();
  box(o,navy,0,.831,0,.111,1.62,.111);
  for(const [y,c,w,h] of [[.351,wood,.221,.572],[.624,gold,.248,.08],[1.638,teal,.39,.091],[1.898,0xffdf72,.345,.46],[2.174,navy,.492,.114]])box(o,c,0,y,0,w,h,w);
  cyl(o,teal,0,2.307,0,.324,.273,4,.134);low(o,gold,0,2.494,0,.074,.128,.074);
  submit(o,x,z,.564,.564,2.611)
 }
 // The channel is framed by basalt bluffs. Keep the navigable water clear.
 for(let i=0;i<24;i++){
  const a=i*pi/12,x=39+cos(a)*(59+rnd()*8),z=29+sin(a)*(42+rnd()*8),h=3+rnd()*7;
  if((x<1||x>68)&&Math.abs(z-31)<28)continue;
  cyl(parent,0x6c9d97,x,h*.29-1,z,h*.89,h*.86,7,.56);
  cyl(parent,i%2?0x87ba6b:0x7eaf75,x,h*.74-1,z,h*.57,h*.41,7,.31);
  if(i%2===0)for(let j=-1;j<=1;j++)ball(parent,0xfafff9,x*.85+j*2.83,h+4+cos(a),z*.85,3.88,1.53+(j===0?1:0),2.35)
 }
 const skiffs=[];
 for(const [u,v,c] of boats){
  const o=group();
  cyl(o,wood,0,.121,0,1.076,.316,8,1.172,.432);
  cyl(o,c,0,.311,0,1.327,.085,8,1,.543);
  cyl(o,cream,0,.385,0,1.352,.061,8,1,.561);
  cyl(o,0x9f5b3b,0,.433,0,1.203,.068,8,1,.441);
  for(const s of [-1,1]){
   box(o,0xe5ab62,s*.491,.486,0,.223,.116,.86);
   beam(o,warm,[-.761,.571,s*.771],[.422,.612,-s*.437],.064)
  }
  const m=moving(o,u/16-.5,-.46,v/16-.5);
  m.rotation.y=rnd()*.685-.416;skiffs.push(m)
 }
 const fish=[],gulls=[];
 for(const [x,z,w] of [[29.5,16,1.3],[29.5,29,1.2],[45.5,16,1.2],[45.5,25.5,1.3],[45.5,32,1.2],[7,36,3.5],[17,44,3.96],[34,41,3.09],[58,43,3.2],[72,31,2.83]]){
  const o=group(),r=w*.427;
  for(let j=-1;j<=1;j++){
   low(o,j?navy:0xff8352,j*.259,0,r+j*.166,.175,.044,.079);
   low(o,blue,j*.259-.167,0,r+j*.166,.089,.047,.122)
  }
  fish.push(moving(o,x,-.411,z))
 }
 for(let i=0;i<8;i++){
  const o=group();
  for(const s of [-1,1]){
   beam(o,ivory,[0,0,0],[0,.154,.306*s],.081);beam(o,cream,[0,.154,.306*s],[0,.049,.61*s],.064);
   beam(o,navy,[0,.049,.61*s],[0,.01,.711*s],.058)
  }
  low(o,cream,0,.024,0,.278,.116,.123);low(o,gold,.221,.032,0,.106,.054,.063);
  gulls.push(moving(o,i*10,4,[10,21,15,25,32,40,12,28][i]))
 }
 for(const [c,p] of panels){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  parent.add(new T.Mesh(g,mat(c)))
 }
 return function update(t,rang,progress,filmSeconds=-1){
  for(const [m,b,i] of falls){
   const d=((t*1.174+i*.367)%1)*8.25-.17;
   m.position.y=5.781-d;m.position.z=b+.374*d+.086;
   m.visible=d>=0&&d<6.087
  }
  for(const [m,offset,x] of steam){
   const v=(t*.434+offset)%1;
   m.position.y=6.141+2.269*v;m.position.x=x+v*v*.892;
   m.scale.setScalar(.213+1.14*sin(v*pi));m.visible=forge?.visible!==false
  }
  for(let i=0;i<skiffs.length;i++){
   const m=skiffs[i];m.position.y=-.45+.062*sin(i+1.357*t);m.rotation.x=.092*cos(t+i)
  }
  for(let i=0;i<fish.length;i++)fish[i].rotation.y=t*.744+i*.746;
  for(let i=0;i<gulls.length;i++){
   const m=gulls[i];m.position.x=(t*1.443+i*10.521)%86-4;
   m.position.y=3.147+i*.362+.293*sin(t/.84+i);m.rotation.z=.089*sin(t/.18+i)
  }
 }
}
})(window.THREE);
;

// coastal-actors.js
// Coastal quest scenery. Grid position and state always come from the chart.
window.Coastal3=(()=>{
'use strict';
const T=window.THREE,{PI,sin,cos,min,max}=Math, group=()=>new T.Group();
const navy=0x173351,iron=0x34465e,teal=0x0f9298,mint=0x48f9cc,aqua=0x99edfa,water=0x2696c7,red=0xd94443,orange=0xf87837,cream=0xfff3cf,white=0xf9ffff,gold=0xf6ac35,lemon=0xffeb8a,wood=0x703a2c,plank=0xc47442,dusk=0x64599a;
const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),stone=new T.IcosahedronGeometry(1,0),mats=new Map(),cyls=new Map();
function put(g,geo,c,x,y,z,w=1,h=w,d=w){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
 const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
const box=(g,c,...a)=>put(g,cube,c,...a),rock=(g,c,...a)=>put(g,stone,c,...a),jewel=(g,c,...a)=>put(g,gem,c,...a);
function tube(g,c,x,y,z,r,h,k=1,n=12){
 const key=k+':'+n;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(k,1,1,n));
 return put(g,cyls.get(key),c,x,y,z,r,h,r)
}
function spar(g,c,a,b,r){
 const p=new T.Vector3(...a),q=new T.Vector3(...b);
 const m=tube(g,c,...p.clone().lerp(q,.5).toArray(),r,q.distanceTo(p),1,6);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());return m
}
function face(g,c,a,b,d,e){
 const arr=e?[...a,...b,...d,...a,...d,...e]:[...a,...b,...d];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();put(g,geo,c,0,0,0)
}
function ring(g,c,x,y,z,r,a=.05){
 return put(g,new T.TorusGeometry(r,a,5,24),c,x,y,z)
}
function boat(sail=false,col=red){
 const g=group(),side=[[-3.7,.11,.58],[-3.28,1.13,.25],[-2,1.36,.06],[1.69,1.36,.06],[3.14,.94,.19],[4.37,.016,.59]];
 const bands=[[0,-.33,navy],[.61,.31,col],[.69,.407,gold],[.91,.647,col],[1,.78,cream]];
 for(let i=1;i<side.length;i++){
  const edge=(k,n,s)=>[side[k][0]*(.91+.09*bands[n][0]),bands[n][1]+side[k][2]*bands[n][0],side[k][1]*(.52+.48*bands[n][0])*s];
  for(const s of [-1,1])for(let j=1;j<bands.length;j++){
   let row=[edge(i-1,j-1,s),edge(i,j-1,s),edge(i,j,s),edge(i-1,j,s)];
   if(s<0)row.reverse();face(g,bands[j][2],...row)
  }
  face(g,plank,edge(i-1,4,1),edge(i,4,1),edge(i,4,-1),edge(i-1,4,-1));
  for(const s of [-1,1]){
   const p=edge(i-1,4,s),q=edge(i,4,s);
   spar(g,navy,p,q,.062);
   if(!sail){
    const above=([x,y,z])=>[x,y+.51,z];
    spar(g,navy,p,above(p),.033);spar(g,white,above(p),above(q),.038);
    if(i===3)for(const k of [-1,0,1])spar(g,navy,[k,.84,1.33*s],[k,1.33,1.33*s],.031)
   }
  }
 }
 for(let i=-2;i<=2;i++)for(const s of [-1,1]){
  tube(g,navy,i,.57,1.216*s,.103,.05,1,8).rotation.x=PI/2;
  tube(g,aqua,i,.57,1.247*s,.074,.03,1,8).rotation.x=PI/2
 }
 if(sail){
  for(const [x,h,w] of [[-1.74,4.08,1.96],[.81,5.15,2.57]]){
   tube(g,wood,x,1+h*.5,0,.068,h,.58);
   face(g,col,[x,1+h,0],[x,1.41+h,0],[x-1.21,h+1.228,0]);
   const p=[x-.08,h+.76,0],q=[x-.08,1.53,0],c=[x-w,1.61,0],r=[x-.68*w,h+.54,0];
   const v=[x-.48*w,.5*h+1.17,.495];
   for(const [a,b] of [[p,r],[r,c],[c,q],[q,p]])face(g,cream,a,b,v);
   spar(g,wood,c,q,.047);
   face(g,col,[x-.1,1.58,.033],[x-w+.035,1.66,.03],[x-w+.068,1.92,.105],[x-.1,1.85,.087]);
   jewel(g,col,x-.45*w,h*.48+1.26,.52,.377,.45,.073)
  }
  face(g,white,[.98,5.44,0],[3.6,1.69,0],[1.01,1.63,.23]);
  return g
 }
 box(g,cream,-.68,1.54,0,3.2,1.41,2.21);box(g,teal,-.68,1.29,0,3.227,.39,2.226);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=-1.86+i*.78;
   box(g,navy,x,1.891,s*1.11,.607,.54,.08);box(g,water,x,1.897,s*1.153,.529,.435,.024);
   box(g,aqua,x-.105,1.971,s*1.17,.07,.31,.014).rotation.z=-.48
  }
  box(g,navy,.938,1.879,s*.5,.056,.624,.76);
  box(g,water,.974,1.879,s*.5,.03,.517,.671);
  for(const x of [-2.43,1.057]){
   const z=s*1.396;ring(g,red,x,1.006,z,.258,.084);
   for(const a of [0,1,2,3])box(g,white,x+.26*sin(a*1.57),1.006+.26*cos(a*1.57),z,.179,.192,.179)
  }
 }
 box(g,navy,-.68,2.265,0,3.56,.148,2.53);box(g,red,-.68,2.371,0,3.433,.1,2.401);
 for(const [y,c,h,r] of [[2.54,iron,.24,.425],[2.98,cream,.655,.32],[3.16,red,.18,.324],[3.38,navy,.168,.368]])tube(g,c,-1.71,y,0,r,h);
 tube(g,wood,.205,3.02,0,.053,1.31);rock(g,lemon,.205,3.763,0,.107);
 face(g,teal,[.21,3.66,0],[.21,3.205,0],[-.798,3.5,0]);
 tube(g,gold,-.455,2.51,0,.233,.162);rock(g,lemon,-.455,2.703,0,.169,.23,.169);
 return g
}
function crossing({batch,sea,makeHero}){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.12,112),hull=group(),swell=sea.clone(),land=group();
 const sun=new T.DirectionalLight(0xffecd7,2.1);sun.position.set(-6,7,4);
 s.background=new T.Color(0xaedff6);s.fog=new T.FogExp2(0xb4e4f8,.029);s.add(sun,new T.HemisphereLight(0xfffeff,0xffd6c4,1.77),swell,hull);
 const steamer=batch(boat()),sloop=batch(boat(true,teal));
 hull.add(steamer,sloop);swell.position.set(0,0,0);
 let avatar,lastHero;
 const foam=[],smoke=[];
 for(let i=0;i<39;i++){
  const x=sin(i*5.23)*31,z=-14-i%5*5,k=2.24+(i%7)*.62;
  tube(land,0x5e8092,x,1,z,k,k*1.44,.51,7);
  tube(land,0x69ad74,x,k*.73+1.34,z,k*.64,k*.82,.14,6);
  rock(land,white,x,9+i%5,-21-i%6,4+i%3,1.23,2.9)
 }
 for(let n=0;n<7;n++)tube(land,n===6?navy:n%2?red:white,9,4.89+n*.62,-18,n===6?1.2:1.03-n*.045,.64,.94);
 tube(land,lemon,9,9.34,-18,.71,1.14);tube(land,red,9,10.2,-18,1.1,.69,.05);
 s.add(batch(land));
 for(let j=0;j<53;j++)foam.push(rock(s,j%2?0xa5f9fa:0xffffff,0,.04,0,1,.043,.177));
 for(let j=0;j<6;j++)smoke.push(rock(s,0xfafeff,0,0,0,.3));
 return (renderer,U,V,u,look,west,coral)=>{
  sloop.visible=!!coral;steamer.visible=!sloop.visible;
  if(lastHero!==look){
   if(avatar)hull.remove(avatar);avatar=makeHero(look);avatar.scale.setScalar(.795);avatar.position.set(2.02,.92,.42);avatar.rotation.y=-2.06;hull.add(avatar);lastHero=look
  }
  const t=3.4*u,x=-8+u*16;
  hull.position.set(x,.098+.087*sin(t*3.9),0);hull.rotation.x=.043*sin(3*t);hull.rotation.z=.038*cos(t*4);
  avatar.userData.animate?.(t,0,0,0);swell.material.uniforms.sec.value=t;
  foam.forEach((m,j)=>{
   const f=(t*.85+j*.2729)%1;
   m.position.set(x+3.21-12*f,.044+sin(f*8+j)*.047,(j%2?-1:1)*(1.14+f*(1.9+sin(j)*.92)+sin(j*22)*.258));
   m.scale.set(.17+.67*(1-f),.08*(1-f)+.012,.194-.126*f)
  });
  smoke.forEach((m,i)=>{m.visible=!coral;const f=(t*.72+i/6)%1;m.position.set(x-1.69-2.45*f,3.49+1.74*f+.15*sin(t*3),.13*cos(i));m.scale.setScalar(.14+.233*sin(PI*f))});
  cam.aspect=U/V;cam.updateProjectionMatrix();
  const length=max(8.4,10.7/max(.38,cam.aspect+.28))*(coral?1.14:1),ang=(1-u)*1.06-.27;
  cam.position.set(x+length*sin(ang),3.74+length*.165,length*cos(ang)*(west?-1:1));cam.lookAt(x+.15,coral?2.53:1.44,0);
  renderer.render(s,cam)
 }
}
function scenery(id,base,{batch,dynamic,landmark}){
 const tick=[];
 const bake=(g,x,y,z)=>{const a=batch(g);a.position.set(x,y,z);dynamic.add(a);return a};
 const coast=id==='coast';
 const signX=coast?78:4,signZ=coast?24:23;
 box(base,wood,signX,.834,signZ,.16,1.45,.163);
 box(base,navy,signX,1.42,signZ,1.31,.62,.201);
 for(const s of [-1,1]){
  box(base,teal,signX,1.42,signZ+s*.107,1.22,.521,.037);
  box(base,white,signX,1.42,signZ+s*.137,.779,.118,.03);
  for(const j of [-1,1])box(base,lemon,signX+(coast?.287:-.287),1.42+.123*j,signZ+s*.141,.447,.104,.026).rotation.z=j*(coast?-.76:.76)
 }
 for(const {x,y:z,n,color} of coast?tidal.shells:brine.floats){
  const g=group(),shine=group(),tint=new T.Color(color).getHex();
  if(coast){
   for(let j=-3;j<=3;j++){
    const a=.326*j;
    rock(g,j%2?cream:tint,sin(a)*.208,.215+cos(a)*.227,0,.093,.255,.16).rotation.z=-a
   }
   rock(g,lemon,0,.195,.082,.173,.11,.083);
   jewel(g,tint,0,.231,.176,.104,.121,.063)
  }else{
   rock(g,tint,0,.392,0,.329,.337,.327);tube(g,wood,0,.735,0,.09,.146);
   ring(g,cream,0,.391,0,.324,.024);ring(g,gold,0,.391,0,.324,.028).rotation.y=PI/2;
   ring(g,cream,0,.399,0,.324,.021).rotation.x=PI/2
  }
  jewel(shine,lemon,0,0,0,.092,.262,.091);jewel(shine,white,0,0,0,.225,.066,.056);
  const item=bake(g,x,0,z),spark=bake(shine,x,1.12,z);
  tick.push((t,p,film,cam)=>{
   item.visible=spark.visible=!p.found.includes(n);
   if(item.visible){item.rotation.y=t*1.6+n;spark.position.y=1.14+.128*sin(t*3.5+n);spark.quaternion.copy(cam.quaternion)}
  })
 }
 if(coast){
  for(const {x,y:z,n} of tidal.buoys){
   for(const [r,h,y,c,k] of [[.41,.151,.141,navy,1],[.317,.682,.521,red,.71],[.303,.148,.512,cream,.96],[.301,.105,.89,navy,1],[.284,.183,1.319,iron,.26]])tube(base,c,x,y,z,r,h,k);
   const lit=rock(dynamic,mint,x,1.118,z,.192,.26,.193),off=rock(dynamic,red,x,1.118,z,.192,.26,.193);
   tick.push((t,p)=>{lit.visible=p.lit.includes(n);off.visible=!lit.visible;off.scale.y=p.watch===1?.221+sin(t*4+n)*.05:.155})
  }
  const kite=group();
  for(const s of [-1,1]){
   face(kite,s<0?red:gold,[0,.61,0],[s*.447,.081,.082],[0,0,0]);
   face(kite,s<0?cream:red,[0,-.698,0],[0,0,0],[s*.447,.081,.082]);
   spar(kite,red,[0,-.594,0],[s*.263,-1.01,.043],.034)
  }
  spar(kite,wood,[0,-.69,0],[0,.61,0],.025);
  const fly=bake(kite,29,1.14,12),string=box(dynamic,cream,0,0,0,.012,2.8,.012);
  tick.push((t,p,film,cam)=>{
   fly.visible=p.kite===1||p.kite===3;string.visible=p.kite===3;
   if(!fly.visible)return;
   if(p.kite===3){
    const a=quay.pose(tidal.walkers[0]),x=(a.x-8)/16,z=(a.y-12)/16;
    fly.position.set(x,4.484+.2*sin(t*2),z);string.position.set(x,2.708,z)
   }else fly.position.set(tidal.kite.x,1.35+.114*sin(t*3),tidal.kite.y);
   fly.quaternion.copy(cam.quaternion);fly.rotateZ(.26*sin(2*t))
  });
  const beam=new T.Mesh(new T.CylinderGeometry(1.92,.076,1,10,1,true),new T.MeshBasicMaterial({color:0xb67cff,transparent:true,opacity:.194,depthWrite:false,side:T.DoubleSide}));
  dynamic.add(beam);
  const a=new T.Vector3(65,8.15,14.1),b=new T.Vector3(),d=new T.Vector3(),yaxis=new T.Vector3(0,1,0);
  tick.push((t,p)=>{
   const bad=tidal.storm();
   b.set(bad?75:80,-.19,bad?22.7+.3*sin(2*t):10.3+sin(t*.912)*7.6);
   beam.material.color.setHex(bad?0xc269ff:0xffeb94);beam.material.opacity=bad?.225:.124;
   beam.position.lerpVectors(a,b,.5);beam.scale.y=d.subVectors(b,a).length();beam.quaternion.setFromUnitVectors(yaxis,d.normalize())
  })
 }else cove(base,dynamic,bake,tick,landmark);
 return (t,film,cam)=>{const p=coast?progress.field.tide:progress.field.brine;for(const f of tick)f(t,p,film,cam)}
}
function cove(base,dynamic,bake,tick,landmark){
 // The brass bell swings about its headstock and the three mosaics reflect the chimes.
 const tower=group(),bell=group(),lamps=[];
 for(const [y,w,d,h,c] of [[.16,6.56,7.47,.29,iron],[.361,6.1,7.21,.213,cream],[.527,5.98,7,.15,teal],[.64,5.79,6.88,.12,navy]]){
  box(tower,c,0,y,0,w,h,d)
 }
 for(const s of [-1,1])for(const j of [-1,1]){
  const x=s*2.117,z=j*2.215;
  tube(tower,navy,x,3.68,z,.361,6.17,.83,8);
  for(let i=0;i<6;i++)tube(tower,i%2?gold:cream,x,[.857,1.118,1.5,5.982,6.198,6.385][i],z,[.627,.54,.428,.422,.487,.6][i],i===0?.3:.147,1,8);
  spar(tower,teal,[x,5.234,z],[s*.783,6.408,z],.185);
  spar(tower,teal,[x,5.234,z],[x,6.408,j*.886],.185);
  box(tower,red,x,4.675,z+j*.394,.481,1.96,.093);
  jewel(tower,lemon,x,4.65,z+j*.459,.204,.39,.049)
 }
 for(const [y,w,h,c] of [[6.59,5.61,.37,wood],[6.844,6.4,.18,gold],[7.048,6.588,.297,navy]])box(tower,c,0,y,0,w,h,w);
 for(let n=0;n<6;n++){
  const b=3.59-n*.49,t=b-.56,y=7.16+n*.37;
  for(const s of [-1,1]){
   face(tower,n%2?teal:0x24788a,[-b,y,s*b],[b,y,s*b],[t,y+.43,s*t],[-t,y+.43,s*t]);
   face(tower,n%2?0x116071:0x21587a,[s*b,y,-b],[s*b,y,b],[s*t,y+.43,t],[s*t,y+.43,-t]);
   for(const j of [-1,1])spar(tower,gold,[s*b,y,j*b],[s*t,y+.444,j*t],.071)
  }
 }
 tube(tower,navy,0,9.49,0,.857,.292,.89,8);jewel(tower,gold,0,10.134,0,.558,.755,.558);
 for(let j=-1;j<=1;j++){
  const x=j*1.28;
  box(tower,iron,x,1.06,3.383,1.09,1.125,.232);
  ring(tower,gold,x,1.186,3.544,.389,.052);
  lamps.push(jewel(dynamic,[gold,aqua,0xff8aa5][j+1],37+x,1.184,23.21,.311,.372,.111))
 }
 landmark(tower,37,19.592,6.715,7.758,11);
 // Axle local space: the lip and clapper remain on the same moving pivot.
 for(const [y,b,h,k,c] of [[-.31,.32,.592,1,iron],[-.709,.858,.31,.59,gold],[-1.45,1.11,1.252,.77,0xd88631],[-2.27,1.35,.497,.818,gold],[-2.57,1.448,.168,.936,wood],[-2.71,1.562,.202,.938,lemon],[-2.895,1.566,.161,1,gold],[-2.982,1.39,.051,1,navy],[-3.143,.093,.48,1.1,wood]]){
  tube(bell,c,0,y,0,b,h,k,28)
 }
 rock(bell,gold,0,-3.417,0,.279);tube(bell,wood,0,-.241,0,.129,4.507).rotation.z=PI/2;
 ring(bell,lemon,0,-1.56,1.029,.336,.047);
 for(let n=0;n<10;n++)jewel(bell,cream,.482*sin(.2*PI*n),-1.56+.48*cos(.2*PI*n),1.038,.069,.117,.047).rotation.z=-n*.2*PI;
 const hanging=bake(bell,37,6.37,20.392);
 const arches=[gold,aqua,0xff86a4];
 for(const {x,y:z,n} of brine.posts){
  for(const [c,y,r,h,k] of [[iron,.221,.448,.322,.95],[gold,.417,.371,.116,1],[wood,.959,.141,1.093,1],[teal,1.547,.237,.241,.67],[gold,1.723,.363,.139,.74]]){
   tube(base,c,x,y,z,r,h,k,8)
  }
  for(const s of [-1,1]){
   tube(base,gold,x+s*.247,1.496,z,.057,.518,.857,6);
   rock(base,cream,x+s*.247,1.195,z,.072)
  }
  const gem=jewel(dynamic,arches[n],x,2.1,z,.182,.329,.182);
  const chime=ring(dynamic,mint,x,2.109,z,.417,.044);
  tick.push((t,p,f,cam)=>{chime.visible=p.lit.includes(n);chime.quaternion.copy(cam.quaternion);gem.rotation.y=t*1.71;gem.position.y=2.126+.075*sin(t*3+n)})
 }
 for(const {x,y:z,n} of brine.lamps){
  tube(base,iron,x,.841,z,.106,1.594);tube(base,gold,x,1.49,z,.326,.133);tube(base,teal,x,2.16,z,.418,.3,.267,6);
  const on=tube(dynamic,lemon,x,1.79,z,.232,.489,1,6),off=tube(dynamic,iron,x,1.79,z,.232,.489,1,6);
  tick.push((t,p)=>{on.visible=p.lights.includes(n);off.visible=!on.visible})
 }
 const paper=group();
 box(paper,wood,0,.797,0,.157,1.55,.198);
 box(paper,wood,0,1.32,0,.926,.921,.128);
 for(const s of [-1,1]){
  box(paper,cream,0,1.32,s*.074,.821,.812,.067);
  for(let j=0;j<3;j++)box(paper,plank,0,1.45-j*.153,s*.114,.566-j*.067,.038,.018);
  rock(paper,red,0,1.646,s*.129,.073)
 }
 const note=bake(paper,48,0,39),ships=[];
 for(const [col,scale] of [[teal,1],[red,.61],[orange,.68]]){
  const m=bake(boat(true,col),0,-.46,0);m.scale.setScalar(scale);ships.push(m)
 }
 const small=bake(boat(true,red),38,-.43,41);small.scale.setScalar(.21);
 const pulse=[];
 for(let j=0;j<4;j++)pulse.push(ring(dynamic,j===3?mint:lemon,37,1.8,20,.601,.021));
 tick.push((t,p,f)=>{
  note.visible=!progress.rang;
  lamps.forEach((a,i)=>a.visible=p.lit.includes(i));
  small.visible=p.keel===3;small.position.x=38+sin(.762*t);small.position.y=-.412+sin(t*2.3)*.03;
  hanging.rotation.z=0;
  for(const [i,at] of [.485,1.785,3.085,6.61].entries()){
   const a=f-at;
   if(f>=0&&i<3&&a>-.241&&a<1.061)hanging.rotation.z=.395*sin((a+.24)*PI*2/1.3);
   const ring=pulse[i];ring.visible=f>=0&&a>=0&&a<1.548;
   if(ring.visible){
    ring.scale.setScalar(.957+a*(i===3?5:2.96));ring.rotation.x=PI*.5;
    if(i===3)ring.position.set(41,-.31,45.7);else ring.position.set(37,4.2-a*.94,20.592)
   }
  }
  ships.forEach((s,i)=>{
   s.visible=progress.rang;
   const r=f<0?1:min(1,max(0,(f-3.18-.29*i)/3.075)),q=1-r*r*(3-2*r);
   s.position.set([41,33,55][i]+[7,-3,4][i]*q,-.438+.066*sin(t*1.65+i),[45.75,47.13,47.333][i]+18*q);
   s.rotation.y=q*.823;s.rotation.x=.046*cos(t*1.47+i);s.rotation.z=.026*sin(t*2.07+i)
  })
 })
 return hanging
}
return {scenery,crossing,boat}
})();
;

// steps-land3.js
// Coral Steps • all terrain and architecture use the original Route 02 tile centres.
// The chart owns collisions. This module adds only scenery and ambient motion.
(function(T){
'use strict';
window.makeStepsLand3=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,navy=0x213c56,blue=0x278cad,glass=0x5bd2db,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,coral=0xe85342,wood=0x804737,cedar=0xb96d43,pine=0x287f58;
 let seed=2793601;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, beach edges, grass and bunting.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }
 function submit(o,x,z,w,d,h){
  return helper.landmark(o,x,z,w,d,h)
 }
 const {world,dynamic}=helper,group=()=>new T.Group();
 function moving(o,x,y,z){
  const m=helper.batch?helper.batch(o):o;
  m.position.set(x,y,z);dynamic.add(m);return m
 }
 const teal=0x0c7e89,pearl=0xfff8da,amber=0xffd05d,navy2=0x25304f,copper=0xae583e,pink=0xf85278,seafoam=0xaef7ec;
 const banks=[
  // Mooring, twin pillars and the shell beds.
  [10.2,29,6.1,6],[9.5,21,5,9.6],[10.5,14,5.6,4.5],[9,34,5.2,5.7],[8.8,41,6.2,6.3],
  // The court sits on a spur of the high island, split by the upper ravine.
  [25.8,29,5.4,5.5],[29.3,23,6.2,7.8],[29,14,6.8,5.8],[38,13,7.4,5],[42,20,5.6,8],
  [38,24,9.5,6.3],[43,24,5.6,4.7],[26.3,36,4.2,8.1],[26.6,43,6,4.7],[35,38,8.9,5.4],
  [42.2,34,6,7.4],[36,29,4.2,8],
  // The two shrines and the last pass across the reef.
  [58.1,15,5.6,6.1],[58.8,21.6,4.7,7.4],[56.8,25,5.3,4.5],[59.8,29,5.1,6],
  [59,35,4.3,5],[58.7,41.3,5.8,5.7],[73.4,15,6.5,6.5],[74,23,5,9.4],[73.9,30,6.1,6.7],
  [74,36.4,5.1,6.7],[74.2,42.2,5.4,4.4],[88,28.2,4.7,6.9],[88,36.3,3.9,7.6],[88.7,43,5.3,4.6]
 ],pools=[[9.6,20.2,1.45,2.8],[9,38.3,1.6,2],[32.98,19.5,2,2.85],[34.7,30.9,2.6,2.3],
  [41.8,33.4,2.1,2.15],[58.4,19.3,1.51,2.4],[74,23.7,1.84,2.74],[74.2,36.1,1.27,1.85]];
 const rocks=[[2,15],[16,8],[17.9,20.2],[18.2,40],[3,48],[13,50],[21,11],[21,22],[33,5],[38,6],[48.6,11],[50.2,17],
  [50.5,34],[48.3,42],[41,48],[36,46],[30,51],[20,45],[63.7,8],[67.4,16],[66.7,38],[68,49],[78,49],
  [81.4,42.1],[82.1,18],[85,10],[91,16],[94,35],[92,51],[55,50],[10,6],[52,7],[72,5],[22,35],[2,23]];

 const palms=[[6,26,-1],[9,24,1],[14,17,1],[5,15,1],[5,36,-1],[13,37,1],[11,44,1],
  [24,21,-1],[27,16,-1],[31,21,1],[23,27,-1],[27,34,1],[23,42,1],[39,39,-1],[42,37,1],[45,29,1],
  [45,20,1],[38,16,-1],[54,17,-1],[61,15,1],[55,28,-1],[59,35,1],[69,28,-1],[76,17,1],[79,15,1],
  [73,34,1],[71,40,-1],[78,40,1],[88,27,-1],[85,42,-1],[92,45,1]];
 const plants=[
  [6,23],[10,25],[11,25],[14,20],[14,19],[5,17],[5,27],[15,28,24],[8,28,19],
  [6,32,19],[8,34],[10,35,18],[13,34],[4,41,26],[13,42,24],[6,45,17],
  [21,28],[24,25],[27,25],[27,23],[27,21],[27,19],[24,18,27],[25,12,24],[32,11],[31,16,17],
  [35,12,22],[36,11],[38,10],[44,13,22],[45,16,29],[45,18],[46,21,18],[43,21],[35,21,25],[32,23],
  [23,33,25],[27,32],[28,34,28],[27,36],[23,38,23],[26,40,18],[30,44,22],[32,40,23],[31,36],[33,36],
  [36,35],[37,35],[37,27,23],[40,28,23],[44,28],[39,30],[46,30,22],[46,34,20],[46,36,21],[42,40,21],
  [54,14,24],[60,14,21],[63,17,24],[57,16],[57,22],[59,22,18],[56,27,18],[59,31,17],[62,33,26],
  [56,32,18],[58,36,27],[57,37],[55,37,20],[55,42,21],[60,45,18],
  [71,11,25],[76,10,24],[69,18,29],[74,20],[78,23,26],[78,25],[72,26],[75,27,24],[69,27,19],[77,28],
  [71,33,23],[77,32],[77,34,24],[70,36,23],[78,38],[75,39,19],[74,40],[85,28,23],[89,33,19],[86,35,23],
  [91,37,18],[88,40,22],[90,41],[86,45,25],[91,46,21]
 ];
 const stairs=[[6.6,20],[13,22],[12,37],[25,19],[29,20],[44.7,19],[37,18],[25,35],[38,31],[55,19],[62,19],[57,33],[71,23],[77,23],[77,37],[87,36]];
 const shells=[[11,39],[8,45],[11,46],[6,44],[7,41],[26,45],[28,46],[33,41],[37,42],[40,41],[56,44],[54,43],[87,45],[90,42],[89,39]];
 const lamps=[[6,28],[13,28],[15,32],[23,32],[26,26],[34,27],[36,22],[41,22],[46,26],[53,26],[54,22],
  [57,29],[65,32],[70,32],[78,28],[86,32],[90,28],[6,16],[13,14],[22,41],[42,11],[69,16],[91,42]];
 const marks=[[13,18],[26,29],[33,25],[40,39],[55,16],[72,15],[88,26]];
 const shoals=[[9.6,20.6,11],[9,39,11],[34.8,31.5,19],[41.8,34,15],[58.4,20,12],[74,36.5,11],
  [17.9,25,19],[19,34,21],[50,30,20],[66,24,20],[81.8,37,16],[16,47,16],[74,51,18]];
 const segments=[];
 function ribbon(pts,width){
  for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[u,v]=pts[i],dx=u-a,dz=v-b;
   segments.push({a,b,dx,dz,k:1/(dx*dx+dz*dz),r:width/16})
  }
 }
 ribbon([[5,30],[24,30],[36,24],[53,24],[65,30],[90,30]],23);
 for(const route of [
  [[9,30],[7,25],[6.5,20],[7,16],[10,14],[12.5,16],[13,21],[12,25],[11,28],[11,30]],
  [[8,30],[6,34],[5,39],[6,42],[8,43],[12,41],[12,36],[11,33],[12,30]],
  [[23,30],[25,26],[26,21],[25,16],[29,13],[33,14],[34,16],[37,15],[40,12],[44,15],[45,21],[43,24]],
  [[30,27],[29,22],[29,17],[29,13]],[[39,24],[37,21],[37,15]],
  [[24,30],[25,34],[24,40],[25,44],[29,42],[31,38],[36,37],[38,33],[38,28],[36,24]],
  [[36,37],[40,39],[44,36],[46,32],[43,29],[41,24]],
  [[55,25],[55,19],[57,13],[61,16],[62,20],[60,24],[59,27]],
  [[57,26],[57,34],[55,39],[56,40],[58,43],[61,42],[62,38],[61,34],[62,29]],
  [[71,30],[71,24],[70.5,19],[73,12],[77,16],[77,22],[77,26],[76,30]],
  [[71,30],[71,36],[72,40],[74,44],[77,40],[77,35],[76,30]],
  [[86,30],[86,27],[89,25],[91,28],[90,30]],
  [[86,30],[87,34],[86,39],[87,43],[90,43],[91,41],[90,37],[90,33],[88,30]]
 ])ribbon(route,12);

 function track(x,z){
  for(const {a,b,dx,dz,k,r} of segments){
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)*k));
   if((x-a-dx*t)**2+(z-b-dz*t)**2<=r*r)return true
  }
  return false
 }
 const bridges=[[15,22,30],[47,53,24],[64,69,30],[79,85,30]];
 const decks=[[2,29,6,31],[90,29,93,31],[70,41,78,46]];
 const fans=[[8,41,0xff8891],[90,45,0x5edbcb],[74,11,0xb67adc]];
 const blocked=(x,z)=>world.blocked.has(x+','+z);
 const works=(x,z)=>bridges.some(([a,b,c])=>x>=a&&x<=b&&Math.abs(z-c)<=1)||decks.some(([a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v);
 const solid=new Set([...lamps,...plants,...palms,...fans,[64,41],[4,28],[91,28]].map(([x,z])=>x+','+z));
 const rockSizes=rocks.map(([x,z])=>[x,z,1+rnd()*.65,.85+rnd()*.6]);
 function depth(x,z){
  let d=-99;
  for(const [a,b,w,h] of banks)d=Math.max(d,(1-Math.hypot((x-a)/w,(z-b)/h))*Math.min(w,h));
  for(const [a,b,w,h] of pools)d=Math.min(d,(Math.hypot((x-a)/w,(z-b)/h)-1)*Math.min(w,h));
  return d
 }
 const cells=Array.from({length:world.W},(_,x)=>Array.from({length:world.H},(_,z)=>{
  const d=depth(x,z),built=works(x,z);
  return {d,built,land:!built&&(d>.275||!blocked(x,z)||solid.has(x+','+z))}
 }));
 // Warm slab paving, subtler between the ferns and shell beds.
 function pave(x,z,bridge){
  const tint=bridge?pick([0xf5bf8b,0xefbb84,0xeebb87]):pick([0xffdea2,0xffda9b,0xfdd698]);
  rect(bridge?0xa46958:0xdfa877,x,.06,z,1,1);
  for(const s of [-1,1]){
   rect(tint,x,.061,z+s*.25,.969,.466);
   rect(bridge?cream:0xffefc3,x-.012,.062,z+s*.25-.194,.91,.049)
  }
  if(!bridge&&rnd()<.29)rect(0xe9b877,x+.187,.063,z+.197,.177,.061)
 }
 function coastline(x,z,sand){
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const n=cells[x+u]?.[z+v];if(n?.land||n?.built)continue;
   const p=(a,y,r=0)=>[x+u*(.5+r)+v*a,y,z+v*(.5+r)-u*a];
   const edge=(c,h,k,r,r2)=>quad(c,p(-.5,h,r),p(.5,h,r),p(.5,k,r2),p(-.5,k,r2));
   edge(sand?0xffca86:0xf5d29d,.06,-.081,0,.081);
   edge(pick([0xc4826c,0xd28d68,0xb47660]),-.081,-.35,.081,.019);
   edge(0x825771,-.35,-.512,.019,-.014);
   quad(seafoam,p(-.5,-.431),p(.5,-.431),p(.5,-.431,.132),p(-.5,-.431,.148+rnd()*.147));
   if(rnd()<.214)low(parent,0xaa7564,...p(.086,-.296,.185),.373,.189,.303)
  }
 }
 for(let x=0;x<world.W;x++)for(let z=0;z<world.H;z++){
  const {d,built,land}=cells[x][z];if(built)continue;
  if(!land){
   if(d>-.42)rect(0x5dddc9,x,-.45,z,1,1);
   else if(d>-1.267&&rnd()<.33)ellipse(0x2ec8c4,x,-.446,z,.367,.277,6);
   if(rnd()<.218)rect(pick([0x49c7cf,0x88e4df,seafoam]),x,-.44,z,.133+rnd()*.586,.049);
   continue
  }
  const sand=z>39||d<1.12;
  if(track(x,z))pave(x,z,false);
  else{
   const bg=sand?pick([0xffdea1,0xffdfa8,0xffdf9a]):pick([0x87d060,0x7bca63,0x90d160]);
   const bits=(track(x-.25,z-.25)?1:0)|(track(x+.25,z-.25)?2:0)|(track(x-.25,z+.25)?4:0)|(track(x+.25,z+.25)?8:0);
   if(bits&&!sand){
    for(let j=0;j<4;j++)rect((bits&(1<<j))?0xfed89a:bg,x+(j%2?.25:-.25),.06,z+(j>1?.25:-.25),.5,.5)
   }else rect(bg,x,.06,z,1,1);
   for(let i=0;i<2;i++){
    const a=x+rnd()*.738-.369,b=z+rnd()*.731-.366;
    rect(sand?(i?0xffecba:0xf0b975):(i?0x9ed953:0x6cba5f),a,.061+i*.0005,b,.088+rnd()*.132,.052);
    if(!sand&&rnd()<.25){
     for(const j of [-1,0,1])tri(j?0x4fa558:0xc9e869,[a-.068,.06,b],[a+.059,.06,b+.026],[a+.162*j,.163-.024*Math.abs(j),b+.07])
    }
   }
  }
  coastline(x,z,sand)
 }
 // The map opens a three-tile-wide lane through each of the four bridges.
 for(const [a,b,z] of bridges){
  const x=(a+b)/2,w=b-a+1;
  box(parent,0x945465,x,-.033,z,w,.173,3);
  for(let i=a;i<=b;i++)for(let j=-1;j<=1;j++)pave(i,z+j,true);
  for(const side of [-1,1]){
   const v=z+side*1.433;
   box(parent,teal,x,.097,v,w,.165,.137);
   box(parent,amber,x,.168,v,w,.062,.144);
   for(let i=0;i<=4;i++){
    const u=a-.267+i*(w-.466)/4;
    if(!blocked(Math.round(u),z+side*2))continue;
    box(parent,0x13667b,u,.299,v,.195,.779,.196);
    box(parent,0xce7347,u,.653,v,.269,.127,.263);
    box(parent,gold,u,.726,v,.276,.056,.277);low(parent,ivory,u,.872,v,.119,.162,.119)
   }
   for(let j=0;j<12;j++){
    const f=j/6-1,g=f+1/6;
    const p=(t,r)=>[x+t*(w*.483),-.091+r-.651*t*t,v+side*.064];
    quad(j%2?0xb26b5a:0xd78c65,p(f,.059),p(g,.059),p(g,-.177),p(f,-.177));
    quad(cream,p(f,-.149),p(g,-.149),p(g,-.209),p(f,-.209))
   }
  }
 }
 function piling(x,z){
  box(parent,wood,x,.022,z,.201,1.08,.205);box(parent,cedar,x,.499,z,.251,.144,.25);
  box(parent,amber,x,.593,z,.267,.062,.268);box(parent,cream,x,.319,z,.215,.071,.219)
 }
 for(const [a,b,u,v] of decks){
  const x=(a+u)*.5,z=(b+v)*.5,w=u-a+1,d=v-b+1,arena=a===70;
  box(parent,wood,x,-.051,z,w,.22,d);
  for(let j=a-.25;j<=u+.25;j+=.5){
   rect(pick([0xe19452,0xe49b59,0xd6814e]),j,.06,z,.476,d);
   rect(0xffc87a,j-.192,.061,z,.035,d);
   for(let i=b;i<=v;i++)rect(0xbc6541,j+rnd()*.228-.114,.062,i,.039,.385);
   for(const k of [b-.224,v+.224])rect(wood,j,.063,k,.069,.069)
  }
  for(const k of [b-.425,v+.425]){
   rect(0xa15441,x,.064,k,w,.149);rect(gold,x,.065,k,w,.036);
   for(let j=a-.166;j<=u+.34;j+=1.54){
    if(!blocked(Math.round(j),k<z?b-1:v+1)||!arena&&k<z)continue;
    piling(j,k)
   }
  }
  if(arena)for(const j of [a-.41,u+.41])for(let k=b+.761;k<v;k+=1.563)piling(j,k)
 }
 for(const [x,s] of [[4,-1],[91,1]]){
  box(parent,wood,x,.776,28,.176,1.428,.154);
  box(parent,wood,x,1.514,28,1.653,.879,.194);box(parent,cedar,x,1.513,28.083,1.511,.642,.11);
  box(parent,amber,x,1.932,28,1.749,.096,.223);
  box(parent,cream,x-s*.082,1.486,28.165,.968,.143,.049);
  for(const j of [-1,1])box(parent,cream,x+s*.397,1.498+j*.132,28.172,.471,.14,.055).rotation.z=-j*s*.768
 }
 // Ridged steps are inlaid flush with the limestone under the player's feet.
 for(const [x,z] of stairs){
  for(let i=-2;i<=2;i++){
   const b=z+i*.305;
   rect(0x905670,x,.064,b,2,.282);rect(0xe5996b,x,.065,b,1.962,.229);rect(0xffe0a6,x,.066,b-.048,1.945,.136)
  }
  for(const d of [-1,1]){
   rect(teal,x+d*1.047,.065,z,.167,1.558);
   for(const j of [-1,1])rect(amber,x+d*1.047,.067,z+j*.687,.212,.188)
  }
 }
 // The nautilus tiles mark both bell sanctuaries, the two courts and the pass.
 for(const [x,z,r,c] of [[29,13,2.44,0x139d94],[57,13,2.18,0xd67439],[61,42,2.18,0x4569a4],[62,29,2.81,0xd05465],[73,12,2.18,0x328aae],[10,30,1.81,0x168896]]){
  for(const [i,[d,color]] of [[0,navy2],[.08,amber],[.191,cream],[.313,copper],[.384,c],[.599,navy],[.673,c]].entries()){
   ellipse(color,x,.066+i*.001,z,r-d,r-d,24)
  }
  for(let j=0;j<24;j++){
   const a=pi*j/12;
   rect(j%3?ivory:gold,x+sin(a)*(r-.493),.073,z+cos(a)*(r-.493),.094,.103)
  }
  const p=(j,w)=>[x+cos(j*.277)*((r-.79)*j/42+w),.074,z+sin(j*.277)*((r-.79)*j/42+w)];
  for(let j=0;j<42;j++)quad(j%7?amber:pearl,p(j,-.044),p(j,.044),p(j+1,.044),p(j+1,-.044))
 }
 for(const [x,z] of marks){
  for(let i=0;i<6;i++)ellipse(cream,x+sin(i*pi/3)*.387,.067,z+cos(i*pi/3)*.387,.091,.073,5);
  ellipse(gold,x,.068,z,.129,.123)
 }
 for(const [i,[r,c]] of [[3.183,navy2],[3.089,gold],[2.946,0xb94356],[2.65,cream],[2.454,teal],[1.962,0x105365]].entries()){
  ellipse(c,74,.066+i*.001,43.697,r,r*.82,28)
 }
 for(let i=0;i<8;i++){
  const p=(a,r)=>[74+sin(a)*r,.073,43.697+cos(a)*r*.82],a=i*pi*.25;
  tri(i%2?gold:cream,p(a-.48,.544),p(a,i%2?1.47:2.307),p(a,.29));
  tri(i%2?0xe27c4d:gold,p(a,.29),p(a,i%2?1.47:2.307),p(a+.48,.544))
 }
 ellipse(cream,74,.074,43.697,.51,.425,12);ellipse(pink,74,.075,43.697,.34,.261,12);
 for(const x of [70,78])for(const z of [41,46]){
  const side=x===70?1:-1;
  box(parent,wood,x,1.278,z,.108,2.435,.11);
  low(parent,gold,x,2.603,z,.146,.187,.146);
  tri(z===41?pink:aqua,[x,2.443,z],[x,1.586,z],[x+side*1.52,1.948,z+.149]);
  quad(cream,[x,2.453,z],[x,1.58,z],[x+side*.271,1.641,z+.045],[x+side*.271,2.37,z+.045])
 }
 // Vary coral growth at each rock. Tapered, forked stems are drawn in
 // batches so there is only one hideable mesh per group on the main paths.
 function branchFan(o,x,y,z,h,hue){
  const colors=[[0xbc3162,0xff5876,0xffb28d],[0x713e86,0xd466c4,0xffbef4],[0xbd4147,0xff784f,0xffe499]][hue];
  const p=[[],[],[]],yaw=rnd()*.784-.392;
  function sample(u,v,d){return [x+(u*cos(yaw)-d*sin(yaw))*h,y+v*h,z+(d*cos(yaw)+u*sin(yaw))*h]}
  function branch(a,b,q,u,v,r,wide,taper,i){
   const A=sample(a-wide,b,q),B=sample(a+wide,b,q),C=sample(a,b,q+wide),D=sample(a,b,q-wide),
     E=sample(u-taper,v,r),F=sample(u+taper,v,r),G=sample(u,v,r+taper),H=sample(u,v,r-taper);
   p[i].push(...A,...C,...E,...C,...G,...E,...C,...B,...G,...B,...F,...G,...B,...D,...F,...D,...H,...F,...D,...A,...H,...A,...E,...H)
  }
  for(let i=-1;i<=1;i++){
   const x=i*.205,d=(rnd()-.5)*.213,H=.84+rnd()*.141-Math.abs(i)*.096;
   branch(i*.059,0,0,x,.383,d,.089,.057,0);
   for(const j of [-1,1]){
    const u=x+j*.102+i*.059,v=H-j*.102;
    branch(x,.351,d,u,v-.08,d+j*.038,.058,.046,1);
    branch(u,v-.104,d+j*.038,u+.027*i,v,d+j*.038,.049,.019,2);
    const a=x*.42+u*.58;
    if(j===i||i===0){
     branch(a,.542,d+j*.026,a+j*.124,.641,d+j*.063,.044,.034,1);
     branch(a+j*.124,.64,d+j*.063,a+j*.133,.736,d+j*.064,.034,.017,2)
    }
   }
  }
  for(let j=0;j<3;j++){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p[j],3));g.computeVertexNormals();o.add(new T.Mesh(g,mat(colors[j])))
  }
 }
 function greenery(o,x,y,z,h){
  cyl(o,wood,x,y+.723*h,z,.142*h,1.423*h,6,.731);
  const colors=pick([[0x196e5f,0x20985c,0x83c94b],[0x277946,0x5ebf56,0x9ada50],[0x186b64,0x279a78,0x67bb58]]);
  ball(o,colors[0],x,y+1.578*h,z,.924*h,.617*h,.899*h);
  for(let j=0;j<3;j++){
   const a=j*pi/1.5;
   ball(o,colors[1],x+sin(a)*.394*h,y+1.949*h,z+cos(a)*.357*h,.609*h,.65*h,.599*h);
   low(o,j?gold:pink,x+sin(a)*.773*h,y+1.757*h,z+cos(a)*.774*h,.136*h,.122*h,.132*h)
  }
  ball(o,colors[2],x,y+2.388*h,z,.678*h,.536*h,.614*h)
 }
 for(const [i,[x,z,w,h]] of rockSizes.entries()){
  cyl(parent,0x79556a,x,-.309,z,w*.972,.365,8,.887,h*.985);
  cyl(parent,0xd49061,x,-.054,z,w*.894,.195,8,.873,h*.885);
  cyl(parent,0xffd98c,x,.058,z,w*.788,.066,8,.941,h*.768);
  if(i%4===1)greenery(parent,x,.078,z,.73);
  else branchFan(parent,x,.085,z,1.05+rnd()*.95,i%3)
 }
 for(const [x,z,size] of [...plants,[64,41,26]]){
  const o=group(),h=size?size*.061:x===57&&z===16?1.83:2.788+rnd()*.221;
  const sand=z>39||cells[x][z].d<1.14;
  ellipse(sand?0xedb879:0x69ad55,x,.067,z,.482,.359,7);
  if(size){
   low(o,0xab7662,0,.151,0,.498,.224,.395);
   branchFan(o,0,.161,0,h,(x+z)%3)
  }else greenery(o,0,.069,0,h/3);
  for(let j=-1;j<=1;j++){
   low(o,pine,j*.244,.154,.309,.088,.124,.11);
   low(o,j?pearl:pink,j*.244,.267,.309,.091,.079,.086)
  }
  { const tree=submit(o,x,z,size?1.391:1.966,size?.926:1.944,h+.292);if(tree)tree.userData.breeze=true }
 }
 for(const [x,z,d] of palms){
  const o=group(),h=2.662+rnd()*.666,lean=.471*d;
  ellipse(z>39||cells[x][z].d<1.14?0xe1af70:0x68b15a,x,.067,z,.494,.329);
  beam(o,0xb6642e,[0,.032,0],[lean*.201,h*.5,0],.284);
  beam(o,0xc67538,[lean*.201,h*.5,0],[lean,h,0],.249);
  for(let i=1;i<6;i++){
   const t=i/6;
   box(o,0xffb157,lean*(t<.5?t*.402:.201+(t-.5)*1.598),h*t,0,.315-.046*t,.078,.315-.046*t)
  }
  const offset=rnd()*pi;
  for(let i=0;i<8;i++){
   const a=offset+i*pi*.25,v=i%2?.271:-.311,c=pick([0x138769,0x32a552,0x80c541,0x48ad55]);
   const blade=group();o.add(blade);blade.rotation.y=a;blade.position.set(lean,h,0);
   low(blade,c,0,.156+v*.47,.609,.396,.155,.777).rotation.x=-.186-v;
   low(blade,c,0,-.083+v,1.157,.319,.135,.654).rotation.x=.794-v
  }
  for(const i of [-1,0,1])low(o,i?gold:0xc76135,lean+i*.216,h-.297,.202,.152,.173,.157);
  { const tree=submit(o,x,z,2.636,2.657,h+.755);if(tree)tree.userData.breeze=true }
 }
 // Pillars and vaulted entrances of the ruined tidal observatory.
 function pillar(o,x,y,z,h,r){
  cyl(o,0xe59b70,x,y+h*.501,z,r*.824,h*.927,10,.926);
  for(let i=0;i<8;i++){
   const a=i*pi/4;
   box(o,i%2?0xfac382:0xffd993,x+sin(a)*r*.727,y+h*.5,z+cos(a)*r*.727,r*.222,h*.821,r*.131).rotation.y=a
  }
  for(const s of [1,-1]){
   const v=y+(s===1?.151:h-.135);
   box(o,0x92576a,x,v,z,r*2.142,.262,r*2.19);
   box(o,0xffc97f,x,v+.08,z,r*2.2,.111,r*2.233);
   box(o,teal,x,v+s*.201,z,r*1.907,.152,r*1.9);
   box(o,seafoam,x,v+s*.235,z,r*1.928,.044,r*1.921)
  }
 }
 function crest(o,x,y,z,r){
  for(const [i,c] of [navy2,gold,0xc25543,teal].entries()){
   cyl(o,c,x,y,z+i*.037,r*(1-i*.094),.073,12).rotation.x=pi/2
  }
  for(let j=-2;j<=2;j++){
   beam(o,j%2?pink:amber,[x,y-r*.328,z+.172],[x+j*r*.206,y+r*(.405-j*j*.093),z+.174],r*.107)
  }
  ball(o,pearl,x,y-r*.321,z+.202,r*.15)
 }
 for(const [x,h,c] of [[7,3.333,1],[13,4.142,0]]){
  const o=group();
  pillar(o,0,.069,0,h,.813);branchFan(o,0,h,0,1.756,c);
  for(const d of [-1,1])low(o,0xd49c78,d*.836,.175,.031,.51,.536,.621);
  crest(o,0,1.911,.633,.491);submit(o,x,11.582,2.687,1.941,h+1.91)
 }
 for(const [x,z,c] of [[29,11.5,teal],[57,11.5,0xd74646],[61,40.5,0x5280af]]){
  const o=group(),h=2.918;
  for(const d of [-1,1])pillar(o,d*2,.069,0,h,.499);
  const arch=(t,r,z=0)=>[cos(pi*t/14)*r,h+sin(pi*t/14)*r,z];
  for(let i=0;i<14;i++){
   const midpoint=(i+.5)*pi/14;
   const part=group();part.rotation.z=midpoint;part.position.set(2*cos(midpoint),h+2*sin(midpoint),0);o.add(part);
   box(part,i%2?0xd78960:0xda966d,0,0,0,.857,.441,.891);
   box(part,0xffd18c,.258,0,0,.326,.499,.949);
   box(part,c,.134,0,.492,.169,.47,.091);box(part,pearl,.345,0,.503,.071,.503,.087)
  }
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const [a,b]=arch(d>0?i+1:13-i,2.348);
   ball(o,i%2?0x55ba55:0x1c805a,a,b,.532,.271,.197,.244);
   low(o,0x198164,a,b-.249,.589,.079,.366+rnd()*.293,.071)
  }
  crest(o,0,h+2,.552,.739);
  submit(o,x,z,4.972,1.575,h+2.791)
 }
 // The three reliefs feed springs in the north basins. Each one has a
 // moving curtain of water clipped to its spout and a separate foam pool.
 const cascades=[];
 for(const [x,z,height,high] of [[33,19.971,3.217,false],[74,23.971,3.061,false],[40,20,4.447,true]]){
  const o=group(),base=high?.094:-.394;
  if(!high){
   box(parent,0x744e65,x,-.249,z-.536,3.781,.585,1.466);
   box(parent,0xc58866,x,-.049,z-.535,3.65,.214,1.405)
  }
  if(high){
   for(let j=0;j<4;j++){
    const w=4.922-j*.458,h=height/4;
    box(o,j%2?0xb46f63:0xc9825b,0,h*(j+.5),-1.496,w,h+.034,2.933-j*.289);
    box(o,0x9d6361,0,h*j+.132,-1.427,w+.052,.173,3.019-j*.293);
    for(let k=-3;k<=3;k++)box(o,k%2?0xf3ba7a:0xd18d5e,k*w/7,(j+.537)*h,-.025-j*.151,w*.115,.841,.279)
   }
   for(const s of [-1,1])greenery(o,s*1.114,height,-1.322,.707)
  }else{
   box(o,0xbc7357,0,1.211,-.769,3.64,3.276,.861);
   box(o,0x985461,0,.186,-.278,3.676,1.232,.438)
  }
  for(const s of [-1,1]){
   pillar(o,s*1.322,base,-.176,height-base,.456);
   branchFan(o,s*1.411,height-.066,-.189,1.199,s===1?0:1)
  }
  box(o,0xc48459,0,height-.087,-.186,3.706,.291,.923);
  box(o,cream,0,height+.048,-.183,3.8,.111,.971);
  box(o,teal,0,height+.241,-.177,2.208,.263,.764);
  box(o,seafoam,0,height+.403,-.176,2.257,.077,.807);
  crest(o,0,height+.269,.291,.539);
  const d=height-base-.144;
  for(let i=0;i<7;i++){
   const a=(i-3)*.226,b=.329+cos(i*3.208)*.044;
   const col=[0x14adc1,0x32e4de,0x90f9fc,0x20d0d8,0x4de8e2,0x9df8fa,0x1bbbbc][i];
   box(o,col,a,base+d*.5,b,.232,d,.119).rotation.x=-.087;
   ball(o,pearl,a,base+.078,b+d*.043,.189,.166,.236)
  }
  cyl(o,0x189db7,0,base+.002,.429,high?2.259:1.836,.052,16,1,high?.661:1.204);
  cyl(o,0x36cece,0,base+.035,.455,high?1.91:1.614,.025,14,1,high?.572:.956);
  const drops=[];
  for(let j=0;j<3;j++){
   const m=group();
   for(let i=-3;i<=3;i++){
    const a=i*.224+rnd()*.085-.033;
    box(m,i%2?ivory:seafoam,a,0,0,.035,.16+rnd()*.341,.04).rotation.x=-.087
   }
   drops.push(moving(m,x,0,z))
  }
  const mesh=submit(o,x,z,high?4.981:3.736,high?5.86:2.439,height+1.546);
  cascades.push({mesh,drops,z,base,d})
 }
 // Scallop sculptures at Shell Garden, Starspring and Gull Point.
 for(const [x,z,color] of fans){
  const o=group();
  for(let j=-3;j<=3;j++){
   const a=j*.297,dx=sin(a)*1.419,dy=.301+cos(a)*1.422;
   const b=group();b.position.set(dx*.5,(dy+.273)*.5,.032*cos(a));b.rotation.z=-a;o.add(b);
   cyl(b,color,0,0,0,.079,1.451,8,3.31);
   box(b,pearl,0,.105,.15,.057,1.163,.082);
   ball(o,pearl,dx,dy,.05,.311,.32,.15);ball(o,color,dx,dy-.076,.119,.249,.276,.113)
  }
  box(o,copper,0,.173,0,1.034,.254,.766);box(o,gold,0,.32,0,1.122,.096,.812);
  ball(o,0xffb6d4,0,.523,.226,.321,.322,.321);ball(o,ivory,0,.619,.273,.273,.272,.269);
  o.scale.x=.579;submit(o,x,z,1.69,.834,2.082)
 }
 for(const [x,z] of shells)for(let j=0;j<3;j++){
  const a=x+rnd()*.833-.42,b=z+rnd()*.719-.392;
  if(!cells[Math.round(a)]?.[Math.round(b)]?.land)continue;
  ellipse(cream,a,.069,b,.171,.124,6);
  for(let k=-1;k<=1;k++)rect(k%2?0xffb27c:pink,a+k*.052,.07,b,.028,.149)
 }
 // Sandbar shipwreck. The torn flag and bent mast point towards the amber pearl.
 {
  const o=group(),hull=group();o.add(hull);hull.rotation.y=-.302;
  cyl(hull,0x7d433a,0,.284,0,1.244,.48,8,1.204,.794);
  cyl(hull,0xda814d,0,.509,0,1.487,.106,8,1,.934);
  cyl(hull,wood,0,.599,0,1.376,.081,8,1,.799);
  for(let j=-2;j<=2;j++){
   box(hull,0xc47948,j*.557,.659,0,.213,.12,1.431-j*j*.126);
   for(const side of [-1,1]){
    const v=side*(.776-.086*j*j),h=.508+rnd()*.521;
    box(hull,cedar,j*.557,.524+h*.5,v,.127,h,.146).rotation.x=.263*side;
    box(hull,amber,j*.557,.519+h,v+side*.122*h,.144,.077,.142).rotation.x=.263*side
   }
  }
  beam(hull,0xa95c3b,[-.785,.326,0],[.273,3.724,.133],.156);
  beam(hull,0xffbe71,[-.739,.345,.071],[.314,3.728,.211],.066);
  for(let j=0;j<9;j++){
   const h=.795-j*.072;
   box(hull,j<2?cream:pink,.273+.16*j,3.204-j*.045,.142+sin(j*.64)*.144,.188,h,.078)
  }
  submit(o,27,42,3.067,2.886,3.75)
 }
 for(const [x,z] of lamps){
  const o=group();
  box(o,navy,0,.831,0,.111,1.62,.111);
  for(const [y,c,w,h] of [[.351,wood,.221,.572],[.624,gold,.248,.08],[1.638,teal,.39,.091],[1.898,0xffdf72,.345,.46],[2.174,navy,.492,.114]])box(o,c,0,y,0,w,h,w);
  cyl(o,teal,0,2.307,0,.324,.273,4,.134);low(o,gold,0,2.494,0,.074,.128,.074);
  submit(o,x,z,.564,.564,2.611)
 }
 // The channel is framed by basalt bluffs. Keep the navigable water clear.
 for(let i=0;i<30;i++){
  const a=i*pi/15,x=48+cos(a)*(67+rnd()*8),z=29+sin(a)*(42+rnd()*8),h=3+rnd()*7;
  if((x<1||x>94)&&Math.abs(z-30)<30)continue;
  cyl(parent,0x6c9d97,x,h*.29-1,z,h*.89,h*.86,7,.56);
  cyl(parent,i%2?0x87ba6b:0x7eaf75,x,h*.74-1,z,h*.57,h*.41,7,.31);
  if(i%2===0)for(let j=-1;j<=1;j++)ball(parent,0xfafff9,x*.85+j*2.83,h+4+cos(a),z*.85,3.88,1.53+(j===0?1:0),2.35)
 }
 const boats=[[146,865,gold],[1350,351,0xc588e7]];
 const skiffs=[];
 for(const [u,v,c] of boats){
  const o=group();
  cyl(o,wood,0,.121,0,1.076,.316,8,1.172,.432);
  cyl(o,c,0,.311,0,1.327,.085,8,1,.543);
  cyl(o,cream,0,.385,0,1.352,.061,8,1,.561);
  cyl(o,0x9f5b3b,0,.433,0,1.203,.068,8,1,.441);
  for(const s of [-1,1]){
   box(o,0xe5ab62,s*.491,.486,0,.223,.116,.86);
   beam(o,warm,[-.761,.571,s*.771],[.422,.612,-s*.437],.064)
  }
  const m=moving(o,u/16-.5,-.46,v/16-.5);
  m.rotation.y=rnd()*.685-.416;skiffs.push(m)
 }
 const fish=[],gulls=[];
 for(const [x,z,w] of shoals){
  const o=group(),r=w*.037;
  for(let j=-1;j<=1;j++){
   low(o,j?navy:0xff8352,j*.259,0,r+j*.166,.175,.044,.079);
   low(o,blue,j*.259-.167,0,r+j*.166,.089,.047,.122)
  }
  fish.push(moving(o,x,-.411,z))
 }
 for(let i=0;i<8;i++){
  const o=group();
  for(const s of [-1,1]){
   beam(o,ivory,[0,0,0],[0,.154,.306*s],.081);beam(o,cream,[0,.154,.306*s],[0,.049,.61*s],.064);
   beam(o,navy,[0,.049,.61*s],[0,.01,.711*s],.058)
  }
  low(o,cream,0,.024,0,.278,.116,.123);low(o,gold,.221,.032,0,.106,.054,.063);
  gulls.push(moving(o,i*10,4,[10,21,15,25,32,40,12,28][i]))
 }
 for(const [c,p] of panels){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  parent.add(new T.Mesh(g,mat(c)))
 }
 return function update(t,surge,progress,film){
  for(const {mesh,drops,z,base,d} of cascades){
   for(let i=0;i<drops.length;i++){
    const m=drops[i],p=(t*.946+i/3)%1;
    m.position.y=base+.168+(d-.35)*(1-p*p);
    m.position.z=z+.467+(p*p-.5)*d*.087;
    m.visible=mesh?.visible!==false
   }
  }
  for(let i=0;i<skiffs.length;i++){
   const m=skiffs[i];m.position.y=-.45+.062*sin(i+1.357*t);m.rotation.x=.092*cos(t+i)
  }
  for(let i=0;i<fish.length;i++)fish[i].rotation.y=t*.744+i*.746;
  for(let i=0;i<gulls.length;i++){
   const m=gulls[i];m.position.x=(t*1.443+i*12.981)%104-4;
   m.position.y=3.147+i*.362+.293*sin(t/.84+i);m.rotation.z=.089*sin(t/.18+i)
  }
 }
}
})(window.THREE);
;

// steps-actors.js
// Route 02. All gameplay flags belong to the original chart. Keep the
// abandoned clams open so a current can still take the party back to them.
(function(T){
'use strict';
window.makeStepsActors=function(base,{dynamic,batch}){
 const {sin,cos,PI}=Math,tau=PI*2,up=new T.Vector3(0,1,0);
 const ink=0x242546,plum=0x68264e,ruby=0xac2154,pink=0xff678a,shell=0xffae9e,
  gold=0xffbb37,honey=0xffeb99,brass=0xb95628,ivory=0xfff8dc,
  cobalt=0x11487c,marine=0x087da4,aqua=0x23d7d6,mint=0x79f3db,white=0xecffff;
 const colors=new Map(),tubes=new Map(),cube=new T.BoxGeometry(),crystal=new T.OctahedronGeometry(1),
  bead=new T.IcosahedronGeometry(1,0),pearl=new T.SphereGeometry(1,14,10);
 const group=()=>new T.Group(),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 function part(root,geo,color,x,y,z,w=1,h=w,d=w){
  if(!colors.has(color))colors.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  const m=new T.Mesh(geo,colors.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m
 }
 function box(g,c,...p){return part(g,cube,c,...p)}
 function gem(g,c,...p){return part(g,bead,c,...p)}
 function tube(g,c,x,y,z,r,h,t=1,n=12){
  const id=n+':'+t;
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(t,1,1,n));
  return part(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 function link(g,c,a,b,r,v=r,n=7){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a));
  const m=tube(g,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,d.length(),v/r,n);
  m.quaternion.setFromUnitVectors(up,d.normalize());return m
 }
 function torus(g,c,x,y,z,r,h,flat=false){
  const m=part(g,new T.TorusGeometry(r,h,5,18),c,x,y,z);
  if(flat)m.rotation.x=PI/2;
  return m
 }
 function bake(g,root,x=0,y=0,z=0){
  const m=batch(g);m.position.set(x,y,z);root.add(m);return m
 }
 function sparks(n,r,h){
  const g=group();
  for(let i=0;i<n;i++){
   const a=i*2.399,x=r*sin(a),z=r*cos(a),y=sin(12.465*i+3*i)*h;
   for(let j=0;j<3;j++)part(g,crystal,j===1?white:ivory,x,y,z,j===0?.131:.031,j===1?.19:.031,j===2?.13:.031)
  }
  return g
 }
 // Coloured strips use one pair of faces per segment, instead of individual
 // objects for every fluted edge, spray line and wave.
 function ribbon(g,c,n,point){
  const data=[];
  for(let i=0;i<n;i++){
   const a=point(i/n,-1),b=point(i/n,1),d=point((i+1)/n,-1),e=point((i+1)/n,1);
   data.push(...a,...b,...d,...b,...e,...d)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
  geo.computeVertexNormals();return part(g,geo,c,0,0,0)
 }
 const pearls=[
  [8,43,0xff889e],[25,44,0xffba57],[40,12,0x8ae7ff],
  [56,40,0xbc96fa],[73,12,0x6df0b9],[87,43,0xffed98]
 ].map(([x,z,tint],i)=>{
  const clam=group(),face=-.737+(i%3-1)*.264;
  // Paired valves fan out around a shared hinge. The interlocking radial
  // grooves turn the soft lip upward to catch the floating pearl.
  gem(clam,plum,0,.048,.015,.617,.099,.643);
  for(let lid of [false,true]){
   const p=(s,t)=>{
    const a=s*2.187-1.093,w=.994+.167*cos(a)+.039*cos(s*9*tau+PI);
    const r=t*w,rib=.018*t*(1-cos(s*9*tau));
    return [r*sin(a)*.699,.141+(lid?.885*r*cos(a):.124*t*t)+rib,
     -.459+(lid?.159:.954)*r*cos(a)-(lid?rib:0)]
   };
   for(let f=0;f<9;f++){
    const shade=f%2?0xe57185:0xf78b87;
    for(const [lo,hi,c] of [[0,.33,ruby],[.33,.866,shade],[.866,.961,shell],[.961,1,ivory]])
     ribbon(clam,c,4,(u,s)=>p((f+u)/9,s<0?lo:hi));
    if(!lid){
     // The lower shell rolls under the lip, closing the silhouette at a
     // shallow viewing angle. Each flute is less saturated along the rim.
     const side=(u,s,k)=>{
      const [x,y,z]=p((f+u)/9,1),m=s<0?k[0]:k[1];
      return [x*(1-.28*m),y*(1-m)+.057*m,z*(1-.26*m)]
     };
     ribbon(clam,shell,4,(u,s)=>side(u,s,[.34,0]));
     ribbon(clam,f%2?ruby:0xd43c68,4,(u,s)=>side(u,s,[1,.34]))
    }
    const a=p((f+.134)/9,.284),b=p((f+.134)/9,.89);
    link(clam,0xffc5a2,a,b,.012,.018,5);
    if(lid)gem(clam,ivory,...p((f+.5)/9,.98),.066,.06,.059)
   }
  }
  // The six islands are far apart. Separate static batches let the camera
  // cull the fluting of every shell outside the local view.
  bake(clam,dynamic,x,.083,z).rotation.y=face;
  const jewel=group();
  part(jewel,pearl,tint,0,0,0,.344);
  gem(jewel,white,-.143,.169,.256,.094,.08,.065);
  gem(jewel,white,-.026,.274,.204,.039);
  gem(jewel,ivory,-.261,.091,-.19,.048);
  const ball=bake(jewel,dynamic,x,.66,z),glint=bake(sparks(3,.348,.235),dynamic,x,1.086,z);
  ball.name='stepsChest'+i;
  return {ball,glint,face}
 });
 const bells=[[57,13],[61,42]].map(([x,z],i)=>{
  const station=group(),bronze=group(),rope=group(),dial=group(),wake=group();
  station.position.set(x,0,z);base.add(station);
  const accent=i?0x87bbff:gold,stone=i?0x425787:0x9b4654;
  tube(station,ink,0,.142,0,.874,.162,1,8);
  tube(station,stone,0,.265,0,.833,.144,.914,8);
  tube(station,accent,0,.342,0,.78,.044,1,8);
  tube(station,0x75505b,0,.397,0,.756,.082,1,8);
  for(let j=0;j<8;j++)gem(station,honey,sin(j*PI/4)*.772,.273,cos(j*PI/4)*.772,.061);
  // Brass diving bells sit just over the stone band. The chain turns with
  // its bell and the glass port lights only after the saved tuning puzzle.
  for(const [y,rad,h,ratio,c] of [[.581,.712,.149,.973,brass],[.677,.691,.086,1,honey],
    [1.076,.582,.735,.908,0xe98d22],[1.506,.538,.241,.699,gold],[1.685,.379,.151,.581,0xffd365],
    [1.778,.265,.099,1,brass],[1.847,.206,.07,1,gold]]){
   tube(bronze,c,0,y,0,rad,h,ratio,16)
  }
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   link(bronze,gold,[.58*sin(a),.699,.58*cos(a)],[.523*sin(a),1.452,.523*cos(a)],.035);
   gem(bronze,honey,.697*sin(a),.611,.697*cos(a),.044)
  }
  torus(bronze,brass,0,2.004,0,.18,.068);
  torus(bronze,honey,0,2.004,.023,.167,.044);
  for(let a of [0,PI]){
   const s=cos(a);
   link(bronze,ink,[0,1.098,.43*s],[0,1.098,.599*s],.348,.348,16);
   torus(bronze,accent,0,1.098,.597*s,.281,.038);
   gem(bronze,cobalt,0,1.098,.596*s,.26,.26,.094);
   gem(bronze,white,-.093,1.201,.68*s,.041);
   gem(dial,aqua,0,1.098,.606*s,.249,.249,.127);
   torus(dial,mint,0,1.098,.643*s,.284,.034);
   if(i){
    link(dial,white,[0,1.098,.725*s],[0,1.098,.743*s],.156,.156,16);
    link(dial,marine,[.061,1.127,.751*s],[.061,1.127,.768*s],.129,.129,16)
   }else for(let k=0;k<3;k++)box(dial,ivory,0,1.098,.747*s,.316,.05,.033).rotation.z=k*PI/3
  }
  link(bronze,brass,[.471,1.361,0],[.77,1.361,0],.052);
  for(let j=0;j<7;j++)tube(rope,j%2?gold:ink,0,-.057-.094*j,0,.028,.106,1,6);
  gem(rope,accent,0,-.701,0,.098,.13,.098);
  torus(wake,mint,0,.447,0,.718,.026,true);
  for(let j=0;j<8;j++)gem(wake,white,sin(j*PI/4)*.728,.48,cos(j*PI/4)*.728,.043);
  const pivot=group();dynamic.add(pivot);pivot.position.set(x,0,z);
  pivot.name='stepsBell'+i;
  bake(bronze,pivot);const lit=bake(dial,pivot),cord=bake(rope,pivot,.758,1.36,0);
  const ring=bake(wake,pivot),shine=bake(sparks(5,.596,.32),pivot);
  return {pivot,lit,cord,ring,shine}
 });
 // Curved arms, portals and spray all orbit around the encounter tile.
 const surge=group(),pool=group(),depth=group(),streams=group(),spray=group();
 dynamic.add(surge);surge.name='Coralith surge';surge.add(pool);pool.position.set(62,.102,29);
 const bands=[0x202b63,cobalt,0x1168a8,0x128bb8,0x0da7c3,0x15c5c9,0x52ded5,0xbcfff0,0x23adaf];
 const heights=r=>.018+.112*r*r*r;
 for(let i=0;i<bands.length;i++)ribbon(depth,bands[i],40,(u,s)=>{
  const a=u*tau,f=(i+(s>0?1:0))/bands.length,r=f*(2.702+.053*sin(7*a)+.047*cos(11*a));
  return [sin(a)*r,heights(f),cos(a)*r]
 });
 for(let k=0;k<3;k++){
  const wave=(u,s,w=1)=>{
   const a=k*tau/3-u*5.05,f=.073+.896*u,r=2.704*f-s*w*(.047+.087*u);
   return [r*sin(a),heights(f)+.042+.019*sin(16*u)+.019*(1-w),r*cos(a)]
  };
  ribbon(streams,k===1?0x13e2d6:0x4debe5,36,wave);
  for(let i=0;i<9;i++)ribbon(streams,i>3?white:mint,4,(u,s)=>wave((i+u*.717)/9,s,.461))
 }
 for(let i=0;i<38;i++){
  const a=i*tau/38,r=2.52+.149*cos(5*a);
  gem(spray,i%2?white:mint,r*sin(a),.186+.031*sin(11*a),r*cos(a),.076+.058*(i%3),.059,.097)
 }
 const rim=bake(depth,pool),vortex=bake(streams,pool),foam=bake(spray,pool);
 const froth=[0,1,2].map(i=>{
  const g=group();
  for(let j=0;j<9;j++){
   const a=tau*j/9+.206*i,r=2.548+.159*sin(j*2.842+i);
   gem(g,j%2?mint:white,r*sin(a),.099+.121*sin(a*2),r*cos(a),.041,.086,.049)
  }
  return bake(g,pool)
 });
 function ripple(color){
  const g=group();
  for(let i=0;i<10;i++)ribbon(g,i%3?color:white,6,(u,s)=>{
   const a=(i+u*.804)*tau/10,r=1+s*(.009+.012*sin(PI*u));
   return [sin(a)*r,0,cos(a)*r]
  });
  return bake(g,surge)
 }
 const waves=[ripple(white),ripple(aqua),ripple(mint)];
 // Three branching fans face across the bridge. Each is baked independently
 // so the ebb can lift, twist and break it on its own impact beat.
 function fan(i){
  const g=group(),red=[0xef425d,0xde296a,0xfd6849][i],cap=[0xffb188,0xfe83b3,0xffc665][i];
  const arms=[
   [[0,0,6],[-1,10,6],[3,17,5],[0,27,4],[2,37+i*3,2]],
   [[2,13,5],[10,19,4],[13,26,3],[13,33-i*3,2]],
   [[11,22,3],[17,24,2],[20,29-i*2,1]],
   [[0,23,4],[-7,28,3],[-8,34+i*3,2]],
   [[-1,8,5],[-10,15,4],[-12,24,3],[-15,28+i,1]],
   [[-11,15,3],[-18,18,2],[-20,23-i*3,2]],
   [[-1,7,4],[9,8,3],[14,13,3],[19,15+i,2]]
  ];
  const p=([x,y])=>[x*.059,y*.072,.183*sin(x*.192+y*.135+i)];
  for(const [j,arm] of arms.entries()){
   for(let a=1;a<arm.length;a++){
    const from=p(arm[a-1]),to=p(arm[a]),r=arm[a-1][2]*.054,v=arm[a][2]*.054;
    link(g,a===1&&j===0?ruby:red,from,to,r,v,8);gem(g,red,...to,v*1.087);
    if(a>1||j){
     const b=[to[0]-.011,to[1]+.006,to[2]+v*.922];
     gem(g,a%2?cap:pink,...b,.059,.097,.062)
    }
   }
   const [x,y,z]=p(arm[arm.length-1]);
   tube(g,cap,x,y,z,.104,.103,1.29,8);tube(g,ruby,x,y+.059,z,.083,.018,1,8);
   gem(g,honey,x-.048,y+.05,z+.079,.047,.033,.04)
  }
  for(let j=0;j<4;j++){
   const l=cos(j*3.11),y=.156+j*.152,r=.354-j*.035;
   gem(g,cobalt,l*.331,y,.217,r,.135,.25);
   gem(g,j%2?aqua:marine,l*.331,y+.067,.224,r,.094,.253);
   gem(g,mint,l*.331,y+.111,.224,r*.881,.072,.23)
  }
  for(let j=0;j<5;j++){
   const x=(j%2?1:-1)*(.431+.061*j),h=.259+.056*((j+2*i)%5);
   const top=[x,h,.379],c=j%2?0xeb7599:0xff942c;
   link(g,c,[x*.762,.043,.283],top,.053,.09);
   tube(g,j%2?shell:honey,x,h,.379,.098,.061);
   tube(g,plum,x,h+.033,.379,.069,.011)
  }
  return bake(g,surge)
 }
 const fans=[0,1,2].map(i=>{
  const branches=fan(i),blast=bake(sparks(5,.679,.53),surge);
  const chips=Array.from({length:4},(_,j)=>{
   const bits=group();
   for(let k=0;k<5;k++){
    const a=2.49*k+j*3.18;
    part(bits,crystal,[pink,white,aqua,shell,gold][k],.416*sin(a),.265*cos(3*a),.384*cos(a),
     .08,.125+.047*(k%2),.092).rotation.z=a
   }
   return bake(bits,surge)
  });
  return {branches,blast,chips}
 });
 function current(t,film){
  const age=Math.max(0,film),k=1-ease((age-.88)/1.53),clock=t+age*.8;
  pool.visible=k>.001;
  if(pool.visible){
   pool.scale.set(k,1,k);rim.rotation.y=clock*.381;
   vortex.rotation.y=clock*2.892;foam.rotation.y=clock*1.302;
   foam.position.y=.031*sin(clock*6);
   for(let i=0;i<3;i++){
    const q=(clock*1.573+i/3)%1,g=froth[i];
    g.rotation.y=clock*.861+i;g.scale.setScalar(.958+.135*q);
    g.position.y=.041+q*(1-q)*1.821
   }
  }
  for(let i=0;i<3;i++){
   const w=waves[i],f=age===0?(t*.61+i/3)%1:age<1.28?age/1.28:(age-1.58-i*.31)/1.83;
   w.visible=age===0||age<1.28&&i===0||age>=1.28&&f>0&&f<1;
   if(w.visible){
    const r=age===0?2.711+f*.536:age<1.28?6.496*f:.747+4.311*f;
    w.position.set(age>1.28?64.85:62,.201-.025*i,age>1.28?30:29);
    w.rotation.y=t*.73+i;w.scale.set(r,1,r)
   }
   const {branches,blast,chips}=fans[i],d=age-.81-i*.14,q=clamp(d/.92);
   const x=66+(i===1?.091:-.071),z=30+(i-1)*1.258;
   branches.visible=q<1;
   if(branches.visible){
    const lean=i===1?1:-1;
    branches.position.set(x+q*lean*1.334,.073+q*(1-q)*4.75,z+(i-1)*q*.861);
    branches.rotation.set((i-1.35)*q*1.49,-PI*.5+(i-1)*.4+.053*sin(t*2+i)+q*1.33,q*lean*1.2);
    branches.scale.setScalar(1-ease((q-.51)/.49))
   }
   blast.visible=d>0&&d<.43;
   if(blast.visible){blast.position.set(x-.446,1.587,z);blast.scale.setScalar(2.26*sin(d/.43*PI))}
   for(let j=0;j<chips.length;j++){
    const chip=chips[j],f=d/(.779+j*.206);
    chip.visible=f>0&&f<1;
    if(!chip.visible)continue;
    const a=j*2.38+.731*i;
    chip.position.set(x+cos(a)*(1.6+j)*f,.81+(1.863+.63*j)*4*f*(1-f)-1.068*f,z+sin(a)*(1.7+j)*f);
    chip.rotation.set(f*4+j,f*6,f*3+i);chip.scale.setScalar(1-f*.673)
   }
  }
 }
 return function update(t,progress,film=-1){
  const roads=progress.roads,state=roads.steps;
  for(const [n,{ball,glint,face}] of pearls.entries()){
   ball.visible=glint.visible=!state.found.includes(n);
   if(!ball.visible)continue;
   ball.rotation.y=face+.241*sin(t*1.7+n);ball.position.y=.688+.073*sin(t*2.735+n*1.14);
   glint.rotation.y=t*1.716+n;glint.position.y=1.134+.164*sin(t*3.3+n);glint.scale.setScalar(.622+.338*sin(t*4.6+n))
  }
  for(const [n,{pivot,lit,cord,ring,shine}] of bells.entries()){
   const on=state.bells.includes(n);
   pivot.rotation.y=-.447+.134*sin(t*1.693+n);cord.rotation.z=.207*sin(t*2.606+n);
   lit.visible=ring.visible=shine.visible=on;
   if(on){
    ring.position.y=.067+.058*sin(t*4.162);ring.rotation.y=t*.737;
    shine.rotation.y=t*1.89;shine.position.y=1.847+.557*sin(t*2.32);shine.scale.setScalar(.876+.157*sin(t*3.56))
   }
  }
  surge.visible=film>=0?film<4.051:!state.clear&&!roads.won.includes(1)&&roads.beaten?.[1]===2;
  if(surge.visible)current(t,film)
 }
};
})(window.THREE);
;

// steps-props.js
// Route 02 moorings, challenge gates, tracking spots and the torn chart.
window.makeStepsProps=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 const sand=0xffedbf,clay=0xbd6341,ink=0x142b47,teal=0x04777f,peach=0xffb747,glow=0x5cffe8,rose=0xef4663,plum=0x562941;
 const mats=new Map(),wild=[],posts=[],sloops=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...a)=>mesh(g,cube,c,...a), dot=(g,c,...a)=>mesh(g,rock,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 // The little gold crest disappears when the chart has been read.
 const x0=world.post.x,z0=world.post.y-.35;
 for(const s of [-1,1])box(base,clay,x0+.58*s,.795,z0,.14,1.59,.18);
 box(base,plum,x0,1.19,z0,1.54,1.14,.15);box(base,rose,x0,1.78,z0,1.76,.15,.29);
 for(const s of [-1,1]){
   box(base,sand,x0,1.19,z0+s*.096,1.41,1.02,.052);
   for(let i=-2;i<=2;i++)dot(base,teal,x0+i*.245,1.16+.155*sin(i*1.6),z0+s*.123,.13,.143,.03);
   box(base,rose,x0+.42,1.43,z0+s*.131,.266,.061,.026).rotation.z=.7;
   box(base,rose,x0+.42,1.43,z0+s*.132,.266,.061,.026).rotation.z=-.7
 }
 const pin=mesh(dynamic,gem,peach,x0,2.14,z0,.155,.259,.155);
 for(const {x,y:z} of steps.patches){
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(base,i%2?0xc4e6ce:0x91b6b5,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(base,gem,[0x107f78,0x5dd261,0x22947b][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push(bake(b,x,1.14,z))
 }
 for(let n=0;n<3;n++){
   const x=rivalX(1,n)+2,z=stepsY(x),cord=group(),lights=group();
   for(const s of [-1,1]){
    const a=z+s*1.34;
    for(const [y,c,w,h] of [[.564,plum,.134,1.122],[.245,clay,.171,.297],[.86,peach,.143,.089],[1.076,ink,.181,.137]])
      mesh(base,cyl,c,x,y,a,w,h,w);
    mesh(cord,gem,rose,0,1.213,1.34*s,.136,.23,.136);
    mesh(lights,gem,glow,0,1.213,1.34*s,.136,.23,.136)
   }
   for(let k=-6;k<=6;k++){
     const h=.767+k*k*.0052;
     box(cord,k%2===0?rose:sand,0,h,.20*k,.126,.139,.204).rotation.x=-.051*k;
     if(k%2===0)mesh(cord,gem,k%4?peach:rose,0,h-.128,.2*k,.046,.182,.101)
   }
   posts.push([x,bake(cord,x,0,z),bake(lights,x,0,z)])
 }
 for(const side of [-1,1]){
   // Treat each moored sailboat as a camera obstacle, just like the arches.
   const s=landmark(window.Coastal3.boat(true,side<0?teal:rose),side<0?.06:95,36.45,2.95,6.72,5.07);
   s.position.y=-.46;
   s.rotation.y=side*PI/2;s.scale.setScalar(.787);sloops.push(s)
 }
 return function(t,cam){
   pin.visible=!progress.roads.notes.includes(1);pin.rotation.y=t*2.63;pin.position.y=2.156+.062*sin(t*3);
   const gate=nextGate();
   posts.forEach(([x,a,b])=>{a.visible=x>=gate;b.visible=!a.visible});
   wild.forEach((a,i)=>{a.position.y=1.14+.096*sin(i+t*2.97);a.quaternion.copy(cam.quaternion)});
   sloops.forEach((a,i)=>{a.position.y=-.473+sin(1.87*t+i)*.061;a.rotation.x=.023*cos(2.1*t+i);a.rotation.z=.042*sin(2.31*t+i)})
 }
};
;

// moon-land3.js
// Moonwake Reef. Reconstruct the same island and path fields as buildMoonReef
// at Seeker tile centres. Both tides share a scene and differ only in the shoals.
(function(T){
'use strict';
window.makeMoonLand3=function(parent,helper){
 const pi=Math.PI, {sin,cos}=Math, cube=new T.BoxGeometry(),jewel=new T.IcosahedronGeometry(1,0),oct=new T.OctahedronGeometry(1),mats=new Map(),cyls=new Map(),panels=new Map();
 const cream=0xfff2ce,ivory=0xfffbea,aqua=0x199c98,gold=0xffbf43,warm=0xffe582,wood=0x804737,cedar=0xb96d43;
 let seed=384147;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function pick(list){return list[Math.floor(rnd()*list.length)]}
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));return mats.get(c)}
 function put(o,geo,c,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(o,c,x,y,z,w,h,d){return put(o,cube,c,x,y,z,w,h,d)}
 function ball(o,c,x,y,z,w,h=w,d=w){return put(o,jewel,c,x,y,z,w,h,d)}
 function low(o,c,x,y,z,w,h=w,d=w){return put(o,oct,c,x,y,z,w,h,d)}
 function cyl(o,c,x,y,z,r,h,n=8,t=1,s=r){
  const key=n+':'+t;if(!cyls.has(key))cyls.set(key,new T.CylinderGeometry(t,1,1,n));
  return put(o,cyls.get(key),c,x,y,z,r,h,s)
 }
 function beam(o,c,from,to,w){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),mid=a.clone().lerp(b,.5);
  const m=box(o,c,mid.x,mid.y,mid.z,w,a.distanceTo(b),w);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m
 }
 // A small set of coloured triangle batches for the walkable ground,
 // path inlays, dock planks, stepped cliffs and lagoon ripples.
 function tri(c,a,b,d){if(!panels.has(c))panels.set(c,[]);panels.get(c).push(...a,...b,...d)}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
 function rect(c,x,y,z,w,d){
  const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
  quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
 }
 function ellipse(c,x,y,z,rx,rz,n=8){
  for(let i=0;i<n;i++){
   const a=i*pi*2/n,b=a+pi*2/n;
   tri(c,[x,y,z],[x+rx*sin(a),y,z+rz*cos(a)],[x+rx*sin(b),y,z+rz*cos(b)])
  }
 }

 const {dynamic,landmark}=helper,group=()=>new T.Group();
 const ink=0x192045,indigo=0x303672,lapis=0x495997,quartz=0xb2cbff,ice=0xafffeb,rose=0xf887b9,mint=0x6effef,copper=0xd67255,deep=0x147896;
 const shores=group(),water=group();
 function islet(list,...args){list.push(args)}
 function path(list,points,width){
  for(let i=1;i<points.length;i++)list.push([...points[i-1],...points[i],width])
 }
 const rock=[],sand=[],road=[],trail=[];
 for(const l of [
  // A crescent of houses around the lagoon.
  [7.8,23,5,8],[13.7,23.7,7,4.6],[19,18,7.7,6.1],[24.2,15,3.6,4],
  [8,30,5.5,5],[13,30.5,7.2,5.1],[20,30.6,8.1,6.3],[24,31.4,5.5,5.3],
  [18,37,3.3,6.5],[16,42,6.4,4.8],[22,43,4.6,5.5],
  // Training island, ring of fountains, sluice island and Moon Gate.
  [31,20.8,5.3,5.2],[32,26.2,4,6.7],[30.9,33.3,4.7,6.9],[31,39,4.3,4.8],
  [44,29.9,6.3,6],[42.4,35.9,5.6,5.1],[44,8.2,6.7,5.5],
  // East gardens, lift terrace, observatory point.
  [59,30.4,6.6,7.6],[62,25.7,4.5,5.8],[65.9,35.4,6.9,4.7],[64,39,4.3,4.7],
  [67,44,6.1,5.2],[73,45,6.3,4.5],[76,44,4,5.5],
  [72,21.5,5.8,5.7],[75,25,4.6,4.9],[60,11.6,6.1,5.6]
 ])islet(rock,...l);
 for(const l of [[17.7,27.5,1.8,2.7],[31,29.6,1.3,1.6],[60.5,27,1.9,1.8],[71.5,44.5,1.1,1.65]])islet(rock,...l,true);
 for(const l of [
  [44,18,2.35,10],[44,20,4.1,3.2],[60,18.5,2.45,7.4],
  [16,49.5,2.5,7],[15.7,53.4,5.1,3.6],[44,43,2.45,7],[45,49,7.5,4.1],
  [37,52,5.5,5.7],[45,55,10.5,3.5],[53,52,5.5,5.7],[45,51.55,5.7,1.92,true]
 ])islet(sand,...l);
 path(road,[[7,43],[13,43],[18,41],[18,37],[16,34],[16,32],[24,32],[28,30],[44,30],[60,30],[62,31]],21);
 for(const list of [
  [[7,20],[7,23],[11,24],[16,24],[19,21],[19,17]],[[7,23],[6,27],[9,31],[13,32],[16,32]],
  [[13,30],[13,32]],[[23,30],[23,32]],[[19,21],[23,21],[25,17],[25,14]],
  [[19,21],[31,21],[34,26],[34,30]],[[13,32],[12,24]],[[23,21],[22,27],[23,30]],
  [[28,21],[29,27],[29,32],[31,36],[31,39]],[[28,30],[27,34],[31,34],[33,31]],
  [[17,42],[22,45],[24,43],[22,40],[18,39]],[[41,30],[41,37],[44,38],[46,35],[46,30]],
  [[44,30],[44,25]],[[60,12],[60,18]],[[55,30],[57,34],[61,34],[65,36],[69,36]],[[60,30],[65,32],[65,36],[64,41],[67,44]],
  [[58,32],[56,28],[60,24],[65,24],[72,24],[72,22]],[[62,32],[64,27],[64,24]],
  [[67,44],[69,42],[73,42],[76,46],[72,47],[67,44]],[[72,24],[75,26]]
 ])path(road,list,13);
 for(const list of [
  [[44,8],[44,26]],[[60,12],[60,25]],[[16,44],[16,53]],[[44,38],[44,47]],
  [[35,54],[36,51],[39,49],[44,47],[51,49],[54,51],[55,54],[45,55],[35,54]]
 ])path(trail,list,20);
 // Short spans between the permanent islands cross deep water.
 const bridges=[[23,27,21],[35,39,30],[49,54,30],[65,69,24]];
 const plants=[[5,22],[8,26],[10,32],[5,31],[7,34],[10,17],[16,16],[22,15],[23,18],[20,25],[25,26],[21,35],
   [13,40],[21,42],[26,37],[28,37],[33,42],[35,24],[41,27],[47,28],[47,34],[54,32],[56,27],[63,29],[66,34],[61,36],[75,24],[70,26],[68,40],[75,41],[78,45]];
 const spires=[[3,24],[9,29],[10,34],[8,18],[14,22],[23,13],[26,16],[18,22],[25,28],[25,31],[15,44],[23,46],
  [28,18],[29,25],[33,25],[33,36],[29,42],[38,31],[40,33],[44,39],[48,32],[48,27],[41,10],[47,10],[49,8],[39,8],
  [56,12],[64,12],[55,10],[61,8],[56,31],[60,29],[63,22],[69,20],[74,20],[74,28],[71,37],[61,42],[69,47],[77,43]];
 const heads=[[3,15],[10,10],[17,8],[6,38],[9,36],[3,49],[24,54],[28,49],[31,57],[39,59],[52,60],[59,56],[62,51],[75,53],[80,48],
   [79,34],[76,31],[81,18],[72,12],[78,8],[67,5],[53,7],[51,17],[38,20],[35,12],[52,41],[54,39],[34,45],[21,51]];
 const ruins=[[33,52,23],[37,51,31],[36,56,14],[38,53,11],[42,54,30],[48,54,26],[54,56,16],[57,52,21],[53,51,33],
  [52,53,12],[42,48,16],[48,48,11],[42,44,20],[46,44,19]];
 const cascades=[[40,31.6,9],[48.2,31.9,9],[10,34.1,9],[62.6,37.1,8],[73.6,48.6,10],[34,40.8,10],[22.8,47.45,9]];
 const lights=[[16,38],[20,38],[10,31],[16,31],[20,31],[26,31],[10,21],[17,19],[21,19],[71,25],[73,25]];
 const cages=[[14,44],[6,42],[39,36],[39,38],[11,44],[5,44],[15,39]];
 function flush(o){
  for(const [c,p] of panels){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
   o.add(new T.Mesh(g,mat(c)))
  }
  panels.clear()
 }
 function move(o,x=0,y=0,z=0){
  const obj=helper.batch?helper.batch(o):o;obj.position.set(x,y,z);dynamic.add(obj);return obj
 }
 function torus(o,c,x,y,z,r,s,n=20){
  return put(o,new T.TorusGeometry(r,s,5,n),c,x,y,z)
 }
 function field(set,x,z){
  let h=-128;
  for(const [a,b,u,v,minus] of set){
   const w=Math.round(16*u),d=Math.round(16*v);
   const depth=Math.round((1-Math.hypot((16*x-Math.round(a*16))/w,(16*z-Math.round(b*16))/d))*Math.min(w,d));
   h=minus?Math.min(h,-depth):Math.max(h,depth)
  }return h
 }
 function line(set,x,z){
  let d=-128;
  for(const [a,b,c,f,width] of set){
   const dx=c-a,dz=f-b,k=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
   d=Math.max(d,width-Math.round(Math.hypot(x-a-dx*k,z-b-dz*k)*16))
  }return d
 }
 const docks=[[4,11,43],[37,40,37]],grid=new Map();
 for(let z=0;z<62;z++)for(let x=0;x<84;x++){
  const on=list=>list.some(([a,b,j])=>x>=a&&x<=b&&Math.abs(z-j)<=1);
  const d=field(rock,x,z),t=field(sand,x,z);
  const kind=on(docks)?3:on(bridges)?2:d>=7?1:t>=7?4:0;
  if(kind)grid.set(x+100*z,{x,z,kind,d,t})
 }
 // Copper rimmed ashlar laid on a green-blue shelf. Receding sea reveals
 // scallop-coloured sand, while short flecks hint at the high tide paths.
 for(const isLow of [false,true]){
  for(const {x,z,kind,d,t} of grid.values()){
   if((kind===4)!==isLow)continue;
   const dock=kind===3,bridge=kind===2;
   const r=isLow?line(trail,x,z):line(road,x,z);
   if(dock){
    rect(wood,x,.038,z,1,1);
    for(let s of [-1,1]){
     const a=x+s*.25;
     rect(pick([0xb36c60,0xcf825e,0xcc7a60]),a,.052,z,.472,1);
     rect(0xf0a573,a-.184,.056,z,.046,1);
     rect(ink,a,.057,z+.37,.048,.05)
    }
   }else if(bridge||r>=-3){
    rect(bridge?indigo:r<3?0xe9a85c:0x778bb3,x,.039,z,1,1);
    for(let s of [-1,1]){
     const a=z+s*.25,u=bridge?.91:r<3?.872:.953;
     rect(bridge?pick([0x8091c0,0xabbbdb]):pick([0xb4cbe0,0xc2d2ec,0xd2dff3]),x,.051,a,u,.454);
     rect(cream,x,.054,a-.186,u-.04,.048)
    }
   }else{
    const edge=isLow?t:d;
    rect(isLow?pick([0xdd9d92,0xe4ac8a,0xeab48d]):edge<14?0x3eb7b6:pick([0x298c9b,0x29989d,0x20929a,0x2c9ba3]),x,.044,z,1,1);
    if(rnd()<.41){
     const nx=x+rnd()*.6-.3,nz=z+rnd()*.6-.3;
     for(let n=0;n<3;n++){
      const a=nx+n*.078,b=nz+n%2*.061;
      tri(isLow?warm:n?0x50c4bc:0x6de1c3,[a-.05,.046,b],[a+.04,.046,b],[a+n*.033,.105+rnd()*.11,b+.082])
     }
    }
   }
   for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const next=grid.get(x+i+100*(z+j));
    if(next&&(!isLow&&next.kind!==4||isLow))continue;
    const a=x+i*.5,b=z+j*.5;
    const point=(q,y,w)=>[a+j*q+i*w,y,b-i*q+j*w];
    function lip(c,y,h,u,v){quad(c,point(-.5,y,u),point(.5,y,u),point(.5,h,v),point(-.5,h,v))}
    lip(dock?gold:bridge?lapis:isLow?warm:ice,.044,-.051,0,.051);
    lip(dock?wood:bridge?indigo:isLow?copper:lapis,-.051,-.29,.051,.116);
    lip(dock?ink:deep,-.29,-.59,.116,.24);
    if(!dock&&!bridge){
     lip(0x47d7d2,-.439,-.439,.173,.491);
     const k=.55+rnd()*.19;
     quad(ice,point(-.32,-.422,k),point(.25,-.422,k),point(.27,-.422,k+.027),point(-.23,-.422,k+.061))
    }
   }
  }
  flush(isLow?shores:parent)
 }
 for(const {x,z,kind} of grid.values())if(kind===4){
  if(line(trail,x,z)>4){
   rect(0x239abc,x,-.44,z,.94,.91);rect(0x51d5d1,x,-.436,z-.37,.88,.076)
  }else rect(0x2089ad,x,-.446,z,.99,1)
 }
 flush(water);
 function star(x,z,s,face=indigo,y=.071){
  ellipse(gold,x,y-.009,z,s,s,24);ellipse(face,x,y-.006,z,s*.924,s*.924,24);
  for(let i=0;i<8;i++){
   const a=i*pi/4,h=i%2?.61:.83;
   const p=(r,b)=>[x+s*r*sin(b),y,z+s*r*cos(b)];
   tri(i%2?mint:warm,p(.21,a-.41),p(h,a),p(.21,a+.41))
  }
  ellipse(gold,x,y+.002,z,s*.24,s*.24);ellipse(mint,x,y+.005,z,s*.168,s*.168)
 }
 for(const [x,z] of [[10,43],[12,24],[18,36],[23,21],[29,30],[60,24],[65,36],[64,41],[72,24]])star(x,z,.73);
 for(const [a,b,z] of [...docks,...bridges]){
  const woodwork=b===11||z===37;
  for(const s of [-1,1]){
   const j=z+s*1.456;
   box(parent,woodwork?copper:lapis,(a+b)*.5,.045,j,b-a+1,.17,.15);
   box(parent,gold,(a+b)*.5,.139,j,b-a+1,.025,.064);
   for(let i=0;i<=4;i++){
    const x=a-.32+i*(b-a+.64)/4;
    cyl(parent,woodwork?wood:indigo,x,.037,j,.119,.99,6);
    cyl(parent,gold,x,.481,j,.151,.087,6);
    low(parent,i%2?ice:warm,x,.61,j,.126,.18,.126)
   }
   if(!woodwork)box(parent,quartz,(a+b)*.5,.392,j,b-a+.66,.062,.062)
  }
 }
 function beacon(o,x,z,h,lit=true){
  cyl(o,ink,x,.156,z,.272,.234,6);cyl(o,lapis,x,h/2,z,.177,h,6,.73);
  for(const y of [.27,h-.154])cyl(o,gold,x,y,z,.178,.06,6);
  cyl(o,indigo,x,h,z,.24,.139,6,1.14);
  if(!lit)return;
  low(o,warm,x,h+.293,z,.208,.315,.208);low(o,ivory,x,h+.278,z,.179,.34,.179);
  cyl(o,copper,x,h+.529,z,.249,.154,6,.27);low(o,gold,x,h+.651,z,.074,.17,.074)
 }
 for(const [x,z] of lights)beacon(parent,x,z,1.502);
 for(const [x,z] of [...cages,[21,25],[22,25]]){
  cyl(parent,wood,x,.356,z,.362,.628,9,.798);
  for(let i=0;i<4;i++)cyl(parent,i===3?gold:copper,x,.14+i*.183,z,.384-i*.021,.091,9);
  cyl(parent,ink,x,.709,z,.191,.046,9)
 }
 for(const [x,z,r] of [[31,21,4],[60,31,3],[67,44,3],[31,39,3]]){
  star(x,z,r*.716,ink,.078);
  for(const s of [-1,1]){
   beacon(parent,x+s*r,z-1,1.68);
   beacon(parent,x+s*(r-1),z+2,.544)
  }
 }
 flush(parent);
 const pathLights=[];
 // Anchor the disappearing lights at the water-facing edges, never on a walk tile.
 for(const [x,z] of [[44,14],[44,18],[44,22],[60,16],[60,20],[44,43],[16,49]]){
  for(const s of [-1,1]){
   let a=x;
   while(grid.has(a+100*z))a+=s;
   pathLights.push([a-.37*s,z])
  }
 }
 // Tide path and the old sanctuary's buried stones.
 for(const [x,z] of [[44,14],[44,18],[44,22],[60,16],[60,20],[44,43],[16,49]]){
  star(x,z,.421);

 }
 for(const [x,z] of pathLights)beacon(shores,x,z,.793);
 for(const [x,z] of [[35,54],[45,55],[55,54],[39,49],[51,49]])star(x,z,1.27,deep);
 flush(shores);
 for(const [x,z,n] of ruins){
  const h=n/17;
  beacon(shores,x,z,h,false);
  cyl(shores,quartz,x,h+.133,z,.231,.125,6).rotation.z=.21;
  ball(shores,lapis,x+.2,.14,z+.13,.212,.14,.24)
 }
 for(const [x,z] of pathLights)low(water,ice,x,-.397,z,.128,.188,.128)

 // Faceted crystal fans and hanging tassels of the moon plum trees.
 function prism(o,x,y,z,s,scheme){
  const [dark,bright]=[ [0x3e80d3,mint],[0x724bb7,0xf1b8ff],[0x1e98bb,ice] ][scheme%3];
  for(let i=-1;i<=1;i++){
   const h=s*(i?.59:.98),r=.179*s,tilt=-i*.443;
   const piece=(c,k,w,len,tip)=>{
    const m=cyl(o,c,x+i*.18*s-k*sin(tilt),y+k*cos(tilt),z-i*.094*s,w,len,5,tip);
    m.rotation.z=tilt
   };
   piece(dark,.296*h,r,.622*h,.848);piece(bright,.598*h,r*.852,.14*h,.943);
   piece(i?bright:ivory,.819*h,r*.814,.374*h,.024);
  }
  for(let i=-1;i<=1;i++)low(o,i?lapis:indigo,x+i*s*.265,y+.058,z+.082*s,.258*s,.193*s,.226*s)
 }
 for(const [x,z] of heads){
  const r=.677+rnd()*.396;
  ellipse(0x67e6e1,x,-.42,z,r+.28,r+.26);ellipse(deep,x,-.41,z,r+.15,r+.11);
  cyl(parent,lapis,x,-.161,z,r,.648,8,.802);cyl(parent,aqua,x,.154,z,r*.811,.103,8,.9);
  prism(parent,x,.192,z,.66+rnd()*1.134,(x+z)%3)
 }
 for(const [x,z] of spires)prism(parent,x,.052,z,.784+rnd()*.355,x%3);
 for(const [x,z] of plants){
  const o=group(),h=1.21+rnd()*.51;
  const [a,b,c]=pick([[0x843d7b,0xe769ab,0xffbfd9],[0x564991,0xae75d2,0xeeb2fc],[0x166b87,0x22b4ba,0x8ce9ce]]);
  ellipse(0x226c83,x,.054,z,.47,.393);
  cyl(o,wood,0,h*.51,0,.153,h,6,.753);
  for(let i=0;i<4;i++){
   const u=sin(i*2.4),v=cos(i*2.4),q=h-.289+i%2*.206;
   beam(o,wood,[0,.628,0],[.47*u,q,.47*v],.105);
   ball(o,a,.453*u,q+.121,.466*v,.625,.381,.577);
   ball(o,b,.481*u,q+.266,.458*v,.566,.398,.56);
   ball(o,c,.522*u,q+.49,.497*v,.398,.263,.388);
   if(i%2===0){
    beam(o,gold,[.776*u,q,.776*v],[.776*u,q-.39,.776*v],.027);
    low(o,warm,.776*u,q-.424,.776*v,.069,.143,.069)
   }
   low(o,0x4dc686,.22*u,.19,.22*v,.126,.268,.161)
  }
  ball(o,b,0,h+.438,0,.722,.474,.648);
  ball(o,c,0,h+.689,0,.547,.295,.53);
  landmark(o,x,z,1.468,1.432,h+.891)
 }
 // Fountains and small stepped spillways along the open-water edge.
 const glints=[];
 for(const [u,v] of cascades){
  const x=Math.round(u),z=Math.round(v);
  const deepPool=!grid.has(x+100*(z+1)),bottom=deepPool?-.431:.063;
  box(parent,ink,x,.322,z,.899,.618,.628);
  box(parent,quartz,x,.684,z,.962,.13,.706);
  for(const s of [-1,1]){
   box(parent,lapis,x+s*.379,.421,z+.266,.134,.72,.325);
   low(parent,warm,x+s*.379,.885,z+.26,.108,.179,.109)
  }
  const a=z+.409,b=z+.673,top=.661;
  for(let i=0;i<7;i++){
   const q=x+(i-3)*.089;
   quad(pick([0x2da7d4,0x61def5,mint,ice]),[q-.045,top,a],[q+.045,top,a],[q+.045,bottom,b],[q-.045,bottom,b]);
   ball(parent,i%2?ivory:ice,q,bottom+.024,b,.107,.061,.166)
  }
  ellipse(0x42c4ce,x,bottom,b,.441,.269);
  const g=group();for(const j of [-.17,.141])box(g,ivory,j,0,.02,.09,.069,.023);
  glints.push([move(g,x,0,z),bottom,top,a,b])
 }
 // Domed houses with polychrome inlays, recessed doors and amber light.
 function roundel(o,c,x,y,z,r,n=16,d=.13){
  return cyl(o,c,x,y,z,r,d,n).rotation.x=pi*.5
 }
 function moonFace(o,x,y,z,r){
  roundel(o,gold,x,y,z,r);roundel(o,ink,x,y,z+.048,r*.883);
  roundel(o,cream,x-r*.092,y,z+.076,r*.683);roundel(o,ink,x+r*.114,y+r*.168,z+.101,r*.603);
  low(o,ice,x+.323*r,y+.128*r,z+.197,r*.119,r*.244,.054)
 }
 function dome(o,x,y,z,r,h,c){
  const bands=[[0,.119,1,.934,gold],[.119,.406,.935,.853,c],[.406,.452,.866,.842,quartz],[.452,.741,.84,.574,c],[.741,.806,.572,.488,c],[.806,1,.48,.081,gold]];
  for(const [a,b,d,e,f] of bands)cyl(o,f,x,y+(a+b)*h*.5,z,r*d,h*(b-a),12,e/d);
  low(o,ice,x,y+h+.162,z,.131,.275,.132)
 }
 function house(x,z,kind){
  const o=group(),lab=kind===3,chapel=kind===0,shop=kind===1,cottage=kind===2;
  const roof=[0x178897,0xa74276,0x873f85,0x395ab9][kind];
  const trim=[mint,rose,0xffb08b,0x86c8ff][kind];
  box(o,indigo,0,.212,0,4.869,.43,3.802);box(o,0x95a8db,0,1.378,0,4.586,2.171,3.51);
  box(o,quartz,0,1.443,0,4.66,1.618,3.58);
  box(o,lapis,0,2.502,0,4.953,.267,3.867);box(o,trim,0,2.664,0,4.824,.116,3.768);
  for(const s of [-1,1]){
   for(const t of [-1,1]){
    cyl(o,lapis,s*2.14,1.445,t*1.757,.189,2.236,7);
    for(const y of [.45,2.25])cyl(o,gold,s*2.14,y,t*1.757,.24,.13,7)
   }
   const a=s*1.436;
   roundel(o,indigo,a,1.514,1.8,.478);
   roundel(o,warm,a,1.514,1.855,.377);
   box(o,copper,a,1.514,1.939,.06,.762,.055);box(o,copper,a,1.514,1.939,.763,.061,.055);
   box(o,roof,a,1.011,1.831,1.003,.136,.312);
   for(const k of [-.843,.843]){
    box(o,indigo,s*2.342,1.429,k,.1,1.23,1.01);
    box(o,warm,s*2.398,1.429,k,.06,.97,.79);
    box(o,copper,s*2.429,1.429,k,.046,.968,.05)
   }
  }
  for(const [r,c,t] of [[.878,indigo,1.808],[.764,gold,1.853],[.688,ink,1.899]]){
   roundel(o,c,0,1.316,t,r);box(o,c,0,.766,t,2*r,1.256,.134)
  }
  for(let s of [-1,1]){
   cyl(o,lapis,s*.879,.806,1.928,.119,1.33,6);
   cyl(o,gold,s*.879,1.417,1.928,.146,.106,6)
  }
  for(let i=0;i<3;i++)box(o,i%2?lapis:0x718bd0,0,.188-i*.055,1.973+i*.129,1.818+i*.156,.11,.196);
  if(cottage){
   for(const s of [-1,1]){
    box(o,roof,1.246*s,3.349,0,2.917,.3,4.032).rotation.z=-.543*s;
    box(o,gold,1.246*s,3.389,2.033,2.926,.132,.104).rotation.z=-.543*s
   }
   box(o,roof,0,3.303,0,2.2,1.37,3.788);box(o,copper,-1.562,3.597,-.784,.529,1.772,.543);
   box(o,cream,-1.562,4.468,-.784,.682,.181,.69);
   moonFace(o,0,3.22,2.032,.535)
  }else{
   if(lab){
    for(const s of [-1,1])dome(o,1.76*s,2.63,.809,.758,1.344,roof);
    dome(o,0,2.63,-.224,1.755,2.203,roof);
    moonFace(o,0,3.435,1.729,.767);
    beam(o,gold,[.67,3.59,.51],[1.978,4.61,1.347],.339);
    ball(o,ink,1.978,4.61,1.347,.36);ball(o,mint,2.099,4.682,1.498,.301)
   }else{
    dome(o,0,2.665,0,2.206,1.644,roof);
    roundel(o,gold,0,3.274,2.054,.662);roundel(o,ink,0,3.274,2.114,.577);
    if(chapel){
     for(const [width,c,t] of [[.337,ivory,2.219],[.226,0xff3359,2.263]]){
      box(o,c,0,3.274,t,.877,width,.063);box(o,c,0,3.274,t,width,.877,.064)
     }
    }else{
     torus(o,gold,0,3.379,2.272,.213,.056,12);box(o,copper,0,3.14,2.298,.596,.449,.154);
     low(o,ice,0,3.14,2.395,.161,.183,.056)
    }
   }
   if(shop)for(let i=-4;i<=4;i++){
    const c=i%2?rose:cream;
    box(o,c,i*.481,2.418,1.999,.476,.121,.559).rotation.x=.267;
    ball(o,c,i*.481,2.319,2.277,.264,.161,.087)
   }
  }
  landmark(o,x,z-2.5,4.9,3.98,lab?5.24:4.63)
 }
 house(13,30,0);house(23,30,1);house(7,20,2);house(19,17,3);

 // Celestial gateway, crystal cave, and the wheel that raises and lowers the reef.
 const gate=group();
 box(gate,indigo,0,.308,-.553,6.939,.557,3.833);
 box(gate,lapis,0,.589,-.553,6.678,.086,3.657);
 box(gate,ink,0,1.802,.177,4.689,2.766,2.293);
 box(gate,gold,0,3.194,.177,4.862,.117,2.426);
 dome(gate,0,3.155,-.218,2.281,1.712,0x426bc0);
 for(const s of [-1,1]){
  box(gate,quartz,s*2.418,.93,-.92,1.802,.586,2.152);
  prism(gate,s*2.39,1.127,-.958,2.133,1);
  cyl(gate,indigo,3.023*s,.524,1.856,.377,1.05,6)
 }
 for(let i=0;i<4;i++)box(gate,i%2?lapis:quartz,0,.087+i*.093,2.401-i*.205,4.827-i*.123,.168,.424);
 for(const s of [-1,1]){
  const x=s*2.54;
  cyl(gate,indigo,x,.338,.69,.813,.612);cyl(gate,lapis,x,2.661,.69,.6,4.42,8,.67);
  for(const y of [.718,3.44,4.224])cyl(gate,gold,x,y,.69,.658,.16);
  cyl(gate,quartz,x,4.343,.69,.656,.24);
  low(gate,mint,x,5.124,.69,.469,1.047,.47);
  box(gate,ice,x,2.202,1.194,.124,2.364,.093);
  beam(gate,lapis,[x,2.67,.788],[x*.346,4.916,.788],.543);
  prism(gate,2.917*s,.016,1.727,1.45,s===1?0:1)
 }
 for(const [y,r,c] of [[1.768,2.297,lapis],[1.818,2.12,quartz],[1.853,1.994,indigo],[1.96,1.792,gold],[2.045,1.687,ink]]){
  roundel(gate,c,0,2.06,y,r,28,.272);
  box(gate,c,0,1.164,y,r*2,1.845,.273)
 }
 torus(gate,0x8f6cd1,0,2.119,2.194,1.396,.131,32);
 for(let i=0;i<12;i++){
  const a=pi*i/6;low(gate,i%3?quartz:warm,1.97*sin(a),2.06+1.97*cos(a),2.22,.143,.214,.171).rotation.z=-a
 }
 moonFace(gate,0,4.558,1.942,.998);low(gate,gold,0,5.79,1.95,.095,.46,.081);
 const cover=landmark(gate,44,6,6.8,5,5.927);
 function seal(alive){
  const o=group();
  for(let i=0;i<4;i++)roundel(o,(alive?[0x1c719d,0x2898bc,0x46d7d5,0x8ffff2]:[0x52398b,0x734994,0xb85ea3,0xf197cb])[i],0,0,-.06+i*.064,1.354-i*.223,20,.077);
  torus(o,alive?mint:rose,0,0,.14,.949,.039,18);
  low(o,ink,0,0,.185,.483,.786,.218);low(o,alive?mint:rose,0,0,.244,.358,.603,.24);
  return move(o,44,2.119,8.219)
 }
 const openSeal=seal(true),lockedSeal=seal(false);
 const cave=group();
 for(let i=-3;i<=3;i++){
  const h=4.384-.263*i*i;
  ball(cave,indigo,i*.916,h*.404,-.316,1.09,h*.591,1.326);
  ball(cave,lapis,i*.858,h*.649,-.2,.918,h*.401,1.259);
  if(i%2===0)prism(cave,i*.991,h*.821,.167,i===0?2.1:1.55,i?0:1)
 }
 for(const s of [-1,1])prism(cave,2.548*s,0,.708,1.733,s===1?1:0);
 for(const [v,r,c] of [[.863,1.858,quartz],[.959,1.651,lapis],[1.103,1.436,indigo],[1.191,1.18,ink]]){
  roundel(cave,c,0,1.133,v,r,12,.159);box(cave,c,0,.611,v,r*2,1.075,.159)
 }
 for(let i=-2;i<=2;i++)low(cave,mint,i*.355,2.437-Math.abs(i)*.083,1.28,.108,.22,.109);
 landmark(cave,60,10,7,3,5.77);
 const sluice=group();
 box(sluice,indigo,0,.331,0,2.73,.636,1.397);
 box(sluice,lapis,0,.693,0,2.485,.227,1.281);
 box(sluice,deep,0,1.18,0,1.889,1.036,.885);
 for(const s of [-1,1]){
  const x=1.117*s;
  cyl(sluice,indigo,x,1.267,0,.248,2.201,7);
  for(const y of [.746,2.401])cyl(sluice,gold,x,y,0,.329,.154,7);
  low(sluice,ice,x,2.723,0,.269,.534,.262);
  box(sluice,mint,x,1.563,.256,.094,1.332,.068)
 }
 roundel(sluice,ink,0,1.672,.39,1.063,16,.344);
 roundel(sluice,deep,0,1.672,.588,.939,16);
 const seat=landmark(sluice,44,28.5,2.84,1.8,3.06);
 const dial=group();
 torus(dial,gold,0,0,.027,.913,.085,24);
 for(let i=0;i<8;i++){
  const a=i*pi*.25;
  beam(dial,cream,[0,0,0],[.951*sin(a),.951*cos(a),0],.075);
  ball(dial,copper,sin(a),cos(a),.019,.126)
 }
 beam(dial,gold,[0,.159,.127],[0,1.293,.127],.113);
 low(dial,ice,0,1.265,.161,.21,.318,.224);
 roundel(dial,gold,0,0,.149,.36,10);
 low(dial,indigo,0,0,.227,.274,.33,.175);
 low(dial,mint,0,0,.309,.222,.243,.153);
 const wheel=move(dial,44,1.672,29.276);
 star(44,30,1.33,ink);
 // Brass moon-phase suspended over Riven’s arena. Keep the arches off the path.
 for(const s of [-1,1]){
  beam(parent,gold,[31+s*4,2.029,20],[31+s*2.6,3.189,17.79],.065);
  beam(parent,quartz,[31+s*2.6,3.189,17.79],[31,3.656,17.79],.054)
 }
 for(let i=-4;i<=4;i++){
  const x=31+i*.572,h=3.656-Math.abs(i)*.103;
  box(parent,gold,x,h-.171,17.79,.038,.371,.033);
  if(i%2)moonFace(parent,x,h-.467,17.79,.215);
  else low(parent,mint,x,h-.421,17.79,.127,.255,.136)
 }
 // Circular lift platform at the headland, leaving all paths passable.
 star(72,22,1.905,ink);
 for(let i=0;i<12;i++){
  const a=pi*i/6;ellipse(i%3?gold:mint,72+1.632*sin(a),.078,22+1.632*cos(a),.067,.067,6)
 }
 // Harbour boat and the sheared mast of the stranded catboat.
 function vessel(broken){
  const o=group();
  for(const [y,w,d,c] of [[.107,1.29,.388,indigo],[.248,1.488,.484,wood],[.369,1.551,.484,gold],[.439,1.41,.409,cedar]]){
   cyl(o,c,0,y,0,w,.143,8,1.025,d)
  }
  for(let i=-1;i<=1;i++)box(o,cream,i*.686,.539,0,.168,.09,.912);
  const top=broken?[-.58,1.861,.13]:[0,2.936,0];
  beam(o,wood,[0,.481,0],top,.088);
  if(broken){
   beam(o,wood,[-.521,1.665,.118],[.786,1.768,.118],.067);
   for(let i=0;i<7;i++){
    const h=.276+.187*sin(i*2)+.235;
    box(o,i%2?rose:ivory,-.371+i*.173,1.698+i*.011-h/2,.123,.169,h,.056)
   }
   o.rotation.z=-.081
  }else{
   for(let i=0;i<6;i++){
    const w=(6-i)*.184;
    box(o,i%2?cream:rose,.047+w/2,.944+i*.308,.023,w,.307,.056);
    box(o,i%2?mint:cream,-.046-w*.341,1.027+i*.233,.032,w*.681,.232,.056)
   }
   low(o,gold,0,2.947,0,.117,.174,.116)
  }
  return o
 }
 const wreck=vessel(true);wreck.position.set(13,.007,53);shores.add(wreck);
 const ferry=move(vessel(false),6,-.42,46.037);
 const craft=move(vessel(false),36,-.42,33.86);
 // Slow rippling flecks of light, animated without a texture dependency.
 for(const [x,z] of [[28,8],[67,54],[8,49],[71,33],[35,16],[51,17],[52,41],[25,39]]){
  for(let i=0;i<14;i++){
   const a=x+rnd()*2.28-1.14,b=z+i*.344;
   rect(i%3?0x64cfe2:ice,a,-.428,b,rnd()*.521+.313,.056)
  }
 }
 flush(parent);
 const shoals=move(shores),traces=move(water);
 return function update(t,progress,film=-1){
  const tide=!!progress.low,v=film<0?1:Math.min(1,Math.max(0,(film-.19)/1.67));
  const u=v*v*(3-2*v),k=tide?u:1-u;
  shoals.visible=k>.002;shoals.position.y=-.61*(1-k);
  traces.visible=k<.34;traces.position.y=-k*.27;
  wheel.visible=seat?.visible!==false;wheel.rotation.z=.64-k*4.42;
  openSeal.visible=cover?.visible!==false&&k>.58;lockedSeal.visible=cover?.visible!==false&&k<=.58;
  openSeal.rotation.z=t*.361;lockedSeal.rotation.z=.088*sin(t*1.07);
  for(let i=0;i<glints.length;i++){
   const [m,base,top,a,b]=glints[i],p=((i*.219+t*1.513)%1)**2;
   m.position.y=top+(base-top)*p;m.position.z=a+(b-a)*p+.021
  }
  ferry.position.y=-.413+.056*sin(t*1.46);ferry.rotation.x=.103*sin(t*1.29);
  craft.position.y=-.425+.052*cos(t*1.188);craft.rotation.x=.118*cos(t*1.36)
 }
}
})(window.THREE);
;

// moon-rooms.js
// Interior tile centres stay in the same coordinates as moonRooms and shrineArt.
// Moveable props always read the chart state. None of these rooms writes a save.
(function(T){
'use strict';
window.makeMoonRoom3D=function(kind,base,{world,dynamic,batch}){
 const {PI,sin,cos}=Math,tau=PI*2,anim=[],materials=new Map(),cylinders=new Map();
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),rock=new T.IcosahedronGeometry(),tile=new T.PlaneGeometry();
 const ink=0x19203e,navy=0x233260,steel=0x446092,brass=0xc07639,gold=0xffb945,lemon=0xffed92,pearl=0xfff9df,
  mint=0x6dffbf,aqua=0x34e6ee,teal=0x1386a1,sky=0xb5ffff,pink=0xff8cbb,coral=0xe94255,wood=0xb66340,oak=0x67344a,
  blue=0x326fce,violet=0x9669e6;
 function rng(n){return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)}
 const rand=rng(29104);
 function part(o,g,c,x,y,z,w,h,d){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide,flatShading:true}));
  const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(c,x,y,z,w,h,d,o=base){return part(o,cube,c,x,y,z,w,h,d)}
 function flat(c,x,y,z,w,d,o=base){const m=part(o,tile,c,x,y,z,w,d,1);m.rotation.x=-PI/2;return m}
 function ball(c,x,y,z,r,h=r,d=r,o=base){return part(o,rock,c,x,y,z,r,h,d)}
 function cut(c,x,y,z,r,h=r,d=r,o=base){return part(o,gem,c,x,y,z,r,h,d)}
 function cyl(c,x,y,z,r,h,d=r,n=10,s=1,o=base){
  const key=n+':'+s;
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(s,1,1,n));
  return part(o,cylinders.get(key),c,x,y,z,r,h,d)
 }
 function ring(c,x,y,z,r,b,o=base,n=36){
  const m=part(o,new T.RingGeometry(r-b,r,n),c,x,y,z,1,1,1);m.rotation.x=-PI/2;return m
 }
 function beam(c,a,b,w,o=base){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5);
  const m=box(c,mid.x,mid.y,mid.z,w,start.distanceTo(end),w,o);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return m
 }
 function moving(fn,x,y,z,update){
  const o=new T.Group();fn(o);const m=batch(o);dynamic.add(m);m.position.set(x,y,z);
  anim.push((t,p,f)=>update(m,t,p,f));return m
 }
 function exit(x,z,w,mid){
  for(let i=0;i<6;i++)box(i===0?gold:steel,x,-.044-.08*i,z-.33+i*.23,w,.16,.217);
  for(let i=0;i<2;i++)for(const d of [-1,1])beam(i?mid:pearl,[x,.054,z-.06+i*.26],[x+.33*d,.054,z-.26+i*.26],.062);
 }
 function crystal(x,y,z,h,c,b,o=base){
  const r=h*.194;
  cyl(c,x,y+h*.29,z,r,.58*h,r,5,1.13,o);
  cyl(b,x,y+h*.79,z,r*1.13,.42*h,r*1.13,5,0,o);
  box(sky,x-r*.46,y+h*.44,z+r*.86,.06*r,h*.305,.042*r,o);
 }
 function cluster(x,z,h,k){
  const [c,b]=[[0x5865bd,0xacc4ff],[0x089ab8,0x5affe9],[0xb14fcc,0xff8feb]][k];
  ball(ink,x,-.01,z,.49,.15,.46);crystal(x,0,z-.1,h,c,b);
  for(const d of [-1,1]){
   const o=new T.Group();base.add(o);o.position.set(x+d*.15,0,z+.11);
   o.rotation.z=-d*.28;crystal(0,0,0,h*(d<0?.63:.42),c,b,o)
  }
 }
 function falls(x,z,w,h){
  const n=Math.ceil(w*7);
  box(blue,x,h*.5-.45,z,w,h,.15);
  for(let i=0;i<n;i++){
   const u=x-w*.5+w*(i+.5)/n;
   box([0x2189cc,0x39becf,0x42daed,0x278fc1][i%4],u,h*.5-.45,z+.11,w/n+.01,h,.05);
   ball(i%2?sky:aqua,u,-.42,z+.16+rand()*.21,.26,.17+rand()*.23,.28)
  }
  for(let row=0;row<2;row++){
   moving(o=>{
    for(let i=row;i<n;i+=2)box(i%3?sky:pearl,w*((i+.5)/n-.5),rand()*.32,0,.042,.18+.51*rand(),.03,o)
   },x,0,z+.16,(m,t)=>m.position.y=h-.85-((t*3.84+row*h*.5)%(h-.67)))
  }
 }
 function sea(x,z,w,d){
  box(0x143261,x,-.61,z,w,.1,d);
  for(let i=0;i<w*d*.28;i++){
   const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d;
   flat(i%4?0x1b487a:0x23629b,X,-.55,Z,.5+rand()*2,.12+rand()*.17)
  }
  moving(o=>{
   for(let i=0;i<w*d*.14;i++)flat(i%3?0x349cc2:0x82e6ed,(rand()-.5)*w,0,(rand()-.5)*d,.13+rand()*.45,.042,o)
  },x,-.535,z,(m,t)=>{m.position.x=x+sin(t*1.5)*.29;m.position.z=z+cos(t)*.21})
 }
 function jewelDial(x,z,r,shrine){
  for(const [i,c] of [ink,gold,navy,teal,ink].entries())cyl(c,x,.002+i*.005,z,r*[1,.959,.905,.795,.69][i],.005,r*[1,.959,.905,.795,.69][i],36);
  for(let i=0;i<24;i++){
   const a=i*tau/24,b=r*.845;
   cut(i%3?aqua:lemon,x+b*sin(a),.02,z+b*cos(a),i%3?.04:.073,.025)
  }
  if(shrine){
   for(const d of [-1,1]){
    const m=cut(d>0?teal:sky,x+d*.215,.035,z,.39,.016,.91);m.rotation.y=-d*.19;
    for(let v=0;v<3;v++)for(let j=0;j<6;j++){
     const at=u=>[x+d*(.64+u*.12),.039,z+.22*(v-1)+.099*cos(u*1.13)];
     beam(v===1?gold:aqua,at(j),at(j+1),.05)
    }
   }
  }else{
   for(let i=0;i<8;i++){
    const a=i*PI/4,b=i%2?.51:.66;
    cut(i%2?teal:sky,x+b*sin(a),.03,z+b*cos(a),.2,.017,b).rotation.y=a
   }
   cut(gold,x,.051,z,.34,.017,.34)
  }
 }
 function shrine(){
  sea(9,10,49,44);
  for(let i=0;i<37;i++){
   const x=-9+i,h=4.4+Math.min(5,Math.abs(x-9)*.7)+rand()*2;
   cyl(i%3?0x272955:0x2b4173,x,h*.5-.7,-.6+rand()*.31,1.25,h,1.5,6,.14)
  }
  // Illuminated opening high in the grotto and its reflection.
  for(const [i,c] of [0x14738f,0x2daec5,0x87fff1,pearl].entries())
   cyl(c,9,3.31,2.12+i*.035,2.64-i*.33,.04,2.64-i*.33,42).rotation.x=PI/2;
  for(let i=0;i<45;i++)flat(i%4?0x5ce4e9:pearl,9+(rand()-.5)*2.57,-.48,2.3+rand()*4,.27+rand(),.052);
  for(const d of [-1,1]){
   falls(9+d*5.55,2.52,2.09,6.9);falls(9+d*7.15,2.57,.61,5.67);
   for(let i=0;i<22;i++){
    const x=9+d*(8.71+rand()*1.9),z=i+.37,h=2.8+4.05*rand();
    cyl([0x222656,0x414178,0x3c3863][i%3],x,h*.5-.77,z,1.4,h,1.56,6,.13);
    if(i%4===0)cluster(9+d*7.38,z,1.3+rand()*1.35,(i/4)%3)
   }
   for(const [r,z,h,lit] of [[3.49,5,3.4,false],[3.66,10,1.86,true],[5.96,13,2.47,false],[4.39,17,2.21,true],[2.24,19.5,1.25,false]]){
    const x=9+d*r;
    cyl(steel,x,h/2-.26,z,.41,h+.52,.41,8,.83);
    box(ink,x,h*.46,z+.356,.18,h*.88,.08);box(aqua,x,h*.46,z+.405,.04,h*.79,.02);
    for(const [y,c,R] of [[0,navy,.64],[.17,steel,.51],[h-.19,gold,.48],[h,0x99bfd3,.56]])
     cyl(c,x,y,z,R,.156,R,8);
    if(lit){
     cyl(brass,x,h+.136,z,.32,.16,.32,8,1.27);
     moving(o=>{
      cut(0xff5222,0,.31,0,.27,.44,.27,o);
      cut(gold,0,.26,.08,.24,.38,.24,o);
      cut(lemon,0,.14,.195,.135,.225,.135,o)
     },x,h+.233,z,(m,t)=>{m.scale.y=.95+sin(t*7+x)*.129;m.rotation.z=.12*sin(t*5+z)})
    }else crystal(x,h+.08,z,1.04,teal,sky);
   }
   cluster(9+d*5.82,16,1.93,1)
  }
  // Polished procession tiles cut to the exact outline of the shrine path.
  const span=[1,2,3,4,4,4,3,2,1,1,0];
  for(let j=0;j<span.length;j++){
   const z=j+9,w=span[j];
   box(0x485783,9,-.44,z,2*w+1,.81,1);
   for(let i=-w;i<=w;i++){
    box([0x89acc2,0x7994b3,0x9fbed0][Math.floor(rand()*3)],9+i,-.044,z,.97,.086,.97);
    flat(0xc7e9ec,9+i,.002,z-.39,.87,.04);
    if(Math.abs(i)===w)for(const s of [-1,1]){
     if(w&&s*i<0)continue;
     flat(navy,9+i+s*.39,.004,z,.2,1);flat(gold,9+i+s*.41,.008,z,.064,.93);
    }
   }
  }
  jewelDial(9,13,2.23,true);exit(9,19,1.17,gold);
  // A silent pair of gold eyes below the water, before the guardian emerges.
  for(let i=0;i<3;i++){
   const m=ring([aqua,sky,teal][i],9,-.437+i*.008,7.81,1,.023,dynamic,48);
   anim.push(t=>{const a=(t*.45+i/3)%1;m.scale.set(1.03+2.17*a,.58+1.28*a,1)})
  }
  moving(o=>{
   for(const d of [-1,1]){
    ball(0x1c1636,d*.44,0,0,.48,.216,.44,o).rotation.z=d*.34;
    cut(lemon,d*.415,.129,.18,.306,.103,.24,o).rotation.z=d*.32;
    cut(ink,d*.394,.194,.228,.053,.095,.12,o)
   }
  },9,-.033,7.81,(m,t,p)=>{m.visible=!p.crest;m.position.y=.027+.072*sin(t*1.53)})
 }
 function cavern(){
  // Mirror the seeded irregular coastlines. The chart's collision mask then
  // distinguishes crystal outcrops from walkable ground on those islands.
  const seed=rng(251736),floor=new Map(),span=new Map(),id=(x,z)=>x+','+z;
  const chambers=[[22,32,7,4,0],[7,25,5,5,1],[8,10,6,5,2],[22,20,6,5,1],[37,25,5,5,2],[36,10,6,5,0],[22,8,5,4,0]];
  for(const [x,z,w,d,k] of chambers)for(let i=-w;i<=w;i++)for(let j=-d;j<=d;j++){
   if((i/(w+.35))**2+(j/(d+.35))**2<.94+seed()*.18)floor.set(id(x+i,z+j),k)
  }
  for(const [a,b,c,d] of [[7,10,7,25],[37,10,37,25],[7,22,37,22],[7,28,7,30],[37,28,37,30],[7,30,37,30],[22,8,22,20],[8,10,22,10],[22,10,36,10]]){
   const v=a===c;
   for(let x=a;x<=c;x++)for(let z=b;z<=d;z++)for(let h=-1;h<=1;h++){
    const key=id(v?x+h:x,v?z:z+h);if(!floor.has(key))span.set(key,[v,h])
   }
  }
  sea(22,19,72,65);
  for(let i=-5;i<52;i++){
   const h=5+3*rand();
   cyl(i%2?0x303264:0x482e73,i,h/2-.67,rand(),1.32,h,1.78,6,.32);
   if(i%4===0)crystal(i,-.53,1.49,h*.85,0x555599,0x989fff);
  }
  for(const x of [1,17,27,43])falls(x,2,1.88,5.33);
  for(const x of [-1.45,45.45])for(let j=0;j<42;j+=1.55){
   const h=2+4*rand();
   cyl(j%2>1?0x313162:0x383765,x,h*.5-.63,j,1.41,h,1.8,6,.19);
  }
  const stone=[[0x254271,0x496da2,0x8198cf,0x99e6ff],[0x184c66,0x196681,0x30919b,0x80ffdf],[0x4e3571,0x705095,0x9767bf,0xedacff]];
  for(let z=0;z<world.H;z++)for(let x=0;x<world.W;x++){
   const key=id(x,z),k=floor.get(key);
   if(k===undefined||z===36&&x>=19&&x<=25)continue;
   const [side,mid,light,edge]=stone[k];
   // One broad slab per row keeps the draw cost low even in software.
   if(floor.get(id(x-1,z))!==k){
    let w=1;while(floor.get(id(x+w,z))===k&&!(z===36&&x+w===19))w++;
    box(side,x+(w-1)/2,-.415,z,w,.83,1);flat(mid,x+(w-1)/2,.001,z,w,1)
   }
   if(rand()<.58)flat(rand()<.4?side:light,x+rand()*.46-.23,.004,z+rand()*.47-.224,.14+rand()*.41,.075);
   for(const [u,v] of [[0,-1],[0,1],[1,0],[-1,0]]){
    const other=id(x+u,z+v);if(floor.has(other)||span.has(other))continue;
    flat(light,x+u*.403,.006,z+v*.403,u?.19:1,u?1:.19);
    flat(edge,x+u*.464,.008,z+v*.464,u?.071:.96,u?.96:.071);
   }
   if(world.blocked.has(key)&&z<36&&!(z===4&&x>=20&&x<=24)){
    cluster(x,z,.99+rand()*.587,k)
   }
  }
  for(const [key,[v,h]] of span){
   const [x,z]=key.split(',').map(Number);
   flat(oak,x,-.026,z,1,1);
   for(const s of [-.25,.25]){
    box(h?wood:0xd48656,x+(v?0:s),-.11,z+(v?s:0),v?1:.476,.22,v?.476:1);
    flat(h?0xe59c57:0xffcd80,x+(v?0:s-.18),.004,z+(v?s-.18:0),v?.9:.057,v?.057:.9)
   }
   if(!h)continue;
   const u=x+(v?h*.399:0),w=z+(v?0:h*.399);
   box(gold,u,.415,w,v?.055:1,.055,v?1:.055);
   if((v?z:x)%2===0){
    box(oak,u,.065,w,.16,1.03,.16);box(gold,u,.53,w,.204,.135,.204);cut(lemon,u,.65,w,.116)
   }
  }
  for(const [x,z,k] of [[2,4,2],[13,2,1],[32,3,2],[43,4,0],[13,15,2],[31,15,1],[2,17,2],[43,18,0],[1,34,0],[5,35,1],[39,35,2],[43,34,1],[16,37,2],[28,37,1]]){
   if(!world.blocked.has(id(x,z)))continue;
   cyl(stone[k][0],x,-.33,z,.67,.75,.61,7,.87);cluster(x,z,1.66+rand()*1.03,k);
  }
  exit(22,35.72,2.27,sky);
  jewelDial(22,20,2.65,false);
  const shards=[[5,26],[6,8],[26,18],[39,8],[38,28]];
  for(const [i,[x,z]] of shards.entries()){
   const a=i*tau/5,u=22+sin(a)*1.76,v=20-cos(a)*1.76;
   cut(ink,u,.054,v,.397,.04);cut(teal,u,.073,v,.324,.04);
   moving(o=>{cut(gold,0,0,0,.335,.059,.335,o);cut(lemon,0,.041,0,.214,.054,.214,o)},u,.111,v,(m,t,p)=>m.visible=i<p.moon.shards.length);
   cyl(ink,x,.018,z,.565,.034);ring(sky,x,.039,z,.498,.056);
   moving(o=>{
    cut(gold,0,0,0,.353,.67,.353,o);
    cut(lemon,0,.12,0,.366,.529,.366,o).rotation.y=PI/4;
    for(let j=0;j<4;j++)cut(pearl,.435*cos(j*1.57),.29*sin(j*1.57),.435*sin(j*1.57),.064,.097,.064,o)
   },x,1,z,(m,t,p)=>{
    m.visible=!p.moon.shards.includes(i);
    m.rotation.y=t*1.24+i;m.position.y=.981+sin(t*2.06+i)*.15
   })
  }
  // Crescent above the chest, with an open, lit inner edge.
  box(0x312b58,22,-.055,4,4.8,1.004,.83);box(gold,22,.474,4,4.81,.072,.838);
  const path=new T.Shape();path.moveTo(.26,1.55);
  path.bezierCurveTo(-2.59,1.34,-1.7,-2.14,.34,-1.43);
  path.bezierCurveTo(.85,-1.26,1.2,-.84,1.31,-.51);
  path.bezierCurveTo(-.02,-1.66,-1.84,.47,.26,1.55);
  const moonShape=new T.ExtrudeGeometry(path,{depth:.24,bevelThickness:.05,bevelSize:.045,bevelSegments:1,curveSegments:12});
  part(base,moonShape,lemon,22,2.173,4,1,1,1);
  for(let i=0;i<2;i++)cut(pearl,22.63,2.81,4.12,i?.32:.085,i?.089:.33,.108);
  for(const [i,c] of [navy,gold,0x8836ac,navy].entries())cyl(c,22,.005+i*.008,6,2.3-i*.25,.008,1.01-i*.119,24);
  const chest= new T.Group();dynamic.add(chest);
  const body=new T.Group();
  box(wood,0,.381,0,1.6,.671,.873,body);box(ink,0,.73,0,1.517,.054,.799,body);
  for(const d of [-1,1])box(gold,d*.568,.383,0,.125,.706,.92,body);
  cut(mint,0,.553,.46,.164,.174,.092,body);chest.add(batch(body));
  const lid=moving(o=>{
   box(brass,0,.16,.429,1.68,.332,.93,o);
   box(gold,0,.029,.431,1.724,.092,.969,o);
   for(const d of [-1,1])box(gold,d*.568,.165,.429,.132,.36,.951,o)
  },0,.746,-.432,(m,t,p)=>{
   const opened=p.moon.found.includes('moonCaveChest');
   m.rotation.x=opened?-1.53:0;
   chest.position.set(22,.028,opened?5.07:6);chest.scale.setScalar(opened?.778:1)
  });chest.add(lid)
 }
 function village(){
  const clinic=kind==='moonClinic',mart=kind==='moonMart',home=kind==='moonHome',lab=kind==='moonLab';
  const [shade,mid,light]=clinic?[0x17506b,0x0d928f,0x5fe3c8]:mart?[0x572357,0xb53171,0xff8ca1]:
    home?[0x582b52,0xa65249,0xf38a5c]:[0x283065,0x3a6bb3,0x66eafa];
  const colors=clinic?[0x99d7dc,0x8cc0d1]:lab?[0x546d97,0x405584]:[0xb56343,0xd07b4d,0xd68860,0xb85642];
  box(shade,7,-.229,7,14.41,.42,9.66);
  for(let z=3;z<12;z++)for(let x=1;x<=13;x++){
   if(clinic||lab){
    flat(colors[(x+z)%2],x,0,z,.974,.974);flat(0x91b8cd,x,.003,z-.444,.933,.033)
   }else for(const dz of [-.25,.25]){
    flat(colors[Math.floor(rand()*4)],x,0,z+dz,.982,.478);
    flat(0xdf926a,x,.002,z+dz-.208,.92,.026)
   }
  }
  box(shade,7,-.046,2,13.65,.082,1.036);
  const backStart=base.children.length;
  box(shade,7,1.98,2.076,14.34,4.46,.704);
  for(let i=0;i<27;i++)box(mid,.513+i*.5,2.12,2.442,.475,3.78,.131);
  for(const [y,c,h] of [[.186,shade,.34],[.42,brass,.096],[3.934,shade,.431],[4.131,light,.102],[3.716,gold,.069]])
   box(c,7,y,2.465,14.38,h,.32);
  const backEdge=base.children.length;
  for(let i=backStart;i<backEdge;i++)base.children[i].position.z-=.806;
  for(const d of [-1,1]){
   const x=7+d*6.92;
   box(shade,x,.325,7,.819,.987,9.83);
   box(mid,x,.827,7,.84,.129,9.87);box(brass,x,.893,7,.661,.061,9.8);
   for(let z=3;z<12;z+=2){
    box(shade,x,.584,z,.91,1.37,.55);box(gold,x,1.257,z,.94,.136,.57);
    box(mid,x,1.35,z,.948,.115,.567);
   }
   box(shade,7+3.953*d,.188,11.883,5.89,.75,.587);
   box(mid,7+3.953*d,.58,11.883,5.94,.114,.618);
   box(gold,7+3.953*d,.654,11.883,5.87,.044,.501);
   const u=7+d*6;
   cyl(wood,u,.257,11,.28,.504,.28,8,1.42);cyl(lemon,u,.507,11,.429,.064,.429,8);
   for(let i=-2;i<3;i++){
    const h=.532-.081*Math.abs(i);
    cut(i%2?0x21836b:0x45b981,u+i*.134,.624+h*.5,11+i%2*.097,.165,h,.135).rotation.z=-i*.34;
   }
   for(const [y,c,h,r] of [[1.742,brass,.162,.237],[2.135,lemon,.67,.191],[2.532,brass,.212,.27]])
    cyl(c,7+d*5.978,y,1.888,r,h,r,8)
  }
  exit(7,11.36,2.11,light);
  // Bordered household rug with a bespoke medical, sea, gem or moon seal.
  for(const [i,c] of [shade,gold,mid].entries())flat(c,7,.007+i*.004,7.33,4.31-.186*i,5.86-.19*i);
  for(const d of [-1,1])for(let j=0;j<8;j++)cut(j%2?light:gold,7+d*1.703,.02,5+j*.665,.109,.01,.164);
  for(const [i,c] of [shade,light,ink].entries())cyl(c,7,.017+i*.005,7.45,1.424-i*.079,.005,1.424-i*.079,32);
  for(let j=0;j<8;j++)cut(j%2?light:gold,7+sin(j*PI/4)*1.08,.033,7.45+cos(j*PI/4)*1.08,.091,.021);
  if(clinic){
   cyl(teal,7,.031,7.45,.898,.005,.898,24);
   flat(pearl,7,.039,7.45,.38,1.39);flat(pearl,7,.039,7.45,1.39,.38)
  }else if(home){
   ring(lemon,7,.033,6.92,.26,.111);flat(lemon,7,.033,7.559,.132,.931);flat(lemon,7,.033,7.389,.82,.117);
   for(const d of [-1,1])beam(lemon,[7,.041,8.07],[7+d*.668,.041,7.784],.105)
  }else if(mart){
   for(const [i,c] of [gold,coral,pink].entries())cut(c,7,.034+i*.011,7.45,.819-.182*i,.009,.901-.19*i)
  }else{
   cyl(lemon,7,.034,7.45,.717,.005,.717,24);
   cyl(ink,7.226,.039,7.306,.632,.005,.632,24);cut(aqua,7.33,.05,7.157,.141,.023,.237)
  }
  function windowAt(x,w){
   box(shade,x,2.012,2.535,w+.24,2.89,.24);box(gold,x,2.012,2.67,w+.14,2.713,.128);
   box(0x28336e,x,2.012,2.751,w,2.567,.06);
   box(0x6457ac,x,1.776,2.796,w,.846,.043);box(0x117ea5,x,1.114,2.807,w,.768,.052);
   for(let j=0;j<13;j++)cut(sky,x+(rand()-.5)*(w-.18),2.356+.766*rand(),2.807,.031,.049,.032);
   for(let j=0;j<6;j++)box(j%2?aqua:lemon,x-w*.129,.905+.113*j,2.846,.362+j*.119,.043,.029);
   cyl(pearl,x-w*.129,2.473,2.811,.423,.052,.423,24).rotation.x=PI/2;
   for(let i=-1;i<=1;i++)box(shade,x+i*w*.238,1.964,2.901,.09,2.65,.094);
   box(brass,x,.713,2.794,w+.42,.161,.444);box(gold,x,.813,2.816,w+.32,.046,.423)
  }
  function bottles(x){
   box(shade,x,2.032,2.626,3.291,2.992,.267);
   for(let j=0;j<3;j++){
    const y=.624+j*.938;
    box(wood,x,y,2.802,3.332,.151,.512);box(gold,x,y+.089,3.04,3.302,.061,.05);
    for(let k=0;k<5;k++){
     const u=x+(k-2)*.592,h=.301+rand()*.201,c=[aqua,pink,mint,lemon,violet][(k+3*j)%5];
     cyl(c,u,y+.077+h*.5,2.88,.179,h,.179,6,.82);cyl(brass,u,y+h+.161,2.88,.109,.187,.109,6)
    }
   }
  }
  const muralStart=base.children.length;
  if(home){
   windowAt(3,2.98);windowAt(11,2.98);
   box(oak,7,2.088,2.682,4.172,2.659,.26);
   const net=(i,j)=>[5.23+.354*i,3.156-.342*j-.368*sin(PI*i/10),2.85];
   for(let i=0;i<10;i++)for(let j=0;j<5;j++)for(let a=0;a<2;a++)beam(0xffd18a,net(i,j+a),net(i+1,j+1-a),.028);
   for(let i=0;i<6;i++)ball(i%2?coral:pearl,...net(i*2,0),.169,.217,.174)
  }else{
   windowAt(7,4.662);bottles(3);bottles(11)
  }
  for(let i=muralStart;i<base.children.length;i++)base.children[i].position.z-=.806;
  function counter(x,z,d,c){
   box(shade,x,.422,z,2.85,.84,d-.13);
   box(c,x,.856,z,2.976,.14,d-.034);box(gold,x,.721,z,2.91,.067,d-.067);
   for(let i=-1;i<=1;i++){
    box(mid,x+i*.94,.413,z+d/2-.054,.897,.471,.081);
    box(lemon,x+i*.94,.539,z+d/2+.012,.285,.049,.091)
   }
  }
  function bed(x,patch){
   counter(x,5,3,patch?oak:steel);
   box(pearl,x,1.058,5,2.75,.274,2.824);box(0xfff8da,x,1.279,4.082,2.282,.24,.641);
   box(patch?oak:mid,x,1.243,5.452,2.819,.209,2.019);
   if(patch){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
     const X=x+(i-2)*.541,z=5.452+(j-1)*.636;
     flat((i+j)%2?pink:coral,X,1.349,z,.523,.619);cut(gold,X,1.356,z,.112,.012,.16)
    }
   }else{
    flat(light,x,1.354,5.454,2.698,1.831);
    flat(pearl,x,1.358,4.72,2.698,.143);flat(pearl,x,1.358,6.181,2.698,.143);
    flat(shade,x,1.358,5.449,.317,1.103);flat(shade,x,1.359,5.449,1.103,.317)
   }
  }
  function screen(x,barcode){
   counter(x,9.5,2,steel);
   const panel=new T.Group();panel.rotation.x=-1.101;panel.position.set(x,1.225,9.298);base.add(panel);
   box(ink,0,0,0,2.696,1.5,.127,panel);box(teal,0,0,.071,2.58,1.396,.042,panel);box(navy,0,0,.109,2.438,1.265,.049,panel);
   for(let j=-1;j<=1;j++)box(0x375986,0,j*.301,.139,2.38,.031,.014,panel);
   if(barcode){
    for(let i=0;i<17;i++)box(i%4?pearl:aqua,.127*(i-8),0,.157,i%3?.052:.108,.99,.022,panel);
   }else{
    const wave=i=>[i*.099,(clinic?Math.sin(i*1.18)*.62/(1+i*i*.104):sin(i*.741)*.218+cos(i*1.7)*.133),.17];
    for(let i=-11;i<11;i++)beam(mint,wave(i),wave(i+1),.053,panel)
   }
   for(let j=-2;j<=2;j++)box([gold,coral,mint,aqua,pearl][j+2],x+j*.512,.992,10.228,.41,.145,.314);
   // Keep the advancing cursor precisely aligned to the tilted glass.
   moving(o=>box(barcode?coral:sky,0,0,0,barcode?2.25:.052,barcode?.048:1.134,.036,o),x,1.225,9.298,(m,t)=>{
    const f=(t*.571)%1-.5;
    m.position.set(barcode?x:x+2.236*f,1.406+(barcode?.521*f:0),9.39-(barcode?1.014*f:0));m.rotation.x=-1.101
   })
  }
  if(clinic||lab){
   for(const x of [3,11]){
    if(clinic)bed(x,false);
    else{
     box(shade,x,.121,5,2.828,.242,2.828);
     for(const [y,c,r] of [[.17,shade,1.415],[.34,brass,1.31],[.49,mid,1.24],[.563,aqua,1.173],[.626,navy,1.101],[2.437,mid,.852],[2.541,sky,.765],[2.611,shade,.691]])
      cyl(c,x,y,y>2?5.263:5,r,y<.32?.346:.128,y>2?r*.782:r,12);
     for(const d of [-1,1]){
      cyl(teal,x+d*.768,1.534,5.216,.124,1.897);box(sky,x+d*.768,1.534,5.331,.065,1.786,.037)
     }
     moving(o=>{
      cut(x===3?blue:violet,0,0,0,.536,.745,.536,o);
      cut(x===3?aqua:pink,0,.08,0,.517,.681,.517,o).rotation.y=.771
     },x,1.644,5,(m,t)=>{m.position.y=1.521+.064*sin(t*2.3+x);m.rotation.y=t*1.26});
    }
    screen(x,lab&&x===11)
   }
  }else if(mart){
   for(let i=0;i<16;i++){
    const x=7+(i-7.5)*.795,c=i%2?pearl:pink;
    box(c,x,3.916,1.998,.798,.164,.779).rotation.x=.287;
    ball(c,x,3.704,2.331,.433,.303,.108)
   }
   for(const x of [3,11])for(const z of [4.5,9.5]){
    counter(x,z,2,wood);
    if(x===11&&z===9.5){
     box(steel,10.527,1.135,9.51,1.511,.454,1.198);
     box(ink,10.529,1.616,9.136,1.448,.618,.234);box(teal,10.529,1.628,9.267,1.271,.466,.055);
     for(let j=0;j<8;j++)box(j%2?mint:pearl,10.528+(j%4-1.5)*.344,1.42,9.614+.252*(j>>2),.261,.132,.208);
     for(let i=0;i<5;i++)cyl(i%2?gold:lemon,11.791+i*.034,.982+i*.112,9.754,.329,.109,.329,10);
    }else for(let i=0;i<6;i++){
     const u=x+(i%3-1)*.863,v=z+(i>=3?.423:-.423);
     if(x===11)cut(violet,u,1.258,v,.346,.398,.346);
     else if(z===4.5){
      ball(coral,u,1.231,v,.309,.324,.309);cyl(steel,u,1.582,v,.119,.283,.119,6);cyl(gold,u,1.734,v,.173,.119,.173,6)
     }else{
      cyl(gold,u,1.061,v,.341,.253,.341,8);cut(mint,u,1.184,v,.25,.16,.25)
     }
    }
   }
  }else{
   bed(3,true);counter(11,4.5,2,oak);counter(11,9.5,2,oak);
   ring(brass,11,1.676,5.057,.882,.175).rotation.x=0;
   for(let j=0;j<8;j++)beam(brass,[11,1.676,5.057],[11+sin(j*PI/4)*.963,1.676+cos(j*PI/4)*.963,5.057],.114);
   cyl(gold,11,1.676,5.078,.273,.178).rotation.x=PI/2;cut(aqua,11,1.676,5.181,.156);
   for(const d of [-1,1]){
    box(wood,11+d*.605,1.039,9.482,1.17,.14,1.573).rotation.z=d*.087;
    box(pearl,11+d*.582,1.131,9.482,1.125,.084,1.462).rotation.z=d*.087;
    for(let j=0;j<5;j++)box(steel,11+d*.59,1.177,9.057+j*.178,.699,.018,.042).rotation.z=d*.087;
   }
   box(coral,10.888,1.158,10.037,.154,.061,.582);
   cyl(oak,3,.462,9.5,.347,.924,.347,8);cyl(gold,3,.921,9.5,1.47,.113,.98,16);cyl(0xf6bb86,3,1.018,9.5,1.372,.102,.908,16);
   ball(coral,3,1.317,9.264,.354,.35,.354);cyl(gold,3,1.691,9.264,.223,.112);
   for(const d of [-1,1]){
    const u=3+d*.754;
    cyl(pearl,u,1.11,9.811,.331,.048);cyl(blue,u,1.277,9.811,.22,.337);cyl(oak,u,1.454,9.811,.168,.024);
    for(let j=0;j<2;j++)moving(o=>ball(pearl,0,0,0,.042,.086,.051,o),u,1.66,9.811,(m,t)=>{
     const f=(t*.86+j*.5)%1;m.position.set(u+.083*sin(f*7),1.567+f*.72,9.811);m.scale.setScalar(1-f)
    })
   }
  }
 }
 if(kind==='shrine')shrine();else if(kind==='moonCave')cavern();else village();
 return (t,p,film)=>{for(const tick of anim)tick(t,p,film)}
};
})(window.THREE);
;

// moon-props.js
// Moonwake Reef. The chart determines what can be collected and which duels
// are complete. All coordinates are tile centres in the same frame as the NPCs.
(function(T){
'use strict';
window.makeMoonProps=function(base,{batch,dynamic}){
 const {PI,sin,cos}=Math,sides=[-1,1],group=()=>new T.Group();
 const cube=new T.BoxGeometry(),crystal=new T.OctahedronGeometry(),shell=new T.IcosahedronGeometry(1,0);
 const tube=new T.CylinderGeometry(1,1,1,9),loop=new T.TorusGeometry(1,.157,5,15);
 const paint=new Map();
 const pearl=0xfff5cf,ink=0x151936,midnight=0x343371,slate=0x626da7,lavender=0xb6bdff,ice=0xd5fffe;
 const brass=0xc57a37,gold=0xffc04a,straw=0xffdf89,chestnut=0x873c36,rose=0xff6384,teal=0x087889,aqua=0x52ffec;
 function put(o,geo,c,x,y,z,w,h=w,d=w){
  if(!paint.has(c))paint.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,paint.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 const box=(o,c,...v)=>put(o,cube,c,...v),stone=(o,c,...v)=>put(o,shell,c,...v);
 const cyl=(o,c,x,y,z,r,h)=>put(o,tube,c,x,y,z,r,h,r);
 function ring(o,c,x,y,z,w,d=w){
  const m=put(o,loop,c,x,y,z,w,d,w);m.rotation.x=PI/2;return m
 }
 function strand(o,c,x,y,z,u,v,w,r){
  const a=new T.Vector3(x,y,z),b=new T.Vector3(u,v,w);
  const m=box(o,c,(x+u)*.5,(y+v)*.5,(z+w)*.5,r,a.distanceTo(b),r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
 }
 function make(o,x,y,z,name){
  const m=batch(o);m.position.set(x,y,z);m.name=name;dynamic.add(m);return m
 }
 // Mesh and pickups are batched independently so that claimed prizes really
 // disappear, even when returning from an interior or restoring a local save.
 function fieldCase(vault){
  const o=group(),rim=vault?gold:aqua,side=vault?0x9d3c74:teal;
  box(o,ink,0,.074,0,.91,.125,.62);
  box(o,side,0,.249,0,.883,.35,.607);
  box(o,ink,0,.435,0,.954,.08,.657);
  box(o,rim,0,.52,0,.927,.143,.643);
  box(o,side,0,.602,0,.836,.066,.552);
  for(const s of sides){
   box(o,rim,s*.327,.256,0,.092,.453,.636);
   box(o,rim,s*.327,.6,0,.096,.106,.57);
   box(o,ink,0,.423,.331*s,.194,.189,.054);
   box(o,vault?gold:pearl,0,.433,.357*s,.139,.116,.033);
   box(o,ink,0,.415,.377*s,.029,.054,.013)
  }
  if(vault){
   for(const s of sides)
    for(let i=0;i<3;i++)put(o,crystal,gold,(i-1)*.226,.227,.319*s,.064,.098,.027);
   box(o,brass,0,.649,0,.3,.039,.3).rotation.y=PI*.25;
   stone(o,aqua,0,.679,0,.152,.105,.152)
  }else{
   box(o,ice,0,.646,0,.4,.036,.122);
   box(o,ice,0,.649,0,.123,.039,.391)
  }
  return o
 }
 // Sailmaker Mara's three missing parts are individually recognisable.
 function netPart(n){
  const o=group();
  if(n===0){
   for(let i=0;i<5;i++)ring(o,i%2?straw:gold,.018*cos(i*2),.066+.082*i,.026*sin(i*2),.359,.306);
   for(const side of sides)box(o,rose,side*.352,.233,0,.133,.453,.108);
   strand(o,brass,.083,.396,-.17,.486,.103,-.21,.08);
   stone(o,straw,.452,.099,-.203,.105,.092,.094)
  }else if(n===1){
   ring(o,brass,0,.079,0,.376,.27);
   for(const s of [-1,0,1]){
    const y=s?.23:.426,z=s?.105:-.044;
    stone(o,brass,s*.239,y,z,.209,.236,.216);
    stone(o,gold,s*.239,y+.059,z,.211,.198,.214);
    cyl(o,pearl,s*.239,y-.012,z,.199,.079);
    cyl(o,rose,s*.239,y+.255,z,.063,.071);
    stone(o,pearl,s*.239-.058,y+.149,z+.155,.046,.049,.026)
   }
  }else{
   const m=group();
   cyl(m,teal,0,0,0,.232,.875);
   for(const side of sides)for(let j=0;j<7;j++){
    const a=PI*2*j/7;
    for(let i=0;i<4;i++){
     const v=a+side*i*.519,w=v+side*.519;
     strand(m,ice,.246*cos(v),i*.208-.416,.246*sin(v),.246*cos(w),(i+1)*.208-.416,.246*sin(w),.029)
    }
   }
   for(const s of sides)cyl(m,gold,0,s*.337,0,.27,.091);
   m.rotation.z=PI*.5;m.position.y=.276;o.add(m)
  }
  return o
 }
 const finds=[];
 function pickup(id,model,x,z,y,gone,tidal=false){
  const item=make(model,x,.057,z,id),g=group();
  put(g,crystal,pearl,0,0,0,.062,.218,.062);
  put(g,crystal,straw,0,0,0,.172,.046,.161);
  put(g,crystal,ice,.165,.12,.083,.054,.1,.044);
  const star=make(g,x,y,z,id+'Sparkle');
  finds.push({item,star,y,gone,tidal});
  return item
 }
 for(const [i,[x,z]] of [[5,27],[22,45],[69,36]].entries())
   pickup('moonNet'+i,netPart(i),x,z,i===1?1.016:.83,s=>s.nets.includes(i));
 for(const [i,[x,z]] of [[25,14],[34,27],[76,46]].entries())
   pickup('moonCache'+i,fieldCase(false),x,z,.995,s=>s.found.includes('moonCache'+i));
 // At low tide, matching glyphs become legible on either side of the tablets.
 // The central one shares its tile with the vault and retracts when it opens.
 function tablet(n){
  const o=group(),c=n===1?gold:aqua;
  box(o,midnight,0,.11,0,1.058,.201,.618);
  box(o,lavender,0,.225,0,1.018,.075,.551);
  box(o,slate,0,.755,0,.868,1.006,.32);
  box(o,lavender,0,1.186,0,.96,.117,.445);
  for(const s of sides){
   box(o,midnight,0,.71,s*.172,.708,.759,.043);
   box(o,slate,s*.414,1.281,0,.194,.187,.406);
   box(o,teal,0,.781,.202*s,.359,.359,.035).rotation.z=PI/4;
   box(o,c,0,.781,.221*s,.293,.293,.033).rotation.z=PI/4;
   box(o,ink,0,.781,.244*s,.166,.166,.027).rotation.z=PI/4;
   put(o,crystal,ice,0,.781,s*.255,.091,.103,.038);
   for(let j=0;j<=n;j++)
    box(o,c,.14*(j-n/2),.435,.202*s,.049,.095,.024);
   box(o,c,.413*s,.709,0,.079,.693,.37)
  }
  return o
 }
 for(const [i,[x,z]] of [[35,54],[45,55],[55,54]].entries())
   pickup('moonSeal'+i,tablet(i),x,z,1.602,s=>s.seals.includes(i),true);
 pickup('moonVault',fieldCase(true),45,55,1.24,s=>s.seals.length!==3||s.chest,true).scale.setScalar(1.224);
 // The two halves part around Reefrazor. When the keeper reties the
 // floats after the battle, the intact net lies low across the paving.
 const repair=group(),torn=group();
 for(const s of sides){
  const x=41+s*1.61;
  cyl(base,chestnut,x,.454,37.47,.115,.918);
  cyl(base,brass,x,.174,37.47,.149,.14);
  cyl(base,gold,x,.917,37.47,.148,.12);
  for(let i=0;i<3;i++)cyl(base,pearl,x,.691+.042*i,37.47,.132,.031);
  for(const broken of [true,false]){
   const g=broken?torn:repair,color=broken?rose:aqua,parts=broken?4:8;
   const height=i=>broken?.773-.117*i:.388-.179*sin(i*PI/16);
   for(let i=0;i<parts;i++){
    const a=s*(1.61-i*1.61/8),b=a-s*1.61/8,u=height(i),v=height(i+1);
    strand(g,straw,a,u,0,b,v,0,.046);
    strand(g,color,a,u,0,b,v-.218,0,.025);
    strand(g,color,a,u-.218,0,b,v,0,.025);
    if(broken&&i===parts-1){
     strand(g,straw,b,v,0,b-.091*s,v-.219,.099,.035);
     strand(g,rose,b,v-.107,0,b-.101*s,v-.219,-.134,.035)
    }
    if(i%2)stone(g,i===3?gold:pearl,a,u,0,.062,.072,.064)
   }
  }
 }
 box(torn,pearl,-1.389,.492,.064,.333,.235,.041);
 for(let i=0;i<8;i++)box(torn,ink,-1.508+i*.034,.481,.088,i%3?.015:.029,.147,.012);
 const frayed=make(torn,41,.073,37.47,'moonTorn'),tied=make(repair,41,.073,37.47,'moonMended');
 // Foam flickers between the torn edges, leaving the centre open for the fin.
 const motes=[];
 for(let i=0;i<10;i++)
   motes.push(put(frayed,crystal,i%3?ice:rose,0,0,0,.049,.115,.052));
 const marks=[];
 for(const [id,x,z] of [['rivenReef',31,21],['nella',60,31],['aya',31,39],['ivo',67,44],['lux',39,49],['sol',51,49]]){
  const o=group();
  ring(o,gold,0,0,0,.439).scale.z=.135;
  cyl(o,midnight,0,.025,.438,.24,.034);
  strand(o,gold,-.142,.059,.461,-.051,.059,.562,.059);
  strand(o,gold,-.051,.059,.562,.151,.059,.35,.059);
  marks.push([id,make(o,x,.126,z,'moonWin-'+id)])
 }
 return function(t,progress,film=-1,cam){
  const s=progress.moon;
  // Match the shoals' smoothstep in makeMoonLand3, in both directions.
  const v=film<0?1:Math.min(1,Math.max(0,(film-.19)/1.67)),u=v*v*(3-2*v),k=progress.low?u:1-u;
  const free=progress.field&&!progress.field.cleared.includes(2);
  frayed.visible=!!free;tied.visible=!free;
  if(free)for(let i=0;i<motes.length;i++){
   const a=(.469*t+i*.277)%1,m=motes[i];
   m.position.set((i%2?1:-1)*(.964+.186*cos(4*a+i)),.29+1.342*a,.377*sin(6*a+i));
   m.scale.setScalar(.106*sin(PI*a));m.rotation.y=t*1.653+i
  }
  for(const [i,{item,star,y,gone,tidal}] of finds.entries()){
   item.visible=!(tidal&&k<.02||gone(s));
   star.visible=item.visible&&(!tidal||k>.85);
   if(!item.visible)continue;
   if(tidal)item.position.y=.058-(1-k)*(y+.61);
   star.position.y=y+.075*sin(2.882*t+i);
   star.rotation.y=t*1.483+i;star.scale.setScalar(.825+.249*sin(4.398*t+i*1.62))
  }
  for(const [id,m] of marks)m.visible=(k>.95||id!=='lux'&&id!=='sol')&&(s.rivals.includes(id)||progress.wins.includes(id))
 }
};
})(window.THREE);
;

// moon-tracks.js
// Repeatable wild encounters. A fourth patch appears on the dry seabed.
window.makeMoonTracks=function(base,{batch,dynamic}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 const ink=0x142b47,glow=0x5cffe8;
 const mats=new Map(),wild=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const dot=(g,c,...a)=>mesh(g,rock,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 for(const {x,y:z,shoal} of reefTracks){
   const bedG=group();
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(bedG,i%2?0xc4e6ce:0x91b6b5,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(bedG,gem,[0x107f78,0x5dd261,0x22947b][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push({icon:bake(b,x,1.14,z),bed:bake(bedG,0,0,0),shoal})
 }
 return (t,p,f,cam)=>{
  wild.forEach(({icon,bed,shoal},i)=>{
   icon.visible=bed.visible=!shoal||p.low&&(f<0||f>1.67);
   icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  })
 }
};
