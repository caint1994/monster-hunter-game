// Scanborn pixel battle sprites. Coordinates are percentages of the unmirrored artwork.
// Each profile gives locomotion, tempo, then joints [role, x, y, radius, swing].
// Upper and lower chain joints act in sequence, keeping planted contact points fixed.
(() => {
'use strict';
const rigs={
 Abyssalord:['heavy',2.7,['head',19,38,31,5],['fin',87,25,24,9],['lure',12,14,20,7]],
 Aquavelle:['float',3.8,['head',26,34,26,4],['stream',70,22,35,8],['stream',54,76,32,-9],['fin',88,37,23,8]],
 Astralume:['float',3.4,['head',24,29,25,4],['tail',83,68,32,9],['paw',11,51,17,8],['fin',53,20,20,5]],
 Bouldrake:['heavy',2.4,['head',18,60,25,5],['tail',83,22,24,6],['paw',38,80,19,5]],
 Briarhorn:['charge',2.8,['horn',12,31,26,7],['head',26,51,24,5],['paw',39,78,20,5],['tail',92,43,14,5]],
 Cindercub:['biped',4.7,['head',38,26,27,4],['paw',17,57,22,8],['paw',80,40,22,-9]],
 Cindergeist:['float',4.4,['head',23,49,25,5],['stream',68,14,34,9],['stream',72,57,28,-10],['tail',52,85,16,6]],
 Coralith:['biped',2.65,['horn',53,18,35,5],['paw',15,62,21,7],['paw',80,60,23,-8]],
 Cragclaw:['heavy',2.5,['head',28,40,23,4],['paw',13,69,23,7],['paw',76,54,27,-8]],
 Elderbloom:['float',2.35,['stream',28,78,30,7],['stream',69,79,28,-6],['lure',82,26,21,7],['head',40,26,20,3]],
 Ferravex:['hover',5.3,['horn',23,29,25,7],['blade',15,46,24,8],['wing',77,53,23,9],['paw',84,75,20,7]],
 Frosthorn:['charge',3.1,['head',17,36,23,6],['horn',40,21,25,5],['paw',11,80,18,6],['tail',83,51,20,7]],
 Glacierfang:['runner',3.9,['head',20,46,26,5],['paw',14,78,16,7],['tail',87,36,18,9],['mane',48,39,24,4]],
 Gravolith:['biped',2.1,['lure',60,15,19,6],['paw',17,43,24,9],['paw',84,44,21,-6],['lure',89,24,12,5]],
 Gustrel:['bird',5.4,['wing',16,26,30,-12],['wing',81,27,33,15],['head',33,45,18,4],['tail',82,72,20,6]],
 Infernodrake:['heavy',2.65,['head',18,38,26,6],['wing',75,22,31,9],['tail',89,65,15,6],['paw',19,77,18,5]],
 Krakenor:['float',3.8,['fin',68,18,25,6],['tendril',17,36,19,8],['tendril',14,70,21,-9],['tendril',33,84,19,9],['tendril',55,81,21,-10],['tendril',84,74,20,9],['tendril',86,43,19,-8]],
 Lavabastion:['heavy',2.1,['paw',15,64,22,7],['paw',55,74,24,-7],['horn',84,25,16,4],['lure',50,25,18,3]],
 Lavathan:['biped',3.25,['head',28,26,24,7],['paw',13,43,19,7],['paw',63,43,18,-6],['tail',83,29,24,9]],
 Luminox:['runner',4.1,['head',22,33,22,5],['mane',54,13,26,6],['paw',13,68,21,7],['tail',73,52,16,6]],
 Monolithorn:['heavy',2.05,['horn',16,48,24,6],['head',34,44,18,3],['paw',62,80,21,5]],
 Mossback:['runner',3.6,['head',22,41,25,6],['paw',46,65,19,8],['tail',84,54,17,6]],
 Mourveil:['float',2.55,['head',28,24,18,4],['stream',73,19,29,9],['stream',77,62,25,-8],['stream',40,81,19,7]],
 Nebuloom:['hover',4.1,['head',21,54,25,5],['wing',79,39,31,9],['fin',75,72,20,-6]],
 Pearlora:['biped',3.2,['head',30,29,18,5],['fin',14,52,18,7],['fin',79,35,30,-7],['stream',75,71,20,6]],
 Psionyx:['runner',4.5,['head',25,36,22,6],['paw',13,68,20,8],['tail',83,33,24,10],['lure',18,19,11,4]],
 Razorfinn:['charge',4.1,['head',24,48,22,5],['fin',53,22,22,5],['tail',87,30,22,10],['blade',17,70,21,7]],
 Reefrazor:['heavy',2.95,['blade',18,59,23,7],['head',38,54,19,4],['tail',90,34,18,7],['fin',56,34,15,4]],
 Riptalon:['bird',6.1,['head',18,53,20,5],['wing',65,22,33,13],['fin',82,51,21,7],['paw',22,82,17,7]],
 Scorpionyx:['charge',3.5,['tail',72,18,24,9],['tail',90,38,14,6],['paw',14,67,22,7],['paw',46,81,21,-8]],
 Smokewraith:['float',3.35,['paw',14,31,21,7],['paw',83,55,21,-8],['stream',59,14,22,8],['stream',66,78,21,-7]],
 Solmystra:['bird',5.6,['head',29,35,24,5],['wing',77,26,27,14],['wing',14,69,20,-8],['tail',78,76,21,7]],
 Steelarchon:['heavy',2.35,['head',33,29,22,4],['paw',17,58,20,6],['paw',73,53,22,-7],['horn',88,36,15,4]],
 Stormvex:['runner',4.6,['head',23,45,23,6],['tail',76,28,29,11],['paw',18,76,16,6]],
 Tempestalon:['bird',5.9,['wing',25,20,25,-10],['wing',78,25,32,15],['head',22,44,19,4],['paw',19,71,17,6]],
 Terravex:['runner',4.4,['head',21,44,21,6],['mane',38,27,19,7],['tail',81,30,25,10],['paw',19,79,15,6]],
 Thundermaw:['charge',3.35,['head',18,38,22,6],['mane',43,21,24,6],['tail',87,40,20,9],['paw',25,78,17,6]],
 Thundoraptor:['runner',4.8,['head',21,43,20,6],['wing',71,19,28,11],['tail',81,57,20,6],['paw',14,73,16,7]],
 Tidalume:['float',2.95,['fin',36,22,27,5],['stream',79,50,23,8],['stream',74,80,19,-7],['tendril',16,72,22,8]],
 Tideclaw:['biped',3.7,['head',33,22,23,6],['paw',14,46,19,7],['paw',67,32,19,-8],['tail',83,56,16,7]],
 Tremormaw:['coil',2.6,['head',19,36,27,8],['mane',44,25,22,5],['tail',88,37,18,7]],
 Virofang:['runner',4.6,['head',21,43,21,6],['paw',14,74,18,6],['tail',79,29,28,11]],
 Volcanox:['heavy',2.2,['head',23,53,24,6],['mane',56,35,26,4],['paw',34,79,18,5]],
 Voltrix:['runner',5.25,['head',20,49,21,6],['horn',37,23,21,6],['tail',78,35,24,9]],
 Zephyris:['hover',5.1,['head',20,50,22,6],['wing',71,26,31,12],['tail',79,69,19,7],['paw',16,74,18,6]],
 Gearmantis:['biped',4.2,['head',26,30,21,5],['blade',13,61,19,9],['blade',75,63,25,-11],['lure',58,32,16,4]]
};
const N=160;
const {sin,cos,PI}=Math;
const unit=v=>Math.max(0,Math.min(1,v));
function surface(n=N){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=n;
 return canvas;
}
// Precompute joint influence on a four-pixel grid. Expand the projected pose
// one scanline at a time so adjoining parts share edges and cannot separate.
function skeleton(image,profile){
 const [kind,rate,...joints]=profile;
 const flying=['bird','float','hover'].includes(kind);
 const heavy=kind==='heavy', coil=kind==='coil';
 const size=N*2,src=surface(size).getContext('2d',{willReadFrequently:true});
 src.imageSmoothingQuality='high';
 const ratio=image.naturalWidth/image.naturalHeight;
 const w=Math.min(278,278*ratio),h=w/ratio;
 src.drawImage(image,(size-w)/2,(size-h)/2,w,h);
 const pixels=new Uint32Array(src.getImageData(0,0,size,size).data.buffer);
 const grid=[],stride=N/4+1;
 for(let y=0;y<=N;y+=4)for(let x=0;x<=N;x+=4){
   const u=(x*2-160)*100/w+50,v=(y*2-160)*100/h+50;
   const weights=[];
   joints.forEach(([,cx,cy,r],j)=>{
     const f=unit(1-((u-cx)**2+(v-cy)**2)/(r*r));
     if(f)weights.push([j,f*f*(3-2*f)]);
   });
   grid.push({x,y,weights,free:flying?1:unit((87-v)/33),sx:x,sy:y});
 }
 return (out,t,p)=>{
   const {atk,prep,cast,charge,hit,guard,win,ko}=p;
   const wave=sin(t*rate),run=kind==='runner',jump=run?8:kind==='charge'?4:0;
   const lunge=(run?11:heavy?4:coil?0:7)*atk;
   const lift=flying?4*sin(t*rate*1.25)+9*ko-4*win:0;
   const spring=jump*sin(atk*PI);
   const rise=guard*6+ko*12-4*win+(heavy?1.5:2.2)*wave+2*prep;
   const lean=(coil?6:1.8)*sin(t*rate*.73)+4*hit-3*cast+2*prep-6*atk;
   const pose=joints.map(([role,cx,cy,r,a],j)=>{
     let b=t*rate+j*1.78,amp=a*.44;
     switch(role){
       case 'head':return [amp*sin(b)*.38-5*atk+2*prep+hit*4,amp*cos(b)*.53-4*cast+3*guard-3*win+ko*6];
       case 'horn':return [-4*atk+2*charge,amp*sin(b)+3*atk-3*win];
       case 'wing':{
         const angle=.53+.54*sin(t*rate*1.55)+.38*guard+.39*ko;
         return [Math.sign(50-cx)*Math.abs(a)*(1-cos(angle)),Math.abs(a)*.62*sin(t*rate*1.55-.65)+4*guard-2*win];
       }
       case 'tail':return [amp*cos(b)*.62,amp*(sin(b)+.29*sin(2*b))+3*ko-3*win];
       case 'stream':case 'tendril':return [amp*sin(b)-atk*4,amp*cos(b*.94)+guard*3-win*2];
       case 'blade':case 'paw':return [amp*cos(b)*.48-6*atk+Math.sign(50-cx)*4*guard,amp*sin(b)*.55-5*prep-4*win+3*ko+(role==='blade'?5*atk:0)];
       case 'lure':return [amp*sin(b),amp*cos(b)-4*charge];
       default:return [amp*cos(b),amp*sin(b)-3*charge];
     }
   });
   for(const node of grid){
     let dx=node.free*lean-(coil?0:lunge)+hit*2,dy=node.free*rise+lift-spring;
     for(const [j,weight] of node.weights){
       dx+=pose[j][0]*weight;
       dy+=pose[j][1]*weight;
     }
     node.sx=2*(node.x-dx);node.sy=2*(node.y-dy);
   }
   for(let y=0;y<N;y++){
     let row=(y>>2)*stride, f=(y%4)/4;
     let left=grid[row],lower=grid[row+stride];
     let x0=left.sx+(lower.sx-left.sx)*f,y0=left.sy+(lower.sy-left.sy)*f;
     for(let x=0;x<N;x+=4){
       const b=grid[++row],d=grid[row+stride];
       const x1=b.sx+(d.sx-b.sx)*f,y1=b.sy+(d.sy-b.sy)*f;
       for(let k=0;k<4;k++){
         const u=Math.round(x0+(x1-x0)*k/4),v=Math.round(y0+(y1-y0)*k/4);
         out[y*N+x+k]=u>=0&&v>=0&&u<size&&v<size?pixels[v*size+u]:0;
       }
       x0=x1;y0=y1;
     }
   }
 };
}
const names=['Emberfang','Blazetail','Venomcoil','Frosttitan','Prismwing','Oaklord'],pal=['#ff743a','#ff5260','#dc66ff','#70dfff','#ff9edd','#b2f761']
// Cutout rigs from the six-monster motion study, rasterised at battle size.
function cutouts(bat,i){
 const c=surface(),g=c.getContext('2d',{willReadFrequently:true});
 const sprites=[];sprites[i]=bat;
let far=new Path2D('M0 0H590L545 223L516 265L472 315L452 379L413 427L389 472L391 576L0 590Z'),near=new Path2D('M900 0H1536V676H910L875 624L827 585L781 584L761 550L783 508L813 487L840 426Z');
function layer(path){let a=document.createElement('canvas');a.width=384;a.height=256;let h=a.getContext('2d');h.scale(.25,.25);h.drawImage(bat,0,0,1536,1024);h.globalCompositeOperation=path?'destination-in':'destination-out';for(let p of path?[path]:[far,near])h.fill(p);return a}
function flapWing(img,root,dir,phase,fold){
 // Integrate span from shoulder through wrist to flexible outer spars in 3D.
 let X=root,Y=500,Z=0;
 for(let k=0;k<root+160;k+=16){
 let u=k/750,w=ease((k-68)/165),angle=w*(.13+.43*sin(phase-u*1.25)+fold*.53),sweep=w*(.34+.32*cos(phase-u)+fold*.62);
 let dx=16*dir*Math.cos(angle)*Math.cos(sweep),dy=16*Math.sin(angle),dz=16*Math.cos(angle)*Math.sin(sweep);
 let scale=1/(1+Z/2150),nx=X+dx,ny=Y+dy,nz=Z+dz,ns=1/(1+nz/2150);
 let x=root+(X-root)*scale,xx=root+(nx-root)*ns,y=500+(Y-500)*scale,yy=500+(ny-500)*ns;
 let src=root+dir*k-(dir<0?16:0);if(src<0||src>=1536)break;
 g.save();g.transform((xx-x)*dir/16,(yy-y)*dir/16,0,scale,x,y);g.drawImage(img,src/4,0,4,256,dir<0?-16.3:-.3,-500,16.6,1024);g.restore();
 X=nx;Y=ny;Z=nz
 }
}
let layers;function rect(x,y,w,h,col,r=0){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function glow(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,a)}
let {sin,cos,PI,exp}=Math,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),pulse=(t,a,b)=>exp(-(((t-a)/b)**2)),rand=i=>Math.abs(sin(i*724.17)*8712)%1;
function cut(src,d){
 const a=document.createElement('canvas');a.width=384;a.height=256;const h=a.getContext('2d');h.scale(.25,.25);h.drawImage(src,0,0,1536,1024);h.globalCompositeOperation='destination-in';h.fill(new Path2D(d));return a
}
function rig(){
 let core=layer(null);
 return [layer(far),layer(near),
 cut(core,'M0 0H1536V632L902 631L801 718L775 780L678 727L565 623H0Z'),
 cut(core,'M612 715L692 687L760 744L738 773L828 820V1024H488Z'),
 cut(core,'M797 675L877 630L1024 660V1024H832L823 823L779 765Z'),
 cut(core,'M0 0H830V482L718 490L664 582L621 648L548 605H0Z'),
 cut(core,'M0 0H1536V626L898 656L802 706L775 759L672 717L578 635L600 527L653 403L760 305L0 263Z')]
}
function part(n,x,y,r){g.save();g.translate(x,y);g.rotate(r);g.drawImage(layers[n],-x,-y,1536,1024);g.restore()}
function paint(img){g.drawImage(img,0,0,400,400)}
function bone(img,x,y,angle,dx=0,dy=0,sx=1,sy=1){
 g.save();g.translate(x+dx,y+dy);g.rotate(angle);g.scale(sx,sy);g.translate(-x,-y);paint(img);g.restore()
}
function mask(i,d){
 if(!sprites[i])return null;
 const a=document.createElement('canvas');a.width=a.height=200;let h=a.getContext('2d');h.scale(.5,.5);h.clip(new Path2D(d));h.drawImage(sprites[i],0,0,400,400);return a
}
let pieces;
function prepare(){
 if(i===0)layers=rig()
 pieces=[
 null,
 [mask(1,'M197 0H400V241L300 230 261 208 248 170 193 133Z'),
 mask(1,'M0 0H188L192 135 244 159 267 176 290 209 333 241 400 305V400H0Z'),
 mask(1,'M0 0H158L150 193 142 252 119 284 98 241H0Z')],
 [mask(2,'M0 205L98 215 111 256 168 274 185 239 190 223 233 198 339 221 356 196 400 210V400H0Z'),
 mask(2,'M0 0H262V165L197 201 181 224 179 250 198 278 161 293 112 284 83 258 101 222 112 215 0 210Z'),
 mask(2,'M267 0H400V270L366 270 326 255 334 223 328 188 289 176Z')],
 [mask(3,'M0 0H400V400H283L263 353 281 293 296 232 273 185 196 214 180 266 145 310 133 400H0Z'),
 mask(3,'M180 188L244 170 289 197 296 234 288 323 276 400H134L145 338 176 319 193 287 182 245Z'),
 mask(3,'M0 0H163L147 102 165 161 140 246 85 215 69 158 0 149Z')],
 [mask(4,'M0 0H159L172 210 137 241 116 208 99 210 47 238 0 208Z'),
 mask(4,'M135 244L164 189 224 0H400V175L278 201 326 224 278 249 249 241 193 259Z'),
 mask(4,'M0 230L108 205 129 225 142 247 202 259 243 246 260 245 276 258 326 212 400 191V400H0Z'),
 mask(4,'M0 177L38 163 65 153 84 149 73 179 109 128 139 114 161 117 146 123 132 150 108 186 86 205 60 240 0 232Z')],
 [mask(5,'M0 0H400V135L353 132 285 155 253 174 211 185 130 170 66 143 0 136Z'),
 mask(5,'M0 137L76 137 100 182 145 165 151 234 107 281 0 265Z'),
 mask(5,'M206 169L248 162 276 183 297 147 343 131 400 149V281H257L219 251Z'),
 mask(5,'M0 277L102 266 132 235 151 192 137 149 156 108 202 94 238 126 235 179 254 208 230 239 257 267 400 302V400H0Z')]
 ]
}

 prepare();
 return (out,t,{atk,prep,charge,cast,guard,hit,win,ko})=>{
 const [A,B,C,D]=pieces[i]||[],color=pal[i]
 let phase=9.5*t+i,w=sin(phase),breath=sin(3*t+i),x=205,y=171,s=.747
 if(i===0){s=.205;y=173}
 if(i===1){x=212;s=.765}
 if(i===2)y=176
 if(i===4){s=.68;y=153}
 g.clearRect(0,0,N,N);
 g.save();
 const zoom=i===0?.46:.44;
 g.translate(80,80);g.scale(zoom,zoom);g.translate(-230,-170);
 let dx=-49*atk+12*prep+19*hit-9*cast,dy=-24*sin(PI*atk)+12*prep+6*hit
 if(i===2||i===5)dx=dy=0
 if(i===3){dx*=.41;dy=-12*prep+9*atk}
 if(i===0||i===4){dy+=9*sin(phase-1)+11*guard-20*win+(i===4?27:54)*ko;dx+=12*sin(t*4)*win}
 g.save();g.translate(230+dx,y+dy);g.scale(s,s);g.rotate(i===0||i===4?.11*hit-.19*atk+.12*win-.15*ko:0)
 g.translate(i===0?-750:-x,i===0?-525:-200)
 function light(x,y,r){g.save();g.globalCompositeOperation='lighter';glow(x,y,r,color);g.restore()}
 if(i===0){
 let fold=.5*atk+.65*guard+.27*charge+.75*ko,ph=phase*(1-ko)+1.8*ko
 flapWing(layers[0],539,-1,ph,fold)
 g.fillStyle='#352334';g.beginPath();g.ellipse(727,727,75,34,.2,0,PI*2);g.fill()
 part(3,686,741,.11*w+.26*atk);part(4,864,707,.11*sin(ph-1.6)+.39*atk)
 g.drawImage(layers[2],0,0,1536,1024);part(5,630,498,.048*breath-.12*atk+.15*cast+.12*win-.1*ko)
 g.drawImage(layers[6],0,0,1536,1024);flapWing(layers[1],772,1,ph+.12,fold)
 light(455,525,1+89*charge+52*cast)
 }else if(i===1){
 let tuck=.08*guard+.14*ko+.028*breath,howl=.13*win+.09*cast-.12*ko-.1*guard
 bone(A,258,185,.132*sin(4.6*t)-.045*win+.3*ko,0,168*tuck)
 bone(B,210,358,0,0,0,1,1-tuck)
 bone(C,111,203,howl+.039*breath+.09*hit,0,155*tuck)
 for(let j=0;j<8;j++)light(300+71*rand(j),125+43*sin(t*4+j),8+charge*22)
 }else if(i===2){
 let r=.085*breath-.31*atk+.17*prep+.14*hit-.19*guard+.18*win-.34*ko
 bone(C,353,234,.16*sin(t*6)+(.05+.14*guard)*sin(t*39)+.24*ko)
 bone(B,156,249,r,0,12*guard+24*ko-11*win,1,1-.16*guard-.32*ko)
 paint(A)
 }else if(i===3){
 let h=.029*breath+.11*guard+.16*ko-.054*win
 rect(177,210,51,57,"#707fa0",20);bone(A,201,344,0,0,0,1,1-h)
 bone(C,116,122,.033*breath+.16*win-.08*ko-.12*guard,0,222*h)
 bone(B,231,209,.18*prep-.13*atk-.06*guard,0,8*h-32*prep-5*win)
 light(250,85+255*h,1+charge*60)
 }else if(i===4){
 let beat=sin(t*15),closed=guard*.28+.34*ko,spread=.8+.18*beat-closed
 bone(A,140,236,.105*beat+.14*guard,0,0,spread,1-.12*closed)
 bone(B,140,236,.16*beat-.19*guard,0,0,spread,1-.19*closed)
 bone(D,64,225,.045*breath)
 paint(C)
 }else{
 let sway=.037*sin(2.7*t)+.076*hit-.047*atk
 bone(A,175,150,sway,0,9*guard+12*ko)
 bone(B,142,210,.125*breath+.64*guard+.46*win-.49*atk-.46*ko)
 bone(C,229,210,-.13*breath-.65*guard-.49*win+.24*atk+.46*ko)
 paint(D);for(let j=0;j<6;j++)light(61+j*48,92+27*sin(j*3),4+charge*22)
 }
 g.restore()

 g.restore();
 out.set(new Uint32Array(g.getImageData(0,0,N,N).data.buffer));
 };
}
// Quantised shading and a one-pixel ink edge. Keep an untouched source buffer
// for outline tests to avoid spreading the edge into neighbouring pixels.
function shade(raw,rgba,flash){
 const words=new Uint32Array(raw.buffer);
 for(let n=0;n<words.length;n++){
   let j=n*4;
   if(raw[j+3]<95){
     if(((words[n-1]>>>24)>135)||((words[n+1]>>>24)>135)||((words[n-N]>>>24)>135)||((words[n+N]>>>24)>135)){
       rgba[j]=11;rgba[j+1]=7;rgba[j+2]=30;rgba[j+3]=255;
     }else rgba[j+3]=0;
     continue;
   }
   const bias=flash-3-.0336*raw[j]-.0672*raw[j+1]-.0192*raw[j+2];
   for(let k=0;k<3;k++)rgba[j+k]=Math.round((raw[j+k]*1.16+bias)/16)*16;
   rgba[j+3]=255;
 }
}
function pose(state,ms){
 const ramp=(start,length)=>{const x=unit((ms-start)/length);return x*x*(3-2*x)};
 const envelope=(a,b,c,d)=>ramp(a,b)-ramp(c,d);
 return {
   prep:state==='physical'?envelope(0,125,140,110):0,
   atk:state==='physical'?envelope(140,186,380,297):0,
   charge:state==='elemental'?envelope(0,190,200,120):0,
   cast:state==='elemental'?envelope(184,145,402,301):0,
   guard:state==='guard'?envelope(0,220,540,243):0,
   hit:state==='damage'?envelope(0,76,90,216):0,
   win:state==='victory'?envelope(0,340,1110,510):0,
   ko:state==='defeat'?ramp(0,590):0
 };
}
const players=new Map();
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let frame=0;
function start(){
 if(!frame&&!document.hidden&&players.size)frame=requestAnimationFrame(tick);
}
function tick(now){
 frame=0;
 let running=false;
 for(const [art,p] of players){
   if(!art.isConnected||!art.contains(p.canvas)){
     players.delete(art);observer?.unobserve(art);continue;
   }
   if(!p.visible||document.hidden)continue;
   const ms=now-p.since;
   if(p.state!=='idle'&&p.state!=='defeat'&&ms>(p.state==='victory'?1640:810))p.state='idle';
   if(p.still)continue;
   running=true;
   const index=Math.floor(now*24/1000);
   if(index===p.index)continue;
   p.index=index;
   if(!art.offsetWidth||document.querySelector('dialog[open] canvas[width="960"]'))continue;
   try{
     const frozen=reduce.matches;
     const m=pose(frozen?'idle':p.state,ms);
     p.draw(p.raw32,frozen?0:now/1000,m);
     shade(p.raw,p.result.data,22*m.charge+12*m.cast+15*m.win);
     p.ctx.putImageData(p.result,0,0);
     p.canvas.dataset.state=p.state;
     p.image.style.opacity='0';
     p.still=frozen||(p.state==='defeat'&&ms>=600);
   }catch{
     p.image.style.opacity='';p.canvas.remove();players.delete(art);observer?.unobserve(art);
   }
 }
 if(running)start();
}
const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{
 for(const entry of entries){
   const p=players.get(entry.target);
   if(p)p.visible=entry.isIntersecting;
 }
 start();
}):null;
function mount(art,name){
 const image=art.querySelector('img');
 const i=names.indexOf(name);
 if(!image||(i<0&&!Object.hasOwn(rigs,name)))return;
 function ready(){
   if(!art.isConnected||!image.naturalWidth||players.has(art))return;
   try{
     const draw=i>=0?cutouts(image,i):skeleton(image,rigs[name]);
     const canvas=surface(),ctx=canvas.getContext('2d');
     const raw=new Uint8ClampedArray(N*N*4);
     canvas.setAttribute('aria-hidden','true');
     canvas.className='scanborn-pixel';
     canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;pointer-events:none;background:none;';
     const pad=i===0?21:8;
     Object.assign(canvas.style,{inset:-pad+'%',height:(100+2*pad)+'%',width:(100+2*pad)+'%',maxWidth:'none'});
     if(art.dataset.battleSide==='player')canvas.style.setProperty('transform','scaleX(-1)','important');
     art.style.position='relative';
     art.append(canvas);
     players.set(art,{draw,raw,raw32:new Uint32Array(raw.buffer),ctx,canvas,image,
       result:ctx.createImageData(N,N),visible:true,state:'idle',since:performance.now()});
     observer?.observe(art);start();
   }catch{/* Keep the original artwork if the canvas is unavailable. */}
 }
 if(image.complete)requestAnimationFrame(ready);
 else image.addEventListener('load',ready,{once:true});
}
function play(container,state,delay=0){
 const art=container?.querySelector?.('.battle-artwork');
 if(!art)return;
 const perform=()=>{
   const p=players.get(art);
   if(!p||!art.isConnected||reduce.matches)return;
   p.state=state;p.since=performance.now();p.still=false;start();
 };
 if(delay)setTimeout(perform,delay);else perform();
}
document.addEventListener('visibilitychange',start);
reduce.addEventListener?.('change',()=>{
 for(const p of players.values())p.still=false;
 start();
});
window.scanbornPixels={mount,play};
})();
