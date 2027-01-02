// Small always-available bridge. Download the editor and battle simulator only on demand.
(() => {
  'use strict';
  const key='scanbornMoveInboxV1';
  const order=['spark','wave','cleave','dash','breach','rush','burst','crash'];
  const unlock=[5,10,15,20,30,40,60,80];
  function records(storage){
    try {
      const value=JSON.parse(storage.getItem(key));
      if(Array.isArray(value))return value.filter(pair=>Array.isArray(pair)&&typeof pair[0]==='string'&&Number.isInteger(pair[1])&&pair[1]>0&&pair[1]<256);
    }catch{}
    return [];
  }
  // Device-only reminders are separate from progression. Account storage supplies its own namespace.
  function pending(storage,monster){
    const bits=records(storage).find(pair=>pair[0]===String(monster.barcode))?.[1]||0;
    return order.filter((id,i)=>monster.level>=unlock[i]&&(bits&(1<<i)));
  }
  function remember(storage,monster,ids){
    const code=String(monster.barcode);
    const inbox=records(storage).filter(pair=>pair[0]!==code);
    const bits=order.reduce((value,id,i)=>ids.includes(id)&&monster.level>=unlock[i]?value|(1<<i):value,0);
    if(bits)inbox.push([code,bits]);
    try {
      if(inbox.length)storage.setItem(key,JSON.stringify(inbox.slice(-512)));
      else storage.removeItem(key);
    }catch{} // Never let a preference write interrupt XP or a saved loadout.
  }
  function learned(storage,prior,m){
    if(!prior||m.level<=prior.level)return;
    const fresh=order.filter((_,i)=>prior.level<unlock[i]&&m.level>=unlock[i]);
    if(fresh.length)remember(storage,m,[...pending(storage,m),...fresh]);
  }
  const imports=new Map();
  function load(file){
    if(!imports.has(file))imports.set(file,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=file+'?v=20270102-studio1';
      script.onload=resolve;
      script.onerror=()=>{imports.delete(file);script.remove();reject(Error('Unable to load '+file))};
      document.head.append(script);
    }));
    return imports.get(file);
  }
  function mount(button,api){
    const {storage,monster:m}=api;
    button.type='button';
    button.className='move-studio-launch';
    button.setAttribute('aria-haspopup','dialog');
    const refresh=()=>{
      const card=Array.from(document.querySelectorAll('[data-collection-code]')).find(el=>el.dataset.collectionCode===String(m.barcode));
      const action=card?.querySelector('.collection-view-details-button');
      const count=pending(storage,m).length;
      if(action&&!count&&action.textContent==='New moves'){
        action.textContent='View details';action.setAttribute('aria-label','View details');
      }
      button.textContent='Open Move Studio'+(count?' · '+count+' new':'');
    };
    refresh();
    button.onclick=async()=>{
      if(button.disabled)return;
      button.disabled=true;
      try{
        await load('move-studio.js');
        if(!button.isConnected||!api.available())return;
        await window.ScanbornStudioPanel.open({...api,load,button,
          pending:()=>pending(storage,m),
          remember:ids=>{remember(storage,m,ids);refresh()}
        });
      }catch(e){
        button.textContent='Retry Move Studio';
        console.warn('Move Studio unavailable',e);
      }finally{button.disabled=false}
    };
    return keys=>{
      remember(storage,m,pending(storage,m).filter(id=>!keys.includes(id)));
      refresh();
    };
  }
  window.ScanbornMoveStudio=Object.freeze({learned,pending,mount});
})();
