// Moteur de lettres générique : chaque site définit LETTERS_DEF avant ce script.
(function (root) {
  "use strict";
  var D = root.LETTERS_DEF;
  function fieldsFor(type) {
    var t = D.types[type]; if (!t) return null;
    var c = D.common, n = c.length;
    return c.slice(0, n - 1).concat(t.fields || []).concat([c[n - 1]]);
  }
  function clean(v, max) { return String(v == null ? "" : v).replace(/\r/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max); }
  function validate(type, input) {
    var fields = fieldsFor(type); if (!fields) return { ok: false, errors: ["Type inconnu."] };
    var data = {}, errors = [];
    fields.forEach(function (f) {
      var v = clean(input[f.key] != null ? input[f.key] : f.default, f.max);
      if (f.type === "amount" && v) {
        var x = Number(v.replace(/\s/g, "").replace(",", ".").replace(/\$/g, ""));
        if (!isFinite(x) || x < 0 || x > 1e7) errors.push("Montant invalide : " + f.label);
        else v = x.toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      if (f.required && !v) errors.push("Champ requis : " + f.label);
      data[f.key] = v;
    });
    return { ok: errors.length === 0, data: data, errors: errors };
  }
  function fill(tpl, d) { return tpl.replace(/\{(\w+)\}/g, function (_, k) { return d[k] != null && d[k] !== "" ? d[k] : "[" + k + "]"; }); }
  function todayFr(date) { return (date || new Date()).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Montreal" }); }
  function compose(type, d, date) {
    var t = D.types[type], p = [];
    p.push(d.sender_name + "\n" + d.sender_address + (d.sender_contact ? "\n" + d.sender_contact : ""));
    p.push(d.city + ", le " + todayFr(date));
    p.push((t.sendBy || D.sendBy) + "\n\n" + d.recipient_name + "\n" + d.recipient_address);
    p.push("Objet : " + fill(t.subject, d));
    p.push("Madame, Monsieur,");
    t.body.forEach(function (b) { if (b.indexOf("{facts}") < 0 || d.facts) p.push(fill(b, d)); });
    (t.closing || D.closing).forEach(function (b) { p.push(fill(b, d)); });
    p.push("\n\n____________________________\n" + d.sender_name);
    return p;
  }
  root.LETTERS = { TYPES: D.types, fieldsFor: fieldsFor, validate: validate, compose: compose };
})(window);
