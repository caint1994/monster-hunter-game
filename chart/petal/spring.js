'use strict';
const springInputs=[
 ['left0','left1','left2','right0','right1','right2'],
 ['low','mid','high','two','three','vent'],
 ['drain','sail','fill','moor'],range(20).map(i=>'l'+i)
];
const springSvg=(w,h,body,label)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'>'+body+'</svg>';
const springText=(x,y,z,t,c='#fff1ba')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+c+'" font-weight="850" text-anchor="middle">'+t+'</text>';
const springKeys=buttons=>'<div class="sp-keys">'+buttons+'</div>';
const springSpark='<path d="M0-13Q2-2 12 0Q2 2 0 13Q-2 2-12 0Q-2-2 0-13" fill="#fff6a4" stroke="#ffbd5b" stroke-width="2"/>';
const springSolve=(c,s)=>c.paths.get(s).slice();
const springTones=['#8bffdf','#ffaccc','#ffda81'];

function springGlass(expert){
 const keys=springInputs[0],n=expert?10:8,beams=expert?[0,3,7]:[0,3,5],rings=range(3);
 const hole=(c,i,shift,j)=>c.holes[i].includes((n+j-shift)%n);
 function make(r){
  const holes=rings.map(()=>{
   const extra=range(n).filter(i=>!beams.includes(i));
   return beams.concat(range(expert?2:1).map(()=>extra.splice(r(extra.length),1)[0]))
  });
  const c={holes};
  c.align=rings.map(i=>range(n).filter(v=>beams.every(j=>hole(c,i,v,j))));
  const dist=c.align.map(angles=>range(n).map(p=>Math.min(...angles.map(t=>Math.min((t-p+n)%n,(p-t+n)%n)))));
  const starts=[];
  for(let v=0;v<n;v++)for(let b=0;b<n;b++)for(let a=0;a<n;a++){
   const total=dist[0][a]+dist[1][b]+dist[2][v];
   if(total>=(expert?5:3)&&total<=(expert?16:10))starts.push(''+a+b+v)
  }
  return {...c,start:starts[r(starts.length)]}
 }
 function next(c,s,k){
  const i=keys.indexOf(k),j=i%3;
  if(i<0)return null;
  return s.slice(0,j)+((+s[j]+(i<3?n-1:1))%n)+s.slice(j+1)
 }
 function solve(c,s){
  const route=[];
  for(const i of rings){
   let best=n,dir=i;
   for(const aim of c.align[i]){
    const cw=(aim-s[i]+n)%n,ccw=(n-cw)%n;
    if(cw<best){best=cw;dir=i+3}
    if(ccw<best){best=ccw;dir=i}
   }
   for(let j=0;j<best;j++)route.push(keys[dir])
  }
  return route
 }
 const done=(c,s,i)=>c.align[i].includes(+s[i]);
 function render(c,s){
  const angle=j=>j*360/n;
  const discs=rings.map(i=>{
   const radius=81-24*i,tone=springTones[i];
   const slots=range(n).map(j=>{
    const open=hole(c,i,+s[i],j);
    return '<g transform="rotate('+angle(j)+') translate(0 -'+radius+')">'+
     (open?'<circle r="7" fill="#0c1733" stroke="'+tone+'" stroke-width="2"/>':
      '<path d="M-7 0L0-8 7 0 0 8Z" fill="'+tone+'" stroke="#412961" stroke-width="1.5"/><path d="M-7 0L0-8V0Z" fill="#fffadb"/>')+'</g>'
   }).join('');
   return '<circle r="'+radius+'" fill="none" stroke="'+tone+'" stroke-width="21" opacity=".35"/>'+slots
  }).join('');
  let lit=0;
  const rays=beams.map(j=>{
   const blocked=rings.find(i=>!hole(c,i,+s[i],j));
   if(blocked===undefined)lit++;
   const to=blocked===undefined?12:90-24*blocked;
   return '<g transform="rotate('+angle(j)+')"><path d="M0-104V-'+to+'" stroke="#ffed8b" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M-7-107H7L0-95Z" fill="#fff8cf"/></g>'
  }).join('');
  const art='<g transform="translate(108 108)"><circle r="93" fill="#211838" stroke="#74628a" stroke-width="2"/>'+discs+rays+
   '<rect x="-16" y="-15" width="32" height="30" rx="4" fill="#492751" stroke="#fff1c7" stroke-width="2"/>'+
   (lit<3?springSpark:'<path d="M-13 4H13L8 10H-9Z" fill="#ff93ac"/><path d="M-1-12V2H-11ZM2-8V2H10Z" fill="#fff1b4"/>')+'</g>';
  const controls=offset=>'<div>'+rings.map(i=>{
   const aligned=done(c,s,i),name=['Outer','Middle','Inner'][i];
   return slot(keys[i+offset],(offset?'↷':'↶')+' '+(aligned?'✓':i+1),'sp-r'+i,name+' disc '+(offset?'clockwise':'anticlockwise')+(aligned?', aligned':''))
  }).join('')+'</div>';
  const desc='Beam positions '+beams.join(', ')+' clockwise from zero at top. '+rings.map(i=>'Disc '+(i+1)+' holes '+range(n).filter(j=>hole(c,i,+s[i],j)).join(', ')).join('. ');
  return ['<div class="sp-glass">'+controls(0)+springSvg(216,216,art,desc)+controls(3)+'</div>',lit+' / 3 beams through · 1 is outermost']
 }
 return {make,next,solve,render,win:(c,s)=>rings.every(i=>done(c,s,i)),
  task:'Turn each disc until all three beams pass through round holes to light the photograph.',
  tip:'Diamonds block the light. Start with the outer disc. When its buttons show ticks, leave it where it is.'}
}

