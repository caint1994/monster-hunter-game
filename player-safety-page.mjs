import {connectCloud} from './cloud-save.mjs?v=20261224-safety1';
import {reportOptions, sendSafetyReport} from './player-safety.mjs?v=1';

const el=id=>document.getElementById(id);
const form=el('safetyForm'),status=el('safetyStatus'),select=el('safetyContext'),category=el('safetyCategory'),confirm=el('safetyConfirm'),submit=el('safetySubmit');
let client,transport,userId=null,observedUser=null,options=[],busy=false,epoch=0;
function clear(){
  epoch++;userId=null;options=[];form.hidden=true;select.replaceChildren();
  category.value='';confirm.checked=false;submit.disabled=false;busy=false;
}
function signIn(){
  clear();status.textContent='Sign in to see your own recent battles and current club.';
  el('safetySignIn').hidden=false;el('safetyReload').hidden=true;
}
async function refresh(){
  if(busy)return;
  clear();const attempt=epoch;busy=true;el('safetySignIn').hidden=true;el('safetyReload').hidden=true;
  status.textContent='Checking your report options…';
  try{
    const {data,error}=await client.auth.getUser();
    if(attempt!==epoch)return;
    if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous){signIn();return;}
    const uid=data.user.id;
    const rows=reportOptions(await transport.safetyContexts(uid));
    if(attempt!==epoch)return;
    userId=uid;options=rows;
    const placeholder=new Option('Choose a battle or club','');placeholder.disabled=true;placeholder.selected=true;
    select.append(placeholder);
    for(const row of options)select.append(new Option(row.label,row.key));
    form.hidden=!options.length;
    status.textContent=options.length?'Choose what you want to report.':'No recent completed battles or current club. You can still contact support privately.';
  }catch{
    if(attempt===epoch)status.textContent='Report options are unavailable. Please try again or contact support privately.';
  }finally{
    if(attempt===epoch){busy=false;el('safetyReload').hidden=false;}
  }
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy||!userId||!form.reportValidity())return;
  const attempt=epoch;busy=true;submit.disabled=true;status.textContent='Sending your private report…';
  try{
    const receipt=await sendSafetyReport({transport,userId,options,key:select.value,category:category.value,confirmed:confirm.checked});
    if(attempt!==epoch)return;
    status.textContent='Report received. Keep this private reference: '+receipt+'. Support will review it. If you need more help, use the private email above.';
    form.reset();form.hidden=true;
  }catch{
    if(attempt===epoch)status.textContent='Report could not be confirmed. Check your account and report options; if the problem continues, contact support privately.';
  }finally{
    if(attempt===epoch){busy=false;submit.disabled=false;}
  }
});
el('safetyReload').addEventListener('click',refresh);
try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  ({client,transport}=connectCloud(createClient));
  client.auth.onAuthStateChange((event,session)=>{
    // Clear visible context on account change, including during a pending request.
    const next=session?.user?.id??null;
    const changed=(observedUser!==null&&observedUser!==next)||(userId!==null&&userId!==next);
    observedUser=next;
    if(event==='SIGNED_OUT'){signIn();}
    else if(changed){clear();status.textContent='Account changed. Refresh report options before sending.';el('safetyReload').hidden=false;}
  });
  await refresh();
}catch{status.textContent='Private reporting is unavailable right now. Use the private support email above.';}
