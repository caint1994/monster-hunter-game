'use strict';
const [altarGames,expertAltars]=(()=>{
 const range=n=>Array.from({length:n},(_,i)=>i);
 function shuffled(a,rng){
  const b=a.slice();
  for(let i=b.length-1;i;i--){const j=rng(i+1);[b[i],b[j]]=[b[j],b[i]]}
  return b
 }
 const square=(i,size)=>'Row '+(1+Math.floor(i/size))+', column '+(1+i%size);
 const button=(key,label,klass,content)=>'<button type="button" class="'+klass+'" data-k="'+key+'" aria-label="'+label+'">'+content+'</button>';
 const sprite=(inner,n=24)=>'<svg aria-hidden="true" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges">'+inner+'</svg>';
 const fill=(colour,d)=>'<path fill="'+colour+'" d="'+d+'"/>';
 const bed=sprite(
  fill('#052229','M5 20h14v1h2v1H3v-1h2zM3 12h4v1h2v1h2v-3h2v4h3v-2h3v-1h4v4h-1v2h-2v1h-5v2H9v-2H5v-1H3v-2H2v-4z')+
  fill('#16947c','M3 13h4v1h2v2h2v2H6v-1H4v-2H3zM21 13h1v2h-1v2h-3v1h-4v-2h2v-1h2v-1h3z')+
  fill('#84db99','M3 13h4v1h2v1H5v-1H3zM19 14h2v1h-2v1h-2v-1h2zM11 13h2v7h-2z')+
  fill('#a0f1d5','M9 19h2v1H9zM15 20h2v1h-2z')+
  fill('#152545','M10 5h1V4h2v1h1v2h2v2h1v4h-2v2H9v-2H7V9h1V7h2z')+
  fill('#5a83ad','M10 8h1V6h2v2h2v2h1v2h-2v2h-4v-1H9v-2H8V9h2z')+
  fill('#92bcd2','M9 9h2V7h1v3h-1v2H9z')+
  fill('#daf5df','M10 8h1v2h-1z')+
  fill('#3ba98b','M8 11h1v1h2v1h3v-1h2v1h-1v2H9v-2H8z')
 );
 const bloom=sprite(
  fill('#032729','M3 21h18v1H3zM2 15h5v1h3v-4h4v4h3v-1h5v3h-2v2h-5v1H9v-1H4v-2H2z')+
  fill('#37bc7e','M3 16h4v1h3v2H5v-2H3zM14 17h3v-1h4v1h-2v2h-5zM11 12h2v8h-2z')+
  fill('#bfe87c','M3 16h4v1H3zM17 16h4v1h-4zM11 18h1v2h-1z')+
  fill('#62234a','M9 2h6v1h1v3h4v1h1v5h-2v1h-2v4h-2v1h-2v-1h-2v1H8v-1H7v-4H5v-1H3V7h1V6h4V3h1z')+
  fill('#ed5272','M10 3h4v1h1v3h4v1h1v3h-2v1h-2v4h-3v-2h-2v2H8v-4H6v-1H4V8h1V7h4V4h1z')+
  fill('#ff9e9a','M10 3h4v1h1v3h-2v2h-2V7H9V4h1zM5 7h3v1h2v3H5zM15 7h4v3h-4zM8 12h3v2h-1v1H8zM14 12h2v3h-2z')+
  fill('#ffe2bc','M10 4h3v1h-3zM5 8h3v1H5zM16 7h2v1h-2z')+
  fill('#a73e32','M10 7h4v1h1v4h-1v1h-4v-1H9V8h1z')+
  fill('#ffb62c','M10 8h4v4h-4z')+fill('#fffbb9','M10 8h3v1h-1v1h-2z')
 );
 // Cross taps commute and each tap undoes itself. Search from open flowers
 // to obtain a shortest plan for every reachable position, even when the
 // 4×4 layout has many answers. Sorting by mask keeps the original seeds.
 function makeWillow(size,min,max){
  const tiles=range(size*size);
  const crosses=tiles.map(i=>tiles.reduce((bits,j)=>{
   const distance=Math.abs(i%size-j%size)+Math.abs(Math.floor(i/size)-Math.floor(j/size));
   return distance<=1?bits|1<<j:bits
  },0));
  const plans=new Map([[0,[]]]),q=[0];
  for(const state of q){
   const path=plans.get(state);
   for(const i of tiles){
    const changed=state^crosses[i];
    if(plans.has(changed))continue;
    plans.set(changed,[...path,'w'+i]);q.push(changed)
   }
  }
  const starts=q.filter(n=>{
   const turns=plans.get(n).length;
   return turns>=min&&turns<=max&&tiles.filter(i=>n>>i&1).length>=size
  }).sort((a,b)=>a-b);
  return {
   make:rng=>({start:[starts[rng(starts.length)]]}),
   next(c,s,k){
    if(typeof k!=='string'||!/^w(?:[0-9]|1[0-5])$/.test(k))return null;
    const i=Number(k.slice(1));
    return i>=tiles.length?null:[s[0]^crosses[i]]
   },
   win:(c,s)=>s[0]===0,
   solve:(c,s)=>plans.get(s[0]).slice(),
   render(c,s){
    const open=tiles.filter(i=>!(s[0]>>i&1));
    return ['<div class="fa-grid fa-willow'+(size===4?' fa-four':'')+'">'+tiles.map(i=>{
     const closed=s[0]>>i&1;
     return button('w'+i,square(i,size)+(closed?', closed bud':', open flower'),'fa-soil'+(closed?'':' fa-bloom'),closed?bed:bloom)
    }).join('')+'</div>',open.length+' of '+tiles.length+' flowers open']
   }
  }
 }

 // Distinct silhouettes with different midribs also distinguish the leaves
 // when the colour of the foil is hard to see.
 const names=['Maple','Oak','Birch','Fern','Lotus','Clover'];
 const shapes=[
  ['#ff8871','#d94454','#ffda9e','M11 1h2v3h2v3h3V5h3v5h2v2h-2v2h-2v2h-3v3h-3v4h-2v-4H8v-3H5v-2H3v-2H1v-2h2V5h3v2h3V4h2z','M11 5h2v15h-2zM6 10h2v2H6zM8 12h3v2H8zM16 10h2v2h-2zM13 12h3v2h-3z'],
  ['#78eeab','#219984','#e1ffae','M10 1h4v1h2v4h-1v1h4v1h1v3h-1v1h-3v1h2v1h1v3h-1v1h-3v2h-2v3h-2v-3H9v-2H6v-1H5v-3h1v-1h2v-1H5v-1H4V8h1V7h4V6H8V2h2z','M11 4h2v17h-2zM7 9h2v1h2v1H9v-1H7zM15 9h2v1h-2v1h-2v-1h2zM8 15h3v1H8zM13 15h3v1h-3z'],
  ['#ffce56','#e88330','#fffbab','M11 1h2v2h2v2h2v2h2v2h2v6h-2v2h-2v2h-3v1h-1v3h-2v-3h-1v-1H7v-2H5v-2H3V9h2V7h2V5h2V3h2z','M11 5h2v16h-2zM6 10h2v2H6zM8 12h3v2H8zM16 10h2v2h-2zM13 12h3v2h-3z'],
  ['#cfabff','#9365c7','#ffe5ff','M11 1h2v2h2v3h-1v2h2V6h4v3h-2v2h-5v3h2v-2h6v2h-2v2h-6v1h4v3h-4v3h-2v-3H7v-3h4v-1H5v-2H3v-2h6v2h2v-3H6V9H4V6h4v2h2V6H9V3h2z','M11 3h2v18h-2zM5 7h2v1H5zM17 7h2v1h-2zM5 13h3v1H5zM16 13h3v1h-3z'],
  ['#6edfff','#328ccb','#cafbff','M7 3h10v2h3v2h2v9h-2v2h-3v2h-4v3h-2v-3H7v-2H4v-2H2V7h2V5h3z','M11 10h2v11h-2zM6 7h2v2H6zM8 9h2v2H8zM16 7h2v2h-2zM14 9h2v2h-2zM5 13h5v1H5zM14 13h5v1h-5z'],
  ['#ff9edc','#d851a5','#fff6d2','M9 2h6v1h2v2h1v3h-1v2h4v2h2v5h-2v2h-6v-1h-2v5h-2v-5H9v1H3v-2H1v-5h2v-2h4V8H6V5h1V3h2z','M11 5h2v16h-2zM5 12h3v1h3v2H8v-1H5zM16 12h3v2h-3v1h-3v-2h3z']
 ];
 const foliage=shapes.map(([light,shadow,veins,d,m])=>sprite(
  '<g transform="translate(0 1)">'+fill('#041622',d)+'</g>'+fill(light,d)+
  '<svg width="12" height="24" x="12" viewBox="12 0 12 24" overflow="hidden">'+fill(shadow,d)+'</svg>'+fill(veins,m)
 ));
 const swap=sprite(fill('#fff0bb','M6 4h2v3h12v3H8v3H6v-2H4V9H2V8h2V6h2zM16 11h2v2h2v2h2v1h-2v2h-2v2h-2v-3H4v-3h12z'));
 function exchange(s,i){const a=s.slice();[a[i],a[i+1]]=[a[i+1],a[i]];return a}
 function makeBirch(count,min,max){
  const pairs=range(count-1),leaves=range(count);
  // Each neighbouring swap removes at most one inversion of the required order.
  function sort(c,s){
   const steps=[];
   let i;
   while((i=pairs.find(j=>c.order.indexOf(s[j])>c.order.indexOf(s[j+1])))!==undefined){
    steps.push('b'+i);s=exchange(s,i)
   }
   return steps
  }
  const orders=[];
  function permute(a){
   if(a.length===count){
    const n=sort({order:leaves},a).length;
    if(n>=min&&n<=max)orders.push(a);
    return
   }
   for(const l of leaves)if(!a.includes(l))permute([...a,l])
  }
  permute([]);
  return {
   make(rng){
    const order=shuffled(leaves,rng),start=orders[rng(orders.length)].map(i=>order[i]);
    const clues=shuffled(pairs,rng);
    if(count===5)return {order,start,clues};
    // Reversing a clue and exchanging its endpoints preserves the unique order.
    const after=shuffled(pairs,rng).slice(0,2+rng(2));
    return {order,start,clues,after}
   },
   next:(c,s,k)=>typeof k==='string'&&/^b[0-4]$/.test(k)&&+k[1]<pairs.length?exchange(s,+k[1]):null,
   win:(c,s)=>s.every((n,i)=>n===c.order[i]),solve:sort,
   render(c,s){
    let good=0;
    const clues=c.clues.map(i=>{
     const a=c.order[i],b=c.order[i+1],correct=s.indexOf(a)<s.indexOf(b);
     if(correct)good++;
     const reverse=c.after?.includes(i),text=reverse?'after':'before';
     const [l,r]=reverse?[b,a]:[a,b];
     return '<div role="img" aria-label="'+names[l]+' '+text+' '+names[r]+(correct?', correct':'')+'" class="fa-clue'+(correct?' fa-yes':'')+'">'+foliage[l]+'<span>'+text+'</span>'+foliage[r]+'</div>'
    }).join('');
    const row=s.map((v,i)=>'<span role="img" aria-label="Position '+(i+1)+', '+names[v]+'">'+foliage[v]+'</span>').join('');
    const switches=pairs.map(i=>button('b'+i,'Swap '+names[s[i]]+' and '+names[s[i+1]],'fa-swap',swap)).join('');
    return ['<div class="fa-birch'+(count===6?' fa-six':'')+'"><div class="fa-clues">'+clues+'</div><div class="fa-line">'+row+'</div><div class="fa-switches">'+switches+'</div></div>',good+' of '+pairs.length+' clues matched']
   }
  };
 }

 // Bits N E S W. Grow a spanning tree outwards from the acorn.
 const edges=[1,2,4,8];
 const back=d=>edges[(d+2)%4];
 const turn=v=>(v<<1&15)|(v>>3);
 function cedarPuzzle(size){
  const count=size*size,tiles=range(count);
  const adj=(i,d)=>[i-size,i%size===size-1?-1:i+1,i+size,i%size===0?-1:i-1][d];
  function tree(rng,root){
   const s=tiles.map(()=>0),connected=[root];
   while(connected.length<count){
    const links=[];
    for(const i of connected)edges.forEach((b,d)=>{
     const j=adj(i,d);
     if(j>=0&&j<count&&!connected.includes(j))links.push([i,j,b,back(d)])
    });
    const [i,j,b,f]=links[rng(links.length)];
    s[i]|=b;s[j]|=f;
    connected.push(j)
   }
   return s
  }
  function linked(s,root){
   const alive=new Set([root]);
   for(const i of alive)edges.forEach((b,d)=>{
    const j=adj(i,d);
    if((s[i]&b)&&(s[j]&back(d)))alive.add(j)
   });
   return alive
  }
  // Enumerate matched orientations once per layout. The previous row and
  // column constrain each choice. This also catches alternative solutions.
  function options(s,root){
   const draft=[],out=[];
   function visit(i){
    if(i===count){
     if(linked(draft,root).size===count)out.push(draft.slice());
     return
    }
    const up=i>=size&&!!(draft[i-size]&4),left=i%size!==0&&!!(draft[i-1]&2);
    let b=s[i];
    do{
     if(!!(b&1)===up&&!!(b&8)===left&&(i<count-size||!(b&4))&&(i%size!==size-1||!(b&2))){
      draft[i]=b;visit(i+1)
     }
     b=turn(b)
    }while(b!==s[i])
   }
   visit(0);return out
  }
  function path(c,s){
   const lit=linked(s,c.root??4);
   let best=null;
   for(const answer of c.solutions){
    const seq=[];
    for(const i of tiles){
     let b=s[i];
     while(b!==answer[i]){seq.push('c'+i);b=turn(b)}
    }
    if(!best||seq.length<best.length)best=seq
   }
   return best.sort((a,b)=>Number(lit.has(+b.slice(1)))-Number(lit.has(+a.slice(1))))
  }
  function makeCedar(rng){
   const root=size===4?[5,6,9,10][rng(4)]:4;
   const start=tree(rng,root);
   const puzzle={start,solutions:options(start,root)};
   if(size===4)puzzle.root=root;
   const order=shuffled(tiles.filter(i=>start[i]!==15),rng);
   // A tree has 2*(count-1) ends. All joins are necessary, so matching
   // every incoming edge is sufficient when testing connected solutions.
   const scramble=size===4?8+rng(3):4+rng(3);
   for(const i of order.slice(0,scramble))start[i]=turn(turn(turn(start[i])));
   for(const i of order.slice(0,rng(3)))if(![5,10].includes(start[i]))start[i]=turn(turn(turn(start[i])));
   if(size===4&&path(puzzle,start).length<8){
    // A different valid orientation can shorten a scramble. Rotate
    // other tiles until all solutions require at least eight moves.
    for(const i of order.slice(scramble)){
     start[i]=turn(turn(turn(start[i])));
     if(path(puzzle,start).length>=8)break
    }
   }
   return puzzle
  }
  return {
   make:makeCedar,
   next(c,s,k){
    if(typeof k!=='string'||!/^c(?:[0-9]|1[0-5])$/.test(k)||+k.slice(1)>=count||s[+k.slice(1)]===15)return null;
    const n=s.slice(),i=+k.slice(1);n[i]=turn(s[i]);return n
   },
   win:(c,s)=>linked(s,c.root??4).size===count,solve:path,
   render(c,s){
    const root=c.root??4,lit=linked(s,root);
    const html=s.map((b,i)=>{
     const live=lit.has(i),sides=edges.map((bit,d)=>b&bit?['up','right','down','left'][d]:'').filter(Boolean);
     const label=square(i,size)+(i===root?', acorn':'')+', '+sides.join(', ')+(live?', connected':', unconnected');
     const cls='fa-bark'+(live?' fa-live':''),icon=twig(b,live,i===root);
     return b===15?'<span role="img" aria-label="'+label+', fixed" class="'+cls+'">'+icon+'</span>':button('c'+i,label+', rotate clockwise',cls,icon)
    }).join('');
    return ['<div class="fa-grid fa-cedar'+(size===4?' fa-four':'')+'">'+html+'</div>',lit.size+' of '+count+' tiles connected']
   }
  };
 }
 const nut=fill('#703934','M8 9h8v6h-2v2h-4v-2H8z')+
  fill('#f5a42d','M9 10h6v5h-2v1h-2v-1H9z')+fill('#ffe994','M10 11h2v3h-2z')+
  fill('#855839','M11 6h2v2h3v1h1v3H7V9h1V8h3z')+fill('#ffe18b','M11 7h1v2h3v1h1v1H8v-1h1V9h2z');
 function twig(b,live,root){
  const sap=live?'#88ffbf':'#d09462',wood=live?'#308e7a':'#74493e',shine=live?'#efffa7':'#fac37a';
  const tip=edges.includes(b);
  const arms=edges.map((bit,d)=>b&bit?'<g transform="rotate('+90*d+' 12 12)">'+
   fill('#0d1827','M8 0h8v6h-1v7H8V8H7V4h1z')+
   fill(wood,'M9 0h6v5h-1v8H9V7H8V4h1z')+
   fill(sap,'M11 0h2v4h-1v4h1v5h-2V9h-1V3h1z')+
   fill(shine,'M12 1h1v2h-1zM10 5h1v2h-1z')+'</g>':'').join('');
  const bud=fill(wood,'M9 9h6v6H9z')+fill(sap,'M11 11h2v2h-2z');
  const flower=fill('#08242a','M9 7h6v2h2v6h-2v2H9v-2H7V9h2z')+
    fill(live?'#b0f77b':'#818bb2','M10 8h4v2h2v4h-2v2h-4v-2H8v-4h2z')+
    fill(live?'#fbffd4':'#c6c7eb','M10 10h3v3h-3z');
  return sprite(arms+(root?nut:tip?flower:bud))
 }
 return [
  [makeWillow(3,3,5),makeBirch(5,4,7),cedarPuzzle(3)],
  [makeWillow(4,6,7),makeBirch(6,7,11),cedarPuzzle(4)]
 ]
})();
