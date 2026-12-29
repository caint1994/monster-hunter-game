'use strict';
const lotusBlue=typeof window!=='undefined'&&window.frameElement?.lotusSession?.glow==='blue';
// Build a shortest hint for every reachable position. Work backwards
// over actual legal moves so one-way currents and valves work too.
function lotusPaths({origin,goal,keys,step,min,max}){
 const pending=[origin],parents=new Map([[origin,[]]]);
 for(const s of pending)for(const k of keys){
  const v=step(s,k);
  if(v==null||v===s)continue;
  if(!parents.has(v)){parents.set(v,[]);pending.push(v)}
  parents.get(v).push([s,k])
 }
 const queue=[goal],paths=new Map([[goal,[]]]),starts=[];
 for(const v of queue){
  const path=paths.get(v);
  if(path.length>=min&&path.length<=max)starts.push(v);
  for(const [s,key] of parents.get(v)||[]){
   if(paths.has(s))continue;
   paths.set(s,[key,...path]);queue.push(s)
  }
 }
 if(!starts.length||paths.size!==parents.size||!parents.has(goal))throw Error('Incomplete lotus puzzle');
 return {starts,paths}
}
