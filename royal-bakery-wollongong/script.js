// Content protection
document.addEventListener("contextmenu", e => { if (!["INPUT","TEXTAREA","SELECT"].includes((e.target?.tagName||"").toUpperCase())) e.preventDefault(); });
document.addEventListener("dragstart", e => e.preventDefault());
document.addEventListener("keydown", e => { const k = e.key.toLowerCase(); if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["s","u","p"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i","j","c"].includes(k))) e.preventDefault(); });

// Category menu tabs
(function () {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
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

// Celebration Cake Enquiry Builder
(function () {
  const form = document.getElementById("cake-form");
  if (!form) return;
  const guests = document.getElementById("guests");
  const guestOut = document.getElementById("guest-out");
  const summary = document.getElementById("cake-summary");
  const confirmBox = document.getElementById("cake-confirm");
  const error = document.getElementById("cake-error");
  const checked = name => (form.querySelector('input[name="' + name + '"]:checked') || {}).value || "";
  const set = (key, value) => { const el = summary.querySelector('[data-sum="' + key + '"]'); if (el) el.textContent = value; };
  function formatDate(v) {
    if (!v) return "To be confirmed";
    const d = new Date(v + "T00:00:00");
    if (isNaN(d)) return "To be confirmed";
    return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  }
  function state() {
    return {
      occasion: checked("occasion"),
      guests: guests.value + " guests",
      size: checked("size"),
      finish: checked("finish"),
      date: formatDate(document.getElementById("cake-date").value)
    };
  }
  function update() {
    const s = state();
    guestOut.textContent = s.guests;
    Object.keys(s).forEach(k => set(k, s[k]));
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("cake-name").value.trim();
    const contact = document.getElementById("cake-contact").value.trim();
    if (!name || !contact) {
      error.hidden = false;
      (name ? document.getElementById("cake-contact") : document.getElementById("cake-name")).focus();
      return;
    }
    error.hidden = true;
    const s = state();
    document.getElementById("cake-confirm-name").textContent = name;
    document.getElementById("cake-confirm-summary").textContent = s.occasion + ", " + s.size.toLowerCase() + " for " + s.guests + ", " + s.finish.toLowerCase() + " finish, date needed: " + s.date + ".";
    summary.hidden = true;
    confirmBox.hidden = false;
    confirmBox.focus();
  });

  document.getElementById("cake-reset").addEventListener("click", () => {
    form.reset();
    update();
    confirmBox.hidden = true;
    summary.hidden = false;
    document.getElementById("cake-name").focus();
  });
})();
