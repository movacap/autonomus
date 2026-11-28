#!/usr/bin/env python3
"""Génère les pages guides SEO, sitemap.xml et robots.txt.

Usage : BASE_URL=https://exemple.vercel.app python3 tools/gen_guides.py
Ajouter un guide = ajouter une entrée dans GUIDES. Le contenu doit rester de
l'information juridique générale, exacte et sourcée (Code civil du Québec, LPC).
"""
import html, json, os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = os.environ.get("BASE_URL", "https://demeure-express.vercel.app").rstrip("/")

GUIDES = [
    {
        "slug": "mise-en-demeure-facture-impayee",
        "type": "facture",
        "title": "Mise en demeure pour une facture impayée au Québec : modèle et étapes",
        "desc": "Client qui ne paie pas ? Comment rédiger une mise en demeure pour une facture impayée au Québec, quel délai accorder et quoi faire ensuite.",
        "h1": "Mise en demeure pour une facture impayée",
        "sections": [
            ("Quand l'envoyer ?", "Dès que l'échéance de paiement est passée et que vos rappels courtois sont restés sans réponse. Pour un travailleur autonome ou une PME, la mise en demeure est l'étape qui précède un recours. Elle fixe clairement le montant dû, la facture concernée et le délai pour payer."),
            ("Que doit-elle contenir ?", "Vos coordonnées et celles du client, la date, le numéro et la date de la facture, le montant réclamé, un rappel bref des biens ou services fournis, un délai précis pour payer (souvent 10 jours) et la mention qu'à défaut de paiement, vous pourrez entreprendre des recours sans autre avis. Restez factuel et poli : la lettre peut être déposée devant le tribunal."),
            ("Les intérêts", "Une somme d'argent impayée porte intérêt au taux convenu au contrat, ou à défaut au taux légal, à compter de la demeure (article 1617 du Code civil du Québec). Une indemnité additionnelle peut aussi être demandée (article 1619 C.c.Q.)."),
            ("Et ensuite ?", "Si votre entreprise compte 10 employés ou moins au cours des 12 derniers mois et que la réclamation est de 15 000 $ ou moins, vous pouvez vous adresser à la Division des petites créances de la Cour du Québec. Joignez la facture, la mise en demeure et la preuve de sa réception."),
        ],
    },
    {
        "slug": "mise-en-demeure-entrepreneur-travaux",
        "type": "travaux",
        "title": "Mise en demeure à un entrepreneur : travaux mal faits ou non terminés",
        "desc": "Rénovation bâclée, chantier abandonné, acompte versé sans travaux : comment mettre en demeure un entrepreneur au Québec.",
        "h1": "Mise en demeure à un entrepreneur (travaux)",
        "sections": [
            ("Les situations courantes", "Travaux non conformes à l'entente ou aux règles de l'art, chantier abandonné, retard important, acompte versé sans que les travaux commencent. Dans tous ces cas, avant de faire corriger les travaux par quelqu'un d'autre et d'en réclamer le coût, il faut généralement mettre l'entrepreneur en demeure et lui donner l'occasion de corriger."),
            ("Ce que la lettre doit demander", "Soyez précis : la date du contrat, la nature des travaux, ce qui ne va pas (photos et dates à l'appui dans votre dossier), et ce que vous exigez — corriger ou compléter les travaux dans un délai donné, ou rembourser un montant. Le contrat d'entreprise est encadré par les articles 2098 et suivants du Code civil du Québec."),
            ("Conservez vos preuves", "Contrat, soumission, factures, échanges de textos ou courriels, photos avant et après, soumissions d'autres entrepreneurs pour corriger. Ces pièces serviront si le dossier va plus loin."),
            ("Vérifiez la licence", "Vous pouvez vérifier la licence d'un entrepreneur et l'existence d'un cautionnement auprès de la Régie du bâtiment du Québec (RBQ). Selon le cas, un recours sur le cautionnement peut être possible."),
        ],
    },
    {
        "slug": "denonciation-vice-cache-quebec",
        "type": "vice_cache",
        "title": "Dénonciation d'un vice caché au Québec : la lettre à envoyer au vendeur",
        "desc": "Vous avez découvert un vice caché dans votre maison ou votre véhicule ? La dénonciation écrite au vendeur est obligatoire. Voici comment la rédiger.",
        "h1": "Dénonciation d'un vice caché au Québec",
        "sections": [
            ("Une étape obligatoire", "L'acheteur qui constate un vice doit le dénoncer par écrit au vendeur dans un délai raisonnable depuis sa découverte (article 1739 du Code civil du Québec). Lorsque le vice apparaît graduellement, le délai court à partir du moment où l'acheteur a pu en soupçonner la gravité et l'étendue. Ne tardez pas : un retard peut compromettre votre recours."),
            ("Avant de réparer", "Sauf urgence, laissez au vendeur la possibilité de constater le vice avant d'effectuer les réparations. La lettre l'invite à venir constater la situation."),
            ("Les critères du vice caché", "De façon générale, le vice doit être caché (non apparent pour un acheteur prudent et diligent), inconnu de l'acheteur, suffisamment grave et antérieur à la vente (articles 1726 et suivants C.c.Q.). Une vente « sans garantie légale, aux risques et périls de l'acheteur » peut limiter vos recours."),
            ("Le contenu de la dénonciation", "Identification du bien et date de la vente, date de la découverte, description du problème, invitation à constater, et votre demande (réparation, diminution du prix ou montant réclamé). Joignez ou conservez les rapports d'experts et les photos."),
        ],
    },
    {
        "slug": "mise-en-demeure-remboursement",
        "type": "remboursement",
        "title": "Mise en demeure de rembourser une somme d'argent : modèle Québec",
        "desc": "Prêt non remboursé, acompte non rendu, trop-perçu : comment mettre quelqu'un en demeure de vous rembourser au Québec.",
        "h1": "Mise en demeure pour un remboursement",
        "sections": [
            ("Les cas typiques", "Un ami ou un ex qui ne rembourse pas un prêt, un commerçant qui garde un acompte après annulation, une somme payée en trop. Si vous avez des preuves (virements Interac, textos, reconnaissance de dette), la mise en demeure est la première étape formelle."),
            ("Mettre en demeure", "Le débiteur peut être constitué en demeure par une demande écrite lui accordant un délai raisonnable pour s'exécuter (articles 1594 et 1595 du Code civil du Québec). Indiquez le montant exact, la date à laquelle il est devenu dû, et le délai accordé."),
            ("Le ton", "Factuel, sans menaces ni insultes. Une lettre claire et posée a plus de chances d'aboutir et sera mieux perçue par un juge."),
            ("Et si rien ne se passe ?", "Pour une réclamation de 15 000 $ ou moins, la Division des petites créances de la Cour du Québec permet de poursuivre sans avocat."),
        ],
    },
    {
        "slug": "mise-en-demeure-salaire-impaye",
        "type": "salaire",
        "title": "Mise en demeure pour un salaire impayé au Québec",
        "desc": "Votre ancien employeur ne vous a pas payé votre dernière paie ou vos vacances ? Mise en demeure, plainte à la CNESST : vos options.",
        "h1": "Mise en demeure pour un salaire impayé",
        "sections": [
            ("Deux voies possibles", "Pour un salaire, des heures supplémentaires ou une indemnité de vacances impayés, vous pouvez déposer une plainte pécuniaire auprès de la CNESST, un recours gratuit, sous réserve des délais applicables (en général un an). Vous pouvez aussi mettre l'employeur en demeure directement : c'est souvent le moyen le plus rapide d'être payé."),
            ("Le contenu", "La période de travail, le montant réclamé et son calcul (heures, taux, paies manquantes), et un délai pour payer. Conservez vos talons de paie, horaires et échanges avec l'employeur."),
            ("Bon à savoir", "La lettre ne vous empêche pas de déposer ensuite une plainte à la CNESST ; vérifiez toutefois les délais pour ne pas perdre ce recours."),
        ],
    },
    {
        "slug": "garantie-legale-bien-defectueux",
        "type": "bien_defectueux",
        "title": "Garantie légale au Québec : mise en demeure pour un bien défectueux",
        "desc": "Électroménager, téléphone ou meuble brisé trop tôt ? La garantie légale de la Loi sur la protection du consommateur s'applique même après la garantie du fabricant.",
        "h1": "Garantie légale : bien défectueux",
        "sections": [
            ("Ce que dit la loi", "Selon la Loi sur la protection du consommateur, un bien vendu doit pouvoir servir à l'usage auquel il est normalement destiné (article 37), et ce pendant une durée raisonnable, compte tenu du prix, du contrat et des conditions d'utilisation (article 38). Cette garantie légale existe indépendamment de la garantie du fabricant et ne s'achète pas."),
            ("À qui l'envoyer ?", "Au commerçant qui vous a vendu le bien, et éventuellement au fabricant : les deux peuvent être tenus à la garantie légale."),
            ("Le contenu", "Le bien (marque, modèle), la date d'achat, le problème et la date d'apparition, ce que vous demandez (réparation, remplacement ou remboursement) et le délai accordé. Gardez la facture et les preuves du problème."),
            ("Ressources", "L'Office de la protection du consommateur publie de l'information sur la garantie légale et peut vous orienter."),
        ],
    },
]

