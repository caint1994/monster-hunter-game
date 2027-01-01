// Cosmetics are choices, never a second ledger. Unlocks come from the existing
// Habitat levels and unspent, verified Feather balance supplied by the game.
(() => {
  "use strict";
  const frames = [
    [1, "Grove", "First sanctuary"],
    [5, "Tide", "Habitat builder"],
    [10, "Aurora", "Elemental keeper"],
    [15, "Crown", "Sanctuary master"]
  ];
  const plumes = [[1, "Dawn"], [3, "Sunrise"], [5, "Zenith"]];
  const plain = Object.freeze({frame:0, plume:0});

  function valid(value) {
    if (value === undefined) return true; // Older saves have no cosmetic choice.
    return !!value && typeof value === "object" && !Array.isArray(value) &&
      Object.keys(value).length === 2 && Object.hasOwn(value,"frame") && Object.hasOwn(value,"plume") &&
      (value.frame === 0 || frames.some(([n])=>n === value.frame)) &&
      (value.plume === 0 || plumes.some(([n])=>n === value.plume));
  }
  function saved(api) {
    return api.honours && valid(api.honours) ? api.honours : plain;
  }
  function mastered(api) {
    return Number.isInteger(api.mastered) && api.mastered >= 0 && api.mastered <= 15 ? api.mastered : 0;
  }
  function spare(api) {
    if (!Number.isSafeInteger(api.feathers) || api.feathers < 0) return null;
    return Math.max(0,api.feathers - (api.awakened === true ? 0 : 1));
  }
  function allowed(value,api) {
    if (value === undefined || !valid(value) || value.frame > mastered(api)) return false;
    if (!value.plume) return true;
    const available = spare(api);
    // An offline frame change must not erase a previously chosen plume.
    // It stays hidden until the balance is verified again.
    return available === null ? value.plume === saved(api).plume : value.plume <= available;
  }

  function node(tag,style,text) {
    const el=document.createElement(tag);
    if (style) el.className=style;
    if (text!==undefined) el.textContent=text;
    return el;
  }
  function button(style,text,action) {
    const el=node("button",style,text);
    el.type="button";el.onclick=action;
    return el;
  }
  const ns="http://www.w3.org/2000/svg";
  function emblem(slot,n) {
    const svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 48 48");
    svg.setAttribute("aria-hidden","true");
    svg.setAttribute("focusable","false");
    svg.setAttribute("class","sh-"+slot);
    function path(d,fill,transform) {
      const p=document.createElementNS(ns,"path");
      p.setAttribute("d",d);p.setAttribute("fill",fill);
      if (transform) p.setAttribute("transform",transform);
      svg.append(p);
    }
    if (slot==="plume") {
      for (const angle of (n===1?[28]:n===3?[-34,34,0]:[-56,56,-28,28,0])) {
        const transform="rotate("+angle+" 24 34)"+(Math.abs(angle)>42?" translate(6 8.5) scale(.75)":"");
        path("M24 2Q13 11 18 22L22 25L18 24Q18 29 24 34Q30 29 30 21L26 23L31 17Q32 11 24 2Z","#f5b64a",transform);
        path("M24 2Q13 11 18 22L22 25L18 24Q18 29 24 34Z","#ffeab0",transform);
        path("M24 9L25 32L24 41L23 32Z","#a96529",transform);
      }
      path("M24 27L32 35L24 45L16 35Z","#7c4119");
      path("M24 27L31 34L24 43L17 34Z","#ffe497");
      path("M24 30L28 34L24 39L20 34Z","#16b6c8");
      path("M24 30L24 35L20 34Z","#cdffff");
    } else {
      // Each medal has its own silhouette as well as its own colour.
      if (n===1) {
        path("M23 42Q3 35 3 16Q20 21 23 35Q27 18 45 15Q45 35 23 42Z","#36b395");
        path("M24 3Q8 17 24 33Q40 17 24 3Z","#8ffae0");
        path("M24 4L24 31Q38 17 24 4Z","#39c4a4");
        path("M7 22L23 38L40 21L26 39L22 39Z","#c0ffdf");
      } else if (n===5) {
        path("M24 2L34 14L24 29L14 14Z","#39c1ff");
        path("M24 2L24 25L14 14Z","#c6f6ff");
        path("M3 17L17 25L24 35L31 25L45 17L40 33L24 45L8 33Z","#4992f4");
        path("M3 17L17 25L24 35L31 25L45 17L24 40Z","#91edff");
      } else if (n===10) {
        path("M24 1L30 18L47 24L30 30L24 47L18 30L1 24L18 18Z","#aa85ff");
        path("M24 1L24 24L1 24L18 18ZM24 47L24 24L47 24L30 30Z","#d4bcff");
        path("M24 13L33 24L24 35L15 24Z","#faf4ff");
        path("M24 19L28 24L24 29L20 24Z","#8049ce");
        path("M6 6L15 10L11 14ZM42 6L33 10L37 14ZM6 42L15 38L11 34ZM42 42L33 38L37 34Z","#a8e2ff");
      } else {
        path("M3 12L15 22L24 5L33 22L45 12L38 33L24 40L10 33Z","#e29a40");
        path("M3 12L15 22L24 5L33 22L45 12L37 27L32 26L24 15L16 26L11 27Z","#ffea9f");
        path("M24 17L31 26L24 35L17 26Z","#fff0ba");
        path("M24 21L27.5 26L24 31L20.5 26Z","#ee7847");
        path("M9 35L24 41L39 35L35 40L24 45L13 40Z","#ffdd86");
      }
    }
    return svg;
  }

  // Remove only the two decorative nodes we own. The game may have updated
  // the original name, avatar or other content since the previous render.
  const ornaments=new WeakMap();
  function paint(el,look) {
    for (const old of ornaments.get(el)||[]) old.remove();
    ornaments.delete(el);
    if (!look.frame&&!look.plume) {
      el.classList.remove("sh-nameplate");
      delete el.dataset.shFrame;
      return;
    }
    el.classList.add("sh-nameplate");
    el.dataset.shFrame=String(look.frame);
    const added=[];
    if (look.frame) {
      const left=emblem("frame",look.frame);
      added.push(left);el.prepend(left);
    }
    if (look.plume) {
      const right=emblem("plume",look.plume);
      added.push(right);el.append(right);
    }
    ornaments.set(el,added);
  }
  function badge(nameNode,api) {
    if (!nameNode) return;
    const look=saved(api);
    paint(nameNode,{
      frame:look.frame<=mastered(api)?look.frame:0,
      plume:look.plume<=(spare(api)??0)?look.plume:0
    });
  }

  function render(root,api) {
    const original=saved(api), selection={...original}, medals=mastered(api), remaining=spare(api);
    const panel=node("section","sh-studio");
    const preview=node("div","sh-preview"), name=node("strong","sh-name",api.name||"Seeker");
    const message=node("p","sh-message");message.setAttribute("role","status");
    preview.append(name,message);
    const options=[];
    function section(slot,title,choices,total,detail,link,label) {
      const group=node("section","sh-group");
      const heading=node("div","sh-heading");
      heading.append(node("h3","",title),button("sg-secondary sh-to",label,()=>api.action(link)));
      const grid=node("div","sh-grid sh-grid-"+slot);
      for (const [n,caption,medal] of choices) {
        const acquired=total!==null && n<=total;
        const pick=button("sh-option",undefined,()=>{
          selection[slot]=selection[slot]===n?0:n;
          refresh();
        });
        const state=acquired?"Unlocked":total===null?"Unverified":"Locked";
        const goal=slot==="frame"?n+" mastered":n+" spare";
        pick.dataset.shFrame=String(slot==="frame"?n:0);
        pick.dataset.unlocked=String(acquired);
        pick.setAttribute("aria-label",caption+" "+slot+" · "+goal+" · "+state);
        pick.title=medal||caption;
        pick.append(emblem(slot,n),node("strong","",caption),node("span","",(acquired?"✓ ":"")+goal));
        options.push({slot,n,caption,pick,medal});
        grid.append(pick);
      }
      group.append(heading,node("p","sh-detail",detail),grid);
      return group;
    }
    const habitats=section("frame","Habitat frames",frames,medals,
      medals+"/15 mastered. Each level 5 Habitat earns a medal.","habitats","Habitats");
    let detail=remaining===null?"Reconnect to check your Sovereign Feathers.":remaining+" spare Sovereign Feather"+(remaining===1?"":"s")+".";
    if (remaining!==null&&api.awakened!==true) detail+=" The first Feather is reserved for Aureign.";
    const feathers=section("plume","Feather plumes",plumes,remaining,detail,"aureign","Aureign");
    const controls=node("div","sh-actions");
    const clear=button("sg-secondary","Clear look",()=>{Object.assign(selection,plain);refresh();});
    const save=button("sg-primary","Wear look",()=>{
      if (save.disabled || !allowed(selection,api)) return;
      api.action("wear",{...selection});
    });
    function refresh() {
      const canWear=allowed(selection,api);
      const missing=options.filter(({slot,n,pick})=>{
        const selected=selection[slot]===n;
        pick.setAttribute("aria-pressed",String(selected));
        return selected && pick.dataset.unlocked==="false";
      });
      const waiting=remaining===null&&original.plume!==0&&selection.plume===original.plume;
      paint(name,waiting?{...selection,plume:0}:selection);
      const same=selection.frame===original.frame&&selection.plume===original.plume;
      save.disabled=!canWear||same;
      save.textContent=same?"Equipped":!canWear?"Locked":selection.frame||selection.plume?"Wear look":"Remove look";
      clear.disabled=!selection.frame&&!selection.plume;
      if (!canWear) {
        message.textContent="Preview only · "+missing.map(({slot,n})=>{
          if (slot==="plume"&&remaining===null) return "Verify Feather balance";
          const need=slot==="frame"?n-medals:n-remaining;
          return need+" more "+(slot==="frame"?"medal":"spare Feather")+(need===1?"":"s")+" needed";
        }).join(" · ");
      } else if (waiting) message.textContent="Saved plume hidden until your Feather balance is verified.";
      else {
        const titles=options.filter(o=>selection[o.slot]===o.n).map(o=>o.medal||o.caption+" plume");
        message.textContent=titles.join(" · ")||"Choose a frame or plume to preview it.";
      }
    }
    controls.append(clear,save);
    panel.append(preview,controls,habitats,feathers,node("p","sh-foot","Tap a selection again to remove it. These decorations appear on Home and your profile. Equipping them costs no Feathers."));
    root.replaceChildren(panel);
    refresh();
  }

  window.ScanbornHonours=Object.freeze({valid,allowed,spare,badge,render});
})();
