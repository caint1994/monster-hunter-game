import test from 'node:test';
import assert from 'node:assert/strict';
import {walkable,drawGround} from '../club-hq-land.mjs';
import {sites,pathTo,arrivalSpots} from '../club-hq-world.mjs';

test('every HQ arrival and destination is connected without crossing scenery',()=>{
  assert.equal(sites.length,9);
  const arrivals=arrivalSpots.map(([x,y])=>({x,y}));
  const places=sites.map(({x,y})=>({x,y}));
  assert.equal(new Set(places.map(p=>p.x+','+p.y)).size,9);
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

test('both canal bridges lead to the War Room and nobody walks through its walls',()=>{
  const war=sites.find(s=>s.id==='war');
  assert.equal(war.name,'War Room');
  assert.equal(war.index,9);
  for(let x=war.x-2;x<=war.x+2;x++)for(let y=war.y-5;y<war.y;y++)assert.equal(walkable(x,y),false);
  for(const x of [12,21]){
    const route=pathTo({x,y:23},war);
    assert.ok(route.some(t=>t.x===x&&t.y===25));
    assert.deepEqual(route.at(-1),{x:war.x,y:war.y});
  }
});

test('championship banners are visible at level one and stay up at level ten',()=>{
  function render(level,warChampion){
    let image;
    drawGround({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:out=>{image=new Uint32Array(out.data.buffer)}
    },{level,warChampion});
    return image;
  }
  for(const level of [1,10]){
    const standard=render(level,false),winner=render(level,true);
    for(const tower of [375,465]){
      let changed=0;
      for(let y=622;y<655;y++)for(let x=tower-10;x<=tower+10;x++){
        if(winner[840*y+x]!==standard[840*y+x])changed++;
      }
      assert.ok(changed>250,'A pennant should cover the tower window');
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
