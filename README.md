# FAST-FOOD — IHM Standard

Prototype React/Vite de l'interface standard d'une borne tactile de commande pour le projet d'IHM adaptative (branche `ihm-standard`).

## Fonctionnalités

- **Multilingue en direct (`FR` / `EN` / `ES`)** : changement complet de la langue depuis le bandeau supérieur à tout moment.
- **Accueil** : bouton *Commencer ma commande* (ou *Reprendre ma commande* si un panier est déjà entamé).
- **Mode de service** : choix **Sur place** ou **À emporter** après avoir cliqué sur *Commencer ma commande*, modifiable dans le panier.
- **Catalogue complet (Menus + À la carte)** :
  - **Menu Burger** (9,90 €), **Menu Salade** (9,50 €), **Menu Enfant** (5,90 €) avec personnalisation guidée (badges `* Obligatoire` / `✓ Choisi`, ingrédients retirables et bouton *← Annuler ce menu*).
  - **À la carte** : produits individuels commandables sans menu (*Burger Classic*, *Frites classiques*, *Coca-Cola*, *Eau minérale*, *Glace vanille*, *Cookie aux pépites*) avec boutons `+` / `−`.
- **Panier & upselling** : récapitulatif individuel par exemplaire (*Modifier*, *Retirer* et boutons `−` / `+` pour dupliquer un menu déjà configuré), confirmation de sécurité sur le bouton **Annuler** du header si le panier n'est pas vide, et proposition de dessert supplémentaire (*Glace vanille* / *Cookie aux pépites*).
- **Paiement & ticket dynamique** : choix entre *Carte bancaire sans contact*, *Carte bancaire avec code* et *Espèces au comptoir*, puis écran de confirmation avec préfixe selon le mode (`CB100` par carte, `ESP100` en espèces, incrémenté ensuite).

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
