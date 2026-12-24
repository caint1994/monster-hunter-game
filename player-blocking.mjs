const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function entries(rows,blocked){
  if(!Array.isArray(rows)||rows.length>(blocked?200:20))throw Error('Invalid blocking options');
  const seen=new Set();
  return rows.map(row=>{
    if(!row||!uuid.test(row.id)||seen.has(row.id)||!['casual','competitive'].includes(row.mode)
      ||!['friend','online'].includes(row.channel)||typeof row.time!=='string'||!Number.isFinite(Date.parse(row.time))
      ||(blocked?(typeof row.blockedAt!=='string'||!Number.isFinite(Date.parse(row.blockedAt))):!['active','done'].includes(row.phase)))throw Error('Invalid blocking option');
    seen.add(row.id);
    const format=(row.mode==='casual'?'Casual':'Competitive')+' '+row.channel;
    const label=(blocked?'Blocked '+new Date(row.blockedAt).toLocaleString()+' · ':row.phase==='active'?'Current battle · ':'Completed battle · ')+format+' · '+new Date(row.time).toLocaleString();
    return {id:row.id,label};
  });
}
export function blockOptions(data){
  if(!data||typeof data!=='object')throw Error('Invalid blocking response');
  return {choices:entries(data.choices,false),blocked:entries(data.blocked,true)};
}
export async function requestBlocks({client,userId,action,id=null,options,confirmed=false}){
  if(!uuid.test(userId)||!['list','block','unblock'].includes(action))throw Error('Invalid request');
  if(action==='list'?id!==null:(!confirmed||!uuid.test(id)||!(action==='block'?options?.choices:options?.blocked)?.some(row=>row.id===id)))throw Error('Review required');
  const {data,error}=await client.rpc('scanborn_player_blocks',{p_action:action,p_context:id,p_expected:userId});
  if(error)throw error;
  return blockOptions(data);
}
