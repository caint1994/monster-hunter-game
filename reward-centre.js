/* Journal view. All grants remain in the existing save or account claim handlers. */
(() => {
  "use strict";
  const social = new Set(["club","community","shard_club","shard_community"]);
  function summarise(local, wallet, weekly, story, stone) {
    const groups = {Tokens:[],Shards:[],Social:[]};
    const seen = new Set();
    if (wallet.status === "ready") for (const goal of wallet.goals) {
      if (seen.has(goal.id)) continue;
      seen.add(goal.id);
      groups[social.has(goal.id) ? "Social" : goal.id.startsWith("shard_") ? "Shards" : "Tokens"].push(goal);
    }
    const energy = weekly?.status === "ready" && !weekly.claimed && weekly.scans >= weekly.target && weekly.energy <= 47;
    const full = weekly?.status === "ready" && !weekly.claimed && weekly.scans >= weekly.target && weekly.energy > 47;
    const ready = local.missions+local.standard+local.rival+local.rank+local.quests+local.expeditions+(local.eggs||0)+seen.size+Number(energy);
    const notes = [];
    if (ready) notes.push(ready+" ready");
    if (local.gifts) notes.push("Gift waiting");
    if (story || stone) notes.push("Story reward");
    if (full) notes.push("Make space for Energy");
    if (local.blocked) notes.push("Check save");
    if (local.pending) notes.push("Resume rank");
    if (wallet.status==="retry") notes.push("Check Market");
    else if (wallet.status==="unavailable" || weekly?.status==="unavailable") notes.push("Check connection");
    else if (wallet.status==="checking" || weekly?.status==="checking") notes.push("Checking account…");
    return {groups,energy,full,ready,story,stone,wallet,weekly,summary:notes.join(" · ") || "All caught up"};
  }

  // Story rewards require a player choice or a return visit, never a bulk grant.
  function pendingStory(p) {
    if (!p || p.preview || p.previewMode || p.finalePreview) return "";
    const tasks = [];
    const pearls=p.roads?.petal?.choices;
    if (Array.isArray(pearls) && pearls.includes("pending")) tasks.push("Choose a Dew Pearl reward on the Moonpetal Way map");
    for (const [record,keys,place] of [
      [p.beachCafe,["brew","post","trail"],"Brinebell Beach Café"],
      [p.wickHouse,["signal","light","oil"],"Lantern House"],
      [p.skyLodge,["chimes","cable","flight"],"Skylark Lodge"]
    ]) if (keys.some(k=>record?.[k]===2)) tasks.push("Collect a kit at "+place);
    return tasks.join(" · ");
  }

  function mount(api) {
    const get=id=>document.getElementById(id);
    const home=get("homeRewardCentre"), list=home?.querySelector(".home-reward-actions");
    if (!list || !get("rewardTools")) return;
    let onlyReady=false;
    const rows=Array.from(list.children);
    const result=get("rewardResult");
    function inform(text) { result.textContent=text; result.hidden=!text; }
    function filter(on) {
      onlyReady=on;
      get("rewardAll").setAttribute("aria-pressed",String(!on));
      get("rewardReady").setAttribute("aria-pressed",String(on));
      home.classList.toggle("only-ready",on);
    }
    get("rewardAll").onclick=()=>filter(false);
    get("rewardReady").onclick=()=>filter(true);
    get("rewardRefresh").onclick=api.refresh;
    get("rewardTools").hidden=false;
    home.addEventListener("toggle",()=>{ if(home.open) api.refresh(); });
    function row(id,text,go,label,ready=false,attention=false) {
      const card=get("reward"+id);
      card.hidden=!text;
      card.classList.toggle("reward-ready",ready);
      card.classList.toggle("attention",attention);
      card.querySelector("span").textContent=text;
      const button=card.querySelector("button");
      button.textContent=label;
      button.onclick=go;
      return card;
    }
    function localAction(key,caption,callback) {
      const anchor=get("home"+key+"RewardsButton");
      const id="collect"+key;
      let button=get(id);
      if (!button) {
        button=document.createElement("button");
        button.id=id;
        button.type="button";
        button.className="collect";
        anchor.before(button);
      }
      button.hidden=!caption;
      button.textContent=caption||"";
      button.onclick=()=>{
        if (button.disabled || button.hidden) return;
        button.disabled=true;
        try { inform(callback()); } finally {button.disabled=false;api.update();}
      };
    }
    function draw(local,summary,mission,quests) {
      const {wallet,weekly,groups,energy,full,ready,story,stone}=summary;
      const signed=wallet.status!=="guest";
      get("homeRewardsSummary").textContent=summary.summary;
      get("rewardSignIn").hidden=signed;
      get("rewardRefresh").hidden=!signed;
      get("rewardRefresh").disabled=wallet.status==="checking" || weekly?.status==="checking";
      get("homeRewardsStatus").textContent=local.pending ? "Resume your rank reward before collecting more coins." :
        local.blocked ? "Some claims are paused. Check Save & Recovery before continuing." :
        ready ? "Claim here or open an activity for details." :
        signed ? "Account goals use UTC. Mission resets follow your device clock." :
        "Your collection and mission rewards are saved on this device.";
      const missions=get("homeDiscoveryMilestone");
      if(local.missions) missions.textContent=local.missions+" ready · "+mission.total+" HC"+(mission.bonus?" including the 500 HC season badge":"");
      else if(local.pending || local.blocked) missions.textContent="Check your mission board for outstanding goals.";
      localAction("Mission",local.missions?(mission.bonus?"Claim all + season badge · ":"Claim all · ")+mission.total+" HC":"",()=>api.missions(mission));
      localAction("Quest",local.quests?"Claim all · "+quests.reduce((s,q)=>s+q.reward,0)+" HC":"",()=>api.quests(quests));
      localAction("Seeker",local.rank?(local.pending?"Resume rank":local.rank>20?"Claim next 20":local.rank===1?"Claim rank":"Claim all ranks"):"",api.ranks);
      const retry=wallet.status==="retry";
      const defaults={Tokens:"Sign-in streaks and scanner goals",Shards:"Daily goals, Championship and Tower",Social:"Club boss and successful hunts"};
      for(const [key,goals] of Object.entries(groups)) {
        const shardOnly=key==="Shards" || (key==="Social" && goals.length>0 && goals.every(goal=>goal.id.startsWith("shard_")));
        const tab=retry?wallet.tab:shardOnly?"shards":"earn";
        const text=wallet.status==="checking"?"Checking goals…":retry?"Finish the previous exchange in the Market.":
          wallet.status!=="ready"?"Reconnect and refresh to check your goals.":
          goals.length?goals.length+" ready to collect":defaults[key];
        const card=row(key,signed?text:"",()=>api.market(tab),retry?"Open Market":key==="Shards"?"Earn shards":key==="Social"?"Group goals":"Earn ST",!!goals.length,retry);
        // Repeated balance and scanner updates must not move keyboard focus.
        const previous=new Map(Array.from(card.querySelectorAll(".collect"),button=>[button.dataset.goal,button]));
        for (const goal of goals) {
          const button=previous.get(goal.id)||document.createElement("button");
          previous.delete(goal.id);
          button.type="button";
          button.className="collect";
          button.dataset.goal=goal.id;
          button.textContent="Claim "+goal.title+" · "+goal.amount+(goal.id.startsWith("shard_")?" shards":" ST");
          button.onclick=async()=>{
            if (button.disabled || !button.isConnected || !home.open || !home.getClientRects().length) return;
            button.disabled=true;
            inform("Checking reward…");
            const message=await goal.collect();
            inform(message || "Check your latest balance in the Market before trying again.");
            api.update();
          };
          if (!button.parentNode) card.append(button);
        }
        previous.forEach(button=>button.remove());
      }
      const line=weekly?.status==="ready"?Math.min(weekly.scans,weekly.target)+"/"+weekly.target+" scans · "+
        (weekly.claimed?"Claimed":full?"Use energy down to 47 to fit the reward.":"+3 Energy"):
        weekly?.status==="checking"?"Checking progress…":"Refresh to check progress.";
      const scannerRow=row("Energy",signed?line:"",energy?async()=>{
        inform("Checking Scanner Energy…");
        inform(await api.energy(weekly));
      }:api.scanner,energy?"Claim +3 Energy":"Open scanner",energy,full);
      scannerRow.querySelector("button").disabled=weekly?.status==="checking";
      row("Eggs",local.eggs?local.eggMessage:"",api.hatchery,"Open Hatchery",!!local.eggs);
      row("Story",story,api.story,"Return to story",false,!!story);
      row("Krakenor",stone,api.stones,signed?"Radiant Stones":"Sign in",false,!!stone);
      const showAttention=local.gifts||story||stone||full||retry||local.pending;
      get("rewardReady").disabled=!ready && !showAttention;
      if (onlyReady && !ready && !showAttention && wallet.status!=="checking" && weekly?.status!=="checking") filter(false);
      // Keep the original buttons, event handlers and focus when the counts update.
      const priority=r=>r.classList.contains("reward-ready")?0:r.classList.contains("attention")?1:2;
      const sorted=[...rows].sort((a,b)=>priority(a)-priority(b));
      if (!list.contains(document.activeElement)) {
        sorted.forEach((r,i)=>{if(list.children[i]!==r)list.insertBefore(r,list.children[i]);});
      }
    }
    return {draw,inform};
  }
  window.ScanbornRewards=Object.freeze({summarise,pendingStory,mount});
})();
