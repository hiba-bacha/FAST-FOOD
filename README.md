# FAST-FOOD — IHM Standard

Prototype React/Vite de l'interface standard d'une borne tactile de commande pour le projet d'IHM adaptative (branche `ihm-standard`).

## Fonctionnalités

- **Multilingue en direct (`FR` / `EN` / `ES`)** : changement complet de la langue depuis le bandeau supérieur à tout moment.
- **Accueil & point d'accroche QR** : bouton *Commencer ma commande* (ou *Reprendre ma commande*) et lecteur QR discret sur l'accueil (prévu pour les transitions vers les modes Habitué / Smartphone).
- **Mode de service** : choix **Sur place** ou **À emporter** après avoir cliqué sur *Commencer ma commande*, modifiable dans le panier.
- **Catalogue complet (Menus + À la carte)** :
  - **Menu Burger** (9,90 €), **Menu Salade** (9,50 €), **Menu Enfant** (5,90 €) avec personnalisation guidée (badges `* Obligatoire` / `✓ Choisi`, ingrédients retirables et bouton *← Annuler ce menu*).
  - **À la carte** : produits individuels commandables sans menu (*Burger Classic*, *Frites classiques*, *Coca-Cola*, *Eau minérale*, *Glace vanille*, *Cookie aux pépites*) avec boutons `+` / `−`.
- **Panier & upselling** : récapitulatif individuel par exemplaire (*Modifier* / *Retirer*), bouton **Annuler** dans le header, et proposition de dessert supplémentaire (*Glace vanille* / *Cookie aux pépites*).
- **Paiement & ticket dynamique** : choix entre *Carte bancaire sans contact*, *Carte bancaire avec code* et *Espèces au comptoir*, puis écran de confirmation avec numéro de commande incrémental (`F147`, `F148`, ...).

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
