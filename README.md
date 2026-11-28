# autonomus — portefeuille de micro-entreprises autonomes

Objectif : générer des revenus réels et légitimes sur Stripe, entièrement automatisés, sans dépense non autorisée.

| Dossier | Rôle |
|---|---|
| `ventures/demeure/` | **Demeure Express** : générateur de mises en demeure (Québec), 14,99 $. Site statique + 2 fonctions Vercel (`/api/checkout`, `/api/letter`), sans base de données : les champs de la lettre voyagent dans les métadonnées de la session Stripe Checkout. |
| `ventures/_engine/` | Moteur commun : `build_site.py` génère un site de lettres complet (accueil, aperçu, paiement par lien Stripe, page de livraison, guides SEO, sitemap). |
| `ventures/bail/` | **Bail Express** (https://bail-express-nine.vercel.app) : lettres de locataires, 6,99 $. |
| `ventures/resilier/` | **Résilier Facile** (https://resilier-facile-delta.vercel.app) : lettres de résiliation, 4,99 $. |
| `ops/stripe_report.py` | Rapport quotidien : revenus par initiative (`metadata.venture`), frais, dépenses, profit. |
| `ops/initiatives.json` | Registre des initiatives, règles d'abandon et de croissance. |
| `ops/expenses.json` | Registre des dépenses (vide : aucune dépense autorisée à ce jour). |
| `ops/AGENT.md` | Playbook suivi par l'agent quotidien autonome. |
| `ops/opportunities.md` | Pipeline des idées suivantes. |
| `reports/` | Rapports quotidiens. |

## Déploiement de Demeure Express
- Vercel, équipe YooGrow, projet `demeure-express`, racine `ventures/demeure`.
- Variable requise : `STRIPE_SECRET_KEY` (clé restreinte : Checkout Sessions en écriture suffit).
- Guides SEO : `BASE_URL=https://… python3 ventures/demeure/tools/gen_guides.py`.