function springReeds(expert){
 const n=expert?6:4,cap=expert?6:5,base=cap+1,goal=n*base,keys=springInputs[1];
 const voices=['Low','Mid','High'];
 function next(c,s,k){
  const air=s%base,note=Math.floor(s/base),i=keys.indexOf(k);
  if(i<0||s===goal)return null;
  if(i<=2){
   if(c.score[note]!==i||air<i+1||(note===n-1&&air!==i+1))return null;
   return s+base-i-1
  }
  const add=[2,3,-1][i-3];
  return air+add<0||air+add>cap?null:s+add
 }
 function make(r){
  const c={score:range(n).map(()=>r(3)),start:r(base)};
  const {paths}=lotusPaths({origin:c.start,goal,keys,step:(s,k)=>next(c,s,k),min:0,max:30});
  return {...c,paths}
 }
 function render(c,s){
  const air=s%base,at=Math.floor(s/base);
  const row=c.score.map((v,i)=>{
   const x=160+(i-(n-1)/2)*51;
   return '<rect x="'+(x-23)+'" width="46" y="1.5" height="32" rx="8" fill="'+(i===at?'#3f5278':'#152344')+'" stroke="'+(i===at?'#fffbd5':'#42678c')+'" stroke-width="'+(i===at?3:1)+'"/>'+
    springText(x,24,17,i<at?'✓':voices[v],i<at?'#89eedb':springTones[v])
  }).join('');
  const gauge=range(cap).map(i=>'<rect x="'+(42+37*i)+'" y="44" width="31" height="13" rx="4" fill="'+(i<air?'#7dffe3':'#223350')+'" stroke="#6bbec3" stroke-width="1.4"/>').join('');
  const reeds=voices.map((name,i)=>{
   const y=25-i*8,col=springTones[i];
   const art='<path d="M18 76Q1 65 4 32Q24 47 26 76M71 77Q78 48 96 42Q98 67 74 77" fill="#3aab97"/>'+
    '<rect x="32" y="'+y+'" width="36" height="'+(82-y)+'" rx="8" fill="'+col+'" stroke="#182340" stroke-width="2"/>'+
    '<path d="M39 '+(y+2)+'V74" stroke="#fff" stroke-width="5" opacity=".45"/>'+
    '<ellipse cx="50" cy="'+y+'" rx="18" ry="6" fill="#1e2340" stroke="'+col+'" stroke-width="3"/>'+
    range(i+1).map(j=>'<circle cx="52" cy="'+(y+15+12*j)+'" r="4.5" fill="#282243"/>').join('')+
    '<rect x="7" y="56" width="86" height="25" rx="7" fill="#142041" stroke="'+col+'" stroke-width="1.5"/>'+springText(50,75,17,name+' −'+(i+1),col);
   return slot(keys[i],springSvg(100,82,art),'','Play '+name+', uses '+(i+1)+' air',next(c,s,keys[i])===null)
  }).join('');
  const controls=keys.slice(3).map((k,i)=>slot(k,['Air +2','Air +3','Vent −1'][i],'','',next(c,s,k)===null)).join('');
  const desc='Reeds '+c.score.map(i=>voices[i]).join(', ')+'. Air '+air+' out of '+cap;
  return ['<div class="sp-choir">'+springSvg(320,62,row+gauge+springText(20,56,15,'Air')+springText(296,56,17,air+'/'+cap),desc)+
   '<div class="sp-reeds">'+reeds+'</div>'+springKeys(controls)+'</div>',at===n?'Call complete':(at===n-1?'Last reed needs exactly ':'Next · '+voices[c.score[at]]+' needs ')+(c.score[at]+1)+' air']
 }
 return {make,next,solve:springSolve,render,win:(c,s)=>s===goal,
  task:'Play the reeds in order. Add air to cover each cost. The last reed must use all the air left.',
  tip:'Check the total air you need. A pair of low reeds can share one refill of 2. Vent removes one spare unit.'}
}

