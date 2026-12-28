// Club HQ uses its own grid and never mutates the story map or the player's save.
import {drawGround,drawAmbient,walkable} from "./club-hq-land.mjs?v=20261228-war1";
import {drawSeeker} from "./club-hq-walkers.mjs?v=20261227-hq1";

export const sites=[
  ["plaza","Club Plaza",17,18,"Plaza"],
  ["arena","Battle Arena",7,10,"Arena"],
  ["trophy","Trophy Room",17,8,"Trophies"],
  ["raid","Raid Portal",27,10,"Raids"],
  ["training","Training Grounds",5,19,"Training"],
  ["expedition","Expedition Centre",29,19,"Expeditions"],
  ["workshop","Club Workshop",9,28,"Workshop"],
  ["post","Trading Post",25,28,"Trading Post"],
  ["war","War Room",17,28,"War Room"]
].map(([id,name,x,y,label],i)=>({id,name,x,y,label,index:i+1}));
// Space visitors around the fountain instead of dropping every new
// arrival on top of the first Seeker. No map position goes in the save.
export const arrivalSpots=[[17,20],[14,19],[20,19],[14,16],[20,16],[17,22],[16,18],[18,18],
    [12,18],[22,18],[14,13],[20,13],[15,21],[19,21],[12,20],[22,20]];
