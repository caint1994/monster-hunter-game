// Fernway. A fixed-resolution painting with the high banks anchored to the
// sides, so the sunlit clearing can stretch behind the puzzle on a wide screen.
(() => {
 'use strict';
 const canvas=document.getElementById('forest');
 if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)return;
 canvas.style.imageRendering='pixelated';
 let lastW=0,twilight=false;
 function paint(){
   const h=320,w=Math.min(1024,Math.max(100,Math.round(h*innerWidth/Math.max(1,innerHeight))));
   const expert=document.body.dataset.mode==='expert';
   if(lastW===w&&twilight===expert)return;
   twilight=expert;
   lastW=w;
   canvas.width=w;canvas.height=h;
   let seed=317;
   function random(n){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0;
     return Math.floor(seed/4294967296*n)
   }
   const pick=a=>a[random(a.length)],sin=Math.sin;
   // Rasterise into one small buffer. The whole scene only needs one
   // canvas upload even on a high-density screen.
   const frame=ctx.createImageData(w,h),pixels=frame.data,inks=new Map();
   let mirror=false;
   function ink(c){
     let a=inks.get(c);
     if(!a){
       const n=parseInt(c.slice(1,7),16);
       a=[n>>16,n>>8&255,n&255,c.length===9?parseInt(c.slice(7),16)/255:1];
       inks.set(c,a)
     }
     return a
   }
   function span(x,y,b,color){
     if(y<0||y>=h)return;
     const alpha=color[3],end=(y*w+Math.min(w,x+b))*4;
     for(let j=(y*w+Math.max(0,x))*4;j<end;j+=4){
       if(alpha===1){pixels[j]=color[0];pixels[j+1]=color[1];pixels[j+2]=color[2]}
       else for(let k=0;k<3;k++)pixels[j+k]+=(color[k]-pixels[j+k])*alpha;
       pixels[j+3]=255
     }
   }
   function box(x,y,b,d,c){
     const color=ink(c);
     x=Math.floor(x);y=Math.floor(y);b=Math.ceil(b);
     if(b<0){x+=b;b=-b}
     if(mirror)x=w-x-b;
     for(let i=0;i<d;i++)span(x,y+i,b,color)
   }
   function oval(x,y,rx,ry,c){
     x=Math.round(x);y=Math.round(y);ry=Math.max(1,Math.round(ry));
     for(let i=-ry;i<=ry;i++){
       const r=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
       box(x-r,y+i,2*r+1,1,c)
     }
   }
   function line(x,y,a,b,c,size=1){
     const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
     for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,size,size,c)
   }
   function fade(x,y,b,d,...stops){
     const colors=stops.map(ink);
     for(let i=0;i<d;i++){
       const p=i/d*(colors.length-1),j=Math.floor(p);
       const c=colors[j].map((a,k)=>a+(colors[j+1][k]-a)*(p-j));
       span(mirror?w-x-b:x,y+i,b,c)
     }
   }
   function glow(x,y,r,c){
     const color=ink(c).slice(),a=color[3];
     if(mirror)x=w-x-1;
     for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
       const q=i*i+j*j;
       if(q<r*r){color[3]=a*(1-Math.sqrt(q)/r);span(x+i,y+j,1,color)}
     }
   }
   const mist=['#57a98a','#76c28a','#9dd77a','#d7e989'];
   const lime=['#116c60','#269358','#73bb46','#c7dd57'];
   const leaf=['#0a494b','#106953','#20975c','#78bc42'];
   const pine=['#062e39','#084746','#0b6551','#16905f'];
   const night=['#051e2a','#062e39','#094344','#116c57'];
   function tuft(x,y,r,p){
     oval(x,y,r,r*.52,p[0]);
     for(let i=0;i<7;i++){
       const dx=random(r*2)-r,dy=random(r*.66)-r*.47;
       oval(x+dx,y+dy,r*.48,r*.26,dy<-r*.22?p[2]:p[1])
     }
     for(let i=0;i<r;i++){
       const dx=random(r*2)-r,dy=random(r)-r*.76;
       box(x+dx,y+dy,1+random(4),1+random(2),dy<0?pick(p.slice(2)):p[2])
     }
   }
   function ivy(x,y,len,p,pink=false){
     for(let i=0;i<len;i++){
       const f=x+sin(i*.17)*1.5;
       box(f,y+i,1,1,p[1]);
       if(random(3)===0){
         const s=random(2)?1:-1,j=pink&&i>len*.67;
         box(f+(s===1?1:-3),y+i,3,2,j?'#d478a7':p[2]);
         box(f+3*s,y+i+1,1,2,j?'#ffb18d':p[3])
       }
     }
   }
   function fern(x,y,r,p){
     for(let j=-2;j<=2;j++){
       let a=x,b=y;
       for(let k=1;k<=8;k++){
         const t=k/8,dx=x+t*r*j*.56,dy=y-r*t*(1.28-.19*Math.abs(j)*t)-sin(t*3)*r*.23;
         line(a,b,dx,dy,p[2]);
         const l=1+Math.round(r*.25*sin(t*3.14));
         for(const s of [-1,1])line(dx,dy,dx+l*s+j*.45,dy-l*(1+s*j*.44),k>6?p[3]:p[1+(s===-1?1:0)]);
         a=dx;b=dy
       }
     }
   }
   fade(0,0,w,235,'#398e87','#e5f5a0','#a5dcc0','#67b3a0');
   for(let layer=0;layer<3;layer++){
     const bark=['#96d0a9','#6cb69c','#429687'][layer],base=175+20*layer;
     for(let n=-15;n<w+42;n+=15+random(28)){
       const a=4+random(8)+layer*2,b=random(36)+32,t=base+random(13),bend=random(14);
       for(let y=0;y<t;y++){
         const l=n+a*sin(y*.024+b)*.6+bend*y/120;
         box(l,y,a+Math.max(0,y-t+23)*.6,1,bark);
         if(y===b){
           line(l+4,b,l-25,b-22,bark,4);
           line(l+4,b+14,l+42,b-20,bark,5)
         }
       }
       for(let j=0;j<3;j++)tuft(n+random(36),t+random(16),8+random(15),layer===2?leaf:mist);
       if(layer===2){
         for(let j=0;j<3;j++)ivy(n+random(25),b-20,15+random(55),leaf);
         tuft(n,b-20,18+random(15),lime)
       }
     }
     fade(0,0,w,base+20,'#deef9700','#d3f8b24a','#83e1cc8a')
   }
   for(let x=0;x<w;x+=15)tuft(x,201+sin(x*.07)*7,10+random(11),leaf);
   fade(0,213,w,107,'#84e5cd','#309fa1','#136583','#083855');
   for(let i=0;i<w*2;i++){
     const x=random(w),y=213+random(105);
     box(x,y,1+random(12),1,y<255?pick(['#d5fbc379','#06677849','#b9ffd177']):pick(['#36cddb69','#90edee49','#06435796']))
   }
   function bank(side){
     mirror=!!side;
     seed=side?6371:1384;
     const top=side?167:189,base=side?250:239;
     const fall=Math.min(Math.round(w*(side?.229:.253)),side?130:150);
     const cliff=fall+20+random(15),ledge=fall-6;
     for(let x=0;x<cliff;){
       const d=7+random(13),y=top+random(9),low=base+random(12);
       box(x,y,d,low-y,pick(['#0a4148','#0b4950','#105855']));
       box(x+d-4,y,4,low-y,'#1c7060');
       box(x+d-2,y,2,low-y-6,'#288973');
       for(let k=0;k<5;k++)box(x+random(d),y+random(30),2,3+random(14),'#1436467d');
       oval(x+d*.5,low,d,3,'#0c4357');
       x+=d
     }
     for(let x=0;x<cliff+6;x+=9){
       tuft(x,top+2+sin(x*.085)*3,7+random(6),lime);
       if(random(3))ivy(x,top+5,10+random(32),leaf,true)
     }
     // Break the water into fine vertical ribbons, spray and little pools.
     const width=Math.min(30,Math.floor(w*.06));
     fade(fall,top,width,base-top,'#d5fbe4','#53d6d7','#389fc1','#a4fbef');
     for(let i=0;i<width;i++){
       const x=fall+i,y=top+random(9)-5;
       box(x,y,1,base-y,pick(['#3bc4d283','#bffbf0af','#faffea53']));
       box(x,y,1,random(24)+1,'#defff1');
       box(x,base-random(36),1,random(15)+3,'#dffff4a0');
       box(x+random(8)-4,base+3,1,random(24),'#74e8ed5c')
     }
     for(let i=0;i<26;i++){
       const x=fall+random(width+13)-6;
       oval(x,base+random(7)-4,2+random(6),random(4),pick(['#abefe6','#d4ffdf','#8bdfed']));
       box(x,base-3-random(8),1,1,'#f4ffe4');
       box(x-5,base+4+random(15),3+random(8),1,'#9af9ee')
     }
     for(let x=0;x<cliff;x+=18){
       if(x>=fall-9&&x<=fall+width+9)continue;
       const y=base+4+random(13);
       oval(x,y,10,5,'#14374b');oval(x,y-3,9,3,'#337274');oval(x+2,y-4,6,2,'#67ad7d')
     }
     // A weathered waystone with a different carved glyph on each bank.
     const sx=ledge-15,sy=top-22;
     if(fall>61){
       box(sx-11,sy+16,23,8,'#1c5350');box(sx-7,sy,15,19,'#26565a');
       oval(sx,sy,7,5,'#306365');box(sx+5,sy,3,19,'#648e65');
       box(sx+5,sy,2,12,'#90b978');line(sx-6,sy,sx+4,sy-4,'#80aa6c',2);
       const rune=side?['0001000','0101010','0011100','0001000','0101010','0011100','0001000']:['0001000','0010100','0100010','1001001','0100010','0010100','0001000'];
       rune.forEach((s,j)=>[...s].forEach((a,i)=>{if(a==='1')box(sx+i-4,sy+4+j,1,1,'#a9fcb8')}));
       glow(sx,sy+7,13,'#68ffaf63');tuft(sx-4,sy-4,4,leaf);ivy(sx-7,sy-4,10,leaf)
     }
     // Split branches, then the trunk with curling strips of bark.
     const trunk=Math.min(44,w*.058),reach=Math.min(w*.38,200);
     const curve=y=>trunk*.34+sin(y*.033+side*3)*10+sin(y*.012)*6;
     for(let i=0;i<3;i++){
       const Y=side?110:132;
       const a=curve(Y),b=reach*(.65+i*.22);
       for(let x=0;x<b;x++){
         const t=x/b,y=Y-28*i-79*t-14*sin(t*5+i);
         box(a+x,y,2,3+21*(1-t),'#11363a');box(a+x,y,2,1+7*(1-t),'#296354');
         if(x%9===1){
           if(random(3)===0)ivy(a+x,y,25+random(57),leaf,true);
           tuft(a+x,y-2,5+random(10),i===0?leaf:pine)
         }
       }
     }
     const bark=['#061f2b','#0a3034','#123a39','#1a4940','#204c3f','#305840','#497442','#739641'];
     for(let y=0;y<255;y++){
       const wide=trunk+11+Math.max(0,y-165)*.45+Math.max(0,88-y)*.26;
       const x=curve(y)+wide*.65;
       let last=x;
       for(let i=7;i>=0;i--){
         const next=i===0?Math.min(-1,x-wide*1.6):x-wide*(1-i/8)**1.4+sin(y*.066+i)*2;
         box(next,y,last-next+1,1,bark[i]);last=next
       }
       if(random(4)===1)box(x-wide*.34+random(9),y,1+random(2),4+random(7),'#163b36');
       if(random(6)===0)box(x,y,2,2+random(4),'#9ab84b');
       if(random(11)===0)tuft(x-3,y,2+random(4),leaf)
     }
     for(let x=0;x<reach+30;x+=9){
       const y=51-42*x/reach+sin(x*.083)*7;
       if(random(3)===0)ivy(x,y-2,14+random(60),pine);
       tuft(x,y,15+random(12),leaf);tuft(x,y-24,18+random(12),pine);tuft(x,y-43,24+random(14),night)
     }
     // Warm filtered light between the trunk and the roots.
     glow(fall+15,118,91,'#ffff8059');
     for(let i=0;i<8;i++){
       const offset=random(105)+fall*.75,size=1+random(14);
       for(let y=0;y<260;y++)box(offset-y*.52,52+y,size,1,i%3?'#fefe850d':'#ffe38615')
     }
     // Layered roots fan out over the mossy foreground.
     const bankY=x=>197+Math.sqrt(x)*6.4+sin(x*.11)*3;
     for(let x=0;x<reach;x++)box(x,bankY(x),1,140,'#062736');
     for(let i=0;i<4;i++){
       const length=reach*(.55+random(45)*.01);
       for(let x=0;x<length;x++){
         const t=x/length,y=171+19*i+Math.sqrt(t)*71+sin(t*9+i)*5;
         box(x,y,1,4+29*(1-t),'#0b2b32');box(x,y,1,2+19*(1-t),'#22473b');
         box(x,y,1,2+9*(1-t),'#44643c');box(x,y,1,1+random(2),'#74a83f');
         if(random(9)===0)tuft(x,y,3+random(4),leaf)
       }
     }
     for(let i=0;i<28;i++){
       const x=random(reach),y=bankY(x)+random(22);
       tuft(x,y,7+random(9),leaf)
     }
     function mushroom(x,y,size){
       box(x-size*.22,y-size,size*.44,size,'#dcad73');box(x,y-size,size*.2,size,'#fff3bf');
       oval(x,y-size,size,size*.35,'#8a3843');oval(x,y-size*1.23,size*.87,size*.46,'#ea5350');
       oval(x+size*.18,y-size*1.47,size*.55,size*.2,'#ff9357');
       box(x+size*.25,y-size*1.57,2,2,'#fff6cf');box(x-size*.42,y-size*1.32,2,1,'#ffe1a9')
     }
     for(let i=0;i<5;i++){
       const x=random(Math.max(10,reach-25))+6,y=bankY(x)+random(13);
       mushroom(x,y,5+random(7));mushroom(x+10,y+2,4)
     }
     for(let x=0;x<reach;x+=11){
       const y=bankY(x)+22+random(18);
       tuft(x,y,16,pine);
       if(random(2)===0)fern(x,y,11+random(13),leaf);
       if(random(3)===0)for(let j=0;j<5;j++){
         const a=x+random(16),b=y-random(19);
         oval(a,b,2,2,j%2?'#e6958a':'#f4bc62');box(a,b,1,1,'#fff2af')
       }
     }
     for(let x=0;x<reach+15;x+=15){
       const y=268+x*.31+sin(x*.063)*7;
       tuft(x,y+26,29,night);fern(x,y+12,15+random(16),pine)
     }
     mirror=false
   }
   bank(0);bank(1);
   fade(0,261,w,60,'#06152a00','#031828ab');
   if(twilight){
     // Moonlight leaves the sunlit moss turquoise. Amber lights stay warm.
     for(let i=0;i<pixels.length;i+=4){
       const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
       const light=Math.max(0,Math.min(r,g)-104);
       const warm=Math.max(0,r-g);
       pixels[i]=10+.14*g+.38*warm+light*.58;
       pixels[i+1]=3+.50*g+.06*b+light*.46;
       pixels[i+2]=24+.55*g+.47*b+light*.28;
     }
     for(let i=0;i<w*.035;i++){
       const x=random(w),y=40+random(150);
       glow(x,y,13,'#6cf1ff59');
       box(x-1,y,3,1,'#a1fcff');box(x,y-1,1,2,'#ecffff')
     }
   }
   for(let i=0;i<w*.2;i++){
     const x=random(w),y=25+random(268),hot=random(5)===0;
     glow(x,y,hot?11:6,hot?'#ffe7498c':'#ffde4261');
     box(x,y,hot?2:1,hot?2:1,'#fff898')
   }
   ctx.putImageData(frame,0,0)
 }
 paint();
 new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 let resizeTimer;
 window.addEventListener('resize',()=>{
   clearTimeout(resizeTimer);
   resizeTimer=setTimeout(paint,140)
 },{passive:true})
})();
