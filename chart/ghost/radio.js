'use strict';
// Signed shifts are counted around a ring. In Expert, after the first lane,
// each lane also has to compensate for the previous lane's counter-shift.
// The resulting triangular system fixes each net shift modulo the ring length.
function rescueRadio(linked){
 const size=linked?9:7;
 const norm=x=>(x%size+size)%size;
 const lane=i=>'ABC'[i];
 function solve(c,s){
  const keys=[];let previous=0;
  s.forEach((v,i)=>{
   const plus=norm((linked?previous:0)-v),short=plus>size/2?plus-size:plus;
   for(let step=0;step<Math.abs(short);step++)keys.push((short>0?'p':'m')+i);
   previous=short
  });
  return keys
 }
 function make(r){
  const peaks=range(3).map(i=>{
   const a=r(size),b=norm(a+1+r(2)),d=norm(b+2+r(size-4));
   const track=range(size).map(j=>j===a?4:j===b?3:j===d?2:0);
   return track
  });
  for(let tries=0;tries<64;tries++){
   const start=peaks.map(()=>1+r(size-1)),n=solve(null,start).length;
   if(linked?n>=7&&n<=11:n>=4&&n<=7)return {start,peaks}
  }
  return {start:linked?[3,1,1]:[2,3,1],peaks}
 }
 function next(c,s,k){
  if(!/^[pm][0-2]$/.test(k))return null;
  const i=+k[1],dir=k[0]==='p'?1:-1;
  return s.map((v,j)=>norm(v+(j===i?dir:linked&&j===i+1?-dir:0)))
 }
 function render(c,s){
  const done=s.filter(x=>x===0).length;
  const control=(i,pos)=>slot((pos?'p':'m')+i,pos?'+':'−','tune-key','Shift '+lane(i)+(pos?' right':' left')+(linked&&i<2?' and '+lane(i+1)+(pos?' left':' right'):''));
  const panes=c.peaks.map((track,i)=>{
   const t=range(size).map(j=>track[norm(j-s[i])]);
   const bars=track.map((height,j)=>{
    const hit=t[j]===height&&height;
    return '<span class="pitch'+(hit?' on':'')+'">'+(height?'<i style="--h:'+height+'"></i>':'')+(t[j]?'<em style="--h:'+t[j]+'"></em>':'')+'</span>'
   }).join('');
   const describe=a=>a.map(x=>x||'0').join(' ');
   return '<div class="radio-lane'+(s[i]?'':' locked')+'">'+
    control(i,false)+'<div class="scope" role="img" aria-label="Channel '+lane(i)+'. Signal '+describe(t)+'. Target '+describe(track)+'">'+
    '<b>'+lane(i)+'</b>'+bars+(s[i]?'':icon('check'))+'</div>'+control(i,true)+'</div>'
  }).join('');
  return ['<div class="tuner">'+panes+'<div class="radio-key"><span><i></i>Signal</span><span><i></i>Target</span><span><i></i>Matched</span></div></div>',
   done+' / 3 channels tuned']
 }
 return {make,next,solve,render,win:(c,s)=>s.every(x=>x===0),
 task:linked?'Fit blue bars into gold outlines. − shifts left and + shifts right. The row below moves the other way.':'Fit blue bars into gold outlines. Tap − to shift left or + to shift right. Bars wrap around.',
 tip:linked?'Start with A and work down. Shifting B also moves C, but leaves A in place. Follow the tallest bar in each row.':'Match the tallest bar in each row first. A bar that leaves one end comes back at the other, so check both directions.'}
}
const radioGame=rescueRadio(false), expertRadio=rescueRadio(true);
