# FAST-FOOD — Borne et mode Famille

Prototype React/Vite d'une borne de commande tactile. La branche de travail est `mode-famille`.

## Parcours actuel

1. Sur l'IHM standard, choisir un menu et ouvrir sa **personnalisation**.
2. Choisir la viande (bœuf ou poulet), retirer si besoin la salade, les cornichons ou le fromage, choisir **frites classiques ou potatoes rustiques**, choisir la sauce, puis **une boisson ou un dessert**.
3. La personnalisation s'affiche désormais sur **une seule page**, avec le seul bouton **Terminer**. Les choix laissés vides restent enregistrés comme manquants, séparément pour chaque exemplaire.
4. Si le panier contient au moins **un menu adulte et un menu enfant**, la borne propose **une seule fois** le mode Famille. On peut refuser sans perdre le panier.
5. En mode Famille, une remise de **15 % sur les menus** est appliquée tant que le seuil reste atteint. **Il n'y a pas de packs promotionnels** dans cette version.
6. La page « Rien oublier ! » analyse les menus choisis et n'affiche que les choix manquants de **chaque menu précis**. Elle affiche la progression et permet de compléter directement les étapes passées.
7. Le paiement est une simulation ; aucun paiement réel n'est réalisé.

## Démonstration du panier intelligent

1. Ajouter **Menu Classic** : choisir **Bœuf**, garder les ingrédients, **passer l'étape Accompagnement** puis passer la sauce ; choisir **Coca-Cola**.
2. Ajouter **Menu Enfant Burger** : compléter ses choix normalement.
3. Accepter le mode Famille et lancer **Rien oublier !**.
4. La borne affiche le **Menu Classic n°1** avec « frites ou potatoes à choisir » et « sauce à choisir ». **Elle ne redemande ni la viande ni la boisson déjà choisies.**
5. Sélectionner des potatoes : la sauce est alors proposée. La progression avance, puis atteint 100 % quand tous les menus sont complets.

Autre test : ajouter deux fois le même Menu Classic et ne passer l'étape des frites que pour le second. La vérification ne doit signaler que l'exemplaire incomplet.

Pour les nuggets, la sauce correspond au **plat nuggets**, même si l'accompagnement n'a pas encore été choisi. Pour les burgers, la sauce dépend du choix de frites ou potatoes.

Les ingrédients volontairement retirés ne sont jamais considérés comme des oublis.

## Démarrer

Installer Node.js, puis :

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:5173` sur l'ordinateur.

## Tester sur iPhone

- Connecter l'iPhone et l'ordinateur au **même réseau**.
- Exécuter `npm run dev -- --host 0.0.0.0`.
- Ouvrir dans Safari l'adresse `Network` affichée dans le terminal (par exemple `http://10.188.104.27:5173` si c'est toujours l'IP de l'ordinateur).
- Recharger la page après `git pull origin mode-famille`.

## Vérifier la compilation

```bash
npm run build
```

Les menus et les prix sont fictifs pour le projet pédagogique.

## Interface simplifiée

La page Famille dispose d'un seul bouton « Rien oublier ! » (plus de doublon « Vérifier mes menus »). La personnalisation regroupe toutes les options sur une page, sans boutons Passer/Précédent/Suivant ; seul « Terminer » est affiché. Les champs non remplis restent détectés à la vérification.

## Écrans validés de la maquette

- **Mode Famille** : écran épuré, grande remise **−15 %** au centre, un seul bouton « Rien oublier ! » ; aucun autre avantage ni check des personnalisations sur cette page.
- **Rien oublier !** : progression et **cartes séparées pour chaque menu**, avec une alerte rouge par choix manquant et des lignes vertes pour les choix déjà faits. Pour deux menus identiques, le numéro d'exemplaire permet de les distinguer.
- **Corriger un oubli** : toucher l'alerte d'un menu ouvre un écran dédié à celui-ci ; choisir les options manquantes (frites ou potatoes, sauce, viande, boisson ou dessert) et appuyer sur **Terminer** pour revenir à la checklist. La progression se recalcule automatiquement.

Les packs Famille ne sont pas présents. Les prix et les offres du prototype sont fictifs.
