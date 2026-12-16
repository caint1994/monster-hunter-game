export function createCommunityHunt({read, contribute, find, share, huntLink}) {
  let current = null;
  let requestNumber = 0;
  let scanNumber = 0;
  const formatType = type => type[0].toUpperCase() + type.slice(1);
  const formatDate = (date, options) => new Intl.DateTimeFormat(undefined, options).format(new Date(date));

  function renderBadges() {
    const badges = find("communityHuntBadges");
    if (!badges) return;
    badges.textContent = current?.badges.map(badge =>
      formatType(badge.type) + " Community Hunt • " +
      formatDate(badge.startsAt, {dateStyle: "medium"})
    ).join(" · ") ?? "";
    badges.hidden = !badges.textContent;
    const empty = find("noHunterBadges");
    if (empty) empty.hidden = !badges.hidden || find("clubBossBadge")?.hidden === false;
  }

  async function refresh() {
    const request = ++requestNumber;
    const status = find("communityHuntStatus");
    const refreshButton=find("communityHuntRefresh");refreshButton.disabled=true;
    status.textContent="Refreshing community progress…";
    try {
      const hunt = await read();
      if (request !== requestNumber) return;
      current = hunt;
      const type = formatType(hunt.type);
      find("communityHuntType").textContent = type + " discoveries";
      status.textContent = hunt.count >= hunt.goal
        ? "Goal reached! " + hunt.count + " distinct " + type + " barcodes discovered."
        : hunt.count + " / " + hunt.goal + " distinct " + type + " barcodes discovered";
      const progress = find("communityHuntProgress");
      progress.max = hunt.goal;
      progress.value = Math.min(hunt.count, hunt.goal);
      find("communityHuntDeadline").textContent = "Ends " +
        formatDate(hunt.endsAt, {dateStyle: "medium", timeStyle: "short"});
      const remaining=Math.max(0,hunt.goal-hunt.count);
      find("communityHuntRemaining").textContent=remaining?remaining+" more distinct "+type+" discoveries needed":"Weekly goal complete";
      const verifiedAt=new Date();
      const hours=Math.ceil((new Date(hunt.endsAt).getTime()-verifiedAt.getTime())/3600000);
      find("communityHuntSnapshot").textContent="Last verified: "+formatDate(verifiedAt,{dateStyle:"medium",timeStyle:"short"})+
        (Number.isFinite(hours)?(hours>0?" · About "+(hours>=24?Math.floor(hours/24)+" days "+hours%24:hours)+" hours until reset at verification":" · Reset due, refresh for the next hunt"):"");
      const personal = find("communityHuntPersonal");
      personal.hidden = !contribute;
      personal.textContent = "Your contributions this week: " + hunt.personalCount;
      find("communityHuntScan").hidden = !contribute;
      find("communityHuntSignIn").hidden = !!contribute;
      find("communityHuntDetails").hidden = false;
      renderBadges();
    } catch {
      if (request === requestNumber) {
        status.textContent = "Community progress unavailable. Try refreshing.";
        find("communityHuntDetails").hidden = true;
      }
    } finally {
      if(request===requestNumber)refreshButton.disabled=false;
    }
  }

  function newScan() {
    const status = find("communityScanStatus");
    status.hidden = true;
    return ++scanNumber;
  }

  async function recordScan(barcode, scan) {
    if (!contribute) return;
    const status = find("communityScanStatus");
    let message;
    try {
      const result = await contribute(barcode);
      if (result === "counted") message = "Discovery added to the Weekly Community Hunt.";
      if (result === "duplicate") message = "This barcode has already counted towards this week’s hunt.";
    } catch {
      message = "Community Hunt unavailable. Scan this barcode again to retry.";
    }
    if (!message || scan !== scanNumber) return;
    status.textContent = message;
    status.hidden = false;
  }

  async function shareHunt() {
    if (!current) return;
    const clue = find("communityHuntClue").value.trim();
    const type = formatType(current.type);
    const invitation = "Join the " + type + " Community Hunt in Scanborn!";
    const text = clue ? invitation + " My scanning clue: " + clue : invitation;
    const feedback = find("communityHuntShareStatus");
    const fallback = find("communityHuntShareText");
    fallback.hidden = true;
    feedback.textContent = "";
    try {
      if (share.share) {
        await share.share({title: "Scanborn Community Hunt", text, url: huntLink});
        return;
      }
      await share.clipboard.writeText(text + "\n" + huntLink);
      feedback.textContent = "Hunt message copied.";
    } catch (error) {
      if (error?.name === "AbortError") return;
      fallback.value = text + "\n" + huntLink;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  }

  find("communityHuntRefresh").onclick = () => void refresh();
  find("communityHuntShare").onclick = () => void shareHunt();
  return {refresh, newScan, recordScan, renderBadges};
}
