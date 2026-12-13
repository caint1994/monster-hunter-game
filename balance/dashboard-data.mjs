export const levels=[1,10,25,50,75,100];
export const types=["Pyro","Aqua","Earth","Thunder","Frost","Leaf","Shadow","Light","Wind","Toxic","Metal","Psychic","Undead"];
// The simulation writers emit unquoted, comma-free fields. Reject format drift.
export function parse(text){
  const [header,...lines]=text.trim().split(/\r?\n/);
  if(!lines.length||text.includes('"'))throw Error("Unexpected report");
  const keys=header.split(",");
  return lines.map(line=>{
    const fields=line.split(",");
    if(fields.length!==keys.length)throw Error("Incomplete report");
    return Object.fromEntries(keys.map((key,i)=>[key,/^-?\d+(\.\d+)?$/.test(fields[i])?Number(fields[i]):fields[i]]));
  });
}
export function csv(rows){
  return [Object.keys(rows[0]),...rows.map(Object.values)].map(row=>row.map(v=>{
    const s=typeof v==="string"&&/^[=+@\-]/.test(v)?"'"+v:String(v);
    return '"'+s.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
}
export const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
export const win=(r)=>100*r.wins/r.battles;
export function solo(rows,roster){
  // Use the older diagnostics file only as a name-to-primary-type dictionary.
  const monsters=new Map(roster.map(({name,primary,role})=>[name,{name,primary,role,battles:0,wins:0,turns:0}]));
  const matrix=types.map(type=>types.map(opponent=>({type,opponent,battles:0,wins:0})));
  if(monsters.size!==52||rows.length%2652||!rows.length)throw Error("Incomplete roster");
  const seen=new Set();
  for(const {level,player,enemy,trials,turns,playerWins,enemyWins,draws} of rows){
    const key=[level,player,enemy].join("/");
    if(seen.has(key)||player===enemy||trials!==playerWins+enemyWins+draws)throw Error("Invalid pairing");
    seen.add(key);
    const a=monsters.get(player),b=monsters.get(enemy);
    const i=types.indexOf(a.primary),j=types.indexOf(b.primary);
    for(const [m,c,w] of [[a,matrix[i][j],playerWins],[b,matrix[j][i],enemyWins]]){
      m.wins+=w;m.battles+=trials;m.turns+=turns;
      c.wins+=w;c.battles+=trials;
    }
  }
  return {monsters:[...monsters.values()],matrix,battles:sum(rows,"trials"),turns:sum(rows,"turns"),first:sum(rows,"firstWins")};
}
export function ranks(data,previous){
  const old=new Map(previous.monsters.map(m=>[m.name,win(m)]));
  return data.monsters.map(m=>({name:m.name,type:m.primary,role:m.role,rate:win(m),prior:old.get(m.name),
    change:win(m)-old.get(m.name),turns:m.turns/m.battles,battles:m.battles}));
}
export function campaign(now,old){
  const key=r=>[r.mode,r.number,r.level,r.size,r.style].join("/");
  const rate=r=>100*r.wins/r.trials;
  const before=new Map(old.map(r=>[key(r),rate(r)]));
  if(now.length!==3963||before.size!==now.length)throw Error("Incomplete campaign");
  return now.map(r=>{
    const prior=before.get(key(r));
    if(!Number.isFinite(prior))throw Error("Missing comparison");
    return {...r,rate:rate(r),prior,change:rate(r)-prior};
  });
}
export async function verify(client,transport){
  const {data,error}=await client.auth.getUser();
  const user=data?.user;
  if(error||!user?.id||!user.email_confirmed_at)return null;
  return await transport.giftAccess(user.id)===true?user.id:null;
}