function springQuay(expert){
 const n=expert?5:3,cap=expert?6:5,keys=springInputs[2];
 function next(c,s,k){
  if(s<0)return null;
  const level=s%10,lock=Math.floor(s/10);
  if(k==='drain')return level<=2?null:s-2;
  if(k==='fill')return level===cap?null:s+1;
  if(k==='sail')return c.gates[lock]?.includes(level)?s+10:null;
  return k==='moor'&&lock===n&&level===2?-1:null
 }
 function make(r){
  // Gates accept two heights. The quickest approach to the near gate
  // need not leave the boat at the best height for the next one.
  for(let t=0;t<=25;t++){
   const gates=range(n).map(()=>{
    const a=t===25?2:r(cap)+1;
    return [a,(a+r(cap-1))%cap+1].sort()
   });
   const c={gates,start:r(cap)+1};
   const {paths}=lotusPaths({origin:c.start,goal:-1,keys,step:(s,k)=>next(c,s,k),min:0,max:50});
   if(paths.get(c.start).length<=(expert?16:10))return {...c,paths}
  }
 }
 function render(c,s){
  const level=s<0?2:s%10,lock=s<0?n:Math.floor(s/10);
  const dx=286/(n+1),x=i=>21+dx*i,y=h=>153-(h-1)*24;
  const sky='<rect width="320" height="179" rx="13" fill="#332956"/><circle cx="248" cy="31" r="18" fill="#ffdb92"/>'+
   '<path d="M18 115L74 40 110 65 154 32 211 88 238 69 262 90 310 54V169H18Z" fill="#52477f"/>'+
   '<path d="M13 '+y(level)+'H313V172H13Z" fill="#136689" opacity=".85"/>'+
   range(cap).map(i=>'<path d="M18 '+y(i+1)+'H310" stroke="'+(i+1===level?'#93ffeb':'#a2b6e3')+'" stroke-width="'+(i+1===level?3:1)+'" opacity=".9"/>'+
    springText(9,y(i+1)+5,14,i+1,i+1===level?'#95ffea':'#ebe1f0')).join('');
  const gates=c.gates.map((pair,i)=>{
   const open=pair.includes(level);
   return '<g transform="translate('+x(i+1)+' 0)"><rect x="-12" y="'+(y(cap)-17)+'" width="24" height="'+(24*cap+8)+'" rx="6" fill="#74444b" stroke="'+(i===lock?'#ffe17c':'#bd8373')+'" stroke-width="3"/>'+
    range(cap).map(j=>pair.includes(j+1)?
     '<rect x="-10" y="'+(y(j+1)-10)+'" width="20" height="20" rx="4" fill="#83f4d9"/>'+springText(0,y(j+1)+6,16,j+1,'#14263c'):
     '<path d="M-10 '+y(j+1)+'h20" stroke="#c19272" stroke-width="3"/>').join('')+
    (i===lock?'<path d="M-9 '+(y(cap)-30)+'h18l-9 10Z" fill="'+(open?'#8fffdb':'#ffe290')+'"/>':'')+'</g>'
  }).join('');
  const dock='<path d="M308 105V163" stroke="#d79965" stroke-width="11"/><path d="M293 '+y(2)+'H318" stroke="#ff6383" stroke-width="6"/>'+
   '<circle cx="308" cy="'+y(2)+'" r="8" fill="#ae2e5e" stroke="#ffd2cb" stroke-width="3"/>';
  const boat='<g transform="translate('+(x(lock)+dx/2)+' '+y(level)+') scale('+(expert?'.67 .83':'1')+')"><path d="M-19-5H19L11 4H-10Z" fill="#ff916a" stroke="#3b263f" stroke-width="2"/>'+
   '<path d="M-1-6V-32" stroke="#ffe890" stroke-width="2"/><path d="M1-31L13-10H1Z" fill="#fff6c1"/><path d="M-4-25L-15-10H-4Z" fill="#ff94b1"/></g>';
  const options=['drain',lock<n?'sail':'moor','fill'];
  const buttons=options.map((k,i)=>slot(k,['Drain −2',lock<n?'Sail':'Moor','Fill +1'][i],'','',next(c,s,k)===null)).join('');
  const desc='Water level '+level+'. Gates '+c.gates.map(g=>g.join(' or ')).join(', then ');
  return ['<div class="sp-quay">'+springSvg(320,179,sky+gates+dock+boat,desc)+springKeys(buttons)+'</div>',
   'Level '+level+' · '+(lock===n?'Moor at 2':'Gate '+(lock+1)+' accepts '+c.gates[lock].join(' or '))]
 }
 return {make,next,render,solve:springSolve,win:(c,s)=>s===-1,
  task:'Sail through each gate at either mint level. Adjust the water to moor at the red ring on step 2.',
  tip:'Look for heights shared by two gates. To drop one step, fill once and drain twice as much.'}
}

