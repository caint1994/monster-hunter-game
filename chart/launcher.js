'use strict';
// Host controls the lifetime and account scope. No scanner, rewards or cloud payloads cross this boundary.
window.ScanbornLostChart=function({beta,read,write,reducedMotion,canPlay}){
  const byId=id=>document.getElementById(id);
  const button=byId('lostChartLaunch'),dialog=byId('lostChartDialog');
  const viewport=byId('lostChartViewport'),status=byId('lostChartSave'),loading=byId('lostChartLoading');
  const max=beta?3:16;
  let active=null,sessionOnly=false,slot=null,timer;
  function refresh(){
    if(!sessionOnly){
      try{slot=read()}catch{sessionOnly=true}
    }
    let label=max+' chapters';
    try{
      const p=JSON.parse(slot);
      if(p&&Number.isInteger(p.stage)){
        const marks=[p.stage===4,p.rang&&p.shell,p.message,p.fire?.crown,p.wood?.read,p.storm?.reply,
          p.ice?.decoded,p.wind?.read,p.iron?.home,p.fen?.plant,p.dusk?.done,p.star?.done,
          p.deep?.done,p.kiln?.done,p.origin?.done,p.finale?.done];
        const next=marks.slice(0,max).findIndex(done=>!done);
        if(next<0)label=beta?'Beta complete':'Journey complete';
        else if(p.stage||p.letter)label='Chapter '+(next+1)+' of '+max;
      }
    }catch{}
    byId('lostChartProgress').textContent=label+'  ·  '+(sessionOnly?'Session only':'Local save');
  }
  function close(){
    if(!active)return;
    const child=active;
    active=null;
    clearTimeout(timer);
    child.remove();
    if(dialog.open)dialog.close();
    document.documentElement.classList.remove('chart-playing');
    refresh();
    if(button.isConnected&&!button.hidden)button.focus({preventScroll:true});
  }
  function start(){
    if(active||!canPlay())return;
    refresh();
    const frame=document.createElement('iframe');
    frame.title='Scanborn • The Lost Chart';
    frame.allow='camera \'none\'; microphone \'none\'; geolocation \'none\'';
    frame.referrerPolicy='no-referrer';
    const readyText=sessionOnly?'Session only':'Saved on this device';
    status.textContent=readyText;
    loading.hidden=false;loading.textContent='Opening The Lost Chart…';
    function failed(){
      if(active!==frame)return;
      clearTimeout(timer);
      loading.hidden=false;
      loading.textContent='The adventure could not load. Return to Scanborn and try again.';
    }
    const bridge=Object.freeze({
      beta,reduceMotion:reducedMotion(),
      read(){if(active!==frame)throw Error('Closed');return slot},
      write(value){
        if(active!==frame||typeof value!=='string'||value.length>65536)throw Error('Invalid checkpoint');
        if(!sessionOnly){
          try{
            if(read()!==slot)throw Error('A newer checkpoint exists');
            write(value);
          }catch{sessionOnly=true}
        }
        slot=value;
        if(sessionOnly){
          status.textContent='Session only';
          throw Error('Session only');
        }
        status.textContent='Saved on this device';
      },
      failed,
      ready(){
        if(active!==frame)return;
        clearTimeout(timer);loading.hidden=true;frame.style.visibility='visible';
        frame.focus({preventScroll:true});
      }
    });
    Object.defineProperty(frame,'scanbornChart',{value:bridge});
    frame.src='chart/index.html?v=20261225-chart1';
    frame.style.visibility='hidden';
    active=frame;
    dialog.showModal();
    document.documentElement.classList.add('chart-playing');
    timer=setTimeout(failed,30000);
    viewport.append(frame);
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  dialog.addEventListener('close',()=>{if(!dialog.open)close()});
  byId('lostChartExit').addEventListener('click',close);
  button.addEventListener('click',start);
  return {close,show(visible){button.hidden=!visible;if(visible)refresh();else close()}};
};
