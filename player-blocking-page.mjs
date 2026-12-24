import {connectCloud} from './cloud-save.mjs?v=20261224-safety1';
import {requestBlocks} from './player-blocking.mjs?v=1';
const el=id=>document.getElementById(id);
const status=el('blockStatus'),content=el('blockContent'),refresh=el('blockRefresh');
const add=el('blockAdd'),remove=el('blockRemove');
let client,userId=null,observedUser=null,options=null,epoch=0,busy=false;
function clear(){
  epoch++;busy=false;userId=null;options=null;content.hidden=true;
  el('blockContext').replaceChildren();el('unblockContext').replaceChildren();
  add.reset();remove.reset();
  for(const form of [add,remove])form.querySelector('button').disabled=false;
}
function signIn(){
  clear();status.textContent='Sign in to manage your own blocked players.';
  el('blockSignIn').hidden=false;refresh.hidden=true;
}
function fill(select,rows){
  const placeholder=new Option('Choose an opponent','');placeholder.disabled=true;placeholder.selected=true;
  select.replaceChildren(placeholder,...rows.map(row=>new Option(row.label,row.id)));
}
function show(result){
  options=result;fill(el('blockContext'),result.choices);fill(el('unblockContext'),result.blocked);
  add.hidden=!result.choices.length;el('blockEmpty').hidden=!!result.choices.length;
  remove.hidden=!result.blocked.length;el('unblockEmpty').hidden=!!result.blocked.length;
  el('blockConfirm').checked=false;el('unblockConfirm').checked=false;content.hidden=false;
}
async function run(action='list',id=null,confirmed=false){
  if(busy)return;
  const lastUser=userId,lastOptions=options;
  if(action==='list')clear();
  const attempt=epoch;busy=true;el('blockSignIn').hidden=true;refresh.hidden=true;
  for(const form of [add,remove])form.querySelector('button').disabled=true;
  status.textContent=action==='list'?'Checking your blocked players…':action==='block'?'Blocking opponent…':'Removing block…';
  try{
    const {data,error}=await client.auth.getUser();
    if(attempt!==epoch)return;
    if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous){signIn();return;}
    const uid=data.user.id;
    if(action!=='list'&&uid!==lastUser){clear();status.textContent='Account changed. Refresh before making changes.';refresh.hidden=false;return;}
    userId=uid;
    const result=await requestBlocks({client,userId:uid,action,id,options:lastOptions,confirmed});
    if(attempt!==epoch)return;
    show(result);
    status.textContent=action==='block'?'Opponent blocked for future matches.':action==='unblock'?'Your block was removed.': 'Your block list is up to date.';
  }catch(error){
    if(attempt!==epoch)return;
    // Never display raw database details or assume a request was committed.
    clear();status.textContent=typeof error?.message==='string'&&error.message.includes('Block list is full')?'Your block list is full. Refresh and remove an existing block, or contact support.':'Could not confirm your block list. Refresh before trying again, or contact support privately.';
    refresh.hidden=false;
  }finally{
    if(attempt===epoch){busy=false;refresh.hidden=false;for(const form of [add,remove])form.querySelector('button').disabled=false;}
  }
}
add.addEventListener('submit',event=>{event.preventDefault();if(add.reportValidity())void run('block',el('blockContext').value,el('blockConfirm').checked);});
remove.addEventListener('submit',event=>{event.preventDefault();if(remove.reportValidity())void run('unblock',el('unblockContext').value,el('unblockConfirm').checked);});
refresh.addEventListener('click',()=>void run());
try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  ({client}=connectCloud(createClient));
  client.auth.onAuthStateChange((event,session)=>{
    const next=session?.user?.id??null;
    const changed=(observedUser!==null&&observedUser!==next)||(userId!==null&&userId!==next);
    observedUser=next;
    if(event==='SIGNED_OUT')signIn();
    else if(changed){clear();status.textContent='Account changed. Refresh your block list.';refresh.hidden=false;}
  });
  await run();
}catch{status.textContent='Blocking is unavailable right now. Contact support privately if you need help.';}
