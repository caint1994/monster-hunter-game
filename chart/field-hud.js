'use strict';
// Each drawing is self-contained so multiple copies can appear in the HUD and menu.
function fieldArt(key) {
  const ink='#09182f', cream='#fff6d3', paper='#ffdf94', white='#f5ffff';
  const gold='#ffc344', lightGold='#fff09c', bronze='#bd612e';
  const ruby='#f34a44', crimson='#ac2539', coral='#ff8148';
  const aqua='#21ddce', mint='#a6fff0', jade='#13778f';
  const steel='#bce4ff', shadow='#5283ac', dark='#153856';
  const path=(d,fill,stroke=ink,w=2.7)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const paint=(d,f)=>path(d,f,'none',0);
  const line=(d,s=ink,w=2)=>path(d,'none',s,w);
  const dot=(x,y,r,f,s='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const turn=(deg,art)=>'<g transform="rotate('+deg+' 32 32)">'+art+'</g>';
  const mirror=art=>art+'<g transform="translate(64 0) scale(-1 1)">'+art+'</g>';
  let art='';
  switch(key) {
    case 'scanner':
      art=turn(-12,
        path('M19 26H40L36 39V55Q36 60 31 60H21Q16 60 17 55L21 38Z',jade)+
        paint('M23 35H30L26 57H20Z',aqua)+
        path('M33 32L43 33L40 43Q39 46 33 45Z',gold,ink,2.2)+
        line('M28 44H33M27 49H32M26 54H31',ink,2.4)+
        path('M7 13Q7 8 13 8H49L56 14V29L49 36H13Q7 36 7 30Z',jade)+
        path('M8 12Q8 6 14 6H47Q52 6 52 12V27Q52 32 47 32H14Q8 32 8 27Z',aqua,ink,2.2)+
        line('M11 17V13Q11 9 15 9H44',mint,2.8)+
        path('M15 15Q15 12 18 12H42Q45 12 45 15V24Q45 27 42 27H18Q15 27 15 24Z',dark,ink,2)+
        line('M20 16V23M23 16V23M30 16V23M37 16V23M41 16V23',mint,1.8)+
        line('M26.5 16V23M33.5 16V23',white,2.8)+
        line('M5 20H55','#ff525b',3.8)+line('M4 19.5H56','#ffe49e',1.7)+
        line('M42 30H46',white,1.7));
      break;
    case 'team':
      art=mirror(
        path('M9 33Q5 20 7 5L26 20L23 36Z',ruby)+
        paint('M8.4 8L20 18L11 15Z',coral)+
        paint('M11 12L24 25L14 31Z',ink)+paint('M14 18L21 25L16 26Z','#eb8374'))+
        path('M5 38L13 24L23 19L21 12L29 15L36 6L37 16L45 13L42 20L51 24L59 38L54 38L60 46L48 48L50 52L39 53L32 60L25 53L14 52L16 48L4 46L10 38Z',ruby)+
        paint('M7 37L14 25L24 20V24L15 29Z M25 16L29 18L35 10L33 22L29 23Z M39 18L42 16L40 20Z',coral)+
        paint('M34 29L41 21L50 25L57 37L49 34L44 40L36 45L32 41Z',crimson)+
        mirror(paint('M4 33L19 39L27 39L32 42V58L25 52L16 51L19 47L6 45L13 41Z',cream)+
          paint('M10 44L23 46L21 49L29 50L32 55V58L25 52L16 51L19 47Z','#f4bf77')+
          line('M14 40L4 33L17 37',ink,2.2)+
          paint('M13 27Q17 37 21 39Q27 41 30 39L24 33Z',ink)+
          paint('M18 32L26 37Q21 39 18 32Z',gold)+dot(21,35,1.1,white))+
        paint('M28 28L33 22L32 28L36 26L32 34L31 30Z',lightGold)+
        paint('M26 43Q32 41 38 43L32 49Z',ink)+line('M30 44H32',white,1.3);
      break;
    case 'bag':
      art=path('M21 17V10Q21 4 28 4H36Q43 4 43 10V17H37V12Q37 10 35 10H29Q27 10 27 12V17Z',bronze)+
        mirror(path('M13 32Q4 32 4 38V51Q4 56 10 56H19V32Z','#ed9327')+
          path('M4 42V37Q4 33 10 33H15V42Z',gold,ink,2)+
          line('M7 37H12',lightGold,2))+
        path('M12 26Q12 12 26 12H38Q52 12 52 26V52Q52 60 44 60H20Q12 60 12 52Z',gold)+
        paint('M14 25H50V52Q50 58 44 58H20Q14 58 14 51V49H37Q44 49 44 42V34L14 36Z','#e98426')+
        path('M19 44Q19 40 23 40H41Q45 40 45 44V53H19Z','#df6536',ink,2.3)+
        line('M22 44H41','#ffa851',2.3)+line('M23 48H39',crimson,2.2)+
        path('M11 25Q11 12 23 12H41Q53 12 53 25V31L32 36L11 31Z',gold)+
        paint('M13 26Q13 14 24 14H40L31 17L24 23Z',lightGold)+
        line('M16 27V24Q16 17 24 17H32',cream,2.5)+
        paint('M51 23V30L33 34L14 30L38 28L45 25Z','#f59727')+
        path('M26 25H38V36L32 40L26 36Z',jade,ink,2.4)+
        path('M32 27L36 32L32 36L28 32Z',mint,ink,1.5)+
        line('M16 38V46',lightGold,2.6);
      break;
    case 'dex':
      art=turn(8,
        path('M36 9V4H45V10M47 15H55V26H47M46 29H55V35H46',gold,ink,2.4)+
        path('M10 14L17 7H47Q52 7 52 13V52L45 59H15Q10 59 10 54Z',jade)+
        path('M10 12L17 5H45Q50 5 50 10V48L43 55H15Q10 55 10 50Z',aqua,ink,2.4)+
        line('M13 25V14L18 8H29',mint,2.9)+
        path('M16 17L20 13H44V38L40 42H16Z',dark,ink,2.4)+
        paint('M17 18L21 14H34L17 31Z','#28567c')+
        dot(21,27,2.6,mint)+dot(26.5,21.7,3,mint)+dot(34,21.7,3,mint)+dot(39,27,2.6,mint)+
        paint('M23 34Q23 32 27 28Q30 24 34 28Q38 32 38 34Q38 38 34 37L30 36L26 37Q22 38 23 34Z',white)+
        dot(39,48,3.3,gold,ink,2)+line('M18 48H26',ink,3)+line('M34 9H41',white,2));
      break;
    case 'journal':
      art=turn(-10,
        path('M10 14Q10 8 17 8H52V57H16Q10 57 10 51Z',crimson)+
        path('M15 43H51V54H16Q10 54 10 49Q10 43 15 43Z',cream,ink,2)+
        line('M18 50H47',paper,2.4)+
        path('M35 47H45V61L40 57L35 60Z',aqua,ink,2)+
        path('M10 47V11Q10 5 17 5H49Q53 5 53 9V41Q53 45 49 45H17Q12 45 10 49Z',ruby)+
        paint('M11.5 44V12Q12 7 17 7H20V43H16Z',crimson)+
        paint('M21 42L51 18V41L48 43Z','#d52b41')+
        line('M14 14V12Q14 8 18 8H46','#ffab6c',2.6)+
        line('M20 7V44',ink,2)+line('M10 17H19M10 35H19',gold,3)+
        line('M26 12H46M26 38H46',gold,1.8)+
        path('M36 14L46 25L36 36L26 25Z',gold,ink,2)+
        paint('M36 16V25H28Z M36 34V25H44Z',lightGold)+dot(36,25,3.4,crimson));
      break;
    case 'map':
      art=path('M4 15L22 8L41 15L58 10L61 49L42 57L22 51L3 57Z',paper)+
        paint('M6 17L21 10V49L5 54Z',cream)+
        paint('M23 10L40 16L41 55L23 50Z','#e8a958')+
        paint('M42 17L56 13L59 48L43 54Z',cream)+
        paint('M6 24L15 21L22 23L31 20L32 28L22 29L17 37L7 39Z','#60c789')+
        paint('M8 50L18 45L22 46L30 39L41 43L57 35L58 47L43 53L23 47L8 52Z','#5acce0')+
        line('M22 10V50M41 17L42 55','#a86a35',1.8)+
        line('M13 42L15 39M20 36L23 35M28 35L31 36M36 36L39 34',ink,2.8)+
        path('M10 45L14 49M14 45L10 49','none',crimson,3)+
        path('M44 38Q30 25 30 17A14 14 0 1 1 58 17Q58 25 44 38Z',ruby)+
        paint('M44 36Q52 24 53 18L56 14Q59 20 44 36Z',crimson)+
        line('M34 16Q35 8 43 7','#ffb584',2.5)+dot(44,17,5.4,cream,ink,2.2);
      break;
    case 'battles': {
      const blade=path('M5 4L19 7L47 37L38 46L8 18Z',steel)+
        paint('M7 6L18 9L43 36L7 9Z',white)+
        paint('M8 8L42 41L38 44L10 17Z',shadow)+
        line('M13 13L42 41','#447195',1.7)+
        path('M42 47L48 41L60 53L54 59Z',crimson)+
        line('M48 51L52 47M52 55L56 51',coral,2)+
        path('M51 57L58 50L62 55L56 61Z',gold,ink,2.4)+
        path('M28 50L33 42L43 32L51 28L54 33L47 37L37 47L33 54Z',gold)+
        line('M32 49L36 43L44 35L50 32',lightGold,2.5)+
        dot(41,41,5.6,gold,ink,2.3)+dot(41,41,2.9,jade)+dot(40,40,1.4,mint);
      art=blade+'<g transform="translate(64 0) scale(-1 1)">'+blade+'</g>';
      break;
    }
    case 'clubs':
      art=path('M11 10H53V44L32 61L11 44Z','#7646dc')+
        paint('M13 13H51V22L13 42Z','#9a70f7')+
        paint('M50 23L51 43L32 59L13 43V39L32 50L45 40Z','#4a309f')+
        line('M15 14V42L32 55L49 42V14',gold,2.3)+
        path('M5 8H59V14H5Z',gold,ink,2.2)+
        mirror(dot(6,11,4.5,gold,ink,2.4)+dot(5,10,1.7,cream)+
          path('M14 16V6Q14 4 17 4H20Q22 4 22 6V16Z','#9766fc',ink,2)+line('M17 7V11','#ebcfff',2))+
        line('M25 10H39',lightGold,1.8)+
        path('M20 23L27 27L32 19L37 27L44 23L42 35L37 34L32 46L27 34L22 35Z',gold,ink,2.4)+
        paint('M21.5 25L27 29L32 21V33L28 31L23 32Z',lightGold)+
        paint('M29 30L32 26L35 30L32 36Z','#7835af');
      break;
    case 'settings': {
      const gear='M26 3H38L39 10L43 12L49 8L56 15L52 21L54 26L61 27V37L54 38L52 43L56 49L49 56L43 52L39 54L38 61H26L25 54L21 52L15 56L8 49L12 43L10 38L3 37V27L10 26L12 21L8 15L15 8L21 12L25 10Z';
      art=path(gear,steel)+
        paint('M5 29L12 28L15 21L11 15L15 11L21 15L28 12L29 5H36L37 12L11 38L5 35Z',white)+
        paint('M53 27L60 28V36L53 37L50 43L54 49L49 54L43 50L37 53L36 59H28L27 53L22 51L53 20L50 24Z',shadow)+
        line('M44 17Q50 21 50 26M15 39L18 44M28 56H36','#8cbde0',2.3)+
        dot(32,32,16.5,shadow,ink,2.4)+dot(32,34,13.8,steel)+
        dot(32,32,10.4,dark,ink,2.4)+line('M25 44Q32 48 39 44',white,2.5);
      break;
    }
    case 'compass':
      art=dot(32,32,27,gold,ink,2.8)+dot(32,32,24,dark,ink,2)+
        line('M9 18A27 27 0 0 1 28 6',cream,2.5)+
        [0,90,180,270].map(a=>turn(a,paint('M17 15L29 26L25 29Z',paper)+line('M12 24L15 25M24 12L25 15',mint,1.6))).join('')+
        path('M32 2L38 26L60 32L38 38L32 62L26 38L4 32L26 26Z',cream,ink,2.2)+
        paint('M32 4L27 27L32 32L37 27Z',ruby)+paint('M32 4V32L37 27Z',crimson)+
        paint('M6 32H32L27 37Z M58 32H32L37 27Z M32 32L37 37L32 60Z',aqua)+
        dot(32,32,5.6,gold,ink,2.4)+dot(31,31,2.4,cream);
      break;
    default: return '';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
}

// Field actions sit over the existing scene. All movement, collisions and encounters
// stay with the world, including when the browser changes orientation.
const fieldUI=(()=>{
 let root,nodes={},api,base='',lastAngle;
 function hide(){if(root&&!root.hidden)root.hidden=true}
 function put(key,value){if(nodes[key].textContent!==value)nodes[key].textContent=value}
 function init(){
  root=document.createElement('aside');root.id='explore';root.setAttribute('aria-label','Exploration');
  const bearing='<svg class="pathArrow" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1 22 22 12 17 2 22Z"/></svg>';
  root.innerHTML=`
   <div class="trailTop">
    <div class="where hudPanel">
     <button data-do="north" aria-label="Face north" title="Face north (C)">${fieldArt('compass')}</button>
     <button data-do="quest" title="Follow your current quest (Q)"><strong id="placeName"></strong><span><i></i><span id="goalName"></span></span></button>
     <button data-do="quest" id="pathAction" hidden><b id="pathVerb">Go</b><span id="pathDistance"></span></button>
    </div>
    <div class="actions">
     <button data-do="map" class="hudPanel" title="Map (M)">${fieldArt('map')}<span>Map</span></button>
     <button data-do="menu" class="hudPanel" title="Seeker menu (Esc)"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" aria-hidden="true"><path d="M5 8h22M5 16h22M5 24h22"/></svg><span>Menu</span></button>
    </div>
   </div>
   <button id="pathEdge" data-do="quest" aria-label="Follow quest" hidden>${bearing}</button>
   <div class="fieldRow"><button data-do="buddy" class="hudPanel" title="Choose companion (B)">
    <svg id="pawIcon" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true"><ellipse cx="5" cy="11" rx="3" ry="4" transform="rotate(-24 5 11)"/><ellipse cx="11" cy="6.5" rx="3" ry="4.2"/><ellipse cx="18.3" cy="6.5" rx="3" ry="4.2"/><ellipse cx="24" cy="11" rx="3" ry="4" transform="rotate(24 24 11)"/><path d="M14 12C8 12 1 24 8 25c2 .5 4-1 6-1s5 1.5 7 1C28 24 20 12 14 12Z"/></svg>
    <span id="palName"></span></button>
   <button data-do="detailAction" id="fieldDetail" class="hudPanel" hidden><span id="detailName"></span></button>
   <button data-do="exit" class="hudPanel">Leave</button></div>
   <div id="travelKeys" class="hudPanel"><span><kbd>WASD</kbd>Move</span><span><kbd>Drag</kbd>Look</span><button data-do="quest"><kbd>Q</kbd>Quest</button><button data-do="journal"><kbd>J</kbd>Journal</button><button data-do="interact"><kbd>E</kbd><span id="verbKey">Interact</span></button></div>
   <button id="scanNow" data-do="scan" title="Rift Scanner (R)">${fieldArt('scanner')}<span>Scan</span><kbd>R</kbd></button>
   <button id="touchAction" data-do="interact"><span id="verb"></span></button>
   <div id="travelNote" role="status"></div>`;
  document.getElementById('frame').append(root);
  for(const node of root.querySelectorAll('[id]'))nodes[node.id]=node;
  nodes.indicator=nodes.pathEdge.querySelector('svg');
  nodes.exit=root.querySelector('[data-do=exit]');
  nodes.compass=root.querySelector('[data-do=north] svg');
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b||root.hidden||modal||chartHost.paused)return;
   e.preventDefault();screenEl.focus({preventScroll:true});
   const k=b.dataset.do;
   if(k==='menu')openSeekerMenu();
   else if(k==='journal')fieldMenu.open('journal');
   else if(k==='scan')fieldMenu.scan();
   else if(k==='map')openPanel('map');
   else if(k==='interact')useAction();
   else api[k]?.();
   draw()
  });
  root.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter')e.stopPropagation()
  })
 }
 function update(v){
  if(!root)init();api=v;
  if(root.hidden)root.hidden=false;
  if(base!==v.desktop){base=v.desktop;root.classList.toggle('keyboard',base)}
  put('placeName',v.heading);put('goalName',v.q.title);
  const nav=v.guidance;
  if(nodes.pathAction.hidden!==!nav)nodes.pathAction.hidden=!nav;
  if(nodes.pathEdge.hidden!==!nav?.offscreen)nodes.pathEdge.hidden=!nav?.offscreen;
  if(nav){
   const state=nav.mode;
   if(root.dataset.route!==state)root.dataset.route=state;
   put('pathDistance',nav.distance);put('pathVerb',nav.action);
   const label=nav.action+' · '+v.q.title+(nav.distance?' · '+nav.distance:'');
   if(nodes.pathAction.title!==label){
    nodes.pathAction.title=label;nodes.pathAction.setAttribute('aria-label',label);
    nodes.pathEdge.setAttribute('aria-label',label)
   }
   if(nav.offscreen){
    nodes.pathEdge.style.left=Math.round(nav.edgeX)+'px';nodes.pathEdge.style.top=Math.round(nav.edgeY)+'px';
    nodes.indicator.style.transform='rotate('+nav.turn+'rad)'
   }
  }else if(root.dataset.route)delete root.dataset.route;
  put('palName',v.pal?.name||'Partner');
  put('detailName',v.detailLabel||'');
  if(nodes.fieldDetail.hidden!==!v.detailAction)nodes.fieldDetail.hidden=!v.detailAction;
  if(v.detailAction&&nodes.fieldDetail.title!==v.detailTitle)nodes.fieldDetail.title=v.detailTitle;
  nodes.fieldDetail.classList.toggle('earned',v.earned);
  const buddy=nodes.palName.parentNode;
  const buddyTitle=v.pal?(v.pal.radiant?'Radiant ':'')+v.pal.name+' · Choose companion':'Choose companion';
  if(buddy.title!==buddyTitle){buddy.title=buddyTitle;buddy.setAttribute('aria-label',buddyTitle)}
  if(nodes.exit.hidden!==!v.inside)nodes.exit.hidden=!v.inside;
  let rot=Math.round(-v.angle*57.29578);
  if(lastAngle!==rot){nodes.compass.style.transform='rotate('+rot+'deg)';lastAngle=rot}
  put('verbKey',v.near||'Guide');put('verb',v.near||'Guide');
  if(root.classList.contains('near')!==!!v.near)root.classList.toggle('near',!!v.near);
  root.classList.toggle('radiant',!!v.pal?.radiant);
  put('travelNote',v.message||'')
 }
 return {update,hide}
})();
