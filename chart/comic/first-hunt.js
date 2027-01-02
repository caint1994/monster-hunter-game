// Decorate the actual First Hunt. The existing button owns the protected
// request, retry and reveal. This view never chooses or grants a monster.
const section=document.getElementById('firstHuntSection');
const card=document.getElementById('firstHuntBarcode');
const scan=document.getElementById('scanFirstHunt');
if(section&&card&&scan){
 const style=document.createElement('style');
 style.textContent=`
  #firstHuntSection{background:radial-gradient(ellipse at 70% 20%,#12486b,#061b32 72%);border:1px solid #427888;color:#fff8e9;overflow:hidden;isolation:isolate;padding:clamp(12px,2vh,24px)}
  #firstHuntSection #firstHuntHeading{color:#ffd35c;text-transform:uppercase;font:italic 1000 clamp(26px,5vh,44px)/1.04 system-ui;letter-spacing:-.035em;text-shadow:2px 3px #030d20;margin:0 auto 10px}
  #firstHuntSection #firstHuntSignal{display:flex;align-items:center;flex-direction:column;gap:9px}
  #firstHuntSignal p{color:#e6f3ff;font-size:clamp(14px,1.8vh,17px);line-height:1.32;max-width:45ch;margin:0 auto}
  #firstHuntSection #firstHuntBarcode{cursor:pointer;touch-action:pan-y;box-shadow:0 0 0 4px #ffcf49,0 6px 0 4px #051626;margin:6px auto 9px!important;max-width:min(290px,35vh,94%)!important}
  #firstHuntSection #scanFirstHunt{background:#ffcf49;color:#041b2c;min-height:46px;border-radius:8px;max-width:330px;margin:0 auto}
  #firstHuntSection #firstHuntCamera{min-height:44px;margin:0 auto}
  #firstHuntSection #firstHuntStatus{margin:8px 0 0}
  #lyraCard{display:block;width:min(100%,395px);height:clamp(70px,17vh,190px);object-fit:cover;object-position:50% 38%;margin:0 auto 14px;border:3px solid #fff5da;box-shadow:0 4px 0 #051626;transform:rotate(-1.4deg)}
  @media(max-height:650px){#lyraCard{display:none}#firstHuntSection #firstHuntSignal{gap:5px}}
 `;
 document.head.append(style);
 // Swipe on the printed card, tap it, or use the normal keyboard button.
 card.draggable=false;
 const submit=()=>{if(!scan.disabled&&scan.getClientRects().length)scan.click()};
 let start=null,lastSwipe=-Infinity;
 card.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  card.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,id:e.pointerId}
 });
 card.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);start=null;
  if(dx>32&&dx>dy){lastSwipe=performance.now();submit()}
 });
 card.addEventListener('pointercancel',()=>start=null);
 card.addEventListener('click',()=>{if(performance.now()-lastSwipe>520)submit()});
 const observer=new MutationObserver(reveal);
 observer.observe(section,{attributes:true,attributeFilter:['style','hidden','class']});
 function reveal(){
  if(!section.getClientRects().length)return;
  observer.disconnect();
  if(matchMedia('(max-height:650px)').matches)return;
  import('./media.js').then(m=>m.lyraURL()).then(url=>{
   const art=new Image();art.alt='Dr Lyra holds up your First Hunt card.';art.id='lyraCard';
   art.onload=()=>{URL.revokeObjectURL(url);section.prepend(art)};
   art.onerror=()=>URL.revokeObjectURL(url);art.src=url
  }).catch(()=>{}) // The original, scannable card is always available.
 }
 reveal()
}
