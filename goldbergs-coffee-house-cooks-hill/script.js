// Content protection
document.addEventListener("contextmenu", e => { if (!["INPUT","TEXTAREA","SELECT"].includes((e.target?.tagName||"").toUpperCase())) e.preventDefault(); });
document.addEventListener("dragstart", e => e.preventDefault());
document.addEventListener("keydown", e => { const k = e.key.toLowerCase(); if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["s","u","p"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i","j","c"].includes(k))) e.preventDefault(); });

// Service Period Switcher
(function () {
  const tabs = Array.from(document.querySelectorAll('.period-tab'));
  if (!tabs.length) return;
  function select(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", e => {
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();

// Table & Courtyard Enquiry
(function () {
  const form = document.getElementById("table-form");
  if (!form) return;
  const confirmBox = document.getElementById("table-confirm");
  const error = document.getElementById("table-error");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("t-name").value.trim();
    const contact = document.getElementById("t-contact").value.trim();
    if (!name || !contact) {
      error.hidden = false;
      (name ? document.getElementById("t-contact") : document.getElementById("t-name")).focus();
      return;
    }
    error.hidden = true;
    const seating = (form.querySelector('input[name="seating"]:checked') || {}).value || "";
    const period = document.getElementById("t-period").value;
    const party = document.getElementById("t-party").value;
    const dateVal = document.getElementById("t-date").value;
    let dateText = "";
    if (dateVal) {
      const d = new Date(dateVal + "T00:00:00");
      if (!isNaN(d)) dateText = " on " + d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });
    }
    const diet = document.getElementById("t-diet").value.trim();
    document.getElementById("tc-name").textContent = name;
    document.getElementById("tc-summary").textContent = "Your enquiry: " + seating + ", " + period + ", " + party + dateText + (diet ? ", dietary notes: " + diet : "") + ".";
    form.hidden = true;
    confirmBox.hidden = false;
    confirmBox.focus();
  });
  document.getElementById("table-reset").addEventListener("click", () => {
    form.reset();
    confirmBox.hidden = true;
    form.hidden = false;
    document.getElementById("t-name").focus();
  });
})();
