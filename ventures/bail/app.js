(function () {
  "use strict";
  var S = window.SITE, L = window.LETTERS, current = null, values = {};
  var $ = function (id) { return document.getElementById(id); };
  var KV = S.id + "_values", KO = S.id + "_order";
  try { values = JSON.parse(localStorage.getItem(KV) || "{}"); } catch (e) {}
  Object.keys(L.TYPES).forEach(function (k) {
    var t = L.TYPES[k], b = document.createElement("button");
    b.type = "button"; b.className = "type"; b.dataset.type = k; b.setAttribute("aria-pressed", "false");
    var s = document.createElement("strong"); s.textContent = t.title;
    var m = document.createElement("small"); m.textContent = t.short;
    b.append(s, m); b.onclick = function () { select(k, true); };
    $("types").appendChild(b);
  });
  function select(k, scroll) {
    current = k;
    document.querySelectorAll(".type").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.type === k)); });
    var box = $("fields"); box.textContent = "";
    L.fieldsFor(k).forEach(function (f) {
      var lab = document.createElement("label"); lab.htmlFor = "f_" + f.key; lab.textContent = f.label;
      var el = document.createElement(f.multiline ? "textarea" : "input");
      el.id = "f_" + f.key; el.maxLength = f.max; if (f.multiline) el.rows = f.rows || 3;
      if (f.type === "amount") el.inputMode = "decimal";
      el.value = values[f.key] != null ? values[f.key] : (f.default || "");
      el.oninput = function () { values[f.key] = el.value; save(); render(); };
      box.append(lab, el);
    });
    $("etape2").hidden = false; render();
    if (scroll) $("etape2").scrollIntoView({ behavior: "smooth" });
    try { history.replaceState(null, "", "#" + k); } catch (e) {}
  }
  function save() { try { localStorage.setItem(KV, JSON.stringify(values)); } catch (e) {} }
  function render() {
    if (!current) return;
    var d = {};
    L.fieldsFor(current).forEach(function (f) {
      var v = (values[f.key] != null ? values[f.key] : f.default || "").trim();
      d[f.key] = v || (f.required ? "[" + f.label.split(" (")[0].toLowerCase() + "]" : "");
    });
    var pv = $("preview"); pv.textContent = "";
    L.compose(current, d).forEach(function (t, i) {
      var p = document.createElement("p");
      if (i >= 5) { p.className = "blur"; p.textContent = t.replace(/[A-Za-zÀ-ÿ0-9]/g, function () { return "abcdefghijklmnopqrstuvwxyz"[Math.random() * 26 | 0]; }); }
      else p.textContent = t;
      pv.appendChild(p);
    });
    var w = document.createElement("div"); w.className = "paywall noprint";
    var pr = document.createElement("div"); pr.className = "price"; pr.textContent = S.priceLabel + " ";
    var sm = document.createElement("small"); sm.textContent = "paiement unique"; pr.appendChild(sm);
    var l2 = document.createElement("div"); l2.textContent = "Lettre complète, prête à imprimer";
    w.append(pr, l2); pv.appendChild(w);
  }
  $("form").onsubmit = function (e) {
    e.preventDefault();
    var err = $("err"); err.textContent = "";
    var v = L.validate(current, values);
    if (!v.ok) { err.textContent = v.errors[0]; return; }
    if (!$("accept").checked) { err.textContent = "Veuillez accepter les conditions."; return; }
    try { localStorage.setItem(KO, JSON.stringify({ type: current, data: v.data, at: Date.now() })); } catch (e2) {}
    $("pay").disabled = true; $("pay").textContent = "Redirection vers le paiement sécurisé…";
    location.href = S.paymentLink;
  };
  var h = location.hash.slice(1); if (L.TYPES[h]) select(h, false);
})();
