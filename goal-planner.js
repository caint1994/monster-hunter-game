// Read-only projections shared by the game and its offline walkthrough.
// A button hands its identity back to the existing review / purchase flow.
// Never promote, issue rewards, touch the wallet or debit the inventory here.
(() => {
  "use strict";
  const tiers = ["Common","Uncommon","Rare","Epic","Legendary"];
  // The standalone preview can run without the Ascension dialog. The parity
  // test compares each fallback tier with the game's nextStep implementation.
  const steps = tiers.slice(0,-1).map((rarity,i) =>
    window.ScanbornAscension?.nextStep?.({rarity}) || {
      level:[20,40,70,100][i], wins:[10,25,75,150][i], shards:[10,25,75,150][i], to:tiers[i+1]
    });
  const goal = steps.at(-1);
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const fmt = n => valid(n) ? n.toLocaleString("en-GB") : "—";
  const plural = (n,word) => fmt(n)+" "+word+(n===1?"":"s");
  const label = m => m.nickname || m.name;

  function trialSummary(m,shards) {
    const index = tiers.indexOf(m?.rarity);
    const finished = m?.rarity==="Legendary" || m?.rarity==="Mythical";
    const step = steps[index] || null;
    if (!step || m.donated) return {
      ready:false,finished,step:null,total:0,shortfall:null,missing:[],
      caption:finished ? m.rarity==="Legendary" ? "Already Legendary" : "Mythical · No Trial" : "Unavailable"
    };
    const total = steps.slice(index).reduce((n,s)=>n+s.shards,0);
    const shortfall = valid(shards) ? Math.max(0,total-shards) : null;
    const missing = [];
    if (m.rarity!=="Epic") missing.push("Epic rarity");
    if (m.level!==goal.level) missing.push("Level "+goal.level);
    if (!valid(m.wins) || m.wins<goal.wins) missing.push("Master rank");
    if (m.training!==30) missing.push("30 stat upgrades");
    if (m.bond!=="Inseparable") missing.push("Inseparable bond");
    if (shortfall===null) missing.push("Verified shard balance");
    else if (shortfall) missing.push(plural(shortfall,"more shard"));
    if (m.reserved) missing.push("Active roster");
    if (m.busy) missing.push("Finish current activity");
    if (!missing.length && m.trialAllowed!==true) missing.push("Check availability");
    const ready = !missing.length;
    const caption = ready ? "Ready for the Trial" : index<3 ? "Next · "+step.to :
      missing.length===1 ? missing[0] : plural(missing.length,"requirement")+" left";
    return {ready,finished,caption,step,total,shortfall,missing};
  }

  function crystalPlan(balance,gear,habitat) {
    const cost = (item,final) => !item || final || !valid(item.cost) || item.cost===0 ? 0 : item.cost;
    const gearCost = cost(gear,!valid(gear?.tier) || gear.tier>=4);
    const habitatCost = cost(habitat,!valid(habitat?.level) || !habitat.level || habitat.level>=5);
    const residents = habitatCost && valid(habitat.required) && valid(habitat.residents)
      ? Math.max(0,habitat.required-habitat.residents) : null;
    function project(cost,available) {
      const result = cost && valid(balance) ? balance-cost : null;
      return {cost,canUse:available && result!==null && result>=0,
        remaining:result!==null && result>=0 ? result : null,
        shortfall:result===null ? null : Math.max(0,-result)};
    }
    return {
      gear:project(gearCost,!gear?.locked),
      habitat:project(habitatCost,residents===0),
      both:project(gearCost && habitatCost ? gearCost+habitatCost : 0,!gear?.locked && residents===0),
      residents
    };
  }

  function node(tag,text,style) {
    const el = document.createElement(tag);
    if (text!=null) el.textContent = text;
    if (style) el.className = "gp-"+style;
    return el;
  }
  function action(api,name,id,text,primary=false,disabled=false) {
    const button = node("button",text);
    button.type = "button";
    button.className = primary ? "sg-primary" : "sg-secondary";
    button.disabled = disabled;
    button.addEventListener("click",()=>{if(!button.disabled)api.action(name,id);});
    return button;
  }
  function row(left,right,style="row") {
    const line = node("div",null,style);
    line.append(node("span",left),node("strong",right));
    return line;
  }
  function meter(title,amount,target,display) {
    const value = valid(amount)?amount:0;
    const item = node("div",null,"meter");
    item.dataset.complete = String(value>=target);
    const bar = node("progress");
    bar.max = target; bar.value = Math.min(value,target);
    bar.setAttribute("aria-label",title);
    item.append(row(title,display || fmt(amount)+" / "+target),bar);
    return item;
  }

  // Bound the native picker even for multi-year saves with thousands of gear
  // items. Search, paging and selection affect only the open Goals view.
  function picker(host,title,items,key,getLabel,selection,choose) {
    const limit=60, uid=item=>item[key];
    // Multiple copies can share a species, nickname or gear tier. Keep the
    // numeric label stable while filtering without showing full receipt IDs.
    const names=new Map(), labels=new Map();
    for(const entry of items){
      const text=getLabel(entry), n=(names.get(text)||0)+1;
      names.set(text,n);
      labels.set(entry,n===1?text:text+" · #"+n);
    }
    const box=node("div",null,"picker"), select=node("select"), field=node("label");
    select.setAttribute("aria-label",title);
    field.append(node("span",title,"label"),select);
    select.addEventListener("change",()=>{
      const item=items.find(entry=>uid(entry)===select.value);
      if(item){selection=item;choose(item);}
    });
    let matches=items, offset=0;
    const page=node("div",null,"pages"), back=node("button","‹"), next=node("button","›"), count=node("span");
    function draw(){
      select.replaceChildren();
      const shown=matches.slice(offset,offset+limit);
      const add=(value,text)=>{
        const option=node("option",text); option.value=value;
        select.append(option);
      };
      if(!shown.includes(selection))add("",shown.length?"Choose a match":"No matches");
      for(const item of shown)add(uid(item),labels.get(item));
      select.value=shown.includes(selection)?uid(selection):"";
      select.disabled=!shown.length;
      count.textContent=(shown.length?offset+1:0)+"–"+(offset+shown.length)+" of "+matches.length;
      back.disabled=offset===0; next.disabled=offset+limit>=matches.length;
      page.hidden=matches.length<=limit;
    }
    if(items.length>limit){
      const query=node("input");
      query.type="search";query.placeholder="Find by name or code";
      query.setAttribute("aria-label","Filter "+title.toLowerCase());
      query.addEventListener("input",()=>{
        const q=query.value.trim().toLowerCase();
        matches=items.filter(item=>(labels.get(item)+" "+uid(item)).toLowerCase().includes(q));
        offset=0;draw();
      });
      offset=Math.floor(items.indexOf(selection)/limit)*limit;
      for(const [control,step] of [[back,-1],[next,1]]){
        control.type="button";control.setAttribute("aria-label",(step<0?"Previous ":"Next ")+title.toLowerCase()+" choices");
        control.addEventListener("click",()=>{offset+=step*limit;draw();});
      }
      page.append(back,count,next);box.append(query,page);
    }
    draw();box.append(field);host.append(box);
  }

  function trial(root,api) {
    root.replaceChildren();
    const roster=api.monsters.filter(m=>!m.donated);
    if(!roster.length){
      root.append(node("h3","Find your first Scanborn"),node("p","Scan a product to start your journey towards Legendary rarity."),
        action(api,"scan",null,"Open scanner",true));
      return;
    }
    const {select}=api;
    const shards=(api.account || api.demo) ? api.shards : null;
    const current=roster.find(m=>m.barcode===select.monster) ||
      roster.find(m=>m.rarity==="Epic"&&m.trialAllowed) || roster.find(m=>m.rarity==="Epic") ||
      roster.find(m=>steps[tiers.indexOf(m.rarity)]) || roster[0];
    const panel=node("div",null,"grid"), left=node("section",null,"card"), right=node("section",null,"card");
    const overview=node("div",null,"stack");
    overview.setAttribute("aria-live","polite");
    function draw(m) {
      select.monster=m.barcode;
      const result=trialSummary(m,shards);
      overview.replaceChildren();right.replaceChildren();
      const hero=node("div",null,"hero"), name=node("div");
      name.append(node("span",(m.radiant?"Radiant · ":"")+m.rarity+" · Lv "+m.level,"label"),
        node("h3",label(m)),node("strong",result.caption,"accent"));
      hero.append(name);
      const art=api.art?.(m.barcode);
      if(art){const frame=node("div",null,"art");frame.append(art);hero.append(frame);}
      overview.append(hero);
      if(!result.step){
        right.append(node("h3",result.finished?"Maximum rarity":"Unavailable"),
          node("p",m.rarity==="Mythical"?"Mythicals awaken separately and skip the Legendary Trial.":
            result.finished?"This Scanborn already has every Legendary rarity benefit. Its progress is safe.":"Choose another Scanborn to view its path."));
        overview.append(action(api,"roster",m.barcode,"View collection"));
        return;
      }
      const {step,total,shortfall}=result;
      const cost=node("div",null,"cost");
      cost.append(row("Ascension Shards",fmt(shards)+" / "+total));
      const prior=total-goal.shards;
      const detail=prior?prior+" for earlier promotions and "+goal.shards+" on Trial victory.":goal.shards+" on Trial victory. Retries are free.";
      cost.append(node("p",detail));
      if(prior && valid(shards) && shards<step.shards)
        cost.append(node("p",plural(step.shards-shards,"more shard")+" for "+step.to+"."));
      if(shortfall===null)cost.append(node("p",api.account?"Reconnect to verify your balance.":"Sign in to check your balance and ascend.","gold"));
      else if(shortfall)cost.append(node("strong",plural(shortfall,"more shard")+" needed in total","gold"));
      else cost.append(node("strong",fmt(shards-total)+" left after victory","accent"));
      overview.append(cost);
      const buttons=node("div",null,"actions");
      if(!api.account && !api.demo)buttons.append(action(api,"signIn",null,"Sign in",true));
      else buttons.append(action(api,"ascend",m.barcode,result.ready?"Review Trial":"Open Ascension",true));
      if(m.reserved || m.busy)buttons.append(action(api,"roster",m.barcode,"View collection"));
      else {
        if(m.training<30)buttons.append(action(api,"train",m.barcode,"Training Centre"));
        if(m.level<goal.level)buttons.append(action(api,"essence",m.barcode,"Use Essence"));
      }
      overview.append(buttons);
      right.append(node("h3","Legendary Trial"));
      if(prior){
        right.append(node("p","Next promotion to "+step.to+" · Level "+step.level+" · "+step.wins+" wins · "+step.shards+" shards.","gold"));
      }
      right.append(
        meter("Rarity",tiers.indexOf(m.rarity),3,m.rarity==="Epic"?"Epic":m.rarity+" → Epic"),
        meter("Level",m.level,goal.level),
        meter("Master rank",m.wins,goal.wins,fmt(m.wins)+" / "+goal.wins+" wins"),
        meter("Stat upgrades",m.training,30),
        meter("Bond",m.bondPoints,500,m.bond==="Inseparable"?"Inseparable":fmt(m.bondPoints)+" / 500 · "+m.bond)
      );
      const note=m.reserved?"Move this Scanborn to your active roster first.":
        m.busy?"Finish the current battle or expedition first.":
        result.missing.includes("Check availability")?"Check your connection and finish any current activity before starting.":
        "Win a solo duel against a Legendary "+m.name+". Defeat costs no shards.";
      right.append(node("p",note));
      const details=node("details");
      details.append(node("summary","How to progress"),
        node("p","Reach Inseparable at 500 bond points. Participating wins add 5 points each and every level gained adds 2. Wins carry over between promotions."),
        node("p","Earn one training point every three levels, up to 30. Apply each point with free drills or a matching Stat Crystal."),
        node("p","Open Ascension and choose Earn shards to review completed goals."));
      right.append(details);
    }
    picker(left,"Your Scanborn",roster,"barcode",m=>(m.nickname?m.nickname+" · ":"")+m.name+
      (m.radiant?" ✦":"")+" · "+m.rarity+" · Lv "+m.level+(m.reserved?" · Stored":""),current,draw);
    left.append(overview);panel.append(left,right);root.append(panel);draw(current);
  }

  function crystals(root,api) {
    root.replaceChildren();
    const balance=api.crystals,{select}=api;
    let gear=api.gear.find(g=>g.id===select.gear) || api.gear.find(g=>g.tier<4&&!g.locked) || api.gear[0];
    let habitat=api.habitats.find(h=>h.id===select.habitat) ||
      api.habitats.find(h=>h.level<5&&h.residents>=h.required) || api.habitats.find(h=>h.level<5) || api.habitats[0];
    const cards=node("div",null,"grid");
    const gearCard=node("section",null,"card"),habitatCard=node("section",null,"card");
    const equipment=node("div",null,"stack"),sanctuary=node("div",null,"stack");
    const header=node("div",null,"budget");
    header.setAttribute("role","status");
    function comparison(host,type,item,plan,reason){
      if(!plan.cost){host.append(node("p",type==="gear"?"Maximum rarity reached.":"Level 5 reached. No more crystals needed.","accent"));return;}
      host.append(row("Rare Crystals",fmt(plan.cost)));
      const summary=plan.shortfall===null?"Check Save & Recovery to see your balance.":
        plan.shortfall?plural(plan.shortfall,"more crystal")+" needed":fmt(plan.remaining)+" left afterwards";
      host.append(node("strong",summary,plan.remaining===null?"gold":"accent"));
      if(reason)host.append(node("p",reason,"gold"));
      host.append(action(api,type,item.id,type==="gear"?"Review equipment":"Review Habitat",true,!plan.canUse));
    }
    function draw(){
      select.gear=gear?.id||"";select.habitat=habitat?.id||"";
      const plan=crystalPlan(balance,gear,habitat);
      header.replaceChildren(row("Rare Crystals",fmt(balance)+" held"));
      if(!valid(balance))header.append(node("p","Balance unavailable. Reopen after checking your save."));
      else if(plan.both.cost)header.append(node("p","Both upgrades cost "+plan.both.cost+" · "+
        (plan.both.shortfall?plural(plan.both.shortfall,"more crystal")+" needed":fmt(plan.both.remaining)+" left after both")+"."));
      else header.append(node("p","Each upgrade uses your shared Rare Crystal balance."));
      equipment.replaceChildren();sanctuary.replaceChildren();
      if(gear){
        equipment.append(node("h3",gear.tier>=4?gear.from:gear.from+" → "+gear.to),
          node("p",gear.bonus,"bonus"));
        comparison(equipment,"gear",gear,plan.gear,gear.locked?"Finish the holder’s battle or expedition to upgrade.":"");
      }else equipment.append(node("h3","No equipment yet"),node("p","Find equipment by scanning products."),action(api,"scan",null,"Open scanner"));
      if(habitat){
        sanctuary.append(node("h3",habitat.level>=5?"Habitat mastered":"Level "+habitat.level+" → "+(habitat.level+1)),
          node("p",fmt(habitat.residents)+(plan.habitat.cost?" / "+fmt(habitat.required):"")+" residents","bonus"));
        comparison(sanctuary,"habitat",habitat,plan.habitat,plan.residents?
          plural(plan.residents,"more resident")+" needed. Stored Scanborn and secondary types count.":"");
      }else sanctuary.append(node("p","No Habitats available."));
    }
    if(gear)picker(gearCard,"Equipment",api.gear,"id",g=>g.name+" · "+g.from,gear,item=>{gear=item;draw();});
    if(habitat)picker(habitatCard,"Habitat",api.habitats,"id",h=>h.name+" · Lv "+h.level,habitat,item=>{habitat=item;draw();});
    gearCard.append(equipment);habitatCard.append(sanctuary);
    cards.append(gearCard,habitatCard);
    const details=node("details",null,"supplies");
    details.append(node("summary","Stat Crystals and XP Essences"),
      node("p","Stat Crystals apply a matching stat upgrade in the Training Centre. XP Essences give EXP towards the next level. Both have separate stocks."));
    const stock=node("div",null,"stock");
    for(const stat of api.stats||[])stock.append(row(stat.name,fmt(stat.count)));
    stock.append(row("XP Essences",fmt(api.essence)));
    details.append(stock,action(api,"inventory",null,"Open Inventory"));
    root.append(header,cards,details);
    draw();
  }
  window.ScanbornGoalPlanner=Object.freeze({trial,crystals,trialSummary,crystalPlan});
})();
