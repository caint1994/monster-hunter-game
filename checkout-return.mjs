// These fragments are navigation hints. Only an authenticated receipt in the
// original game can confirm delivery. Never send the reference to a server.
const back=/^#back\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(location.hash);
history.replaceState(null,'',location.pathname);
if (back) document.getElementById('note').textContent=
  'Leaving Stripe can keep an order open. To end an unpaid order, choose Cancel checkout in the game.';
const close=document.querySelector('button');
close.hidden=false;
close.addEventListener('click',()=>{
  window.close();
  // Some browsers only allow scripts to close tabs they opened.
  close.hidden=true;
});
