/* Content protection */
document.addEventListener("contextmenu", e => { if (!["INPUT","TEXTAREA","SELECT"].includes((e.target?.tagName||"").toUpperCase())) e.preventDefault(); });
document.addEventListener("dragstart", e => e.preventDefault());
document.addEventListener("keydown", e => { const k = e.key.toLowerCase(); if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["s","u","p"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i","j","c"].includes(k))) e.preventDefault(); });

(function () {
  "use strict";

  /* Process stepper */
  const tabs = Array.from(document.querySelectorAll(".step"));
  const panels = Array.from(document.querySelectorAll(".steppanel"));
  const fill = document.getElementById("stepFill");
  const count = document.getElementById("stepCount");
  const prev = document.getElementById("stepPrev");
  const next = document.getElementById("stepNext");
  let current = 0;

  function showStep(i, focus) {
    current = Math.max(0, Math.min(tabs.length - 1, i));
    tabs.forEach((t, idx) => {
      const active = idx === current;
      t.classList.toggle("is-active", active);
      t.classList.toggle("is-done", idx < current);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach((p, idx) => {
      const active = idx === current;
      p.classList.toggle("is-active", active);
      p.hidden = !active;
    });
    if (fill) fill.style.width = (current / (tabs.length - 1)) * 100 + "%";
    if (count) count.textContent = "Step " + (current + 1) + " of " + tabs.length;
    if (prev) prev.disabled = current === 0;
    if (next) {
      next.disabled = false;
      next.textContent = current === tabs.length - 1 ? "Back to step 1" : "Next step";
    }
    if (focus) tabs[current].focus();
  }

  tabs.forEach((t, idx) => {
    t.addEventListener("click", () => showStep(idx, false));
    t.addEventListener("keydown", e => {
      let target = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") target = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") target = 0;
      else if (e.key === "End") target = tabs.length - 1;
      if (target !== null) { e.preventDefault(); showStep(target, true); }
    });
  });
  if (prev) prev.addEventListener("click", () => showStep(current - 1, false));
  if (next) next.addEventListener("click", () => showStep(current === tabs.length - 1 ? 0 : current + 1, false));
  if (tabs.length) showStep(0, false);

  /* Repair estimate intake form (preview only, no network post) */
  const form = document.getElementById("estimateForm");
  const confirmPanel = document.getElementById("confirmPanel");
  if (form && confirmPanel) {
    const damageError = document.getElementById("damageError");
    const contactError = document.getElementById("contactError");
    const nameEl = document.getElementById("fName");
    const phoneEl = document.getElementById("fPhone");

    form.addEventListener("submit", e => {
      e.preventDefault();
      const damage = Array.from(form.querySelectorAll('input[name="damage"]:checked')).map(i => i.value);
      const type = (form.querySelector('input[name="repairType"]:checked') || {}).value || "Insurance";
      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim();
      const vehicle = document.getElementById("fVehicle").value.trim();
      const notes = document.getElementById("fNotes").value.trim();
      const phoneOk = phone.replace(/\D/g, "").length >= 8;

      damageError.hidden = damage.length > 0;
      const contactOk = name.length > 0 && phoneOk;
      contactError.hidden = contactOk;
      nameEl.setAttribute("aria-invalid", name ? "false" : "true");
      phoneEl.setAttribute("aria-invalid", phoneOk ? "false" : "true");

      if (!damage.length) { form.querySelector('input[name="damage"]').focus(); return; }
      if (!contactOk) { (name ? phoneEl : nameEl).focus(); return; }

      const list = document.getElementById("confirmList");
      list.textContent = "";
      const rows = [
        ["Name", name],
        ["Callback number", phone],
        ["Damage areas", damage.join(", ")],
        ["Repair type", type === "Insurance" ? "Insurance claim" : "Private repair"]
      ];
      if (vehicle) rows.push(["Vehicle", vehicle]);
      if (notes) rows.push(["Notes", notes]);
      rows.forEach(([k, v]) => {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = k;
        dd.textContent = v;
        row.append(dt, dd);
        list.append(row);
      });
      document.getElementById("confirmText").textContent = "Thanks " + name + ". Your " + (type === "Insurance" ? "insurance" : "private") + " repair details are summarised below.";
      form.hidden = true;
      confirmPanel.hidden = false;
      confirmPanel.focus();
    });

    document.getElementById("resetForm").addEventListener("click", () => {
      form.reset();
      confirmPanel.hidden = true;
      form.hidden = false;
      damageError.hidden = true;
      contactError.hidden = true;
      nameEl.removeAttribute("aria-invalid");
      phoneEl.removeAttribute("aria-invalid");
      form.querySelector('input[name="damage"]').focus();
    });
  }
})();
