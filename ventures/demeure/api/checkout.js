"use strict";
const L = require("../letters.js");
const { stripe, packMetadata } = require("../lib/stripe.js");

const PRICE_ID = process.env.STRIPE_PRICE_ID || "price_1UgpjHGvo9bULJfXMA2JVKjV";

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST seulement" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const v = L.validate(body.type, body.fields || {});
    if (!v.ok) return res.status(400).json({ error: v.errors.join(" ") });
    if (!body.accept) return res.status(400).json({ error: "Veuillez accepter les conditions." });

    const origin = `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
    const metadata = packMetadata(body.type, v.data);
    const session = await stripe("POST", "checkout/sessions", {
      mode: "payment",
      line_items: { 0: { price: PRICE_ID, quantity: 1 } },
      success_url: `${origin}/merci.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#formulaire`,
      locale: "fr-CA",
      allow_promotion_codes: "true",
      metadata,
      payment_intent_data: { metadata: { venture: "demeure", t: body.type }, statement_descriptor_suffix: "MISE DEMEURE" },
    });
    res.status(200).json({ url: session.url });
  } catch (e) {
    console.error("checkout", e.message);
    res.status(e.status || 500).json({ error: "Paiement momentanément indisponible. Réessayez dans quelques minutes." });
  }
};
