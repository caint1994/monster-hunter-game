(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const form = get("reportForm");
  const result = get("reportResult");
  const preview = get("reportText");
  const status = get("reportStatus");
  const categories = new Set(["Scanner","Battles","Collection","Performance","Tutorial","Accessibility","Suggestion","Other"]);
  const severities = new Set(["Not sure","Cannot play or continue","Major problem","Minor problem","Suggestion"]);
  const frequencies = new Set(["Not sure","Every time","Sometimes","Once","Not applicable"]);
  const build = new URLSearchParams(location.search).get("build") || "";
  // Accept only our public cache-busting build label, not arbitrary URL data.
  const gameBuild = /^20\d{6}-[a-z0-9-]{1,48}$/.test(build) ? build : "";
  get("gameBuild").value = gameBuild;
  const timings = new Set(["Under 3 seconds","3–10 seconds","Over 10 seconds"]);
  function browserFamily() {
    const ua = navigator.userAgent || "";
    if (/Edg(?:A|iOS)?\//.test(ua)) return "Edge";
    if (/Firefox\/|FxiOS\//.test(ua)) return "Firefox";
    if (/Chrome\/|CriOS\//.test(ua)) return "Chrome";
    if (/Safari\//.test(ua)) return "Safari";
    return "Other";
  }
  function invalidate() {
    result.hidden = true;
    preview.value = "";
    status.textContent = "";
  }
  form.addEventListener("input", invalidate);
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity() || !get("safeToShare").checked) return;
    const category = categories.has(get("category").value) ? get("category").value : "Other";
    const note = get("description").value.trim().slice(0, 1800);
    if (!note) { get("description").focus(); return; }
    const severity = severities.has(get("severity").value) ? get("severity").value : "Not sure";
    const frequency = frequencies.has(get("frequency").value) ? get("frequency").value : "Not sure";
    const steps = get("steps").value.trim().slice(0, 1000);
    const lines = ["Scanborn beta feedback", "Report format: beta-2", "Game build: " + (gameBuild || "Not available"), "Category: " + category, "Impact: " + severity, "Frequency: " + frequency, "", "Description", note];
    if (steps) lines.push("", "Steps to reproduce", steps);
    if (timings.has(get("loading").value)) lines.push("", "Estimated game load time: " + get("loading").value);
    if (get("diagnostics").checked) {
      lines.push("", "Optional device summary", "Browser family: " + browserFamily(), "Screen category: " + (innerWidth < 600 ? "Compact" : innerWidth < 1000 ? "Medium" : "Wide"));
    }
    preview.value = lines.join("\n");
    status.textContent = "Report created locally. Review before sharing.";
    result.hidden = false;
    preview.focus();
  });
  get("copyReport").addEventListener("click", async () => {
    try {
      if (!navigator.clipboard?.writeText) throw Error("Clipboard unavailable");
      await navigator.clipboard.writeText(preview.value);
      status.textContent = "Report copied. Nothing has been sent.";
    } catch {
      preview.focus();
      preview.select();
      status.textContent = "Select and copy the report manually.";
    }
  });
})();

