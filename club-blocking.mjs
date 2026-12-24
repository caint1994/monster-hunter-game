const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validDate=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
function entries(rows,blocked){
 if(!Array.isArray(rows)||rows.length>200)throw Error('Invalid club block options');
 const seen=new Set();
 return rows.map(row=>{
  if(!row||!uuid.test(row.id)||seen.has(row.id)||!validDate(row.joinedAt)
    ||(blocked?!validDate(row.blockedAt):typeof row.name!=='string'||row.name.length>24))throw Error('Invalid club block option');
  seen.add(row.id);
  const joined='Joined '+new Date(row.joinedAt).toLocaleString();
  return {id:row.id,label:blocked?'Blocked '+new Date(row.blockedAt).toLocaleString()+' · '+joined:row.name+' · '+joined};
 });
}
export function clubBlockOptions(data){
 if(!data||typeof data!=='object')throw Error('Invalid club block response');
 return {choices:entries(data.choices,false),blocked:entries(data.blocked,true)};
}
export async function requestClubBlocks({client,userId,action,id=null,options,confirmed=false}){
 if(!uuid.test(userId)||!['list','block','unblock'].includes(action))throw Error('Invalid request');
 if(action==='list'?id!==null:(!confirmed||!uuid.test(id)||!(action==='block'?options?.choices:options?.blocked)?.some(row=>row.id===id)))throw Error('Review required');
 const {data,error}=await client.rpc('scanborn_club_blocks',{p_action:action,p_context:id,p_expected:userId});
 if(error)throw error;
 return clubBlockOptions(data);
}
