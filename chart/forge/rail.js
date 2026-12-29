'use strict';
const railInputs=[
 ['backA','forwardA','backB','forwardB'],
 [...range(5).map(i=>'c'+i),...range(3).map(i=>'r'+i)],
 ['up0','up1','up2','down'],
 ['lm','ml','pin','mr','rm']
];

// Enumerate each small mechanism once. Search backwards over legal edges,
// including one-way moves at the winch stops and the final cradle pin.
// Every selectable start and every possible detour has a shortest hint.
function railPuzzle(index,expert,layouts,origin,goal,step,render,task,tip){
 const keys=railInputs[index];
 const tables=[];
 function table(variant){
  if(tables[variant])return tables[variant];
  const layout=layouts[variant];
  const queue=[origin],back=new Map([[origin,[]]]);
  for(const s of queue)for(const k of keys){
   const v=step(layout,s,k);
   if(v===null)continue;
   if(!back.has(v)){back.set(v,[]);queue.push(v)}
   back.get(v).push([s,k])
  }
  const paths=new Map([[goal,[]]]),order=[goal];
  for(const v of order)for(const [s,k] of back.get(v)){
   if(paths.has(s))continue;
   paths.set(s,[k,...paths.get(v)]);order.push(s)
  }
  const starts=order.filter(s=>{
   const n=paths.get(s).length;
   return expert?n>=5&&n<=16:n>=3&&n<=10
  });
  tables[variant]={starts,paths};
  return tables[variant]
 }
 function make(random){
  const variant=random(layouts.length),{starts}=table(variant);
  return {variant,start:starts[random(starts.length)]}
 }
 return {make,task,tip,win:(c,s)=>s===goal,
  next:(c,s,k)=>keys.includes(k)?step(layouts[c.variant],s,k):null,
  solve:(c,s)=>table(c.variant).paths.get(s)?.slice()??null,
  render:(c,s)=>render(layouts[c.variant],s)}
}

function railClock(expert){
 // One tooth is five minutes on the twelve-hour face.
 const pairs=expert?[[7,11],[5,13],[11,17],[7,17]]:[[12,1]];
 const seven=7*12;
 function next(pair,s,key){
  const delta=pair[key.endsWith('A')?0:1];
  return (s+(key.startsWith('back')?-delta:delta)+144)%144
 }
 function render(pair,s){
  const time=(Math.floor(s/12)||12)+':'+String(s%12*5).padStart(2,'0');
  const dial='<svg viewBox="0 0 200 200" role="img" aria-label="Clock reads '+time+'">'+
   '<circle cx="100" cy="100" r="97" fill="#a76029" stroke="#091c2c" stroke-width="5"/>'+
   '<circle cx="100" cy="98" r="94" fill="#f9c871" stroke="#fff4be" stroke-width="2"/>'+
   '<circle cx="100" cy="98" r="86" fill="#0b2436" stroke="#874623" stroke-width="4"/>'+
   '<circle cx="100" cy="98" r="48" fill="#163c50" stroke="#3b6171" stroke-width="2"/>'+
   range(60).map(i=>'<path transform="rotate('+6*i+' 100 98)" d="M100 17v'+(i%5?4:9)+'" stroke="'+(i%5?'#829daf':'#f7d27c')+'" stroke-width="'+(i%5?2:4)+'"/>').join('')+
   range(12).map(i=>{
    const a=Math.PI*i/6,x=100+60*Math.sin(a),y=98-60*Math.cos(a);
    return (i===7?'<circle cx="'+x+'" cy="'+y+'" r="13" fill="#ffc763"/>':'')+
     '<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="'+(i===7?'#2e220f':'#fff9e2')+'" font-weight="850" font-size="18">'+(i||12)+'</text>'
   }).join('')+
   '<g stroke="#081629" stroke-width="2" stroke-linejoin="round">'+
   '<path d="M100 112l-7-48 7-13 7 13z" fill="#ffbe52" transform="rotate('+s*2.5+' 100 98)"/>'+
   '<path d="M96 114V39l4-13 4 13v75z" fill="#80ffea" transform="rotate('+s%12*30+' 100 98)"/>'+
   '<circle cx="100" cy="98" r="8" fill="#fff1be"/></g></svg>';
  const gears=pair.map((step,i)=>{
   const label=step*5+' min',id=i?'B':'A';
   const turn=back=>slot((back?'back':'forward')+id,back?'−':'+','',(back?'Rewind ':'Advance ')+label);
   return '<div><b>'+label+'</b>'+turn(true)+turn(false)+'</div>'
  }).join('');
  return ['<div class="ir-clock"><div>'+dial+'<strong>'+time+'</strong></div><div class="ir-gears">'+gears+'</div></div>',
   s===seven?'7:00 · Ticket released':'Set the hands to 7:00']
 }
 return railPuzzle(0,expert,pairs,seven,seven,next,render,
  'Set the ticket clock to 7 o’clock. Each gear winds time forwards or back.',
  expert?'Try winding one gear forwards and the other back. Their difference makes a smaller step.':
   'Set the minutes to 00 first. Then take the shorter way round to seven.')
}

