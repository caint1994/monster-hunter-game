const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const game=require("../balance/engine.cjs")();
const {draw,generator,candidates,styles,pair,row}=require("../balance/squads.cjs");
const build=ids=>ids.map(i=>game.build(i,50,7));
const read=name=>{
  const [head,...lines]=fs.readFileSync(require.resolve("../balance/phase9h/"+name+".csv"),"utf8").trim().split("\n");
  return lines.map(line=>{
    const values=line.split(",");
    return Object.fromEntries(head.split(",").map((key,i)=>[key,values[i]]));
  });
};
test("candidate pool covers every species with legal, distinct trios",()=>{
  const squads=candidates(generator(9601));
  assert.equal(squads.length,250);
  assert.equal(new Set(squads.flatMap(s=>s.team)).size,52);
  assert.equal(new Set(squads.map(s=>s.team.slice().sort().join(","))).size,250);
  for(const {team} of squads)assert.ok(team.filter(i=>i>=48).length<=1);
  for(const ids of [[0,1],[1,1,2],[48,49,1]])
    assert.throws(()=>game.squadFight(build(ids),build([0,1,2]),"competitive",1),/Illegal/);
});
test("each AI replays, handles shared species independently and ends on squad defeat",()=>{
  const a=build([0,12,9]),b=build([3,0,2]),before=JSON.stringify([a,b]);
  for(const style of styles.slice(0,-1)){
    const r=game.squadFight(a,b,style,72);
    assert.deepEqual(game.squadFight(a,b,style,72),r);
    assert.equal(r.winner==="player",r.rivals===0);
    assert.equal(r.winner==="enemy",r.allies===0);
    const expected={beginner:0,aggressive:1,defensive:1,tactical:1,disruptor:1,adaptive:1,competitive:1};
    assert.equal(r.surges,expected[style],style+" recharge count at seed 72");
    assert.ok(r.turn>2&&r.turn<=100);
  }
  assert.equal(JSON.stringify([a,b]),before);
});
test("mirrored comparisons count the focus squad on either side",()=>{
  const pick=generator(3),a=draw(pick),b=draw(pick,a),r=row({});
  const left=game.squadFight(build(a),build(b),"competitive",9012);
  const right=game.squadFight(build(b),build(a),"competitive",9012);
  pair(a,b,7,"competitive",r,true);
  assert.equal(r.playerWins,Number(left.winner==="player"));
  assert.equal(r.rivalWins,Number(right.winner==="enemy"));
  assert.equal(r.turns,left.turn+right.turn);
});
test("published tables reconcile, use seven strategies and validate the extremes",()=>{
  const strategies=read("strategies"),teams=read("teams"),validation=read("validation");
  assert.deepEqual(strategies.map(r=>r.style),styles);
  assert.equal(teams.length,250);
  assert.equal(validation.length,20);
  const key=r=>[r.lead,r.second,r.third].join();
  assert.deepEqual(validation.map(key),teams.slice(0,10).concat(teams.slice(-10)).map(key));
  for(const [rows,n] of [[strategies,12500],[teams,200],[validation,1000]])for(const r of rows){
    assert.equal(+r.battles,n);
    assert.equal(+r.wins+Number(r.losses)+Number(r.draws),n);
    assert.equal(+r.playerWins+Number(r.rivalWins),+r.wins);
    assert.ok(+r.surges<=n&&+r.turns<=100*n);
  }
  for(const [style,field] of [["adaptive","adaptations"],["tactical","switches"],["defensive","guards"],["disruptor","traps"],["competitive","roles"]])
    assert.ok(Number(strategies.find(r=>r.style===style)[field])>0);
});
test("all six orders reuse the same trio and the original validation run",()=>{
  const orders=read("orders"),first=read("validation")[0];
  const team=r=>[r.lead,r.second,r.third];
  assert.equal(new Set(orders.map(r=>team(r).join())).size,6);
  for(const r of orders){
    assert.deepEqual(team(r).sort(),team(first).sort());
    assert.equal(+r.battles,1000);
    assert.equal(+r.playerWins+Number(r.rivalWins),+r.wins);
  }
  assert.equal(orders[0].wins,first.wins);
});
