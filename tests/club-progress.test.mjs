import test from 'node:test';
import assert from 'node:assert/strict';
import {thresholds,improvements,validProgress} from '../club-progress.mjs';
import {sites} from '../club-hq-world.mjs';

const base={
  level:1,xp:0,weekXp:0,scans:0,damage:0,endsAt:'2027-01-01T00:00:00Z',
  weeks:0,goals:0,wins:0,bestScans:0,history:[],
  missions:[['scans',3,10],['scans',10,20],['scans',25,20],['damage',180,15],['damage',600,25]]
    .map(([kind,target,bonus])=>({kind,target,bonus,complete:false}))
};

test('every level after the first builds a unique improvement at a reachable island site',()=>{
  assert.equal(thresholds.length,10);
  assert.equal(improvements.length,9);
  assert.equal(new Set(improvements.map(u=>u.name)).size,9);
  // The War Room opens at level one. All eight existing sites retain upgrades.
  const upgraded=new Set(improvements.map(u=>u.site));
  assert.equal(upgraded.size,8);
  assert.deepEqual(sites.filter(site=>!upgraded.has(site.id)).map(site=>site.id),['war']);
  for(const [i,u] of improvements.entries()){
    assert.equal(u.level,i+2);
    assert.equal(u.xp,thresholds[i+1]);
    assert.equal(sites.find(site=>site.id===u.site).name,u.place);
    assert.ok(u.x>=0&&u.x<840&&u.y>=0&&u.y<840);
    assert.ok(validProgress({...base,xp:u.xp,level:u.level}));
    assert.ok(!validProgress({...base,xp:u.xp-1,level:u.level}));
  }
});
test('legacy and malformed progress do not grant levels or break the club board',()=>{
  assert.ok(validProgress(base));
  for(const p of [undefined,null,{},false,{...base,xp:-1},{...base,weekXp:90},
    {...base,history:[{}]},{...base,missions:null},{...base,missions:[]},
    {...base,damage:1000},{...base,level:11},{...base,scans:4},{...base,endsAt:'oops'},
    {...base,missions:base.missions.map(m=>({...m,bonus:-1}))}])assert.equal(validProgress(p),false);
});
