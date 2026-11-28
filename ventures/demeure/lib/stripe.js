// Mini-client Stripe sans dépendance (fetch natif, Node 18+).
"use strict";
const API = "https://api.stripe.com/v1/";

function encode(obj, prefix, out) {
  out = out || [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") encode(v, key, out);
    else out.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(v)));
  }
  return out;
}

async function stripe(method, path, params) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw Object.assign(new Error("STRIPE_SECRET_KEY manquant"), { status: 503 });
  const body = params ? encode(params).join("&") : undefined;
  const url = API + path + (method === "GET" && body ? "?" + body : "");
  const res = await fetch(url, {
    method,
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : body,
  });
  const json = await res.json();
  if (!res.ok) throw Object.assign(new Error(json.error && json.error.message || "Erreur Stripe"), { status: 502 });
  return json;
}

// Métadonnées Stripe : clés ≤ 40 car., valeurs ≤ 500 car., 50 clés max.
function packMetadata(type, data) {
  const m = { venture: "demeure", t: type };
  for (const [k, v] of Object.entries(data)) {
    if (!v) continue;
    for (let i = 0; i * 490 < v.length; i++) m[`${k}~${i}`] = v.slice(i * 490, (i + 1) * 490);
  }
  return m;
}

function unpackMetadata(m) {
  const data = {};
  const keys = Object.keys(m).filter((k) => k.includes("~")).sort((a, b) => {
    const [ka, ia] = a.split("~"), [kb, ib] = b.split("~");
    return ka === kb ? Number(ia) - Number(ib) : ka < kb ? -1 : 1;
  });
  for (const k of keys) {
    const base = k.split("~")[0];
    data[base] = (data[base] || "") + m[k];
  }
  return { type: m.t, data };
}

module.exports = { stripe, packMetadata, unpackMetadata };
