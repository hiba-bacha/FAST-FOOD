# FAST-FOOD — IHM Standard

Prototype React/Vite de l'interface standard d'une borne tactile de commande pour le projet d'IHM adaptative (branche `ihm-standard`).

## Fonctionnalités

- **Multilingue en direct (`FR` / `EN` / `ES`)** : changement complet de la langue depuis le bandeau supérieur à tout moment.
- **Accueil & mode de service** : bouton *Commencer ma commande* (ou *Reprendre ma commande*), suivi du choix **Sur place** ou **À emporter** modifiable dans le panier.
- **Catalogue structuré comme un vrai fast-food** :
  - **Rayons par ordre naturel du repas** : *Menus Bœuf* (*Classic Beef*, *Double Cheese*, *Bacon BBQ*), *Menus Poulet* (*Crispy Chicken*, *Chicken Classic*, *Box Nuggets*), *Salades & Veggie* (*Menu Veggie*, *Salade Fraîcheur*), *Menus Enfants* (*Enfant Burger*, *Enfant Nuggets*) et *À la carte* (*Classic Beef*, *Double Cheese*, *Crispy Chicken*, *Burger Veggie*, *Boîte de 6 Nuggets*, *Petite Salade Fraîcheur*, *Frites*, *Potatoes*, boissons et desserts).
  - **Personnalisation guidée** : badges `* Obligatoire` / `✓ Choisi`, ingrédients retirables et bouton *← Annuler ce menu*.
- **Panier & upselling** : récapitulatif par menu avec boutons `−` / `+` pour dupliquer un menu déjà personnalisé, *Modifier* / *Retirer*, modale de confirmation sur **Annuler**, et suggestion de dessert supplémentaire (*Glace vanille* / *Cookie aux pépites*).
- **Paiement & ticket dynamique** : choix entre *Carte bancaire sans contact*, *Carte bancaire avec code* et *Espèces au comptoir*, puis ticket avec préfixe selon le mode (`CB100` par carte, `ESP100` en espèces).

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
