#!/usr/bin/env python3
"""Rapport quotidien des revenus Stripe par initiative (metadata.venture).

- Seules les transactions dont la charge porte metadata.venture ∈ initiatives
  sont attribuées aux initiatives autonomes ; le reste du compte est affiché à
  part (« autres activités ») et n'est jamais compté comme profit autonome.
- Dépenses : ops/expenses.json (registre manuel, aucune dépense sans accord).

Usage : python3 ops/stripe_report.py [--date AAAA-MM-JJ] [--write]
Clé : en-tête injecté par le proxy (STRIPE_SECRET_KEY facultatif sinon).
"""
import argparse, base64, datetime as dt, json, os, pathlib, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
TZ = ZoneInfo("America/Montreal")


def stripe_get(path, params):
    url = "https://api.stripe.com/v1/" + path + "?" + urllib.parse.urlencode(params, doseq=True)
    key = os.environ.get("STRIPE_SECRET_KEY", "proxy-injected")
    req = urllib.request.Request(url, headers={"Authorization": "Basic " + base64.b64encode((key + ":").encode()).decode()})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def balance_txns(start, end):
    params = {"created[gte]": int(start.timestamp()), "created[lt]": int(end.timestamp()), "limit": 100}
    while True:
        page = stripe_get("balance_transactions", params)
        yield from page["data"]
        if not page.get("has_more"):
            return
        params["starting_after"] = page["data"][-1]["id"]


_cache = {}


def _get(obj_path):
    if obj_path not in _cache:
        try:
            _cache[obj_path] = stripe_get(obj_path, {})
        except Exception:
            _cache[obj_path] = {}
    return _cache[obj_path]


def venture_of(t):
    """Retrouve metadata.venture via la charge, le PaymentIntent ou le remboursement."""
    src = t.get("source") or ""
    if src.startswith("re_"):
        src = _get("refunds/" + src).get("charge") or ""
    if not (src.startswith("ch_") or src.startswith("py_")):
        return None
    ch = _get("charges/" + src)
    v = (ch.get("metadata") or {}).get("venture")
    if not v and ch.get("payment_intent"):
        v = (_get("payment_intents/" + ch["payment_intent"]).get("metadata") or {}).get("venture")
    return v


def summarize(start, end, ventures):
    out = {}
    for t in balance_txns(start, end):
        v = venture_of(t)
        key = v if v in ventures else "_autres"
        b = out.setdefault(key, {}).setdefault(t["currency"], {"gross": 0, "fees": 0, "net": 0, "count": 0})
        b["gross"] += t["amount"]; b["fees"] += t["fee"]; b["net"] += t["net"]
        if t["type"] in ("charge", "payment"):
            b["count"] += 1
    return out


def expenses_between(start, end):
    p = ROOT / "ops" / "expenses.json"
    items = json.loads(p.read_text()) if p.exists() else []
    tot = 0
    for e in items:
        d = dt.date.fromisoformat(e["date"])
        if start.date() <= d < end.date():
            tot += int(round(e["amount_cad"] * 100))
    return tot


def money(c):
    return f"{c / 100:,.2f} $".replace(",", " ").replace(".", ",")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", help="journée rapportée (défaut : hier, heure de Montréal)")
    ap.add_argument("--write", action="store_true")
    a = ap.parse_args()
    day = dt.date.fromisoformat(a.date) if a.date else (dt.datetime.now(TZ) - dt.timedelta(days=1)).date()
    start = dt.datetime.combine(day, dt.time(), TZ); end = start + dt.timedelta(days=1)
    mstart = start.replace(day=1)
    reg = json.loads((ROOT / "ops" / "initiatives.json").read_text())
    ventures = {i["id"]: i for i in reg["initiatives"]}

    d, m = summarize(start, end, ventures), summarize(mstart, end, ventures)
    exp_d, exp_m = expenses_between(start, end), expenses_between(mstart, end)

    def net(s):  # net CAD des initiatives autonomes
        return sum(c.get("cad", {}).get("net", 0) for k, c in s.items() if k != "_autres")

    lines = [f"# Rapport du {day.isoformat()}", "", "## Initiatives autonomes (CAD)", "",
             "| Initiative | Statut | Ventes (jour) | Brut (jour) | Frais Stripe | Net (jour) | Net (mois) |", "|---|---|---|---|---|---|---|"]
    for vid, i in ventures.items():
        x = d.get(vid, {}).get("cad", {"gross": 0, "fees": 0, "net": 0, "count": 0})
        mm = m.get(vid, {}).get("cad", {"net": 0})
        lines.append(f"| {i['name']} | {i['status']} | {x['count']} | {money(x['gross'])} | {money(x['fees'])} | {money(x['net'])} | {money(mm['net'])} |")
    pd, pm = net(d) - exp_d, net(m) - exp_m
    lines += ["", f"- **Dépenses (jour / mois)** : {money(exp_d)} / {money(exp_m)}",
              f"- **Profit net autonome (jour)** : {money(pd)}", f"- **Profit net autonome (mois à date)** : {money(pm)}",
              f"- Objectif courant : {reg['goal_daily_cad']} $/jour", ""]
    o = d.get("_autres", {})
    if o:
        lines += ["## Autres activités du compte (non attribuées, information seulement)", ""]
        for cur, x in o.items():
            lines.append(f"- {cur.upper()} : {x['count']} paiements, net {money(x['net'])}")
        lines.append("")
    text = "\n".join(lines)
    print(text)
    if a.write:
        (ROOT / "reports" / f"{day.isoformat()}.md").write_text(text + "\n")
        led = ROOT / "ops" / "ledger.csv"
        rows = led.read_text().splitlines() if led.exists() else ["date,net_autonome_cad,depenses_cad,profit_cad"]
        rows = [r for r in rows if not r.startswith(day.isoformat())]
        rows.append(f"{day.isoformat()},{net(d)/100:.2f},{exp_d/100:.2f},{pd/100:.2f}")
        led.write_text("\n".join(rows) + "\n")


if __name__ == "__main__":
    main()
