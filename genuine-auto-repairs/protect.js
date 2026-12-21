(function () {
  "use strict";
  var FORM_SEL = "input, textarea, select, [contenteditable='true']";
  function inForm(t) { return t && t.closest && t.closest(FORM_SEL); }

  document.addEventListener("contextmenu", function (e) {
    if (!inForm(e.target)) e.preventDefault();
  });

  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("img, canvas, svg, picture")) e.preventDefault();
  });

  document.addEventListener("selectstart", function (e) {
    if (!inForm(e.target)) e.preventDefault();
  });

  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if (k === "f12" || e.keyCode === 123) { e.preventDefault(); return; }
    if (mod && (k === "s" || k === "u" || k === "p")) { e.preventDefault(); return; }
    if (e.ctrlKey && e.shiftKey && (k === "i" || k === "j" || k === "c")) { e.preventDefault(); return; }
    if (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c" || e.code === "KeyI" || e.code === "KeyJ" || e.code === "KeyC")) { e.preventDefault(); return; }
  }, true);
})();
