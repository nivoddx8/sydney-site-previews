/* The Lane Way Barbers concept preview */
(function () {
  "use strict";

  /* Content protection */
  document.addEventListener("contextmenu", function (e) {
    if (!["INPUT", "TEXTAREA", "SELECT"].includes(((e.target && e.target.tagName) || "").toUpperCase())) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) { e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["s", "u", "p"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(k))) e.preventDefault();
  });

  var form = document.getElementById("est-form");
  if (!form) return;
  var sumCut = document.getElementById("sum-cut");
  var sumAddons = document.getElementById("sum-addons");
  var sumWhen = document.getElementById("sum-when");
  var sumMode = document.getElementById("sum-mode");
  var text = document.getElementById("enquiry-text");
  var confirmBox = document.getElementById("confirm");
  var confirmText = document.getElementById("confirm-text");
  var copyBtn = document.getElementById("copy-btn");
  var callBtn = document.getElementById("call-btn");
  var refEl = document.getElementById("summary-id");

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }
  function addons() {
    return Array.prototype.map.call(form.querySelectorAll('input[name="addon"]:checked'), function (el) { return el.value; });
  }

  function update() {
    var cut = checkedValue("cut");
    var adds = addons();
    var day = document.getElementById("day").value;
    var time = document.getElementById("time").value;
    var mode = checkedValue("mode");
    sumCut.textContent = cut;
    sumAddons.textContent = adds.length ? adds.join(", ") : "None";
    sumWhen.textContent = day + ", " + time;
    sumMode.textContent = mode;

    var services = [];
    if (cut !== "No haircut") services.push(cut.toLowerCase());
    adds.forEach(function (a) { services.push(a.toLowerCase()); });
    var serviceText = services.length ? services.join(" plus ") : "a beard service";
    var msg;
    if (mode === "Walk-in") {
      msg = "Hi, I'd like to walk in for " + serviceText + " on " + day + " in the " + time.toLowerCase() + ". Could you let me know the best time to come by?";
    } else {
      msg = "Hi, I'd like to book " + serviceText + " for " + day + " in the " + time.toLowerCase() + ". Is that time available?";
    }
    text.value = msg;
    var code = (cut.slice(0, 2) + (adds.length ? "A" + adds.length : "") + day.slice(0, 2)).toUpperCase();
    refEl.textContent = "REF. LW " + code;
    if (!confirmBox.hidden && confirmBox.dataset.locked !== "1") confirmBox.hidden = true;
  }

  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  function showConfirm(message) {
    confirmText.textContent = message;
    confirmBox.hidden = false;
  }

  copyBtn.addEventListener("click", function () {
    var done = function () { showConfirm("Enquiry copied. Call (02) 4961 4141 and read it out to confirm your time."); };
    var fallback = function () {
      try { text.focus(); text.select(); document.execCommand("copy"); done(); }
      catch (err) { showConfirm("Select the enquiry text above and copy it, then call (02) 4961 4141."); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text.value).then(done, fallback);
    } else { fallback(); }
  });

  callBtn.addEventListener("click", function () {
    showConfirm("Enquiry ready: " + sumCut.textContent + (sumAddons.textContent !== "None" ? " with " + sumAddons.textContent.toLowerCase() : "") + ", " + sumWhen.textContent + ". Calling (02) 4961 4141 to confirm.");
  });

  update();

  /* Reveal on scroll */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(".section-head, .ledger, .craft-card, .estimator, .visit-grid");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }

  /* Pointer tilt on hero frame */
  var frame = document.querySelector(".hero-frame");
  if (frame && !reduce && window.matchMedia("(pointer: fine)").matches) {
    frame.addEventListener("pointermove", function (e) {
      var r = frame.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = "perspective(1200px) rotateY(" + (x * 4).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg)";
    });
    frame.addEventListener("pointerleave", function () { frame.style.transform = ""; });
  }
})();
