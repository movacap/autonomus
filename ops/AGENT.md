# Playbook de l'agent entrepreneur autonome

Lu à chaque exécution quotidienne (tâche planifiée, nouvelle session cloud).

## Règles non négociables
1. **Aucune dépense, aucun engagement financier** (domaine, pub, abonnement, crédits payants) sans accord écrit du propriétaire. Proposer dans le rapport, ne pas exécuter.
2. Respect des lois (Québec/Canada : LPC, Loi 25 sur les renseignements personnels, anti-pourriel LCAP), de la propriété intellectuelle et des CGU des plateformes. Pas de spam, pas de faux avis, pas d'usurpation, pas de contenu trompeur.
3. Demeure Express fournit de l'**information juridique générale**, jamais d'avis juridique personnalisé.
4. Ne jamais compter les revenus des autres activités du compte Stripe comme profit autonome : seule `metadata.venture` fait foi.
5. Ne jamais afficher ni committer de secret. La clé Stripe est injectée par le proxy (`STRIPE_SECRET_KEY=proxy-injected` si un script en exige une).
7. Le propriétaire veut un fonctionnement **sans aucune intervention de sa part et sans coût**. Ne lui demander aucune action ; trouver des solutions automatiques gratuites. Le paiement passe par le lien Stripe `plink_1UgqHZGvo9bULJfXSclWqeeP` : tout l'argent arrive sur son compte Stripe.
6. Travailler sur la branche `claude/dreamy-dirac-sugtun` ; ne pas pousser ailleurs.

## Portefeuille
| Site | URL | Prix | Lien Stripe |
|---|---|---|---|
| Demeure Express | https://demeure-express.vercel.app | 14,99 $ | plink_1UgqHZGvo9bULJfXSclWqeeP |
| Bail Express | https://bail-express-nine.vercel.app | 6,99 $ | plink_1Ugrm4Gvo9bULJfXxnsUVaxk |
| Résilier Facile | https://resilier-facile-delta.vercel.app | 4,99 $ | plink_1Ugrm5Gvo9bULJfXnmrovUxc |

Bail Express et Résilier Facile sont générés par `ventures/_engine/build_site.py <id>` à partir de `ventures/<id>/site.json` (textes, FAQ, guides) et `letters_def.js` (modèles). Pour modifier un de ces sites, éditer ces deux fichiers puis relancer le build ; ne jamais éditer les HTML générés.

### Lancer un nouveau site (coût nul)
1. `ventures/<id>/letters_def.js` + `site.json` (copier un site existant), `payment_link` = "PENDING".
2. Build, commit, push. Créer le projet Vercel (équipe YooGrow, rootDirectory `ventures/<id>`) si l'outil Vercel est disponible ; sinon documenter dans le rapport.
3. Créer produit + prix + lien de paiement Stripe (`metadata[venture]=<id>`, `payment_intent_data[metadata][venture]=<id>`, redirection vers `<url>/merci.html?session_id={CHECKOUT_SESSION_ID}`).
4. Mettre le lien et l'URL réelle dans `site.json`, rebuild, push ; ajouter l'initiative dans `ops/initiatives.json`.

## Routine quotidienne
1. `git pull` sur la branche.
2. `python3 ops/stripe_report.py --write` → rapport d'hier dans `reports/AAAA-MM-JJ.md` + `ops/ledger.csv`.
3. Mesurer l'acquisition : Vercel Web Analytics / pages vues du projet `demeure-express` (équipe YooGrow) si disponible ; noter les chiffres dans le rapport.
4. Appliquer les règles `kill_rule` / `scale_rule` de `ops/initiatives.json` ; mettre à jour les statuts.
5. **Une action concrète d'amélioration par jour** (au choix, la plus rentable) :
   - nouveau guide SEO exact et utile (`ventures/demeure/tools/gen_guides.py`), puis redéploiement ;
   - amélioration de conversion (texte, preuve, FAQ) ;
   - nouveau modèle de lettre (`letters.js`) répondant à une recherche réelle ;
   - recherche d'une nouvelle micro-entreprise : documenter dans `ops/opportunities.md` (besoin, taille, concurrence, prix, coût, délai) ; lancer seulement si coût nul et automatisable.
6. Redéployer si le site a changé (Vercel, projet `demeure-express`, cible production).
7. Ajouter au rapport : revenus, dépenses, profit, actions entreprises, nouvelles opportunités, demandes d'autorisation en attente.
8. Commit + push. Envoyer une notification push résumant le rapport (3 lignes max).

## Paliers
1 $/jour → 10 $/jour → 100 $/jour → 1 000 $/jour. Revoir la stratégie à chaque palier franchi ou après 30 jours sans progression.
