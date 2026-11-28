"use strict";
const L = require("../letters.js");
const { stripe, unpackMetadata } = require("../lib/stripe.js");

module.exports = async (req, res) => {
  const id = String((req.query && req.query.session_id) || "");
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ error: "Lien invalide." });
  try {
    const s = await stripe("GET", "checkout/sessions/" + id);
    if (!s.metadata || s.metadata.venture !== "demeure") return res.status(404).json({ error: "Commande introuvable." });
    if (s.payment_status !== "paid") return res.status(402).json({ error: "Paiement non confirmé." });
    const { type, data } = unpackMetadata(s.metadata);
    const v = L.validate(type, data);
    const paragraphs = L.compose(type, v.data, new Date(s.created * 1000));
    res.setHeader("Cache-Control", "private, no-store");
    res.status(200).json({ type, title: L.TYPES[type].title, paragraphs });
  } catch (e) {
    console.error("letter", e.message);
    res.status(e.status || 500).json({ error: "Impossible de récupérer la lettre pour l'instant." });
  }
};