function railRelay(expert){
 const cols=expert?5:4,rows=3;
 const pulse=Math.floor((cols-1)/2),at=(row,col)=>1<<(row*cols+col);
 const goal=at(0,pulse)|at(1,pulse)|at(2,pulse)|at(2,pulse+1);
 function next(layout,s,k){
  const i=Number(k[1]),row=k[0]==='r';
  if(!row&&i>=cols)return null;
  const n=row?cols:rows,bit=j=>row?at(i,j):at(j,i);
  let v=s;
  for(let j=0;j<n;j++)if(s&bit(j))v^=bit(j)|bit((j+1)%n);
  return v===s?null:v
 }
 function render(layout,s){
  const slide=(r,i)=>{
   const k=(r?'r':'c')+i;
   const arrow='<svg viewBox="0 0 30 30" aria-hidden="true"><path transform="rotate('+(r?0:90)+' 15 15)" d="M4 15h21M16 6l9 9-9 9" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
   return slot(k,arrow,'','Shift '+(r?'row '+(i+1)+' right':'column '+(i+1)+' down'),next(layout,s,k)===null)
  };
  let count=0;
  const panel=icon('radio')+range(cols).map(i=>slide(false,i)).join('')+range(rows).map(row=>
   slide(true,row)+range(cols).map(col=>{
    const mask=at(row,col),target=!!(goal&mask),on=!!(s&mask);
    if(target&&on)count++;
    const label='Row '+(row+1)+', column '+(col+1)+(target?', target':'')+(on?', lit':', off');
    return '<div role="img" aria-label="'+label+'" class="ir-lamp'+(target?' ir-frame':'')+(on?' ir-live':'')+'"><i></i></div>'
   }).join('')
  ).join('');
  return ['<div class="ir-relay" style="--cols:'+(cols+1)+'">'+panel+'</div>',count+' / 4 lit · Short, short, long']
 }
 return railPuzzle(1,expert,[null],goal,goal,next,render,
  'Slide all four lights into the brass frames. Each arrow shifts a whole row or column and wraps around.',
  'Build two short pulses and one long one. Stack lights in the same column so they can travel together.')
}

function railWinch(expert){
 const lifts=expert?[[2,1,1],[1,2,1],[1,1,2],[2,1,2]]:[[1,1],[2,1],[1,2]];
 const goal=expert?'333':'33';
 function next(lift,s,k){
  if(k==='down')return s==='0'.repeat(s.length)?null:Array.from(s,v=>Math.max(0,Number(v)-1)).join('');
  const i=Number(k[2]);
  if(i>=s.length||s[i]==='6')return null;
  return s.slice(0,i)+Math.min(6,Number(s[i])+lift[i])+s.slice(i+1)
 }
 function render(lift,s){
  const drums=lift.map((delta,i)=>{
   const mark=Number(s[i]),y=128-16*mark,matched=mark===3;
   const scale=range(7).map(j=>'<path d="M'+(j===3?22:7)+' '+(128-16*j)+'h'+(j===3?10:9)+'" stroke="'+(j===3?'#ffd379':'#87aab4')+'" stroke-width="3"/>').join('');
   const art='<svg viewBox="0 0 102 148" aria-hidden="true">'+
    '<rect width="102" height="148" rx="10" fill="#091e30" stroke="#436578" stroke-width="3"/>'+
    '<path d="M29 22v116m56-116v116" stroke="#2f5369" stroke-width="5"/>'+scale+
    '<path d="M26 80h63" stroke="#f8c167" stroke-width="22" opacity=".2"/>'+
    '<path d="M57 18V'+y+'" stroke="#ceb47d" stroke-width="5"/>'+
    '<path d="M57 18V'+y+'" stroke="#67462d" stroke-width="5" stroke-dasharray="2 4"/>'+
    '<rect x="36" y="6" width="42" height="12" rx="3" fill="#457185" stroke="#9bcdd6" stroke-width="2"/>'+
    '<path d="M47 6v12m6-12v12m6-12v12m6-12v12" stroke="#d6be8f" stroke-width="4"/>'+
    '<g transform="translate(57 '+y+')"><path d="M-22 13v-19l7-7h30l7 7v19z" fill="'+(matched?'#77ffce':'#ffbc62')+'" stroke="#0a1824" stroke-width="3"/>'+
    '<path d="M-18-3h36M-18-5l5-5h26l5 5" stroke="#fff7ca" fill="none" stroke-width="2"/>'+
    '<rect x="-12" y="-10" width="24" height="20" rx="3" fill="#172f40"/>'+
    '<text y="7" font-size="19" font-weight="900" fill="white" text-anchor="middle">'+mark+'</text></g>'+
    '<text x="9" y="87" font-size="20" font-weight="900" fill="#ffdb86">3</text></svg>';
   const name=i===0?'Left':i===lift.length-1?'Right':'Middle';
   return '<div>'+art+slot('up'+i,name+' +'+delta,'',name+' at '+mark+'. Raise by '+delta,mark===6)+'</div>'
  }).join('');
  const release=slot('down','Lower all −1','ir-release','Lower every weight one notch',s==='0'.repeat(s.length));
  return ['<div class="ir-winch"><div>'+drums+'</div>'+release+'</div>',Array.from(s).filter(x=>x==='3').length+' / '+s.length+' weights at mark 3']
 }
 return railPuzzle(2,expert,lifts,goal,goal,next,render,
  'Bring every weight to mark 3. Lift one or lower them all. Stops are at 0 and 6.',
  'Match the highest weight before lowering. If a double lift overshoots, try using the stop at 6.')
}