function springFerry(expert){
 const w=5,h=expert?4:3,n=w*h,seat=w+2,all=(1<<n)-1,tiles=range(n),keys=springInputs[3].slice(0,n);
 const posts=expert?6:3;
 function trace(i,blocked){
  let mask=1<<i;
  for(const step of [-w,w,-1,1])for(let j=i+step;j>=0&&j<n;j+=step){
   if(Math.abs(step)===1&&Math.floor(j/w)!==Math.floor(i/w))break;
   if(blocked&1<<j)break;
   mask|=1<<j
  }
  return mask
 }
 function build(blocked){
  const deck=all&~(blocked|1<<seat);
  const rays=tiles.map(i=>deck&1<<i?trace(i,blocked):0);
  const safe=tiles.reduce((v,i)=>rays[i]&&!(rays[i]&1<<seat)?v|1<<i:v,0);
  const goals=new Set();
  // Cover one dark seat at a time. A new lantern cannot stand on a
  // lit square, which prevents two lamps from shining at each other.
  function cover(lit,lamps){
   if(lit===deck){goals.add(lamps);return}
   const cell=31-Math.clz32(deck&~lit);
   let choices=rays[cell]&safe&~lit;
   while(choices){
    const pick=choices&-choices;
    cover(lit|rays[31-Math.clz32(pick)],lamps|pick);
    choices^=pick
   }
  }
  cover(0,0);
  return {blocked,deck,rays,goals:Array.from(goals),start:0}
 }
 const count=bits=>{let n=0;while(bits){bits&=bits-1;n++}return n};
 function solve(c,s){
  let best=Infinity,mask=0;
  for(const goal of c.goals){
   const flips=count(goal^s);
   if(flips<best){best=flips;mask=goal^s}
  }
  return tiles.filter(i=>mask&1<<i).map(i=>keys[i])
 }
 function make(r){
  for(let t=0;t<60;t++){
   const free=tiles.filter(i=>i!==seat);
   let blocked=0;
   for(let j=0;j<posts;j++)blocked|=1<<free.splice(r(free.length),1)[0];
   const c=build(blocked);
   if(!c.goals.length)continue;
   const moves=solve(c,0).length;
   if(moves>=(expert?5:3)&&moves<=(expert?16:10))return c
  }
  // Use a known playable deck when the random source repeats itself.
  const fallback=expert?[8,10,12,14,16,18]:[2,8,9];
  return build(fallback.reduce((mask,i)=>mask|1<<i,0))
 }
 function next(c,s,k){
  const i=keys.indexOf(k);
  return i<0||!(c.deck&1<<i)?null:s^1<<i
 }
 const lantern='<path d="M17 13V9Q23 1 29 9V13" fill="none" stroke="#ffe5a7" stroke-width="3"/>'+
  '<path d="M10 15L17 9H29L36 15 32 34H14Z" fill="#ad4f44" stroke="#633457" stroke-width="2"/>'+
  '<rect x="15" y="16" width="16" height="16" rx="4" fill="#ffe378"/><path d="M23 18V30M14 35H32" stroke="#fff6be" stroke-width="3"/>';
 const pillar='<path d="M10 12Q23 3 36 12V34Q23 43 10 34Z" fill="#5b394a" stroke="#b27155" stroke-width="2"/>'+
  '<ellipse cx="23" cy="13" rx="13" ry="7" fill="#b47862" stroke="#ffc88e" stroke-width="2"/><path d="M16 13Q23 8 30 13M10 25Q23 33 36 25" stroke="#71433e" stroke-width="3" fill="none"/>';
 const chair='<path d="M12 25V10Q23 4 34 10V25M15 27V38M31 27V38" stroke="#ffe2ab" stroke-width="4" fill="#bd586f"/>'+
  '<rect x="7" y="22" width="32" height="8" rx="3" fill="#ffabc0" stroke="#ffd3c4" stroke-width="2"/>'+
  '<path d="M13 14L20 17 23 10 26 17 33 14 28 22H18Z" fill="#fff5df" stroke="#ffc49e" stroke-width="1"/>';
 function render(c,s){
  let lit=0,conflict=0;
  for(const i of tiles)if(s&1<<i){
   lit|=c.rays[i];
   if(c.rays[i]&s&~(1<<i))conflict|=1<<i
  }
  const exposed=lit&1<<seat;
  const grid=tiles.map(i=>{
   const pos=spot(i,w);
   if(c.blocked&1<<i)return '<span class="sp-post" role="img" aria-label="'+pos+' post">'+springSvg(46,46,pillar)+'</span>';
   if(i===seat)return '<span class="'+(exposed?'sp-bad':'sp-seat')+'" role="img" aria-label="Saved seat '+pos+(exposed?' lit':' dark')+'">'+springSvg(46,46,chair)+'</span>';
   const lamp=s&1<<i,bright=lit&1<<i,bad=lamp&&(conflict&1<<i||c.rays[i]&1<<seat);
   const glow='<g transform="translate(23 23) scale(.66)">'+springSpark+'</g>';
   const timber='<path d="M5 14H41M5 32H41" stroke="#465084" stroke-width="2"/><circle cx="23" cy="23" r="4" fill="#8da1cb"/>';
   return slot(keys[i],springSvg(46,46,lamp?lantern:bright?glow:timber),bad?'sp-bad':lamp?'sp-lamp':bright?'sp-glow':'',
    pos+(lamp?', remove lantern':bright?', lit, place lantern':', dark, place lantern')+(bad?', conflict':''))
  }).join('');
  return ['<div class="sp-deck">'+grid+'</div>',exposed?'Keep the pink seat dark':conflict?'Two lanterns face each other':count(lit&c.deck)+' / '+count(c.deck)+' deck tiles lit']
 }
 return {make,next,render,solve,win:(c,s)=>c.goals.includes(s),
  task:'Light the deck. No lamp may shine on the pink seat or another lamp. Posts block light.',
  tip:'A lantern shines along its row and column. Keep it out of sight of the saved seat and every other lantern.'}
}
const springGames=[springGlass(false),springReeds(false),springQuay(false),springFerry(false)];
const expertSpringGames=[springGlass(true),springReeds(true),springQuay(true),springFerry(true)];
