# FAST-FOOD — IHM Standard

Prototype React de l'interface standard d'une borne tactile de commande pour le projet d'adaptation des IHM.

## Parcours

1. **Accueil** : démarrage de la commande et changement de langue en direct (`FR` / `EN` / `ES`).
2. **Mode de service** : choix entre **Sur place** et **À emporter**.
3. **Catalogue des produits** : filtres (Tous, Adultes, Enfants, Burgers, Boissons, Desserts) avec 4 menus adultes, 2 menus enfants, burgers, boissons et desserts.
4. **Panier** : récapitulatif des articles, suggestion de dessert (`Sundae caramel` / `Cookie géant`) et calcul du total.
5. **Paiement** : choix du moyen de paiement (carte sans contact, carte avec code, espèces au comptoir).
6. **Confirmation** : validation de la commande (`F147`), estimation du temps de préparation et réinitialisation de la borne.

## Lancement

Installer Node.js, puis dans le dossier du projet :

```bash
npm install
npm run dev
```

Ouvrir ensuite `http://localhost:5173`.

## Tester sur iPhone

- Connecter l'iPhone et l'ordinateur au **même Wi-Fi**.
- Lancer `npm run dev` sur l'ordinateur.
- Sur l'iPhone, ouvrir Safari à l'adresse **Network** indiquée par Vite (ex. `http://192.168.1.20:5173`).
- Si l'accès échoue, vérifier le pare-feu et que le serveur est accessible depuis le réseau local.

## Développement

```bash
npm run build
```

Le paiement et le numéro de commande sont simulés : aucun achat réel. Interface responsive pour borne et smartphone.
