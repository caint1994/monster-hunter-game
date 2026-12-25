
// ── compat.js ──
'use strict';
// Small fallbacks for older embedded web views. Modern browsers use native methods.
(()=>{
 const add=(obj,key,value)=>{if(obj&&!obj[key])Object.defineProperty(obj,key,{value,writable:true,configurable:true})};
 add(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
 add(Array.prototype,'at',function(i){const j=Math.trunc(i)||0;return this[j<0?this.length+j:j]});
 if(typeof CanvasRenderingContext2D!=='undefined')add(CanvasRenderingContext2D.prototype,'roundRect',function(x,y,w,h,r){
  r=Math.max(0,Math.min(w/2,h/2,r));
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);
  this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()
 });
 if(typeof Element!=='undefined')add(Element.prototype,'replaceChildren',function(...kids){this.textContent='';this.append(...kids)})
})();
;
