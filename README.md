# FAST-FOOD — IHM Standard

Prototype React/Vite de l'interface standard d'une borne tactile de commande pour le projet d'IHM adaptative (branche `ihm-standard`).

## Fonctionnalités

- **Multilingue en direct (`FR` / `EN` / `ES`)** : changement complet de la langue depuis le bandeau supérieur à tout moment.
- **Mode de service** : choix **Sur place** ou **À emporter** après avoir cliqué sur *Commencer ma commande*, modifiable dans le panier.
- **Catalogue et personnalisation par menu** :
  - **Menu Burger** (9,90 €) : choix de viande, ingrédients à retirer (`Salade`, `Cornichons`, `Fromage`), accompagnement, sauce et boisson ou dessert.
  - **Menu Salade** (9,50 €) : choix de protéine, ingrédients à retirer (`Salade`, `Tomates`, `Concombre`, `Maïs`), vinaigrette/César et boisson ou dessert.
  - **Menu Enfant** (5,90 €) : `Mini-burger` (avec ingrédients retirables) ou `Nuggets`, accompagnement, sauce adaptée et boisson ou dessert.
- **Panier & proposition de dessert** : récapitulatif individuel par exemplaire avec boutons *Modifier* / *Retirer*, et proposition de dessert supplémentaire (`Glace vanille` ou `Cookie aux pépites`).
- **Paiement** : choix entre *Carte bancaire sans contact*, *Carte bancaire avec code* et *Espèces au comptoir*, puis écran de confirmation (`Commande n° F147`).

## Lancement

```bash
npm install
npm run dev
```

Ouvrir ensuite `http://localhost:5173`.

## Développement

```bash
npm run build
```

Les menus, prix et paiements sont simulés : aucun achat réel. Interface responsive pour borne tactile et smartphone.
