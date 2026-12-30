// The hosted return URL is untrusted. Remove all parameters before display.
// Only an authenticated request from the original game can check the result.
history.replaceState(null,'',location.pathname);
document.addEventListener('DOMContentLoaded',()=>{
  const close=document.querySelector('button');
  close.hidden=false;
  close.addEventListener('click',()=>{
    window.close();
    close.hidden=true;
  });
});
