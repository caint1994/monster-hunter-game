const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reasons=new Set(['inappropriate_name','unsafe_behaviour','other_safety']);
export function reportOptions(rows){
  if(!Array.isArray(rows)||rows.length>21)throw Error('Invalid report options');
  const seen=new Set();
  return rows.map(row=>{
    if(!row||!['club','battle'].includes(row.kind)||!uuid.test(row.id)||typeof row.name!=='string'||row.name.length>64)throw Error('Invalid report option');
    const key=row.kind+':'+row.id;
    if(seen.has(key))throw Error('Duplicate report option');
    seen.add(key);
    let label='Club · '+row.name;
    if(row.kind==='battle'){
      if(!['casual','competitive'].includes(row.mode)||!['online','friend'].includes(row.channel)||!Number.isFinite(Date.parse(row.time)))throw Error('Invalid battle context');
      label=(row.mode==='casual'?'Casual':'Competitive')+' '+row.channel+' · '+row.name+' · '+new Date(row.time).toLocaleString();
    }
    return {key,kind:row.kind,id:row.id,label};
  });
}
export async function sendSafetyReport({transport,userId,options,key,category,confirmed}){
  const target=options.find(option=>option.key===key);
  if(!confirmed||!target||!reasons.has(category)||!uuid.test(userId))throw Error('Review required');
  const receipt=await transport.submitSafetyReport(userId,{kind:target.kind,context:target.id,category});
  if(typeof receipt!=='string'||!uuid.test(receipt))throw Error('Unconfirmed report');
  return receipt;
}
