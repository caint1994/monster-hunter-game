'use strict';
// Freeze the clock at 11:59. Redraw only on a change of scene or orientation.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let frame,last;
 function paint(){
  const id=+document.body.dataset.board,night=document.body.dataset.mode==='expert';
  const w=Math.max(120,Math.min(1400,Math.round(336*innerWidth/innerHeight)));
  const key=[w,id,night].join('/');
  if(last===key)return;
  last=key;canvas.width=w;canvas.height=336;
  let seed=1199+id;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  function rect(c,x,y,a=1,b=1){
   g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)
  }
  function oval(c,x,y,a,b){
   for(let j=-b;j<=b;j++){
    const dx=Math.round(a*Math.sqrt(1-(j/b)**2));
    rect(c,x-dx,y+j,dx*2+1)
   }
  }
  function ray(c,x,y,r){
   const glow=g.createRadialGradient(x,y,1,x,y,r);
   glow.addColorStop(0,c);glow.addColorStop(1,'#00000000');rect(glow,x-r,y-r,2*r,2*r)
  }
  const sky=g.createLinearGradient(0,0,0,336);
  const colours=night?['#081429','#203966','#724c78','#f59585','#275079','#111e3a']:
   ['#193552','#497ca5','#e27f75','#ffcd80','#187a92','#09283e'];
  [0,.25,.51,.64,.65,1].forEach((p,i)=>sky.addColorStop(p,colours[i]));
  rect(sky,0,0,w,336);
  const ink='#0b192e',navy=night?'#152740':'#183b53',gold='#ffdb83',blue=beaconBlue&&id>=3;
  const beam=blue?'#96f4ff':gold,moon=Math.round(w*(id%2?.72:.28));
  for(let i=0;i<w/2;i++)rect(night?'#ffffffa6':'#ffedc675',pick(w),pick(129));
  ray(night?'#c9e9ff66':'#ffc47777',moon,70,60);
  oval(night?'#fff4d5':'#ffe6a8',moon,70,17,17);
  for(let i=0;i<w/7;i++){
   const x=pick(w+30)-30,y=38+pick(143),a=13+pick(45);
   rect('#e0eef020',x,y,a,2);rect('#ffeed62e',x+4,y+2,a)
  }
  for(let i=0;i<6;i++){
   const x=moon+pick(80)-40,y=69+pick(28);
   rect(navy,x,y,3);rect(navy,x+3,y+1,2);rect(navy,x+5,y,3)
  }
  // The port steps down to the old quay.
  for(let x=-12;x<w;x+=8+pick(9)){
   const y=146+pick(49),a=8+pick(14);
   rect(navy,x,y,a,220-y);
   for(let j=0;j<6;j++)rect(navy,x+j,y-j,Math.max(1,a-2*j));
   for(let j=0;j<5;j++)rect(pick(3)?gold:'#6a9ba4',x+2+pick(a-4),y+4+pick(31),2,3)
  }
  const tower=Math.round(w*(id%2?.14:.86)),lamp=57;
  for(let i=3;i<w*.8;i++){
   const x=tower+(id%2?i:-i),mid=lamp+i*.088,span=i*.056;
   rect(beam+'3b',x,mid-span,1,1+Math.round(2*span));rect(beam+'46',x,mid-span)
  }
  for(let y=67;y<210;y++){
   const a=8+Math.floor((y-67)/12);
   rect(ink,tower-a,y,2*a);
   rect(Math.floor((y-65)/25)%2?'#ba5054':'#ffdbac',tower-a+2,y,a+1);
   rect(Math.floor((y-65)/25)%2?'#773558':'#938489',tower+2,y,a-3)
  }
  for(const y of [80,130,180])rect(ink,tower-4,y,4,9);
  rect(ink,tower-9,48,18,19);rect(beam,tower-7,51,14,11);
  for(let j=0;j<10;j++)rect(ink,tower-11+j,49-j,22-2*j);
  rect(ink,tower,36,1,6);rect(ink,tower-13,64,26,4);
  for(let j=-12;j<=12;j+=4)rect(ink,tower+j,60,1,5);
  rect(ink,tower-12,60,24);ray(beam+'e8',tower,56,25);rect('#fffbe3',tower-2,54,5,4);
  for(let x=0;x<w;x+=17)oval(ink,x,213,23,6+pick(10));
  for(let i=0;i<88;i++){
   g.globalAlpha=.68-i*.006;
   g.drawImage(canvas,0,215-i,w,1,pick(7)-3,220+i,w,1)
  }
  g.globalAlpha=1;
  for(let i=0;i<w;i++){
   const y=222+pick(114);
   rect(i%2?'#63dadd42':'#14295080',pick(w),y,1+pick(13));
   if(i%6===0)rect(beam+'82',tower+pick(27)-14,y,1+pick(7))
  }
  function ferry(cx,y,shadow){
   const hull=shadow?'#243355':ink,lamp=shadow?'#6eb1ce':beam;
   rect(hull,cx-13,y-33,8,16);rect('#c8594d',cx-13,y-29,8,4);
   rect(hull,cx+4,y-36,1,21);rect('#e87557',cx+5,y-34,8,5);
   rect(hull,cx-26,y-18,55,12);rect(hull,cx-17,y-25,34,10);
   rect(shadow?'#466285':'#fad9ab',cx-25,y-17,53,9);
   for(let j=0;j<9;j++)rect(hull,cx-23+6*j,y-15,4,5);
   for(let j=0;j<5;j++)rect(lamp,cx-14+j*6,y-23,4,4);
   rect(lamp,cx+13,y-15,4,5);ray(lamp+'a0',cx+15,y-12,9);
   for(let j=0;j<10;j++)rect(j===7?'#df6254':hull,cx-35+j,y-8+j,72-2*j);
   for(let j=0;j<12;j++)rect('#bdfff7a1',cx+pick(74)-37,y+2+pick(8),2+pick(9))
  }
  if(w>280)ferry(w*.86,276,true);
  ferry(w*(id%2?.69:.28),300,false);
  for(let x=0;x<w;x+=2)rect('#0b1c34',x,330-pick(5),2,11);
  for(const x of [10,w-11]){
   rect(ink,x-3,301,7,35);rect('#79565d',x-1,301,3,29);
   for(let j=0;j<3;j++)rect('#d09364',x-4,308+j*3,9,2);
   rect(ink,x-5,298,11,7);rect(beam,x-3,299,7,4);ray(beam+'88',x,301,11)
  }
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
