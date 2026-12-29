'use strict';
const [railGames,expertRailGames]=(()=>{
 const cells=n=>Array.from({length:n},(_,i)=>i);
 const adjacent=n=>cells(n*n).map(i=>[i-n,i%n===n-1?-1:i+1,i+n,i%n===0?-1:i-1]);
 function mix(items,rng){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const rect=(colour,d)=>'<path fill="'+colour+'" d="'+d+'"/>';
 const svg=body=>'<svg aria-hidden="true" viewBox="0 0 40 40">'+body+'</svg>';
 const pixel=body=>'<g shape-rendering="crispEdges">'+body+'</g>';
 const rock=pixel(
  rect('#10172d','M2 21h3v-8h5V9h6V4h12v4h4v8h4v7h3v10h-5v3H5v-4H2z')+
  rect('#39496d','M4 22h3v-8h5v-3h6V6h9v4h3v7h4v7h3v7h-5v3H7v-3H4z')+
  rect('#5b7092','M4 22h3v-8h5v-3h6V6h9v4h-4v6h-4v6h-5v4H4zM26 22h5v3h6v3h-8v3h-6v-6h3z')+
  rect('#a1b0be','M7 15h7v3h-4v4H7zM18 6h8v2h-5v3h-3zM26 22h4v2h-4z')+
  rect('#a3604b','M10 23h4v-4h6v-4h4v6h-4v4h-5v4h-5z')+
  rect('#ffb46a','M10 23h3v3h-3zM16 19h3v3h-3zM21 15h3v3h-3z'));
 const engine=pixel(
  rect('#172136','M2 9h18v7h4v-4h-2V9h11v3h-2v4h4v4h3v10h-4v4H5v-4H2V14H0V9z')+
  rect('#ed653a','M3 11h15v3H3zM5 14h11v13H5zM16 18h16v8H16zM30 28h5v3h-5z')+
  rect('#ffbd5e','M3 11h15v2H3zM16 18h14v3H16zM25 11h6v2h-6zM5 25h23v2H5z')+
  rect('#6d2a40','M17 22h14v3H17zM19 18h2v7h-2zM25 18h2v7h-2z')+
  rect('#71efff','M7 16h7v6H7zM32 19h4v5h-4zM8 29h5v3H8zM20 29h5v3h-5z')+
  rect('#fffae3','M7 16h5v2H9v3H7zM32 19h4v3h-4zM23 4h4v3h-4zM16 2h5v3h-5z'));
 const depot=pixel(
  rect('#0d1428','M8 27h5V10h4V4h11v2h8v13h-9v-2h-8v10h6v4h6v4H8z')+
  rect('#9aaec9','M15 5h3v24h-3zM11 29h12v2H11zM11 32h17v2H11z')+
  rect('#ff963c','M18 6h9v2h7v9h-6v-2H18z')+
  rect('#ffe474','M18 6h9v6h-2v1h-7zM27 8h7v6h-5v-2h-2z')+
  rect('#fff7b9','M18 6h9v2h-9zM28 8h6v2h-6z'));
 const star='<path d="M20 9l3.5 7 8 1-6 6 1.5 8-7-4-7 4 1.5-8-6-6 8-1z" fill="#ffd14a" stroke="#482237" stroke-width="1.8" stroke-linejoin="round"/>';
 const bit=[1,2,4,8],rotate=b=>(b<<1&15)|(b>>3);
 const railNames=['up','right','down','left'];
 const trackArt=(mask,lit)=>{
  const curve=![5,10].includes(mask);
  const angle=90*[3,6,12,9].indexOf(mask);
  const path=curve?'M20 0A20 20 0 0 0 40 20':'M0 20H40';
  const stroke=(width,colour,extra='')=>'<path d="'+path+'" fill="none" stroke="'+colour+'" stroke-width="'+width+'" '+extra+'/>';
  return '<g transform="rotate('+(curve?angle:mask===5?90:0)+' 20 20)">'+
   stroke(19,'#0e192f')+stroke(18,lit?'#178499':'#905537','stroke-dasharray="4 4" stroke-dashoffset="-2"')+
   stroke(13,'#151d32')+stroke(11,lit?'#82f9ff':'#ffbe75')+stroke(7,lit?'#105067':'#3f3040')+
   stroke(5,lit?'#0d3249':'#302c40')+stroke(5,lit?'#269ab1':'#86573f','stroke-dasharray="3 5" stroke-dashoffset="-2"')+
   (lit?stroke(1.5,'#c4ffff','class="rs-pulse" stroke-dasharray="4 12"'):'')+'</g>'
 };
 function railway(expert){
  const n=expert?5:4,adj=adjacent(n),tiles=cells(n*n),routes=[];
  // Build simple source-to-depot paths once. Side tracks and rocks vary by seed.
  function expand(path,seen){
   const i=path[path.length-1];
   if(i%n===n-1&&path[path.length-2]===i-1&&path.length>=(expert?11:7))routes.push(path);
   if(path.length===(expert?15:11))return;
   for(const j of adj[i])if(adj[j]&&!(seen>>j&1))expand([...path,j],seen|1<<j)
  }
  // A connected route never branches or revisits a tile. Enumerating both
  // possible bends at every corner covers shortcuts through decoys as well.
  function solve(c,s){
   let best=null;
   const path=[];
   function visit(i,entry,seen,gotStar){
    if(i===c.depot){
     if(entry===3&&gotStar)best=path.slice();
     return
    }
    if(!s[i]||(seen>>i&1))return;
    let b=s[i],length=path.length;
    do{
     if(best&&path.length>=best.length)break;
     if(b&bit[entry]){
      const exit=bit.indexOf(b^bit[entry]);
      visit(adj[i][exit],exit^2,seen|1<<i,gotStar||i===c.star)
     }
     path.push('r'+i);b=rotate(b)
    }while(b!==s[i]);
    path.length=length
   }
   visit(c.source+1,3,1<<c.source,!expert);
   return best
  }
  function trace(c,s){
   const lit=new Set([c.source]);
   let i=c.source+1,entry=3;
   while(!lit.has(i)&&s[i]&bit[entry]){
    lit.add(i);
    if(i===c.depot)break;
    const exit=bit.indexOf(s[i]^bit[entry]);
    i=adj[i][exit];entry=exit^2
   }
   return lit
  }
  return {
   task:expert?'Turn rails clockwise. Route the train through the gold star to the flag.':'Tap rails to turn them clockwise. Connect the train to the gold flag.',
   tip:expert?'Trace two routes from the star, one to each end. The train can’t use a tile twice.':'Start beside the train. Its first rail must point left. Keep extending the blue line.',
   make(rng){
    if(!routes.length)for(let i=0;i<n*n;i+=n)expand([i,i+1],3<<i);
    for(let attempt=0;;attempt++){
     const route=routes[rng(routes.length)],source=route[0],depot=route[route.length-1];
     const star=expert?route[3+rng(route.length-6)]:-1;
     const start=tiles.map(()=>[3,5,6,9,10,12][rng(6)]);
     for(const i of mix(tiles.filter(i=>!route.includes(i)),rng).slice(0,(expert?5:3)+rng(2)))start[i]=0;
     start[source]=2;start[depot]=8;
     for(let a=1;a<route.length-1;a++){
      const i=route[a];
      start[i]=bit[adj[i].indexOf(route[a-1])]|bit[adj[i].indexOf(route[a+1])]
     }
     const turns=(expert?8:5)+rng(expert?5:3);
     let left=turns;
     for(const i of mix(route.slice(1,-1),rng)){
      const steps=[5,10].includes(start[i])?1:1+rng(2);
      for(let j=0;j<steps&&left;j++,left--)start[i]=rotate(rotate(rotate(start[i])));
      if(!left)break
     }
     const c={source,depot,star,start};
     if(solve(c,start).length>=(expert?8:5))return c;
     // Keep a calibrated board for constant or pathological random sources.
     if(attempt>=24)return expert?
      {source:5,depot:4,star:14,start:[0,0,5,9,8,2,12,9,5,5,6,10,10,12,6,0,3,12,0,10,10,0,12,5,9]}:
      {source:4,depot:15,star:-1,start:[0,12,3,6,2,5,9,10,0,0,3,12,12,0,3,8]}
    }
   },
   next(c,s,k){
    if(typeof k!=='string'||!/^r(?:[0-9]|1[0-9]|2[0-4])$/.test(k))return null;
    const i=+k.slice(1);
    if(!s[i]||i===c.source||i===c.depot)return null;
    const a=s.slice();a[i]=rotate(a[i]);return a
   },
   win(c,s){const a=trace(c,s);return a.has(c.depot)&&(!expert||a.has(c.star))},
   solve,
   render(c,s){
    const lit=trace(c,s);
    const grid=s.map((v,i)=>{
     const active=lit.has(i),src=i===c.source,end=i===c.depot;
     const cls='rs-tile'+(active?' rs-on':'')+(!v?' rs-rock':end?' rs-end':i===c.star?' rs-star':'');
     const label=spot(i,n)+', ';
     if(src||end||!v){
      const img=src?'<path stroke="#8ef5ff" stroke-width="3" d="M30 17H40M30 23H40"/>'+engine:end?
       '<path stroke="#ffc362" stroke-width="3" d="M0 16H16M0 24H16"/>'+depot:rock;
      return '<span class="'+cls+'" role="img" aria-label="'+label+(src?'Train':end?'Depot':'Rock')+'">'+svg(img)+'</span>'
     }
     const ends=railNames.filter((_,k)=>v&bit[k]).join(' and ');
     return slot('r'+i,svg(trackArt(v,active)+(i===c.star?star:'')),cls,label+(i===c.star?'star, ':'')+ends+(active?', connected':'')+', turn clockwise')
    });
    const note=expert&&!lit.has(c.star)?lit.has(c.depot)?'Visit the star before the flag':'Find the star first':expert?'Star linked · Head for the flag':lit.size===1?'Start just right of the train':(lit.size-1)+' rail'+(lit.size===2?'':'s')+' connected';
    return ['<div class="rs-grid" style="--rails:'+n+'">'+grid.join('')+'</div>',note]
   }
  }
 }
 const cargo=(negative,docked)=>{
  const light=negative?'#ffbf9d':'#c8feff',front=negative?'#ff715d':'#56dfef',shade=negative?'#a4384b':'#1682a5';
  return pixel(
   rect('#101934','M3 6h3V3h28v3h3v28h-3v3H6v-3H3z')+
   rect(shade,'M5 7h30v26H5zM7 33h26v2H7z')+
   rect(front,'M6 6h27v24H6z')+
   rect(light,'M7 5h26v3H7zM6 8h3v20H6zM30 8h2v4h-2z')+
   rect('#17253e','M7 8h3v3H7zM29 8h3v3h-3zM7 25h3v3H7zM29 25h3v3h-3zM11 16h17v5H11z'+(negative?'':'M17 10h5v17h-5z'))+
   (docked?rect('#0e3c45','M23 25h15v13H23z')+rect('#9affb1','M25 30h3v2h2v-2h2v-2h2v-2h2v4h-2v2h-2v2h-2v2h-2v-2h-2v-2h-1z'):''))
 };
 const dock=minus=>pixel(
  rect('#775139','M5 5h30v30H5z')+
  rect('#ffdc73','M4 4h11v3H7v8H4zM25 4h11v11h-3V7h-8zM4 25h3v8h8v3H4zM33 25h3v11H25v-3h8z')+
  rect(minus?'#ff9f85':'#fff2b9','M11 18h18v4H11z'+(minus?'':'M18 11h4v18h-4z')));
 const arrow=d=>svg('<g transform="rotate('+d*90+' 20 20)"><path fill="#183751" d="M20 4L38 23H27V37H13V23H2z"/><path fill="#b2f8ff" d="M20 4L36 21H25V34H15V21H4z"/></g>');
 const magnet=svg(pixel(
  rect('#121b35','M4 7h13v18h6V7h13v21h-3v5h-5v3H12v-3H7v-5H4z')+
  rect('#f99053','M6 14h9v13h10V14h9v13h-3v4h-5v3H14v-3H9v-4H6z')+
  rect('#fff1d9','M6 9h9v6H6zM25 9h9v6h-9z')+
  rect('#fbd37d','M7 16h3v10H7zM26 16h3v10h-3zM14 28h12v2H14z')+
  rect('#68efff','M16 3h5V0h3v6h-4v3h-4z')));
 function crane(expert){
  const adj=adjacent(5),tiles=cells(25),dirs=cells(4);
  // The two positive crates are interchangeable. Resolve all collisions at
  // once, propagating stops down a line before committing a move.
  const pack=s=>s[0]+s[1]*25+(s[2]??0)*625;
  function travel(c,s,d){
   const a=s.map((i,j)=>{
    const dest=adj[i][j===2?d^2:d];
    return !adj[dest]||(c.wall>>dest&1)?i:dest
   });
   for(let k=0;k<s.length;k++)for(let i=0;i<s.length;i++)for(let j=0;j<i;j++){
    if(a[i]===a[j]||(a[i]===s[j]&&a[j]===s[i])){a[i]=s[i];a[j]=s[j]}
   }
   if(a[0]>a[1])[a[0],a[1]]=[a[1],a[0]];
   return pack(s)===pack(a)?null:a
  }
  // Generate a goal by travelling outwards by actual turn count. The same
  // search supplies exact move targets and detects unreachable positions.
  function search(c,s,rng){
   const seen=new Set([pack(s)]),q=[{s,path:''}],choices=[];
   const depth=rng?(expert?8:5)+rng(3):Infinity;
   for(const node of q){
    if(node.path.length===depth){
     if(node.s.every(i=>!s.includes(i)))choices.push(node.s);
     continue
    }
    if(!rng&&pack(node.s)===pack(c.goal))return Array.from(node.path,d=>'m'+d);
    for(const d of dirs){
     const next=travel(c,node.s,d);
     if(next&&!seen.has(pack(next))){seen.add(pack(next));q.push({s:next,path:node.path+d})}
    }
   }
   return choices.length?choices[rng(choices.length)]:null
  }
  return {
   task:expert?'Arrows move + crates together and − in reverse. Match each sign to its gold dock.':'Move both crates onto gold docks. Each arrow pulls both one step. Rocks stop them.',
   tip:expert?'The red crate moves against each arrow. Pin a crate at a wall to move the others independently.':'Push one crate against a rock or the edge. It will stay put while the other keeps moving.',
   deadEnd:'The crates can’t reach every dock from here. Undo a move or reset this layout.',
   make(rng){
    for(let a=0;a<40;a++){
     const order=mix(tiles,rng),start=order.splice(0,expert?3:2);
     if(start[0]>start[1])[start[0],start[1]]=[start[1],start[0]];
     const wall=order.slice(0,4+rng(3)).reduce((b,i)=>b|1<<i,0);
     const goal=search({wall},start,rng);
     if(goal)return {start,wall,goal}
    }
    return expert?{start:[16,21,13],wall:6339,goal:[5,14,18]}:{start:[16,21],wall:14403,goal:[15,22]}
   },
   next(c,s,k){return typeof k==='string'&&/^m[0-3]$/.test(k)?travel(c,s,+k[1]):null},
   win:(c,s)=>pack(s)===pack(c.goal),
   solve:(c,s)=>search(c,s),
   render(c,s){
    let count=0;
    const grid=tiles.map(i=>{
     const crate=s.indexOf(i),goal=c.goal.indexOf(i),stone=c.wall>>i&1;
     const match=crate>=0&&goal>=0&&(crate===2)===(goal===2);
     if(match)count++;
     const cls=match?' mc-match':goal>=0?' mc-goal':stone?' rs-rock':'';
     const label=spot(i)+', '+(stone?'rock':crate>=0?(crate===2?'negative':'positive')+' crate':'')+
      (goal>=0?(crate>=0?', ':'')+(goal===2?'negative':'positive')+' dock':'');
     const wrongSign=crate>=0&&goal>=0&&!match?
      rect('#ffdc73','M22 23h17v15H22z')+rect('#30213e','M25 29h11v3H25z'+(goal===2?'':'M29 25h3v11h-3z')):'';
     const image=stone?rock:crate>=0?cargo(crate===2,match)+wrongSign:goal>=0?dock(goal===2):'';
     return '<span class="mc-tile'+cls+'" '+(image?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+(image?svg(image):'')+'</span>'
    }).join('');
    const arrows=[3,0,2,1].map(d=>slot('m'+d,arrow(d),'mc-key','Pull '+railNames[d],!travel(c,s,d)));
    arrows.splice(2,0,'<span class="mc-magnet">'+magnet+'</span>');
    return ['<div class="mc-frame"><div class="mc-grid">'+grid+'</div><div class="mc-keys">'+arrows.join('')+'</div></div>',count+' of '+s.length+' crates docked']
   }
  }
 }
 return [[railway(false),crane(false)],[railway(true),crane(true)]]
})();