export const gestures={wave:"👋",heart:"💛",cheer:"🎉",ready:"👍"};
const size=35,tile=24,worldSize=tile*size;
const moves={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const inside=(x,y)=>x>=0&&x<size&&y>=0&&y<size&&walkable(x,y);
const key=({x,y})=>y*size+x;
const centre=v=>Math.round((v+.5)*tile);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cell=actor=>({x:Math.round(actor.x),y:Math.round(actor.y)});
const nearest=p=>sites.reduce((a,b)=>distance(p,b)<distance(p,a)?b:a);
export function pathTo(start,goal){
  // Breadth-first walk. A tap on water or a roof stops on reachable ground.
  const queue=[start],previous=new Map([[key(start),null]]);
  let end=start;
  for(let i=0;i<queue.length;i++){
    const here=queue[i];
    if(distance(here,goal)<distance(end,goal))end=here;
    if(key(here)===key(goal))break;
    for(const [dx,dy] of Object.values(moves)){
      const next={x:here.x+dx,y:here.y+dy};
      if(!inside(next.x,next.y)||previous.has(key(next)))continue;
      previous.set(key(next),here);queue.push(next);
    }
  }
  const path=[];
  for(let c=end;previous.get(key(c));c=previous.get(key(c)))path.push(c);
  return path.reverse();
}
function step(a,amount){
  while(a.path.length&&amount>0){
    const target=a.path[0],d=distance(a,target);
    if(d>.01)a.facing=Math.abs(target.x-a.x)>Math.abs(target.y-a.y)?
      target.x<a.x?"left":"right":target.y<a.y?"up":"down";
    if(d<=amount){
      a.x=target.x;a.y=target.y;amount-=d;a.path.shift();
    }else{
      a.x+=(target.x-a.x)*amount/d;
      a.y+=(target.y-a.y)*amount/d;
      break;
    }
  }
}
const rounded=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function plate(g,x,y,label,kind="name"){
  const sign=kind==="site",you=kind==="you";
  g.font="bold "+(sign?12:11)+"px system-ui,sans-serif";
  const w=Math.min(sign?120:94,Math.ceil(g.measureText(label).width)+16),h=sign?23:18;
  const left=Math.round(x-w/2),top=Math.round(y-h/2);
  g.fillStyle="#07193066";rounded(g,left,top+2,w,h,7);
  g.fillStyle=sign?"#f8d47e":you?"#92ffe1":"#c4e7fa";
  rounded(g,left,top,w,h,7);
  g.fillStyle=sign?"#192337":you?"#105056":"#102037";
  rounded(g,left+1,top+1,w-2,h-2,6);
  g.fillStyle=sign?"#ffebbb":you?"#bffff0":"#fff";
  g.textAlign="center";g.textBaseline="middle";g.fillText(label,x,y+.5,w-9);
  return w;
}
export function createWorld({canvas,club,spawn,onPlace,onPerson,onLocation,onMove,level=1}){
  const ground=document.createElement("canvas");
  ground.width=ground.height=worldSize;
  let shown=0;
  function updateLevel(value){
    if(shown===value)return;
    drawGround(ground.getContext("2d"),{emblem:club.emblem,banner:document.documentElement.dataset.stBanner,
      level:value,warChampion:club.warChampion===true});
    shown=value;
  }
  updateLevel(level);
  const g=canvas.getContext("2d",{alpha:false});
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const people=new Map(),art=new Map();
  let me=null,width=0,height=0,scale=1,ratio=1,ox=0,oy=0;
  let target=null,lastLabel="",frame=0,prev=0,held=null,pressed=null,markers=[];
  function resize(){
    const box=canvas.getBoundingClientRect();
    width=Math.max(1,Math.round(box.width));height=Math.max(1,Math.round(box.height));
    ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    scale=Math.max(width/worldSize,height/worldSize,clamp(Math.min(width/370,height/464),1,1.76));
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(canvas);resize();
  function sync(players){
    for(const id of people.keys())if(!players.some(p=>p.id===id))people.delete(id);
    for(const p of players){
      const actor=people.get(p.id);
      const point=inside(p.x,p.y)?p:spawn;
      if(actor){
        if(!p.you&&(actor.destX!==point.x||actor.destY!==point.y)){
          actor.path=pathTo(cell(actor),point);
          actor.destX=point.x;actor.destY=point.y;
          actor.speed=clamp(actor.path.length/1.95,4.6,9);
        }
        actor.info=p;
        if(!p.you&&!actor.path.length)actor.facing=p.facing;
      }else{
        const a={info:p,x:point.x,y:point.y,destX:point.x,destY:point.y,
          path:[],speed:5.25,facing:p.facing};
        people.set(p.id,a);
        if(p.you)me=a;
      }
      const name=p.favourite;
      if(name&&!art.has(name)&&Object.hasOwn(window.ScanbornMonsterPortraits||{},name)){
        const src=window.ScanbornArtwork?.portrait(name,false)?.src;
        if(src){const image=new Image();image.decoding="async";image.src=src;art.set(name,image)}
      }
    }
  }
  function at(){
    const p=me||spawn,s=nearest(p);
    return {place:s,near:distance(s,p)<2.4};
  }
  function go(point,site=null){
    if(!me)return;
    held=null;
    const start=cell(me);
    const path=pathTo(start,point);
    if(distance(me,start)>.01)path.unshift(start);
    me.path=path;target=site;
    if(!path.length&&site){target=null;onPlace(site)}
  }
  function move(dir){
    if(!me||!Object.hasOwn(moves,dir)||dir===held)return;
    target=null;held=dir;
    if(me.path.length>1)me.path.length=1;
    if(!me.path.length)advance();
  }
  function advance(){
    const [dx,dy]=moves[held],p=cell(me);p.x+=dx;p.y+=dy;
    me.facing=held;
    if(inside(p.x,p.y))me.path.push(p);
  }
  function companion(a,x,y,t,walking){
    const img=art.get(a.info.favourite);
    if(!img?.naturalWidth)return;
    const side=a.facing==="left"?1:-1;
    const offset=walking&&!reduce?Math.abs(Math.sin(t*10))*3:0;
    const cx=x+side*21,cy=y+2;
    g.fillStyle="#0a193c54";g.beginPath();g.ellipse(cx,cy,10,3,0,0,Math.PI*2);g.fill();
    const factor=29/Math.max(img.naturalWidth,img.naturalHeight);
    const w=Math.round(img.naturalWidth*factor),h=Math.round(img.naturalHeight*factor);
    g.save();g.translate(cx,Math.round(cy-offset));if(side<0)g.scale(-1,1);
    g.imageSmoothingEnabled=true;g.drawImage(img,-w/2,-h,w,h);g.restore();
  }
  function render(t,dt){
    const moving=!!me?.path.length,old=me&&cell(me);
    if(me&&held&&!me.path.length)advance();
    for(const a of people.values())step(a,dt*a.speed);
    if(me&&moving&&!me.path.length)onMove(true);
    else if(me&&key(old)!==key(cell(me)))onMove(false);
    const follow=me||spawn;
    ox=clamp(width/2-centre(follow.x)*scale,width-worldSize*scale,0);
    oy=clamp(height*.52-centre(follow.y)*scale,height-worldSize*scale,0);
    g.setTransform(ratio*scale,0,0,ratio*scale,Math.round(ox*ratio),Math.round(oy*ratio));
    g.imageSmoothingEnabled=false;g.drawImage(ground,0,0);
    if(!reduce)drawAmbient(g,t);
    if(me?.path.length){
      g.fillStyle="#fff9c7cb";g.strokeStyle="#08385199";g.lineWidth=1.4;
      for(const point of me.path){
        g.beginPath();g.arc(centre(point.x),centre(point.y),point===me.path.at(-1)?5:2,0,Math.PI*2);g.fill();g.stroke();
      }
    }
    const visible=[...people.values()].filter(a=>{
      const sx=centre(a.x)*scale+ox,sy=centre(a.y)*scale+oy;
      return sx>-70&&sx<width+70&&sy>-20&&sy<height+100;
    }).sort((a,b)=>a.y-b.y||Number(a===me)-Number(b===me));
    const labels=[],stacked=new Map();
    for(const a of visible){
      const k=key(cell(a)),n=stacked.get(k)||0;
      stacked.set(k,n+1);
      const x=centre(a.x)+(a===me?0:n%2?-n*5:n*5)%22,y=centre(a.y);
      companion(a,x,y,t,a.path.length>0);
      drawSeeker(g,{...a.info,facing:a.facing},x,y,reduce?0:t,!reduce&&!!a.path.length);
      labels.push({a,x:x*scale+ox,y:y*scale+oy});
    }
    g.setTransform(ratio,0,0,ratio,0,0);
    markers=[];
    for(const s of sites){
      if(s.id==="plaza")continue;
      const x=centre(s.x)*scale+ox,y=centre(s.y)*scale+oy;
      if(x<0||x>width||y<-15||y>height+70)continue;
      const px=clamp(Math.round(x),53,width-53);
      const occupied=labels.some(a=>Math.abs(a.x-px)<64&&a.y>y-51*scale&&a.y<y+55*scale);
      if(occupied)continue;
      const py=Math.round(y-24*scale);
      if(py<12||py>height-12||py<68&&px<156)continue;
      const w=plate(g,px,py,s.label,"site");
      markers.push({site:s,x:px,y:py,w:w/2+6,h:24});
    }
    const used=[];
    for(const {a,x,y} of labels.reverse()){
      const sx=Math.round(x),sy=Math.round(y-scale*37);
      markers.push({person:a.info,x:sx,y:y-14*scale,w:21,h:25});
      const emote=a.info.emote;
      if(a!==me&&used.some(p=>Math.abs(p.x-sx)<57&&Math.abs(p.y-sy)<19)&&!emote)continue;
      used.push({x:sx,y:sy});
      const name=a===me?"You":a.info.name;
      const w=plate(g,sx,sy,name.length<=15?name:name.slice(0,14)+"…",a===me?"you":"name");
      markers.push({person:a.info,x:sx,y:sy,w:w/2+2,h:12});
      if(gestures[emote]){
        const ey=sy-26+(reduce?0:Math.sin(t*6)*2);
        g.fillStyle="#fffcf2";rounded(g,sx-17,ey-15,34,30,11);
        g.font="19px system-ui";g.fillStyle="#1b334e";g.fillText(gestures[emote],sx,ey+1);
      }
    }
    const {place,near}=at();
    const state=place.id+near+(target?.id||"");
    if(lastLabel!==state){lastLabel=state;onLocation(place,near,target)}
    if(me&&target&&!me.path.length){
      const site=target;target=null;me.facing="up";
      if(distance(site,me)<1)onPlace(site);
    }
  }
  function loop(ms){
    frame=requestAnimationFrame(loop);
    const active=held||[...people.values()].some(a=>a.path.length>0);
    if(ms-prev<(active?31:reduce?180:72))return;
    render(ms/1000,Math.min(.08,(ms-prev)/1000));prev=ms;
  }
  function hit(event){
    if(!me)return;
    const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const item=[...markers].reverse().find(m=>Math.abs(m.x-x)<m.w&&Math.abs(m.y-y)<m.h);
    if(item?.person)return onPerson(item.person.id);
    if(item?.site)return go(item.site,item.site);
    const p={x:clamp(Math.floor((x-ox)/scale/tile),0,34),y:clamp(Math.floor((y-oy)/scale/tile),0,34)};
    // A tap on the upper turrets belongs to the War Room, even where
    // the north end of the roof is just as close to the central plaza.
    const s=sites.find(s=>distance(s,p)<=.65||
      Math.abs(p.x-s.x)<=2&&p.y<s.y&&s.y-p.y<=(s.id==="war"?5:4));
    if(s)go(s,s);
    else go(p);
  }
  canvas.onpointerdown=e=>{
    if(e.isPrimary){pressed=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  };
  canvas.onpointermove=e=>{
    if(!pressed||!e.isPrimary)return;
    const dx=e.clientX-pressed[0],dy=e.clientY-pressed[1];
    if(Math.hypot(dx,dy)<18)return;
    move(Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up");
  };
  canvas.onpointerup=e=>{
    if(!pressed||!e.isPrimary)return;
    const tap=!held&&Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])<18;
    pressed=null;held=null;if(tap)hit(e);
  };
  canvas.onpointercancel=()=>{pressed=null;held=null};
  frame=requestAnimationFrame(loop);
  return {
    sync,move,ground,updateLevel,walk:site=>go(site,site),release:()=>{held=null;pressed=null},
    cancelRoute(){target=null;if(me?.path.length>1)me.path.length=1},
    position:()=>({...cell(me||spawn),facing:me?.facing||"down"}),
    activate(){const {place,near}=at();if(near)onPlace(place);else go(place,place)},
    stop(){resizeObserver.disconnect();cancelAnimationFrame(frame);art.clear();people.clear();me=null}
  };
}
