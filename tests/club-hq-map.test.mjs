import test from 'node:test';
import assert from 'node:assert/strict';
import {walkable} from '../club-hq-land.mjs';
import {sites,pathTo,arrivalSpots} from '../club-hq-world.mjs';

test('every HQ arrival and destination is connected without crossing scenery',()=>{
  assert.equal(sites.length,8);
  const arrivals=arrivalSpots.map(([x,y])=>({x,y}));
  const places=sites.map(({x,y})=>({x,y}));
  assert.equal(new Set(places.map(p=>p.x+','+p.y)).size,8);
  for(const start of arrivals.concat(places)){
    assert.ok(walkable(start.x,start.y));
    for(const goal of places){
      let last=start;
      for(const step of pathTo(start,goal)){
        assert.ok(walkable(step.x,step.y));
        assert.equal(Math.abs(last.x-step.x)+Math.abs(last.y-step.y),1);
        last=step;
      }
      assert.deepEqual(last,goal);
    }
  }
});

test('every walkable tile can reach the fountain and water taps stop on dry land',()=>{
  const start={x:17,y:18};
  assert.equal(walkable(17,15),false);
  assert.equal(walkable(0,0),false);
  for(let x=0;x<35;x++)for(let y=0;y<35;y++){
    if(!walkable(x,y))continue;
    const end=pathTo({x,y},start).at(-1)||{x,y};
    assert.deepEqual(end,start);
  }
  for(const goal of [{x:0,y:0},{x:34,y:32},{x:17,y:15}]){
    const end=pathTo(start,goal).at(-1)||start;
    assert.ok(walkable(end.x,end.y));
  }
});
