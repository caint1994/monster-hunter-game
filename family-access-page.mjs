import {connectCloud} from './cloud-save.mjs?v=20261224-safety1';
import {readFamilyAccess} from './family-access.mjs?v=1';
const button=document.querySelector('#familyCheck'),status=document.querySelector('#familyStatus'),signIn=document.querySelector('#familySignIn');
let client,epoch=0,busy=false,observed=null;
function clear(){
 epoch++;busy=false;button.disabled=false;status.textContent='';signIn.hidden=true;
}
button.addEventListener('click',async()=>{
 if(busy)return;
 const attempt=++epoch;busy=true;button.disabled=true;signIn.hidden=true;
 status.textContent='Checking your own account…';
 try{
  if(!client){
   const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
   if(attempt!==epoch)return;
   ({client}=connectCloud(createClient));
   client.auth.onAuthStateChange((event,session)=>{
    const next=session?.user?.id??null;
    if(event==='SIGNED_OUT'||(observed!==null&&observed!==next))clear();
    observed=next;
   });
  }
  const {data,error}=await client.auth.getUser();
  if(attempt!==epoch)return;
  if(error||!data?.user?.email_confirmed_at||data.user.is_anonymous){
   status.textContent='Sign in to an existing verified account to check access. Guest play needs no account.';
   signIn.hidden=false;return;
  }
  observed=data.user.id;
  const message=await readFamilyAccess(client,observed);
  if(attempt===epoch)status.textContent=message;
 }catch{
  if(attempt===epoch)status.textContent='Arena access could not be confirmed. You can still play as a guest or contact support privately.';
 }finally{
  if(attempt===epoch){busy=false;button.disabled=false;}
 }
});
