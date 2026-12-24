/* Fennell Automotive Services concept preview */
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

  var list = document.getElementById("svc-list");
  if (!list) return;

  var SERVICES = [
    { code: "S.01", name: "Logbook servicing", items: [
      "Engine oil and filter replacement to the manufacturer schedule",
      "Air and cabin filter inspection or replacement",
      "Brake, tyre and fluid level checks",
      "Battery and charging system check",
      "Service record updated in the logbook"
    ]},
    { code: "S.02", name: "NSW eSafety check (Pink Slip)", items: [
      "Brakes, tyres and wheels inspected",
      "Steering and suspension components checked",
      "Lights, horn and windscreen checked",
      "Seatbelts and body condition checked",
      "eSafety result recorded for registration renewal"
    ]},
    { code: "S.03", name: "Brake and clutch repairs", items: [
      "Brake pad and disc wear measured",
      "Brake fluid condition and leaks checked",
      "Handbrake operation checked",
      "Clutch pedal feel, slip and engagement assessed",
      "Repair recommendation explained before work starts"
    ]},
    { code: "S.04", name: "Suspension and steering", items: [
      "Shock absorbers and struts inspected for leaks and wear",
      "Bushes, ball joints and linkages checked",
      "Steering play and alignment symptoms assessed",
      "Uneven tyre wear inspected",
      "Road test to confirm handling"
    ]},
    { code: "S.05", name: "Engine diagnostics", items: [
      "Fault codes read from the vehicle computer",
      "Warning lights and symptoms discussed",
      "Sensors and related components tested",
      "Likely cause identified",
      "Repair options explained"
    ]},
    { code: "S.06", name: "Routine maintenance", items: [
      "Oil, coolant and fluid top ups or changes",
      "Belts, hoses and filters inspected",
      "Lights, wipers and battery checked",
      "Tyre pressures and condition checked",
      "General safety inspection"
    ]}
  ];

  var CLASS_NOTES = {
    passenger: "Passenger vehicle: cars, SUVs and utes.",
    commercial: "Light commercial van: checks account for heavier loads and higher kilometres where relevant."
  };

  SERVICES.forEach(function (s, i) {
    var label = document.createElement("label");
    label.className = "svc";
    var input = document.createElement("input");
    input.type = "radio";
    input.name = "service";
    input.value = String(i);
    if (i === 0) input.checked = true;
    var box = document.createElement("span");
    box.className = "svc-box";
    var code = document.createElement("span"); code.className = "svc-code"; code.textContent = s.code;
    var name = document.createElement("span"); name.className = "svc-name"; name.textContent = s.name;
    var dot = document.createElement("span"); dot.className = "svc-dot"; dot.setAttribute("aria-hidden", "true");
    box.appendChild(code); box.appendChild(name); box.appendChild(dot);
    label.appendChild(input); label.appendChild(box);
    list.appendChild(label);
  });

  var outCode = document.getElementById("out-code");
  var outTitle = document.getElementById("out-title");
  var outSub = document.getElementById("out-sub");
  var checklist = document.getElementById("checklist");
  var outNote = document.getElementById("out-note");

  function current() {
    var s = document.querySelector('input[name="service"]:checked');
    var c = document.querySelector('input[name="vclass"]:checked');
    var idx = s ? parseInt(s.value, 10) : 0;
    var cls = c ? c.value : "passenger";
    return { svc: SERVICES[idx], cls: cls, clsName: cls === "commercial" ? "Light commercial van" : "Passenger vehicle" };
  }

  function render() {
    var cur = current();
    outCode.textContent = cur.svc.code + " / " + (cur.cls === "commercial" ? "LCV" : "PV");
    outTitle.textContent = cur.svc.name;
    outSub.textContent = cur.clsName;
    checklist.innerHTML = "";
    cur.svc.items.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      checklist.appendChild(li);
    });
    outNote.textContent = CLASS_NOTES[cur.cls] + " Checklist items are a general guide. The workshop confirms the exact scope for your vehicle.";
  }

  document.addEventListener("change", function (e) {
    if (e.target && (e.target.name === "service" || e.target.name === "vclass")) render();
  });
  render();

  var form = document.getElementById("quote-form");
  var err = document.getElementById("q-error");
  var confirmBox = document.getElementById("quote-confirm");
  var qcText = document.getElementById("qc-text");
  var qcList = document.getElementById("qc-list");
  var qcRef = document.getElementById("qc-ref");
  var resetBtn = document.getElementById("qc-reset");

  function addRow(label, value) {
    var row = document.createElement("div");
    var dt = document.createElement("dt"); dt.textContent = label;
    var dd = document.createElement("dd"); dd.textContent = value;
    row.appendChild(dt); row.appendChild(dd);
    qcList.appendChild(row);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("q-name").value.trim();
    var phone = document.getElementById("q-phone").value.trim();
    var vehicle = document.getElementById("q-vehicle").value.trim();
    var notes = document.getElementById("q-notes").value.trim();
    if (!name || !phone) {
      err.hidden = false;
      (name ? document.getElementById("q-phone") : document.getElementById("q-name")).focus();
      return;
    }
    err.hidden = true;
    var cur = current();
    qcText.textContent = "Thanks " + name + ", your quote request is ready for Fennell Automotive Services.";
    qcList.innerHTML = "";
    addRow("Service", cur.svc.name);
    addRow("Vehicle class", cur.clsName);
    if (vehicle) addRow("Vehicle", vehicle);
    addRow("Phone", phone);
    if (notes) addRow("Notes", notes);
    qcRef.textContent = "REF. FA " + cur.svc.code.replace(".", "") + (cur.cls === "commercial" ? "L" : "P");
    form.hidden = true;
    confirmBox.hidden = false;
    confirmBox.focus();
  });

  resetBtn.addEventListener("click", function () {
    confirmBox.hidden = true;
    form.hidden = false;
    form.reset();
    render();
    document.getElementById("q-name").focus();
  });
})();
