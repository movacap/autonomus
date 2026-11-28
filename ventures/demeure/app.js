(function () {
  "use strict";
  var L = window.LETTERS, current = null, values = {};
  var PAYMENT_LINK = "https://buy.stripe.com/dRmbJ14W4cLS7xE5zU83C00";
  var $ = function (id) { return document.getElementById(id); };
  try { values = JSON.parse(localStorage.getItem("de_values") || "{}"); } catch (e) {}

  var typesEl = $("types");
  Object.keys(L.TYPES).forEach(function (k) {
    var t = L.TYPES[k], b = document.createElement("button");
    b.type = "button"; b.className = "type"; b.dataset.type = k; b.setAttribute("aria-pressed", "false");
    var s = document.createElement("strong"); s.textContent = t.title;
    var m = document.createElement("small"); m.textContent = t.short;
    b.append(s, m);
    b.onclick = function () { select(k, true); };
    typesEl.appendChild(b);
  });

  function select(k, scroll) {
    current = k;
    document.querySelectorAll(".type").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.type === k)); });
    var box = $("fields"); box.textContent = "";
    L.fieldsFor(k).forEach(function (f) {
      var lab = document.createElement("label"); lab.htmlFor = "f_" + f.key; lab.textContent = f.label + (f.required ? "" : "");
      var el = document.createElement(f.multiline ? "textarea" : "input");
      el.id = "f_" + f.key; el.name = f.key; el.maxLength = f.max;
      if (f.multiline) el.rows = f.rows || 3;
      if (f.type === "amount" || f.type === "int") el.inputMode = "decimal";
      el.value = values[f.key] != null ? values[f.key] : (f.default || "");
      el.oninput = function () { values[f.key] = el.value; save(); render(); };
      box.append(lab, el);
    });
    $("etape2").hidden = false;
    render();
    if (scroll) $("etape2").scrollIntoView({ behavior: "smooth" });
    try { history.replaceState(null, "", "#" + k); } catch (e) {}
  }

  function save() { try { localStorage.setItem("de_values", JSON.stringify(values)); } catch (e) {} }

  function render() {
    if (!current) return;
    var d = {};
    L.fieldsFor(current).forEach(function (f) {
      var v = (values[f.key] != null ? values[f.key] : f.default || "").trim();
      d[f.key] = v || "[" + f.label.split(" (")[0].toLowerCase() + "]";
    });
    var paras = L.compose(current, d), pv = $("preview");
    pv.textContent = "";
    paras.forEach(function (t, i) {
      var p = document.createElement("p");
      // Au-delà de l'objet : texte brouillé (le texte complet est livré après paiement).
      if (i >= 5) { p.className = "blur"; p.textContent = t.replace(/[A-Za-zÀ-ÿ0-9]/g, function () { return "abcdefghijklmnopqrstuvwxyz"[Math.random() * 26 | 0]; }); }
      else p.textContent = t;
      pv.appendChild(p);
    });
    var wall = document.createElement("div"); wall.className = "paywall noprint";
    wall.innerHTML = '<div class="price">14,99 $ <small>paiement unique</small></div><div>Lettre complète, prête à imprimer</div>';
    pv.appendChild(wall);
  }

  $("form").onsubmit = function (e) {
    e.preventDefault();
    var err = $("err"); err.textContent = "";
    var v = L.validate(current, values);
    if (!v.ok) { err.textContent = v.errors[0]; return; }
    if (!$("accept").checked) { err.textContent = "Veuillez accepter les conditions."; return; }
    var btn = $("pay"); btn.disabled = true; btn.textContent = "Redirection vers le paiement…";
    // Commande conservée dans ce navigateur : la page de confirmation reconstitue la lettre.
    try { localStorage.setItem("de_order", JSON.stringify({ type: current, data: v.data, at: Date.now() })); } catch (e2) {}
    fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: current, fields: values, accept: true }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, s: r.status, j: j }; }); })
      .then(function (x) {
        if (x.ok && x.j.url) location.href = x.j.url;
        else if (x.s === 400) throw new Error(x.j.error || "Erreur");
        else location.href = PAYMENT_LINK; // paiement via lien Stripe
      })
      .catch(function (ex) {
        if (ex && ex.message && ex.message !== "Failed to fetch") { err.textContent = ex.message; btn.disabled = false; btn.textContent = "Obtenir ma lettre complète — 14,99 $"; }
        else location.href = PAYMENT_LINK;
      });
  };

  var h = location.hash.slice(1);
  if (L.TYPES[h]) select(h, false);
})();
