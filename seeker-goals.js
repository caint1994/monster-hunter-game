// Shared presentation. Every mutating action is handed back to the host.
// Planner choices are transient, and can never double as reward receipts.
(() => {
  "use strict";
  const icons={
    trial:"M12 2 20 6v5c0 5-4 9-8 11-4-2-8-6-8-11V6Z M8 12l3 3 5-6",
    crystals:"M3 9l5-6h8l5 6-9 12Z M3 9h18 M8 3l4 6 4-6 M12 9v12",
    routes:"M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2Z M9 3v15 M15 6v15",
    honours:"M4 19 18 5 M8 16c0-5 1-10 6-12s8 1 6 6-7 6-12 6Z M12 12h6 M6 20h12",
    egg:"M20 14a8 8 0 1 1-16 0C4 9 8 2 12 2s8 7 8 12Z M5 12l4 2 3-3 3 3 4-2",
    scan:"M3 8V3h5 M16 3h5v5 M3 16v5h5 M21 16v5h-5 M7 8v8 M11 8v8 M14 8v8 M17 8v8",
    next:"M9 5l7 7-7 7", close:"M6 6l12 12M6 18 18 6", back:"M19 12H5m6-6-6 6 6 6"
  };
  function icon(name){
    const ns="http://www.w3.org/2000/svg";
    const el=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
    el.setAttribute("class","sg-icon");el.setAttribute("aria-hidden","true");el.setAttribute("viewBox","0 0 24 24");
    path.setAttribute("d",icons[name]);el.append(path);return el;
  }
  function el(tag,cls="",text){
    const e=document.createElement(tag);if(cls)e.className="sg-"+cls;
    if(text!=null)e.textContent=text;return e;
  }
  function btn(text,fn,cls="secondary"){
    const b=el("button",cls,text);b.type="button";b.onclick=fn;return b;
  }
  function tabLink(kind,title,detail,fn){
    const link=btn("",fn,"shortcut"), holder=el("span","ico"),label=el("span","link-name");
    holder.append(icon(kind));link.dataset.kind=kind;
    label.append(el("strong","",title),el("small","",detail));link.append(holder,label,icon("next"));
    return link;
  }
  function progress(label,value,total){
    const p=el("progress","meter");
    p.max=total;p.value=Math.max(0,Math.min(total,value));p.setAttribute("aria-label",label);
    return p;
  }
  const fmt=n=>Number.isSafeInteger(n)?n.toLocaleString("en-GB"):"—";
  function overview(root,api,go){
    const planner=window.ScanbornGoalPlanner;
    const partner=api.monsters.find(m=>m.barcode===api.select.monster)||api.monsters.find(m=>!m.reserved&&!m.busy&&m.trialAllowed)
      ||api.monsters.find(m=>!m.reserved&&m.rarity==="Epic")||api.monsters.find(m=>!["Legendary","Mythical"].includes(m.rarity))||api.monsters[0];
    const wrap=el("div","overview"),hero=el("article","trial-hero"),info=el("div","hero-info");
    info.append(el("span","eyebrow","Legendary Trial"));
    if(partner){
      api.select.monster=partner.barcode;
      const trial=planner.trialSummary(partner,api.shards);
      const art=el("div","hero-art"),ring=el("i","orbit");
      const image=api.art(partner.barcode);
      art.setAttribute("aria-hidden","true");art.append(ring);if(image)art.append(image);
      const summary=el("p","hero-meta",(partner.radiant?"Radiant · ":"")+partner.rarity+" · Lv "+partner.level);
      info.append(el("h2","",partner.nickname||partner.name),summary);
      const caption=el("strong","hero-status",trial.caption);
      const detail=trial.finished?"Choose another Scanborn to see its path.":
        (api.shards==null?(api.account?"Checking account balance":"Sign in to verify shards"):fmt(api.shards)+" / "+fmt(trial.total)+" shards to Legendary");
      info.append(caption,el("p","hero-detail",detail),btn(trial.ready?"Review Trial":"View requirements",()=>go("trial"),"primary"));
      hero.append(art);
    }else info.append(el("h2","","Your first Scanborn"),el("p","hero-meta","Scan a product to start your journey."),btn("Open scanner",()=>api.action("scan"),"primary"));
    hero.append(info);
    const cards=el("div","shortcuts");
    const next=api.routes.find(route=>route.unlock>api.discoveries);
    const ex=api.active;
    const routeLabel=ex?ex.name+" · "+(ex.done===ex.required?"Ready to collect":ex.done+" / "+ex.required+" discoveries"):
      next?next.name+" · "+(next.unlock-api.discoveries)+" discoveries to unlock":"All seven routes unlocked";
    const marks=api.mastered+" / "+api.habitats.length+" mastered";
    const spare=api.feathers===null?null:Math.max(0,api.feathers-Number(!api.awakened));
    cards.append(
      tabLink("crystals","Crystal upgrades",fmt(api.crystals)+" Rare Crystals · Compare costs",()=>go("crystals")),
      tabLink("routes","Expeditions",ex?.blocked&&ex.done===ex.required?ex.blocked:routeLabel,()=>go("routes")),
      tabLink("honours","Habitat & Feather styles",marks+(spare==null?"":" · "+spare+" spare Feather"+(spare===1?"":"s")),()=>go("honours")));
    const lower=el("div","lower");
    lower.append(tabLink("egg","Hatchery",api.eggs,()=>api.action("hatchery")),
      tabLink("scan","Rift Scanner",fmt(api.discoveries)+" unique discoveries",()=>api.action("scan")));
    wrap.append(hero,cards,lower);root.append(wrap);
  }
  function routes(root,api){
    const next=api.routes.find(r=>r.unlock>api.discoveries),ex=api.active;
    const panel=el("div","routes"),top=el("section","route-focus"),title=el("div","route-detail");
    const heading=el("div","route-heading");
    heading.append(el("span","eyebrow",ex?"Active expedition":"Route progress"),el("span","muted",fmt(api.discoveries)+" discoveries"));
    title.append(heading);
    if(ex){
      title.append(el("h2","",ex.name),el("p","",ex.assigned+(ex.specialised?" · Specialised":"")+" · "+ex.done+" / "+ex.required+" new products"),
        progress(ex.name,ex.done,ex.required),el("p","highlight",ex.remaining?ex.remaining+" more to finish":ex.blocked||"Reward ready to collect"));
      const r=api.routes[ex.index];
      if(r)title.append(el("p","muted",r.loot));
      if(ex.specialised&&r){
        const saved=r.scans-ex.required;
        title.append(el("p","muted","Specialisation saves "+saved+(saved===1?" discovery.":" discoveries.")));
      }
    }else{
      title.append(el("h2","",next?next.name:"All routes unlocked"));
      if(next)title.append(progress(next.name,api.discoveries,next.unlock),el("p","highlight",(next.unlock-api.discoveries)+" new products until this route opens"));
      else title.append(el("p","highlight","Choose an available Scanborn to set out."));
    }
    const actions=el("div","route-actions");
    if(ex?.remaining||!ex&&next)actions.append(btn("Scan a product",()=>api.action("scan"),"primary"));
    actions.append(btn(ex?.claimable?"Collect reward":ex?.blocked&&!ex.remaining?"Manage supplies":"Manage expedition",
      ()=>api.action(ex?.blocked&&!ex.remaining?"inventory":"expeditions",ex?.index),ex?.claimable?"primary":"secondary"));
    title.append(actions,el("small","muted","Only new products advance expeditions. Repeat scans can still help your eggs."));
    top.append(title);panel.append(top);
    const list=el("section","route-list");list.append(el("h3","","Expedition targets"));
    for(const r of api.routes){
      const item=el("details","route-item"),s=el("summary"),body=el("div","route-text");
      const locked=r.unlock>api.discoveries,active=ex?.index===r.index;
      const tag=active?(ex.claimable?"Reward ready":"Active"):locked?(r.unlock-api.discoveries)+" to unlock":r.eligible?"Available":"Lv "+r.level+" needed";
      if(active||r===next)item.open=true;
      if(!locked)item.dataset.open="true";
      s.append(el("strong","",r.name),el("small","",tag));item.append(s);
      body.append(el("p","",r.unlock+" discoveries to unlock · Lv "+r.level+"+"),
        el("p","",r.scans+" new products"+(r.preferred?" · "+r.special+" with "+r.preferred:"")),el("p","muted",r.loot));
      if(!locked&&!active&&!r.eligible)body.append(el("small","muted","Choose an active Scanborn outside your battle squad."));
      if(!locked&&!ex&&r.eligible)body.append(btn("Choose a Scanborn",()=>api.action("expeditions",r.index)));
      item.append(body);list.append(item);
    }
    panel.append(list);root.append(panel);
  }
  const tabs=[["home","Goals"],["trial","Trial"],["crystals","Crystals"],["routes","Routes"],["honours","Style"]];
  function mount(host,snapshot,action,options={}){
    const select=options.select||{};
    const head=el("header","bar"),name=el("h1","heading","Seeker Goals");
    const nav=el("nav","nav"),body=el("div","body"),status=el("div","status");
    status.setAttribute("role","status");status.hidden=true;
    nav.setAttribute("aria-label","Seeker Goals");
    head.append(name);
    if(options.close){
      const close=btn("",options.close,"close");close.append(icon("close"));close.setAttribute("aria-label","Close Seeker Goals");head.append(close);
    }else head.append(el("span","eyebrow","Sanctuary"));
    host.classList.add("sg-shell");host.replaceChildren(head,nav,status,body);
    let page=options.tab||"home",revision=0;
    function message(text=""){status.hidden=!text;status.textContent=text;}
    function render(){
      const version=++revision,api={...snapshot(),select};
      api.action=(key,id)=>{if(version===revision)action(key,id,api);};
      tabs.forEach(([k],i)=>nav.children[i].setAttribute("aria-pressed",String(k===page)));
      body.replaceChildren();
      if(page==="trial")window.ScanbornGoalPlanner.trial(body,api);
      else if(page==="crystals")window.ScanbornGoalPlanner.crystals(body,api);
      else if(page==="routes")routes(body,api);
      else if(page==="honours")window.ScanbornHonours.render(body,api);
      else overview(body,api,go);
    }
    function go(key){
      if(!tabs.some(([id])=>id===key))return;
      page=key;message();render();host.scrollTop=0;options.onPage?.(page);
    }
    for(const [key,label] of tabs){const tab=btn(label,()=>go(key),"tab");tab.dataset.page=key;nav.append(tab);}
    render();
    return {go,render,message,select,tab:()=>page,dispose(){revision++;host.replaceChildren();}};
  }
  window.ScanbornGoals=Object.freeze({mount});
})();
