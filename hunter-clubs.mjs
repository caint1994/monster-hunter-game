import {gameClubUrl} from "./club-invite.mjs?v=137.8.34";

// Browser format hint only; the server screens restricted words and shared labels.
export function clubNameShape(value,kind){
  const v=typeof value==="string"?value.replace(/^ +| +$/g,""):"";
  const min=kind==="club"?3:kind==="player"?2:Infinity,max=kind==="club"?32:24;
  return v.length>=min&&v.length<=max&&!/[^\x20-\x7e]/.test(v)&&/^[A-Za-z0-9]+(?:[ '-][A-Za-z0-9]+)*$/.test(v)
    &&/[A-Za-z]/.test(v)&&(v.match(/[0-9]/g)||[]).length<=4;
}
const safeNameHelp="Choose a fantasy name using letters, spaces, a few numbers, apostrophes or hyphens. Do not include private details or inappropriate words.";
const expectedErrors = new Map([
  ["Choose a safe club name.",safeNameHelp],
  ["Choose a safe Seeker name.",safeNameHelp],
  ["You already belong to a Hunter Club.", "You already belong to a Seeker Club."],
  ["Enter a hunter name between 2 and 24 characters.", "Enter a Seeker name between 2 and 24 characters."],
  ["Enter a club name between 3 and 32 characters.", "Enter a club name between 3 and 32 characters."],
  ["That invite code was not found.", "Invitation unavailable. Check the code and permitted contacts."],
  ["Club access needs review. See Families and safe play.", "Club access needs review. See Families & safe play."]
]);

const activityLabels = {
  member_joined: actor => actor + " joined the club.",
  scan_goal_completed: () => "Weekly scan goal completed.",
  boss_defeated: () => "The club defeated Abyssalord."
};
const activityDate = new Intl.DateTimeFormat(undefined, {dateStyle: "medium", timeStyle: "short"});

function renderActivity(events, list, empty, filter, count) {
  const rows = [];let total=0;
  for (const event of events) {
    const label = Object.hasOwn(activityLabels, event.kind) && activityLabels[event.kind];
    const date = new Date(event.occurredAt);
    if (!label || !Number.isFinite(date.getTime())) continue;
    total++;
    if(filter!=="all"&&event.kind!==filter)continue;
    const row = document.createElement("li");
    const title = document.createElement("span");
    title.textContent = label(event.actor);
    const time = document.createElement("time");
    time.dateTime = date.toISOString();
    time.textContent = activityDate.format(date);
    row.append(title, time);
    rows.push(row);
  }
  list.replaceChildren(...rows);
  list.hidden = !rows.length;
  empty.hidden = !!rows.length;
  empty.textContent=total?"No recent activity of this type.":"No club activity yet.";
  count.textContent=rows.length+" of "+total+" recent events shown";
}

export function createHunterClubs({request, requestHub, requestHQ, requestRaid, seekerEnding, requestCup, requestWar, typeFactor, find, copy, share, pageUrl, confirmLeave, defaultName, onMembership, onJoin, onVisual}) {
  const panel = find("hunterClubPanel");
  const status = find("hunterClubStatus");
  const setup = find("hunterClubSetup");
  const details = find("hunterClubDetails");
  const name = find("hunterClubAlias");
  const leave = find("hunterClubLeave");
  const restrictedPanel = find("hunterClubRestricted");
  const restrictedLeave = find("hunterClubRestrictedLeave");
  let current = null;
  let knownMember = false;
  let pending = false, disconnected = false;
  let hub;
  function hideShared() {
    const member = current?.restricted ? current.member : !!current;
    render({restricted:true,member});
    status.textContent = "Club access could not be verified. Shared details are hidden until you refresh.";
  }
  let scanNumber = 0;
  let lastVerifiedAt=null;

  function renderActivityView(){
    renderActivity(current?.activity??[],find("clubActivityList"),find("clubActivityEmpty"),find("clubActivityFilter").value,find("clubActivityCount"));
  }
  function renderRoster(){
    if(hub?.roster())return;
    const roster=find("hunterClubRoster");roster.replaceChildren();
    const members=[...(current?.members??[])];
    if(find("hunterClubMemberSort").value==="discoveries")members.sort((a,b)=>b.count-a.count);
    for(const member of members){
      const row=document.createElement("li");
      const label=member.name+(member.you?" (you)":"")+(member.leader?" • Leader":"");
      row.textContent=label+" • "+member.count+" this week";roster.append(row);
    }
  }
  find("clubActivityFilter").addEventListener("change",renderActivityView);
  find("hunterClubMemberSort").addEventListener("change",renderRoster);

  function render(club) {
    if(club?.restricted || current?.restricted || current?.inviteCode !== club?.inviteCode) hub?.clear();
    current = club;
    const restricted = club?.restricted === true;
    const shareLink = find("hunterClubShareLink");
    shareLink.hidden = true;shareLink.value = "";
    knownMember = !!club && !restricted;
    onMembership(knownMember);
    restrictedPanel.hidden = !restricted;
    restrictedLeave.hidden = !restricted || club.member !== true;
    setup.hidden = !!club;
    details.hidden = !club || restricted;
    if (!club || restricted) {
      lastVerifiedAt = null;
      find("hunterClubName").textContent = "";
      find("hunterClubCode").value = "";
      find("hunterClubRoster").replaceChildren();
      find("clubActivityList").replaceChildren();
      for(const id of ["hunterClubGoalText","hunterClubEnd","hunterClubRemaining","hunterClubPersonal","hunterClubSnapshot","clubActivityCount"])find(id).textContent="";
      find("hunterClubProgress").value=0;
      try{onVisual?.(null);}catch{}
      if (restricted) return;
      if (!name.value) {const suggested=defaultName();name.value=clubNameShape(suggested,"player")?suggested:"";}
      return;
    }

    find("hunterClubName").textContent = club.name;
    find("hunterClubCode").value = club.inviteCode;
    renderActivityView();
    find("hunterClubGoalText").textContent = club.count >= club.goal
      ? "Weekly goal complete • " + club.count + " distinct Scanborn barcodes"
      : club.count + " / " + club.goal + " distinct Scanborn barcodes this week";

    const progress = find("hunterClubProgress");
    progress.max = club.goal;
    progress.value = Math.min(club.count, club.goal);
    find("hunterClubEnd").textContent = "Resets " +
      new Intl.DateTimeFormat(undefined, {dateStyle: "medium", timeStyle: "short"}).format(new Date(club.endsAt));

    const remaining=Math.max(0,club.goal-club.count);
    find("hunterClubRemaining").textContent=remaining?remaining+" distinct discoveries remaining":"Weekly goal complete";
    const personal=club.members.find(member=>member.you);
    find("hunterClubPersonal").textContent=(personal?"Your contributions: "+personal.count+" · ":"")+club.members.length+" current club member"+(club.members.length===1?"":"s");
    lastVerifiedAt=new Date();
    const hours=Math.ceil((new Date(club.endsAt).getTime()-lastVerifiedAt.getTime())/3600000);
    find("hunterClubSnapshot").textContent="Last verified: "+activityDate.format(lastVerifiedAt)+
      (Number.isFinite(hours)?(hours>0?" · About "+(hours>=24?Math.floor(hours/24)+" days "+hours%24:hours)+" hours until reset at verification":" · Reset due, refresh for the next goal"):"");
    renderRoster();
    try{onVisual?.(club);}catch{}
  }

  async function update(action, value, tab) {
    if (pending || disconnected || hub?.busy()) return;
    pending = true;
    const refresh=find("hunterClubRefresh");refresh.disabled=true;leave.disabled=true;restrictedLeave.disabled=true;
    if(action!=="read"||tab||!hub)status.textContent=action==="read"?"Refreshing club progress…":"Updating club membership…";
    panel.setAttribute("aria-busy", "true");
    try {
      const club = await request(action, value, name.value);
      if (disconnected) return;
      if (requestHub && !club?.restricted) {
        const {createHub} = await import("./club-hub.mjs?v=20261228-knockturn1");
        if (disconnected) return;
        hub ??= createHub({find, request:requestHub, requestHQ, requestRaid, seekerEnding, requestCup, requestWar, typeFactor, validName:clubNameShape,
          onJoined:()=>{onJoin();return update("read",null,"board")}, hideShared,
          syncing:()=>pending || disconnected});
        const fresh = await requestHub("read",club ? {} : hub.filters());
        if (disconnected) return;
        // Never pair social data from one membership with a different invitation or roster.
        if (!!fresh.club !== !!club || club && (
          fresh.club.name!==club.name && fresh.club.name!=="Seeker Club" ||
          fresh.members.length!==club.members.length ||
          fresh.members.some((m,i)=>!!m.you!==!!club.members[i].you || m.name!=="Seeker" && m.name!==club.members[i].name))) {
          hideShared();return;
        }
        // A former member may have left before the club became discoverable.
        const activity=club?.activity?.map(event=>event.kind==="member_joined" &&
          !fresh.members.some(m=>m.name===event.actor) ? {...event,actor:"A Seeker"} : event);
        render(club ? {...club,name:fresh.club.name,members:fresh.members,activity} : null);
        hub.show(fresh,tab);
      } else render(club);
      if (action === "join" && club && club.restricted !== true) onJoin();
      status.textContent = club?.restricted === true ? "Club access requires review. You can refresh or leave your existing club." : {
        create: "Club created. Share the invite link to bring in friends.",
        join: "You joined " + club?.name + ".",
        leave: "You left the club.",
        read: ""
      }[action];
    } catch (error) {
      if (disconnected) return;
      if (action === "read") {
        hideShared();
      } else {
        if(current && current.restricted!==true)render({restricted:true,member:true});
        status.textContent=expectedErrors.get(error?.message)??"Unable to confirm the membership change. Refresh before retrying.";
      }
    } finally {
      pending = false;
      refresh.disabled=false;leave.disabled=false;restrictedLeave.disabled=false;
      panel.setAttribute("aria-busy", "false");
    }
  }

  for (const [formId, inputId, action] of [
    ["hunterClubCreateForm", "hunterClubNewName", "create"],
    ["hunterClubJoinForm", "hunterClubInvite", "join"]
  ]) {
    find(formId).addEventListener("submit", event => {
      event.preventDefault();
      if (!name.reportValidity()) return;
      if (!clubNameShape(name.value,"player") || (action==="create"&&!clubNameShape(find(inputId).value,"club"))) {
        status.textContent=safeNameHelp;return;
      }
      void update(action, find(inputId).value);
    });
  }

  find("hunterClubRefresh").onclick = () => void update("read");
  find("hunterClubShare").onclick = async () => {
    if (!current || current.restricted === true || !current.inviteCode) return;
    const sharedClub=current;
    const url = gameClubUrl(pageUrl, current.inviteCode).href;
    const fallback = find("hunterClubShareLink");
    fallback.hidden = true;
    status.textContent = "";
    if (share) {
      try {
        await share({title: "Scanborn", text: "Join my Seeker Club in Scanborn!", url});
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    if (sharedClub!==current) return;
    try {
      await copy(url);
      status.textContent = "Invite link copied.";
    } catch {
      if (sharedClub!==current) return;
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = "Select and copy the invite link to share it.";
    }
  };
  find("hunterClubCopy").onclick = async () => {
    if (!current || current.restricted === true || !current.inviteCode) return;
    try {
      await copy(current.inviteCode);
      status.textContent = "Invite code copied.";
    } catch {
      const code = find("hunterClubCode");
      code.focus();
      code.select();
      status.textContent = "Select and copy the invite code to share it.";
    }
  };
  leave.onclick = () => {
    if (current && current.restricted !== true && confirmLeave(current.members.length === 1)) void update("leave");
  };

  restrictedLeave.onclick = () => {
    if (current?.restricted === true && current.member === true && confirmLeave(false)) void update("leave");
  };

  return {
    refresh: tab => update("read",null,tab),
    disconnect() {
      disconnected = true;
      hub?.clear();
      render(null);
      panel.hidden=true;
    },
    newScan() {
      find("clubScanStatus").hidden = true;
      return ++scanNumber;
    },
    async recordScan(barcode, scan) {
      const status = find("clubScanStatus");
      let message;
      try {
        const result = await request("discover", barcode);
        if (result === "counted") message = "Discovery added to your club’s weekly goal.";
        if (result === "ineligible") message = "Only verified Scanborn discoveries count towards club missions.";
        if (result === "duplicate") message = "Your club has already counted this barcode this week.";
        if (result === "counted" || result === "duplicate") knownMember = true;
        if (result === "no_club") {
          if (knownMember) { render({restricted:true,member:true}); void update("read"); }
          knownMember = false;
        }
      } catch {
        if (knownMember) message = "Club progress unavailable. Scan this barcode again to retry.";
      }
      if (!message || scan !== scanNumber) return;
      status.textContent = message;
      status.hidden = false;
    }
  };
}

