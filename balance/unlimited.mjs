// Local PostgreSQL supplies both the combat snapshots and every damage value.
import {writeFileSync} from 'node:fs';
export async function benchmark(client,roster,file){
  const builds=roster.map(({name,familyId})=>({name,familyId,level:50,rarity:'Common',barcode:'BATTLE OPPONENT'}));
  const fighters=(await client.query("select seeker_arena.snapshot(m,'{}') f from jsonb_array_elements($1) m",[JSON.stringify(builds)])).rows.map(r=>r.f);
  const moves=['Quick Strike','Guard','Elemental Strike'];
  const damage=(await client.query(`with fighters as (select * from jsonb_array_elements($1) with ordinality),
    moves as (select * from unnest($2::text[]) with ordinality)
    select seeker_arena.unlimited_damage(x.unnest,y.unnest,a.value,b.value) d
    from fighters a cross join fighters b cross join moves x cross join moves y
    order by a.ordinality,b.ordinality,x.ordinality,y.ordinality`,[JSON.stringify(fighters),moves])).rows.map(r=>r.d);
  for(const quick of [0.4,0.5]){
  let seed=quick===0.4?9001:9527;
  function move(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const roll=seed/4294967296;
    return roll<quick?0:roll<quick+.2?1:2;
  }
  const lines=['species,wins,losses,draws,winPercent'];
  const scores=fighters.map(()=>[0,0,0]);
  for(const [i,a] of fighters.entries())for(const [j,b] of fighters.entries()){
    if(i===j)continue;
    for(let trial=0;trial<100;trial++){
      let hp=a.maxHp,other=b.maxHp;
      for(let t=1;t<=12&&hp>0&&other>0;t++){
        const x=move(),y=move();
        const first=(x===0)!==(y===0)?x===0:a.stats.speed!==b.stats.speed?a.stats.speed>b.stats.speed:t%2===1;
        const da=damage[(i*fighters.length+j)*9+x*3+y],db=damage[(j*fighters.length+i)*9+y*3+x];
        if(first){other-=da;if(other>0)hp-=db;}
        else{hp-=db;if(hp>0)other-=da;}
      }
      const result=Math.sign(hp*b.maxHp-other*a.maxHp);
      scores[i][result===1?0:result===-1?1:2]++;
      scores[j][result===1?1:result===-1?0:2]++;
    }
  }
  scores.forEach((s,i)=>lines.push([fighters[i].name,...s,(100*s[0]/(s[0]+s[1]+s[2])).toFixed(2)].join(',')));
  writeFileSync(quick===0.4?file:file.replace(/\.csv$/,"-quick.csv"),lines.join('\n')+'\n');
}
}