TPL = """<!doctype html>
<html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{base}/guides/{slug}.html">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">{ld}</script></head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/">Demeure<span>Express</span></a><a href="/#{type}">Rédiger ma lettre</a></div></header>
<main class="wrap"><article class="guide">
<h1>{h1}</h1>
<p class="lead">{desc}</p>
<p><a class="btn" href="/#{type}">Rédiger ma lettre maintenant — aperçu gratuit</a></p>
{body}
<div class="note" style="margin-top:24px">Cette page fournit de l'information juridique générale et ne remplace pas l'avis d'un avocat ou d'un notaire. Vérifiez les règles applicables à votre situation.</div>
<p style="margin-top:24px"><a class="btn" href="/#{type}">Créer ma mise en demeure (14,99 $)</a></p>
</article></main>
<footer><div class="wrap"><a href="/">Accueil</a> · <a href="/conditions.html">Conditions</a></div></footer>
</body></html>
"""


def main():
    out = ROOT / "guides"
    out.mkdir(exist_ok=True)
    urls = [BASE + "/"]
    for g in GUIDES:
        e = {k: html.escape(v) for k, v in g.items() if isinstance(v, str)}
        body = "\n".join(f"<h2>{html.escape(h)}</h2>\n<p>{html.escape(p)}</p>" for h, p in g["sections"])
        ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": g["title"], "inLanguage": "fr-CA"}, ensure_ascii=False)
        (out / f"{g['slug']}.html").write_text(TPL.format(base=BASE, body=body, ld=ld, **e), encoding="utf-8")
        urls.append(f"{BASE}/guides/{g['slug']}.html")
    sm = "".join(f"<url><loc>{u}</loc></url>" for u in urls)
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /merci.html\nSitemap: {BASE}/sitemap.xml\n")
    print(f"{len(GUIDES)} guides générés")


if __name__ == "__main__":
    main()
