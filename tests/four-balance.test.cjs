const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('../balance/engine.cjs')(null,{fullRoster:true});
const build = (i,level,radiant)=>game.build(i,level,0,'Common',null,{radiant});

// Fixed expectations from the approved kits, independent of the live data tables.
const kits = [
  {
    name:'Rimebell', types:['Frost','Psychic'], role:'tank',
    stats:[96,81,100,88,104,71], passives:['shell','veil','cold'],
    physical:'ICE CLAW', energy:'ECHO CHIME', powers:[70,80],
    surge:{name:'Winter Requiem',effect:'defence',power:2,energy:true},
    specialties:[['Rime Rake',15,15,1.2],['Mind Prism',30,25,0.55]]
  },
  {
    name:'Frillure', types:['Leaf','Toxic'], role:'disruptor',
    stats:[96,98,89,102,89,101], passives:['veil','fang','surge'],
    physical:'LEAF SLASH', energy:'POISON POLLEN', powers:[75,80],
    surge:{name:'Closing Time',effect:'siphon',power:2,energy:true},
    specialties:[['Venom Bite',60,50,1.35],['Briar Snare',30,25,0.95]]
  },
  {
    name:'Wreckhelm', types:['Undead','Metal'], role:'support',
    stats:[102,94,101,95,100,80], passives:['shell','pulse','sturdy'],
    physical:'ANCHOR STRIKE', energy:'PHANTOM PULSE', powers:[75,80],
    surge:{name:'Safe Harbour',effect:'heal',power:1.8,energy:true},
    specialties:[['Breakwater',15,15,1.2],['Lifeline',60,55,1.16]]
  },
  {
    name:'Hypnook', types:['Shadow','Psychic'], role:'attacker',
    stats:[93,100,88,122,98,117], passives:['fleet','pulse','clear'],
    physical:'SKIP STRIKE', energy:'MIND BURST', powers:[85,95],
    surge:{name:'Borrowed Second',effect:'slow',power:2.05,energy:true},
    specialties:[['Mirror Pounce',15,15,1.2],['Backecho',60,55,1.23]]
  },
  {"name":"Sicklecap","types":["Frost","Toxic"],"role":"attacker","stats":[92,118,86,87,90,124],"passives":["fleet","fang","cold"],"physical":"FROST CARVE","energy":"SPORE BURST","powers":[85,75],"surge":{"name":"Whiteout Waltz","effect":"break","power":2.05,"energy":false},"specialties":[["Crosscut",15,15,1.2],["Venom Hook",60,55,1.23]]},
  {"name":"Phantarc","types":["Undead","Thunder"],"role":"attacker","stats":[98,106,88,118,90,114],"passives":["fleet","pulse","charge"],"physical":"WRAITH LASH","energy":"HEARTBOLT","powers":[85,95],"surge":{"name":"Deadstorm","effect":"slow","power":2.05,"energy":true},"specialties":[["Shroud Scythe",15,15,1.2],["Chain Lightning",60,55,1.23]]},
  {"name":"Spartant","types":["Insect","Warrior"],"role":"tank","stats":[101,95,112,64,81,72],"passives":["shell","fang","steady"],"physical":"SHIELD BASH","energy":"CHITIN PULSE","powers":[80,65],"surge":{"name":"Phalanx Rush","effect":"guard","power":2,"energy":false},"specialties":[["Twin Shear",15,15,1.2],["Breach Call",60,55,1.23]]},
  {"name":"Ginkata","types":["Warrior","Leaf"],"role":"support","stats":[96,95,93,99,105,108],"passives":["fleet","veil","clear"],"physical":"FAN SLASH","energy":"RAZOR LEAVES","powers":[75,80],"surge":{"name":"Autumn Tempest","effect":"heal","power":1.8,"energy":true},"specialties":[["Whirl Kick",15,15,1.2],["Fan Flurry",60,55,1.16]]},
  {"name":"Wickid","types":["Insect","Shadow"],"role":"disruptor","stats":[99,102,92,121,104,117],"passives":["fleet","pulse","clear"],"physical":"HOOK SLASH","energy":"LANTERN FLASH","powers":[75,85],"surge":{"name":"Lights Out","effect":"siphon","power":1.9,"energy":true},"specialties":[["Wing Rattle",15,15,1.2],["Shadow Snare",60,55,1.23]]}
];

for(const [offset,kit] of kits.entries()){
  const index=53+offset;
  test(kit.name+' retains its stats, role and attacks in both forms',()=>{
    const {name,types,role,stats,physical,energy,powers,surge,passives,specialties}=kit;
    const [hp,attack,defence,specialAttack,specialDefence,speed]=stats;
    const standard=build(index,50,false), radiant=build(index,50,true);
    for(const m of [standard,radiant]){
      assert.equal(m.name,name);
      assert.equal(m.familyId,name.toLowerCase());
      assert.deepEqual(game.profile(m),{types,role,stats:{hp,attack,defence,specialAttack,specialDefence,speed},surge:surge.name});
      assert.deepEqual(game.moveProfile(m),{physical,energy,powers,surge,passives});
      const moves=game.specialties(m);
      assert.deepEqual(moves.map(s=>[s.name,s.level,s.cost,s.power]),specialties);
      for(const move of moves){
        const fighter=build(index,move.level,!!m.radiant),foe=build(52,move.level,!!m.radiant);
        const result=game.specialtyFight(fighter,foe,20261228,move.key,true,true,move.cost);
        assert.ok(result.specialtySelections>0,move.name);
      }
    }
    for(const [stat,value] of Object.entries(standard.stats)){
      assert.ok(radiant.stats[stat]>value && radiant.stats[stat]<=Math.ceil(value*1.08),stat);
    }
  });

  test(kit.name+' competes from either side against all 61 other species',t=>{
    assert.equal(game.roster.length,62);
    // Match form, rarity and level. Swap sides with the same seed to share AI advantages.
    for(const radiant of [false,true]){
      let wins=0,losses=0,draws=0;
      for(const level of [1,10,25,50,75,100]){
        const m=build(index,level,radiant);
        for(const i of game.roster.keys()){
          if(i===index)continue;
          const foe=build(i,level,radiant),seed=20261228+level*100+i;
          for(const [a,b,side] of [[m,foe,'player'],[foe,m,'enemy']]){
            const {winner}=game.fight(a,b,seed);
            assert.ok(['player','enemy','draw'].includes(winner));
            if(winner===side)wins++;
            else if(winner==='draw')draws++;
            else losses++;
          }
        }
      }
      const total=wins+losses+draws,rate=(wins+draws/2)/total;
      t.diagnostic(kit.name+(radiant?' Radiant':' Standard')+' '+wins+' wins, '+losses+' losses, '+draws+' draws');
      assert.equal(total,732);
      assert.ok(rate>=0.4 && rate<=0.6,'Mirrored solo score '+rate);
    }
  });

  test(kit.name+' can lead a squad alongside Knockturn and a Guardian',()=>{
    for(const radiant of [false,true]){
      const team=ids=>ids.map(i=>build(i,50,radiant));
      const a=team([index,52,48]),b=team([53+(offset+1)%kits.length,12,8]);
      for(const [left,right] of [[a,b],[b,a]]){
        const result=game.squadFight(left,right,'competitive',20261228+index);
        assert.equal(result.winner==='player',result.rivals===0);
        assert.equal(result.winner==='enemy',result.allies===0);
        assert.ok(result.turn>2 && result.turn<=100);
      }
    }
  });
}
