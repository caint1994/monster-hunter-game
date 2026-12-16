(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const form = get("reportForm");
  const result = get("reportResult");
  const preview = get("reportText");
  const status = get("reportStatus");
  const categories = new Set(["Scanner","Battles","Collection","Performance","Tutorial","Accessibility","Suggestion","Other"]);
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
    const lines = ["Scanborn beta feedback", "Report format: beta-1", "Category: " + category, "", note];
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
