// Original Scanborn calls. Each pair gives offset and duration in seconds
// for the Standard and Radiant recordings. The guard gaps are never played.
(function(root){
  "use strict";
  // New species share a short bank containing both forms. Keep the original
  // two recordings intact so players can reuse their cached files.
  const additions={
    Sicklecap:[[0.185,1.53],[1.9,1.762]],
    Phantarc:[[3.847,1.68],[5.712,1.84]],
    Spartant:[[7.737,1.627],[9.549,1.801]],
    Ginkata:[[11.535,1.669],[13.389,1.865]],
    Wickid:[[15.439,1.763],[17.387,1.925]],
  };
  const batch63={
    Tundrum:[[0.185,1.72],[2.09,1.72]],
    Maplance:[[3.995,1.66],[5.84,1.66]],
    Galemur:[[7.685,1.7],[9.57,1.7]],
    Solotl:[[11.455,1.74],[13.38,1.93]],
    Brontide:[[15.495,1.825],[17.505,1.96]],
  };
  const batch68={
    Spirlock:[[0.185,1.84],[2.21,1.96]],
    Skirmusk:[[4.355,1.76],[6.3,1.94]],
    Aureign:[[8.425,1.97],[10.58,2.08]],
    Orcaldera:[[12.845,2.055],[15.085,2.25]],
    Pangavolt:[[17.52,2.055],[19.76,2.36]],
  };
  const clips={
    Emberfang:[[0.16,1.355625],[0.16,1.412625]],
    Blazetail:[[1.700625,1.6659792],[1.757625,1.675]],
    Infernodrake:[[3.5516042,1.9753542],[3.617625,1.9215417]],
    Tideclaw:[[5.7119583,1.2609792],[5.7241667,1.7082292]],
    Riptalon:[[7.1579375,1.5829583],[7.6173958,1.6220625]],
    Abyssalord:[[8.9258958,1.8265208],[9.4244583,1.798625]],
    Voltrix:[[10.9374167,1.0118542],[11.4080833,1.3887292]],
    Stormvex:[[12.1342708,1.426875],[12.9818125,1.4854375]],
    Thundermaw:[[13.7461458,1.6456875],[14.65225,1.6364167]],
    Mossback:[[15.5768333,1.4023958],[16.4736667,1.8595]],
    Briarhorn:[[17.1642292,1.6689583],[18.5181667,1.7124375]],
    Elderbloom:[[19.0181875,1.85375],[20.4156042,1.8865625]],
    Terravex:[[21.0569375,1.1770833],[22.4871667,1.3363125]],
    Cragclaw:[[22.4190208,1.1964583],[24.0084792,1.3623542]],
    Tremormaw:[[23.8004792,1.6675833],[25.5558333,1.668875]],
    Frosthorn:[[25.6530625,1.7174167],[27.4097083,1.6969583]],
    Glacierfang:[[27.5554792,1.6129792],[29.2916667,1.6155]],
    Frosttitan:[[29.3534583,1.9013542],[31.0921667,1.8491042]],
    Gravolith:[[31.4398125,1.5821458],[33.1262708,1.6091667]],
    Bouldrake:[[33.2069583,1.4776458],[34.9204375,1.5111667]],
    Monolithorn:[[34.8696042,1.9794583],[36.6166042,1.9310833]],
    Zephyris:[[37.0340625,1.6181875],[38.7326875,1.6018958]],
    Gustrel:[[38.83725,1.5438542],[40.5195833,1.5519375]],
    Tempestalon:[[40.5661042,1.6851042],[42.2565208,1.7161042]],
    Luminala:[[42.4362083,1.4258125],[44.157625,1.7835625]],
    Prismwing:[[44.0470208,1.6732917],[46.1261875,1.9801042]],
    Solmystra:[[45.9053125,1.8535],[48.2912917,1.8108542]],
    Ferravex:[[47.9438125,1.2901458],[50.2871458,1.32375]],
    Gearmantis:[[49.4189583,1.5012292],[51.7958958,1.5612917]],
    Steelarchon:[[51.1051875,1.7305833],[53.5421875,1.7345625]],
    Virofang:[[53.0207708,1.1566667],[55.46175,1.6389375]],
    Venomcoil:[[54.3624375,1.5186875],[57.2856875,1.5516458]],
    Scorpionyx:[[56.066125,1.4125833],[59.0223333,1.44225]],
    Psionyx:[[57.6637083,1.3384583],[60.6495833,1.4895417]],
    Nebuloom:[[59.1871667,1.4392083],[62.324125,1.8690625]],
    Astralume:[[60.811375,1.791625],[64.3781875,1.6918333]],
    Cindercub:[[62.788,1.207625],[66.2550208,1.6615833]],
    Lavabastion:[[64.180625,1.5347708],[68.1016042,1.6224583]],
    Volcanox:[[65.9003958,1.8567708],[69.9090625,1.832875]],
    Cindergeist:[[67.9421667,1.338375],[71.9269375,1.6515417]],
    Mourveil:[[69.4655417,1.9075],[73.7634792,1.8816667]],
    Smokewraith:[[71.5580417,1.8699583],[75.8301458,1.8524167]],
    Razorfinn:[[73.613,1.1368125],[77.8675625,1.2230625]],
    Coralith:[[74.9348125,1.2970417],[79.275625,1.3445208]],
    Reefrazor:[[76.4168542,1.5540417],[80.8051458,1.5632708]],
    Aquavelle:[[78.1558958,1.4245417],[82.5534167,1.7621042]],
    Pearlora:[[79.7654375,1.380125],[84.5005208,1.4399375]],
    Tidalume:[[81.3305625,1.6422083],[86.1254583,1.6808958]],
    Lavathan:[[83.1577708,1.9507292],[87.9913542,1.9595208]],
    Krakenor:[[85.2935,1.9796875],[90.135875,1.8613542]],
    Oaklord:[[87.4581875,1.9009167],[92.1822292,1.8586458]],
    Thundoraptor:[[89.5441042,1.7886875],[94.225875,1.7617083]],
    Knockturn:[[91.5177917,1.3083542],[96.1725833,1.41225]],
    Rimebell:[[93.0111458,1.8061875],[97.7698333,1.7566875]],
    Frillure:[[95.0023333,1.2748958],[99.7115208,1.7542292]],
    Wreckhelm:[[96.4622292,1.6985833],[101.65075,1.5879375]],
    Hypnook:[[98.3458125,1.520625],[103.4236875,1.6400208]],
    ...additions,
    ...batch63,
    ...batch68
  };
  const files=["assets/sfx/monster-cries-standard-v1.mp3","assets/sfx/monster-cries-radiant-v1.mp3","assets/sfx/monster-cries-five-v1.mp3",
    "assets/sfx/monster-cries-063-067-v1.mp3","assets/sfx/monster-cries-068-072-v1.mp3"];
  const bankFor=(name,form)=>Object.hasOwn(batch68,name)?4:Object.hasOwn(batch63,name)?3:Object.hasOwn(additions,name)?2:form;
  const ends=files.map(()=>0);
  for(const [name,pair] of Object.entries(clips)){
    pair.forEach(([offset,length],form)=>{
      const i=bankFor(name,form);
      ends[i]=Math.max(ends[i],offset+length);
    });
  }
  function createCries(win){
    const banks=files.map(file=>({file,retry:0}));
    const channels=new Map();
    function mixer(){
      const sound=win.ScanbornSound;
      if(!sound||win.document.hidden||!(sound.status().volume>0))return;
      const ctx=sound.context(),output=ctx&&sound.output(ctx);
      if(output&&ctx.state!=="closed")return {ctx,output};
    }
    function recording(monster){
      const species=typeof monster==="string"?monster:monster?.name;
      const name=species==="Luminox"?"Luminala":species;
      if(!Object.hasOwn(clips,name))return;
      const form=monster?.radiant===true?1:0;
      return {bank:bankFor(name,form),segment:clips[name][form]};
    }
    // Share in-flight downloads. Keep Radiant data off the initial network path.
    function load(ctx,index){
      const bank=banks[index];
      if(bank.buffer)return bank.buffer;
      if(bank.pending)return bank.pending;
      if(!win.fetch||Date.now()<bank.retry)return;
      bank.pending=(async()=>{
        try{
          const response=await win.fetch(bank.file);
          if(!response.ok)throw Error("Unavailable cries");
          const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
          if(!(buffer.duration>=ends[index]))
            throw Error("Incomplete cries");
          bank.buffer=buffer;
          return buffer;
        }catch{bank.retry=Date.now()+5000;}
      })().finally(()=>{bank.pending=null;});
      return bank.pending;
    }
    function prepare(monster){
      const bus=mixer();
      if(!bus)return;
      const index=monster===undefined?0:recording(monster)?.bank;
      if(index!==undefined)return load(bus.ctx,index);
    }
    function cancel(key){
      const channel=channels.get(key);
      if(!channel)return;
      channels.delete(key);
      if(!channel.source)return;
      const {source,gain,at,ctx}=channel;
      try{
        const t=ctx.currentTime;
        if(t>=at&&ctx.state==="running"){
          gain.gain.setTargetAtTime(0,t,.004);
          source.stop(t+.024);
        }else source.stop();
      }catch{channel.release();}
    }
    function stop(scope){
      for(const key of channels.keys()){
        if(!scope||scope===key||(scope==="battle"&&(key==="player"||key==="enemy")))cancel(key);
      }
    }
    // Resolve to the clip's actual end on the audio clock, or false if skipped.
    // Both banks can load immediately. Only scheduling waits for the first call.
    async function schedule(monster,key,after){
      cancel(key);
      const take=recording(monster),bus=mixer();
      if(!take||!bus)return false;
      const {ctx,output}=bus;
      const ticket={ctx},started=Date.now();
      channels.set(key,ticket);
      try{
        const buffer=await load(ctx,take.bank);
        const previousEnd=after&&await after;
        // Never resurrect a dismissed dialog, a switched fighter or a muted context.
        const elapsed=(Date.now()-started)/1000;
        if(!buffer||channels.get(key)!==ticket||mixer()?.ctx!==ctx||ctx.state!=="running"||
           elapsed>(key==="dex"?5:2.4))return false;
        const [offset,duration]=take.segment;
        const side=key==="player"?-1:key==="enemy"?1:0;
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        const pan=side&&ctx.createStereoPanner?ctx.createStereoPanner():null;
        const at=previousEnd?Math.max(ctx.currentTime,previousEnd+.04):ctx.currentTime;
        const release=()=>{
          if(channels.get(key)===ticket)channels.delete(key);
          source.disconnect();gain.disconnect();pan?.disconnect();
        };
        Object.assign(ticket,{at,source,gain,release});
        source.onended=release;
        source.buffer=buffer;
        gain.gain.value=side ? .61 : .83;
        source.connect(gain);
        if(pan){pan.pan.value=side*.18;gain.connect(pan);pan.connect(output);}
        else gain.connect(output);
        source.start(at,offset,duration);
        win.ScanbornMusic?.duck?.(at-ctx.currentTime+duration);
        return at+duration;
      }catch{
        ticket.release?.();
        return false;
      }finally{
        if(!ticket.source&&channels.get(key)===ticket)channels.delete(key);
      }
    }
    function solo(monster,key){
      stop();
      return schedule(monster,key).then(Boolean);
    }
    function entrance(player,enemy,{wildFirst=false}={}){
      stop();
      // Retain each side's channel and the [player, enemy] result order.
      const first=wildFirst?schedule(enemy,"enemy"):schedule(player,"player");
      const second=wildFirst?schedule(player,"player",first):schedule(enemy,"enemy",first);
      return Promise.all(wildFirst?[second,first]:[first,second]).then(results=>results.map(Boolean));
    }
    return {prepare,stop,entrance,
      discovery:monster=>solo(monster,"discovery"),
      dex:monster=>solo(monster,"dex"),
      switchIn:(monster,side)=>schedule(monster,side==="enemy"?"enemy":"player").then(Boolean)
    };
  }
  if(root)root.ScanbornCries=createCries(root);
  if(typeof module==="object"&&module.exports)module.exports={clips,files,bankFor,createCries};
})(typeof window!=="undefined"?window:null);
