'use strict';
const [signalGames,expertSignalGames]=(()=>{
 function shuffled(a,rng){
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){const j=rng(i+1);[b[i],b[j]]=[b[j],b[i]]}
  return b
 }
 const path=(colour,d)=>'<path fill="'+colour+'" d="'+d+'"/>';
 const sprite=(body,size=32)=>'<svg aria-hidden="true" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges">'+body+'</svg>';
 const spark=sprite(path('#97331e','M13 1h15l-9 11h8L8 31l4-14H4z')+
   path('#ffaf33','M14 2h12l-9 11h7L10 28l4-12H6z')+path('#fff8b2','M15 3h7L12 14H9zM16 14h5l-8 9z'));
 const rod=sprite(
  path('#080f23','M10 2h12v2h4v3h3v4h2v11h-2v4h-4v3h-4v2H11v-2H6v-3H3v-4H1V11h2V7h3V4h4z')+
  path('var(--rim)','M10 3h12v2h4v3h2v4h2v8h-2v4h-3v3h-4v2H11v-2H7v-3H4v-4H2v-8h2V8h2V5h4z')+
  path('var(--shine)','M10 3h12v2H10zM6 5h4v2H6zM4 8h2v4H4zM2 12h3v5H2zM21 23h4v2h-4zM25 20h2v3h-2z')+
  path('#131d34','M10 6h12v2h3v4h2v8h-2v3h-3v2H10v-2H7v-3H5v-8h2V8h3z')+
  path('var(--lens)','M11 7h10v2h3v3h2v7h-2v3h-3v2H11v-2H8v-3H6v-7h2V9h3z')+
  path('var(--shine)','M10 9h2v1h-2v2H9v-2h1zM3 15h1v2H3zM28 15h1v2h-1zM13 26h6v1h-6z')
 );
 const selection=sprite(path('#85ffff','M1 1h8v2H3v6H1zM23 1h8v8h-2V3h-6zM1 23h2v6h6v2H1zM31 23v8h-8v-2h6v-6z'));
 const lock=sprite(path('#ffa49e','M10 1h12v3h3v9h4v16H3V13h4V4h3zm2 5v7h8V6z')+path('#482b3c','M14 17h4v8h-4z'));
 const charged=sprite(path('#142139','M2 3h28v26H2z')+path('#80ffd2','M4 6h24v20H4z')+path('#0b4653','M7 15h5v3h3v-3h3v-3h3V9h4v5h-3v3h-3v3h-3v3h-5v-3H7z'));
 function lightning(expert){
  const n=expert?5:4,cells=range(n*n),full=expert?3:1;
  const x=i=>i%n,y=i=>Math.floor(i/n),isGold=(c,i)=>c.gold.includes(i);
  function link(c){
   return cells.map(i=>cells.filter(j=>{
    const dx=Math.abs(x(i)-x(j)),dy=Math.abs(y(i)-y(j)),d=c.digits[i];
    return expert&&isGold(c,i)?dx===d&&dy===d:(!dx||!dy)&&dx+dy===d
   }))
  }
  const choices=(c,[i,m])=>i===c.exit?[]:c.links[i].filter(j=>m===full||j!==c.exit);
  const jump=(c,[i,m],j)=>[j,m|(isGold(c,j)?1<<c.gold.indexOf(j):0),i];
  const win=(c,s)=>s[0]===c.exit&&s[1]===full;
  function solve(c,s){
   // Only position and active capacitors affect future jumps. A cyclic
   // route is legal, but cannot improve a shortest route to that state.
   const key=([i,m])=>i+25*m,seen=new Set([key(s)]),q=[[s,[]]];
   for(const [pos,moves] of q){
    if(win(c,pos))return moves;
    for(const j of choices(c,pos)){
     const next=jump(c,pos,j),id=key(next);
     if(!seen.has(id)){seen.add(id);q.push([next,[...moves,'l'+j]])}
    }
   }
   return null
  }
  function valid(c){
   if(choices(c,c.start).length<2)return false;
   const len=solve(c,c.start)?.length;
   if(!len||len<(expert?8:5)||len>(expert?12:8))return false;
   // Even after a detour, every rod can reach each gold rod without
   // crossing the closed exit. A bad turn can never strand the player.
   for(const target of c.gold){
    const back=new Set([target]);
    for(const p of back)for(const i of cells)if(i!==c.exit&&c.links[i].includes(p))back.add(i);
    if(back.size!==cells.length-1)return false
   }
   return true
  }
  function make(rng){
   for(let attempt=0;attempt<48;attempt++){
    const [first,exit,...rest]=shuffled(cells,rng),gold=rest.slice(0,expert?2:1);
    const digits=cells.map(i=>expert&&gold.includes(i)?1+rng(2):1+rng(expert?3:2));
    const c={start:[first,0,-1],exit,gold,digits};c.links=link(c);
    if(valid(c))return c
   }
   const c={start:[1,0,-1],exit:2,gold:expert?[3,4]:[3],digits:cells.map(()=>1)};
   c.links=link(c);return c
  }
  function flash(a,b){
   if(a<0)return '';
   const dx=x(b)-x(a),dy=y(b)-y(a),d=Math.max(Math.abs(dx),Math.abs(dy));
   const points=range(d*8+1).map(i=>{
    const t=i/(d*8),k=i===0||i===d*8?0:[2,-4,4,-1,-5,1,5,-2][i%8];
    return (32*(x(a)+.5+dx*t)-Math.sign(dy)*k)+','+(32*(y(a)+.5+dy*t)+Math.sign(dx)*k)
   }).join(' ');
   return '<svg aria-hidden="true" class="sg-arc" viewBox="0 0 '+32*n+' '+32*n+'"><polyline points="'+points+'" stroke="#22baff" stroke-width="4"/><polyline points="'+points+'" stroke="#edffff" stroke-width="1.5"/></svg>'
  }
  function render(c,s){
   const [at,mask,last]=s,open=choices(c,s),lit=c.gold.filter((_,i)=>mask>>i&1).length;
   const tiles=cells.map(i=>{
    const end=i===c.exit,locked=end&&mask!==full,gold=isGold(c,i),on=gold&&mask>>c.gold.indexOf(i)&1;
    const live=i===at,can=open.includes(i);
    const label=spot(i,n)+(end?(locked?', exit locked':', exit'):(live?', current':'')+(gold?', gold rod'+(on?' charged':''): ', rod')+', jump '+c.digits[i]+(gold&&expert?' diagonally':' horizontally or vertically'));
    const cls='sg-rod'+(can?' sg-open':'')+(gold?' sg-gold':'')+(live?' sg-live':'')+(end?' sg-exit':'');
    const body=end?'<i>'+(locked?lock:spark)+'</i>EXIT':rod+'<b>'+c.digits[i]+'</b>'+(live?'<i>'+spark+'</i>':'')+(on?'<em>'+charged+'</em>':'')+(gold&&expert?'<small>×</small>':'');
    return slot('l'+i,body+(can?'<span>'+selection+'</span>':''),cls,label,!can)
   }).join('');
   const guide='Jump '+c.digits[at]+(expert&&isGold(c,at)?' diagonally':' straight')+' · '+(mask===full?'Exit open':lit+'/'+c.gold.length+' charged');
   return ['<div class="sg-grid" style="--n:'+n+'">'+tiles+flash(last,at)+'</div>',win(c,s)?'Lightning grounded!':guide]
  }
  return {make,solve,win,render,
   next:(c,s,k)=>typeof k==='string'&&/^l(?:[0-9]|1[0-9]|2[0-4])$/.test(k)&&choices(c,s).includes(+k.slice(1))?jump(c,s,+k.slice(1)):null,
   task:expert?'Jump the shown number of spaces. Hit both gold rods, then EXIT. Gold jumps diagonally.':'Jump the shown distance in a straight line. Land on the gold rod, then reach EXIT.',
   tip:expert?'You can land on rods again. Try each gold rod first. Even after charging, gold rods jump diagonally.':'Tap a rod with bright corners. Jump up, down, left or right. You can land on the same rod again.'
  }
 }
 // Decimal labels give the torn pieces a fresh appearance. Internally
 // each nibble is its target slot, plus a direction bit for Expert.
 const bars=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
 const boxArt=sprite(path('#81452f','M3 7h26v21H3z')+path('#f2a757','M5 8h22v17H5z')+path('#fff1b1','M4 4h24v6H4zM13 10h6v6h-6z')+path('#975435','M6 20h9v3H6z'));
 const turnArt=sprite(path('currentColor','M2 15h3v-3h3V9h3V6h3v7h8v2h4v3h2v6h-5v-5h-9v7h-3v-3H8v-3H5v-3H2z'));
 function decoder(expert){
  const places=range(6),goal=0x654321,widths=expert?[1,2,3,4,5,6]:[2,3,4,5,6];
  const plans=new Map([[goal,0]]),starts=[];
  function turn(s,n){
   let rev=0;
   for(let i=0;i<n;i++)rev=(rev<<4)|(((s>>(4*i))&15)^(expert?8:0));
   return (s&(-1<<(4*n)))|rev
  }
  // Prefix reversal is its own inverse. One breadth-first traversal from
  // the target provides exact first moves for all future hints and layouts.
  function catalogue(){
   let row=[goal];
   for(let depth=1;row.length;depth++){
    const next=[];
    for(const s of row)for(const n of widths){
     const t=turn(s,n);
     if(plans.has(t))continue;
     plans.set(t,n);next.push(t);
     if(expert?depth>=7&&depth<=10:depth>=4&&depth<=6)starts.push(t)
    }
    row=next
   }
  }
  function strip(d,down){
   const pattern=down?bars[d].split('').reverse().join(''):bars[d];
   const ink=pattern.split('').map((bit,i)=>bit==='1'?'M'+(i+1)+' 0h1v10h-1z':'').join('');
   return '<svg aria-hidden="true" viewBox="0 0 9 10" preserveAspectRatio="none" shape-rendering="crispEdges">'+path('#151934',ink)+'</svg>'
  }
  function render(c,[s]){
   let count=0,flips=0;
   const pieces=places.map(i=>{
    const v=(s>>(4*i))&15,down=v>8,j=(v&7)-1,d=c.code[j],ok=i===j&&!down;
    if(ok)count++;if(down)flips++;
    const arrow=expert?'<i aria-hidden="true">'+(down?'↓':'↑')+'</i>':'';
    const label='Strip '+(i+1)+', '+d+(expert?down?', down':', up':'')+(ok?', aligned':'');
    return '<span role="img" aria-label="'+label+'" class="'+(ok?'sg-fit':down?'sg-invert':'')+'">'+strip(d,down)+'<b>'+d+arrow+'</b></span>'
   }).join('');
   const target='<div class="sg-label">'+boxArt+'Manifest</div><div class="sg-code" aria-label="Target '+c.code.join(' ')+'">'+c.code.map(v=>'<b>'+v+'</b>').join('')+'</div>';
   const buttons=widths.map(n=>slot('d'+n,turnArt+'First '+n,'sg-flip',n===1?'Flip the first strip':'Reverse the first '+n+' strips'+(expert?' and flip their arrows':''))).join('');
   return ['<div class="sg-decoder">'+target+'<div class="sg-strips">'+pieces+'</div><div class="sg-keys">'+buttons+'</div></div>',count+' / 6 aligned'+(expert?' · '+flips+' upside down':'')]
  }
  return {
   make(rng){if(!starts.length)catalogue();return {code:shuffled(range(10),rng).slice(0,6),start:[starts[rng(starts.length)]]}},
   win:(c,[s])=>s===goal,
   next:(c,[s],k)=>typeof k==='string'&&/^d[1-6]$/.test(k)&&widths.includes(+k[1])?[turn(s,+k[1])]:null,
   solve(c,[s]){
    const keys=[];
    while(s!==goal){
     const n=plans.get(s);if(!n)return null;
     keys.push('d'+n);s=turn(s,n)
    }
    return keys
   },render,
   task:expert?'Match the manifest with all arrows up. Reversing a group also flips its arrows.':'Match the manifest. “First 3” reverses the leftmost three strips. Try different group sizes.',
   tip:expert?'Bring the last digit to the left. Point it down with First 1, then use First 6. Work back from there.':'Bring the last digit to the left, then use First 6 to send it to the right. Next, fix the fifth digit.'
  }
 }
 return [[lightning(false),decoder(false)],[lightning(true),decoder(true)]]
})();
