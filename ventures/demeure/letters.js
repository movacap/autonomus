// Modèles de mises en demeure (Québec). Partagé entre le navigateur (aperçu)
// et les fonctions serveur (lettre complète après paiement).
// Information juridique générale — ne constitue pas un avis juridique.
(function (root) {
  "use strict";

  var COMMON = [
    { key: "sender_name", label: "Votre nom complet", max: 120, required: true },
    { key: "sender_address", label: "Votre adresse complète", max: 250, required: true, multiline: true },
    { key: "sender_contact", label: "Votre téléphone ou courriel (facultatif)", max: 120 },
    { key: "recipient_name", label: "Nom du destinataire (personne ou entreprise)", max: 150, required: true },
    { key: "recipient_address", label: "Adresse du destinataire", max: 250, required: true, multiline: true },
    { key: "city", label: "Ville où vous signez", max: 80, required: true },
    { key: "amount", label: "Montant réclamé ($)", max: 20, required: true, type: "amount" },
    { key: "delay", label: "Délai accordé (jours)", max: 3, required: true, type: "int", default: "10" },
    { key: "facts", label: "Décrivez les faits (dates, ce qui a été convenu, ce qui ne l'a pas été)", max: 1800, required: true, multiline: true, rows: 7 }
  ];

  function extra(key, label, max, opts) {
    var f = { key: key, label: label, max: max, required: true };
    for (var k in opts || {}) f[k] = opts[k];
    return f;
  }

  var TYPES = {
    remboursement: {
      title: "Remboursement d'une somme d'argent",
      short: "Prêt non remboursé, trop-perçu, achat annulé, acompte non rendu…",
      fields: [extra("origin_date", "Date à laquelle la somme est devenue due", 40)],
      subject: "MISE EN DEMEURE — Remboursement d'une somme de {amount} $",
      body: [
        "Par la présente, je vous mets formellement en demeure de me rembourser la somme de {amount} $, laquelle m'est due depuis le {origin_date}.",
        "Les faits sont les suivants :",
        "{facts}",
        "Malgré mes démarches, cette somme demeure impayée à ce jour. Conformément aux articles 1590 et 1594 et suivants du Code civil du Québec, vous êtes tenu(e) d'exécuter votre obligation."
      ]
    },
    facture: {
      title: "Facture impayée (travailleur autonome, PME)",
      short: "Un client ne paie pas une facture pour des biens ou services rendus.",
      fields: [
        extra("invoice_no", "Numéro de la facture", 40),
        extra("invoice_date", "Date de la facture", 40)
      ],
      subject: "MISE EN DEMEURE — Facture no {invoice_no} impayée ({amount} $)",
      body: [
        "Par la présente, je vous mets formellement en demeure de payer la somme de {amount} $, correspondant à la facture no {invoice_no} datée du {invoice_date}, pour des biens ou services qui vous ont été fournis.",
        "Les faits sont les suivants :",
        "{facts}",
        "Cette facture demeure impayée malgré l'échéance. Les intérêts au taux légal, ou au taux convenu le cas échéant, continuent de courir sur cette somme."
      ]
    },
    travaux: {
      title: "Travaux mal faits ou non terminés (entrepreneur)",
      short: "Rénovation non conforme, chantier abandonné, acompte versé sans travaux.",
      fields: [
        extra("contract_date", "Date du contrat ou de l'entente", 40),
        extra("work_desc", "Nature des travaux (ex. réfection de la toiture)", 200)
      ],
      subject: "MISE EN DEMEURE — Travaux de {work_desc}",
      body: [
        "Le {contract_date}, nous avons convenu que vous exécuteriez les travaux suivants : {work_desc}.",
        "Les faits sont les suivants :",
        "{facts}",
        "Vous n'avez pas exécuté vos obligations conformément à notre entente et aux règles de l'art, contrairement aux articles 2099 et suivants du Code civil du Québec.",
        "Je vous mets donc formellement en demeure, à votre choix et à vos frais, de corriger ou de compléter les travaux de façon conforme, ou de me rembourser la somme de {amount} $."
      ]
    },
    vice_cache: {
      title: "Vice caché (maison, véhicule, bien acheté)",
      short: "Dénonciation écrite d'un vice découvert après l'achat (obligatoire).",
      fields: [
        extra("item", "Bien acheté (ex. immeuble situé au …, véhicule Honda 2019)", 200),
        extra("sale_date", "Date de la vente", 40),
        extra("discovery_date", "Date de découverte du problème", 40)
      ],
      subject: "DÉNONCIATION DE VICE CACHÉ ET MISE EN DEMEURE — {item}",
      body: [
        "Le {sale_date}, vous m'avez vendu le bien suivant : {item}.",
        "Le {discovery_date}, j'ai découvert un vice qui n'était pas apparent au moment de la vente et dont je n'avais pas connaissance. Les faits sont les suivants :",
        "{facts}",
        "Par la présente, je vous dénonce ce vice par écrit, conformément à l'article 1739 du Code civil du Québec, et je vous invite à venir constater la situation.",
        "En vertu de la garantie de qualité prévue aux articles 1726 et suivants du Code civil du Québec, je vous mets en demeure de me verser la somme de {amount} $ pour réparer ce vice, ou de me faire une proposition de règlement équivalente."
      ]
    },
    salaire: {
      title: "Salaire ou paie de vacances impayés",
      short: "Un ancien employeur ne vous a pas versé votre dû.",
      fields: [extra("period", "Période de travail concernée", 100)],
      subject: "MISE EN DEMEURE — Sommes dues à titre de salaire ({amount} $)",
      body: [
        "J'ai travaillé pour vous durant la période suivante : {period}.",
        "Les faits sont les suivants :",
        "{facts}",
        "À ce jour, la somme de {amount} $ ne m'a pas été versée. Par la présente, je vous mets formellement en demeure de me payer cette somme."
      ]
    },
    bien_defectueux: {
      title: "Bien défectueux — garantie légale (consommateur)",
      short: "Un commerçant refuse de réparer, remplacer ou rembourser un bien qui a brisé trop tôt.",
      fields: [
        extra("item", "Bien acheté (marque, modèle)", 200),
        extra("sale_date", "Date de l'achat", 40)
      ],
      subject: "MISE EN DEMEURE — Garantie légale : {item}",
      body: [
        "Le {sale_date}, j'ai acheté chez vous le bien suivant : {item}.",
        "Les faits sont les suivants :",
        "{facts}",
        "En vertu des articles 37 et 38 de la Loi sur la protection du consommateur, un bien doit pouvoir servir à l'usage auquel il est normalement destiné, et ce, pendant une durée raisonnable. Cette garantie légale s'applique indépendamment de toute garantie du fabricant.",
        "Je vous mets donc formellement en demeure de réparer ou de remplacer ce bien sans frais, ou de me rembourser la somme de {amount} $."
      ]
    }
  };

  function fieldsFor(type) {
    var t = TYPES[type];
    if (!t) return null;
    // Champs propres au type insérés avant "facts".
    var out = COMMON.slice(0, COMMON.length - 1).concat(t.fields).concat([COMMON[COMMON.length - 1]]);
    return out;
  }

  function clean(v, max) {
    return String(v == null ? "" : v).replace(/\r/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  }

  // Valide et normalise. Retourne { ok, data, errors }.
  function validate(type, input) {
    var fields = fieldsFor(type);
    if (!fields) return { ok: false, errors: ["Type de lettre inconnu."] };
    var data = {}, errors = [];
    fields.forEach(function (f) {
      var v = clean(input[f.key] != null ? input[f.key] : f.default, f.max);
      if (f.type === "amount" && v) {
        var n = Number(v.replace(/\s/g, "").replace(",", ".").replace(/\$/g, ""));
        if (!isFinite(n) || n <= 0 || n > 1e7) errors.push("Montant invalide.");
        else v = n.toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      if (f.type === "int" && v) {
        var d = parseInt(v, 10);
        if (!(d >= 1 && d <= 90)) errors.push("Le délai doit être entre 1 et 90 jours.");
        else v = String(d);
      }
      if (f.required && !v) errors.push("Champ requis : " + f.label);
      data[f.key] = v;
    });
    return { ok: errors.length === 0, data: data, errors: errors };
  }

  function fill(tpl, d) {
    return tpl.replace(/\{(\w+)\}/g, function (_, k) { return d[k] != null && d[k] !== "" ? d[k] : "[" + k + "]"; });
  }

  function todayFr(date) {
    return (date || new Date()).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Montreal" });
  }

  // Compose la lettre complète sous forme de paragraphes (texte brut).
  function compose(type, d, date) {
    var t = TYPES[type];
    var p = [];
    p.push(d.sender_name + "\n" + d.sender_address + (d.sender_contact ? "\n" + d.sender_contact : ""));
    p.push(d.city + ", le " + todayFr(date));
    p.push("PAR COURRIER RECOMMANDÉ OU PAR HUISSIER\n\n" + d.recipient_name + "\n" + d.recipient_address);
    p.push("Objet : " + fill(t.subject, d));
    p.push("Madame, Monsieur,");
    t.body.forEach(function (b) { p.push(fill(b, d)); });
    p.push("En conséquence, je vous mets en demeure de vous exécuter dans un délai de " + d.delay + " jours suivant la réception de la présente.");
    p.push("À défaut de quoi, je pourrai, sans autre avis ni délai, entreprendre les recours prévus par la loi, notamment devant la Division des petites créances de la Cour du Québec, afin de réclamer la somme due, avec les intérêts au taux légal et l'indemnité additionnelle prévue à l'article 1619 du Code civil du Québec, ainsi que les frais de justice.");
    p.push("Veuillez agir en conséquence.");
    p.push("\n\n____________________________\n" + d.sender_name);
    return p;
  }

  var api = { TYPES: TYPES, fieldsFor: fieldsFor, validate: validate, compose: compose };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LETTERS = api;
})(typeof window !== "undefined" ? window : this);