function railCradle(expert){
 const count=expert?3:2,capacity=count+1;
 const ready='L'.repeat(count)+'||'+'R'.repeat(count),goal='pinned';
 function next(layout,s,k){
  if(s===goal)return null;
  if(k==='pin')return s===ready?goal:null;
  const stacks=s.split('|'),a='lmr'.indexOf(k[0]),b='lmr'.indexOf(k[1]);
  if(!stacks[a]||stacks[b].length>=capacity)return null;
  stacks[b]+=stacks[a].slice(-1);stacks[a]=stacks[a].slice(0,-1);
  return stacks.join('|')
 }
 function render(layout,s){
  const locked=s===goal,stacks=(locked?ready:s).split('|');
  const coach='<g stroke="#0a1728" stroke-width="3" stroke-linejoin="round">'+
   '<rect x="51" y="8" width="258" height="49" rx="5" fill="#ad3f33"/>'+
   '<path d="M43 14l6-10h262l6 10z" fill="#8298a5"/>'+
   '<path d="M53 43h254" stroke="#ffd878" stroke-width="4"/>'+
   range(8).map(i=>'<rect x="'+(58+i*24+(i>3?54:0))+'" y="19" width="19" height="18" rx="3" fill="#ffdf94"/>').join('')+
   '<rect x="160" y="15" width="40" height="42" rx="3" fill="#44546a"/>'+
   '<text x="180" y="42" text-anchor="middle" fill="#fff1be" stroke="none" font-weight="900" font-size="21">07</text>'+
   [74,102,258,286].map(x=>'<circle cx="'+x+'" cy="57" r="11" fill="#55748c"/><circle cx="'+x+'" cy="57" r="5" fill="#ffde86"/>').join('')+
   '<rect x="9" y="66" width="342" height="9" rx="3" fill="#9ea9b2"/></g>';
  const racks=stacks.map((stack,i)=>{
   const x=62+i*118;
   const blocks=range(capacity).map(j=>{
    const y=158-25*j,t=stack[j];
    const fit=i!==1&&j<count;
    if(!t)return '<rect x="-47" y="'+(y-10)+'" width="94" height="21" rx="4" fill="#0b2335" stroke="'+(fit?'#ebbd6a':'#53788c')+'" stroke-dasharray="6 3" stroke-width="2"/>';
    return '<g transform="translate(0 '+y+')"><rect x="-47" y="-10" width="94" height="22" rx="4" fill="'+(t==='L'?'#89e8d7':'#ffb354')+'" stroke="#071526" stroke-width="2"/>'+
     '<path d="M-43 7h86M-37-4l7 7 8-7M37-4l-7 7-8-7" stroke="#072736" opacity=".4" stroke-width="3" fill="none"/>'+
     '<text fill="#0c2331" font-size="19" font-weight="900" y="7">'+t+'</text></g>'
   }).join('');
   return '<g transform="translate('+x+' 0)" text-anchor="middle">'+blocks+
    '<text y="191" font-size="19" font-weight="900" fill="'+['#89e8d7','#fff9db','#ffbf6e'][i]+'">'+'LMR'[i]+'</text></g>'
  }).join('');
  const pin=locked?'<path d="M172 78h16v83h-16zM164 150h32v15h-32z" fill="#ffd57c" stroke="#523921" stroke-width="3"/>':'';
  const buttons=railInputs[3].map(k=>{
   if(k==='pin')return slot(k,'Pin','ir-pin','Fit the centre pin',s!==ready);
   const from=k[0].toUpperCase(),to=k[1].toUpperCase();
   return slot(k,from+'→'+to,'','Move top brace from '+from+' to '+to,next(layout,s,k)===null)
  }).join('');
  return ['<div class="ir-cradle"><svg role="img" aria-label="Racks from bottom to top. '+stacks.map((a,i)=>'LMR'[i]+': '+(a.split('').join(', ')||'empty')).join('. ')+'" viewBox="0 0 360 196">'+coach+racks+pin+'</svg><div>'+buttons+'</div></div>',
   locked?'Coach secured':s===ready?'Both ends secure · Fit the pin':'Top brace moves · '+capacity+' slots per rack']
 }
 return railPuzzle(3,expert,[null],ready,goal,next,render,
  'Move the top brace between racks. Sort L to the left and R to the right, then fit the pin.',
  'Clear the wrong braces at the bottom first. The middle rack can hold either type temporarily.')
}

const railGames=[railClock(false),railRelay(false),railWinch(false),railCradle(false)];
const expertRailGames=[railClock(true),railRelay(true),railWinch(true),railCradle(true)];
