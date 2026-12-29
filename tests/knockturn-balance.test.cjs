const test = require('node:test');
const assert = require('node:assert/strict');
const simulate = require('../balance/engine.cjs');
const game = simulate(null, {fullRoster:true});
const index = game.roster.findIndex(m=>m.name==='Knockturn');
const others = game.roster.map((_,i)=>i).filter(i=>i!==index);
const build = (i,level,radiant)=>game.build(i,level,0,'Common',null,{radiant});

test('Knockturn has Shadow / Warrior typing and both forms use the approved moves',()=>{
  assert.equal(index,52);
  assert.equal(others.length,66);
  const standard=build(index,50,false), radiant=build(index,50,true);
  assert.deepEqual(game.profile(standard),{
    types:['Shadow','Warrior'], role:'attacker',
    stats:{hp:98,attack:120,defence:95,specialAttack:77,specialDefence:86,speed:111},
    surge:'Midnight Counter'
  });
  for(const stat of Object.keys(standard.stats)){
    const normal=standard.stats[stat], boosted=radiant.stats[stat];
    assert.ok(boosted>normal && boosted<=Math.ceil(normal*1.08),stat);
  }
  for(const m of [standard,radiant]){
    assert.deepEqual(game.moveProfile(m),{
      physical:'SHADE JAB',energy:'SHADOW PULSE',powers:[85,65],
      surge:{name:'Midnight Counter',effect:'guard',power:2,energy:false},
      passives:['fleet','fang','clear']
    });
    assert.deepEqual(game.specialties(m).map(s=>[s.name,s.level,s.cost,s.power]),[
      ['Inside Flurry',15,15,1.2],['Rising Uppercut',30,25,0.72]
    ]);
  }
});

test('Both forms can fight the whole current roster on either side at level 50',()=>{
  for(const radiant of [false,true]){
    const m=build(index,50,radiant);
    let wins=0,losses=0;
    for(const i of others){
      const foe=build(i,50,radiant);
      for(const [first,second,side] of [[m,foe,'player'],[foe,m,'enemy']]){
        const {winner}=game.fight(first,second,20261228+i);
        assert.ok(['player','enemy','draw'].includes(winner));
        if(winner===side)wins++;
        else if(winner!=='draw')losses++;
      }
    }
    assert.ok(wins>0 && losses>0);
  }
});
