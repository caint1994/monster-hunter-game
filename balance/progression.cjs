// Compare rotating distinct opponents across both positions, without prestige or gear.
const {roster,build,fight}=require("./engine.cjs")();
const rows=["level,rarity,fights,wins,winPercent"];
for(const [level,rarity] of [
  ...["Common","Uncommon","Rare","Epic","Legendary","Mythical"].map(r=>[50,r]),
  ...[55,60,65,70,80].map(level=>[level,"Common"])
]){
  let wins=0,games=0;
  for(let i=0;i<roster.length;i++)for(let t=0;t<102;t++){
    const a=build(i,level,t,rarity),b=build((i+1+t%51)%52,50,t);
    const seed=9001+i*102+t;
    wins+=Number(fight(a,b,seed).winner==="player")+Number(fight(b,a,seed).winner==="enemy");
    games+=2;
  }
  rows.push([level,rarity,games,wins,(100*wins/games).toFixed(2)].join(","));
}
console.log(rows.join("\n"));
