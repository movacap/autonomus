#!/usr/bin/env python3
"""Construit un site de lettres à partir de ventures/<id>/site.json + letters_def.js.

Usage : python3 ventures/_engine/build_site.py <id>
Produit dans ventures/<id>/ : index.html, merci.html, conditions.html, guides/*.html,
sitemap.xml, robots.txt, et copie style.css / engine.js / app.js.
Paiement : lien Stripe (site.json → payment_link), redirection vers /merci.html.
"""
import html, json, pathlib, shutil, sys

ENGINE = pathlib.Path(__file__).resolve().parent
E = html.escape


def head(c, title, desc, canonical, extra=""):
    return f"""<!doctype html>
<html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{c['base_url']}{canonical}">
<link rel="stylesheet" href="/style.css"><style>:root{{--accent:{c['color']}}}</style>{extra}</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/">{E(c['brand'][0])}<span>{E(c['brand'][1])}</span></a><a href="/#formulaire">{E(c['cta_short'])}</a></div></header>
"""


def foot(c):
    return f"""<footer><div class="wrap">{E(c['disclaimer'])} · <a href="/conditions.html">Conditions et confidentialité</a></div></footer>
"""


def build(vid):
    root = ENGINE.parent / vid
    c = json.loads((root / "site.json").read_text())
    for f in ("style.css", "engine.js", "app.js"):
        shutil.copy(ENGINE / f, root / f)
    site_js = json.dumps({"id": c["id"], "paymentLink": c["payment_link"], "priceLabel": c["price_label"]}, ensure_ascii=False)
    scripts = f'<script>window.SITE={site_js};</script><script src="/letters_def.js"></script><script src="/engine.js"></script>'

    ld = json.dumps({"@context": "https://schema.org", "@type": "Product", "name": c["product_name"], "description": c["description"],
                     "offers": {"@type": "Offer", "price": c["price"], "priceCurrency": "CAD", "availability": "https://schema.org/InStock"}}, ensure_ascii=False)
    steps = "".join(f"<li>{E(s)}</li>" for s in c["steps"])
    faq = "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in c["faq"])
    guides = "".join(f'<li><a href="/guides/{g["slug"]}.html">{E(g["h1"])}</a></li>' for g in c["guides"])
    badges = "".join(f"<span><b>✓</b> {E(b)}</span>" for b in c["badges"])
    index = head(c, c["title"], c["description"], "/", f'<script type="application/ld+json">{ld}</script>') + f"""
<main class="wrap">
  <div class="hero"><h1>{E(c['h1'])}</h1><p class="lead">{E(c['lead'])}</p>
    <a class="btn" href="#formulaire">Commencer gratuitement</a><div class="badges">{badges}</div></div>
  <section><h2>{E(c['why_title'])}</h2><p>{E(c['why'])}</p><ol class="steps">{steps}</ol></section>
  <section id="formulaire"><h2>1. Quelle lettre vous faut-il ?</h2><div class="grid" id="types"></div></section>
  <section id="etape2" hidden><h2>2. Remplissez les informations</h2>
    <div class="builder">
      <form class="card" id="form" novalidate><div id="fields"></div>
        <label class="check"><input type="checkbox" id="accept"> <span>Je comprends que {E(c['brand'][0] + c['brand'][1])} fournit un modèle de lettre et de l'information juridique générale, et non un avis juridique. J'accepte les <a href="/conditions.html" target="_blank">conditions d'utilisation</a>.</span></label>
        <div style="margin-top:18px"><button class="btn" id="pay" type="submit">Obtenir ma lettre complète — {E(c['price_label'])}</button></div>
        <div class="err" id="err" role="alert"></div></form>
      <div><div class="paper" id="preview" aria-live="polite"></div></div>
    </div></section>
  <section class="faq"><h2>Questions fréquentes</h2>{faq}</section>
  <section><h2>Guides</h2><ul>{guides}</ul></section>
</main>
""" + foot(c) + scripts + '<script src="/app.js"></script>\n</body></html>\n'
    (root / "index.html").write_text(index, encoding="utf-8")

    merci = head(c, "Votre lettre | " + c["brand"][0] + c["brand"][1], c["description"], "/merci.html", '<meta name="robots" content="noindex">') + f"""
<main class="wrap" style="padding-top:28px">
  <div class="noprint">
    <h1 id="h">Préparation de votre lettre…</h1>
    <p id="msg">Merci pour votre achat. Gardez cette page ouverte ou imprimez votre lettre dès maintenant.</p>
    <p><button class="btn" onclick="window.print()">Imprimer / Enregistrer en PDF</button> <button class="btn" style="background:#475569" id="dl">Télécharger (.doc modifiable)</button></p>
    <div class="note"><strong>Prochaines étapes :</strong> {E(c['next_steps'])}</div><p></p>
  </div>
  <div class="paper" id="letter"></div>
</main>
""" + foot(c) + scripts + f"""
<script>
(function(){{
  var id = new URLSearchParams(location.search).get("session_id") || "", paras = [], o = null;
  try {{ o = JSON.parse(localStorage.getItem({json.dumps(c['id'] + '_order')}) || "null"); }} catch (e) {{}}
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id) || !o || !LETTERS.TYPES[o.type]) {{
    document.getElementById("h").textContent = "Lettre introuvable sur cet appareil";
    document.getElementById("msg").textContent = "Ouvrez ce lien dans le navigateur où vous avez rempli le formulaire. En cas de problème, répondez à votre reçu de paiement.";
  }} else {{
    paras = LETTERS.compose(o.type, LETTERS.validate(o.type, o.data).data, new Date(o.at));
    document.getElementById("h").textContent = "Votre lettre est prête";
    var el = document.getElementById("letter");
    paras.forEach(function(t){{ var p = document.createElement("p"); p.textContent = t; el.appendChild(p); }});
  }}
  document.getElementById("dl").onclick = function(){{
    if (!paras.length) return;
    var esc = function(s){{ return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\\n/g,"<br>"); }};
    var h = '<html><head><meta charset="utf-8"></head><body style="font-family:Times New Roman;font-size:12pt">' + paras.map(function(t){{return "<p>"+esc(t)+"</p>";}}).join("") + "</body></html>";
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\\ufeff", h], {{type:"application/msword"}})); a.download = {json.dumps(c['file_name'])}; a.click();
  }};
}})();
</script>
</body></html>
"""
    (root / "merci.html").write_text(merci, encoding="utf-8")

    cond = head(c, "Conditions d'utilisation | " + c["brand"][0] + c["brand"][1], "Conditions d'utilisation et confidentialité.", "/conditions.html") + f"""
<main class="wrap"><article class="guide"><h1>Conditions d'utilisation et confidentialité</h1>
<h2>Nature du service</h2><p>Ce site est un outil d'aide à la rédaction qui génère des modèles de lettres à partir des informations que vous fournissez. Il fournit de l'information juridique générale. <strong>Il ne s'agit pas d'un avis juridique</strong> et son utilisation ne crée aucune relation avocat-client. Vous êtes seul responsable de l'exactitude des faits, du contenu de la lettre que vous envoyez, de son envoi et du respect des délais. Pour une situation complexe, consultez un avocat, un notaire ou l'organisme compétent.</p>
<h2>Prix et paiement</h2><p>Le prix affiché ({E(c['price_label'])} CA) est payable une seule fois, par carte, via Stripe. Aucune donnée de carte ne transite par nos serveurs. La lettre s'affiche immédiatement après le paiement, dans le navigateur utilisé pour remplir le formulaire.</p>
<h2>Remboursement</h2><p>En cas de problème, répondez au reçu de paiement dans les 14 jours suivant l'achat.</p>
<h2>Renseignements personnels</h2><p>Les renseignements saisis dans le formulaire restent dans votre navigateur (stockage local) et servent uniquement à composer votre lettre ; ils ne sont pas envoyés à nos serveurs. Stripe traite les données de paiement selon sa propre politique de confidentialité. Vous pouvez effacer les données locales en vidant les données du site dans votre navigateur.</p>
<h2>Limitation de responsabilité</h2><p>Dans la mesure permise par la loi, notre responsabilité est limitée au montant payé.</p>
</article></main>
""" + foot(c) + "</body></html>\n"
    (root / "conditions.html").write_text(cond, encoding="utf-8")

    (root / "guides").mkdir(exist_ok=True)
    urls = [c["base_url"] + "/"]
    for g in c["guides"]:
        body = "\n".join(f"<h2>{E(h)}</h2>\n<p>{E(p)}</p>" for h, p in g["sections"])
        gl = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": g["title"], "inLanguage": "fr-CA"}, ensure_ascii=False)
        page = head(c, g["title"], g["desc"], f"/guides/{g['slug']}.html", f'<script type="application/ld+json">{gl}</script>') + f"""
<main class="wrap"><article class="guide"><h1>{E(g['h1'])}</h1><p class="lead">{E(g['desc'])}</p>
<p><a class="btn" href="/#{g['type']}">Rédiger ma lettre — aperçu gratuit</a></p>
{body}
<div class="note" style="margin-top:24px">Cette page fournit de l'information juridique générale et ne remplace pas l'avis d'un professionnel. Vérifiez les règles applicables à votre situation.</div>
<p style="margin-top:24px"><a class="btn" href="/#{g['type']}">Créer ma lettre ({E(c['price_label'])})</a></p>
</article></main>
""" + foot(c) + "</body></html>\n"
        (root / "guides" / f"{g['slug']}.html").write_text(page, encoding="utf-8")
        urls.append(f"{c['base_url']}/guides/{g['slug']}.html")
    sm = "".join(f"<url><loc>{u}</loc></url>" for u in urls)
    (root / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    (root / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /merci.html\nSitemap: {c['base_url']}/sitemap.xml\n")
    (root / "vercel.json").write_text(json.dumps({"headers": [{"source": "/(.*)", "headers": [
        {"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"},
        {"key": "X-Frame-Options", "value": "DENY"}]}]}, indent=2) + "\n")
    print(f"{vid} : site construit ({len(c['guides'])} guides)")


if __name__ == "__main__":
    build(sys.argv[1])
