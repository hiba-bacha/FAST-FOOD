# FAST-FOOD — Mode Famille

Prototype React d'une borne tactile de commande pour le projet d'adaptation des IHM.

## Parcours

1. Accueil et catalogue standard : choisir les menus adultes et enfants.
2. À partir d'au moins **un menu adulte et un menu enfant**, une proposition facultative apparaît une seule fois.
3. **Accepter** : ouvrir un Espace Famille distinct, avec **15 % sur les menus** et des packs à prix réduit (desserts **8 € → 6 €**, boissons **7 € → 5 €**).
4. **Refuser** : garder le panier et poursuivre en mode standard sans nouvelle relance.
5. Panier, récapitulatif, paiement simulé et confirmation.

Les packs sont ajoutés **uniquement par action du client**. Si le panier ne contient plus de menu adulte + enfant, les prix et remises se recalculent. Il s'agit de tarifs fictifs utilisés dans le prototype.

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

## Panier intelligent « Rien oublier ! »

Après le panier en **mode Famille**, la borne ouvre un écran de vérification avant le paiement :

- Boisson incluse à choisir pour chaque menu
- Accompagnement inclus à choisir (frites, salade ou compote selon le menu)
- Sauce du menu : ketchup/mayonnaise pour les frites, barbecue/ketchup pour les nuggets ; le choix « Sans sauce » est possible
- Une carte adaptée à chaque choix non rempli, même pour plusieurs exemplaires du même menu
- Une barre de progression qui atteint **100 %** lorsque tous les choix inclus ont été vérifiés
- Les offres de packs de boissons/desserts apparaissent ensuite comme **options facultatives**, jamais comme « oublis »

Pour la démonstration, les boissons/accompagnements/sauces font partie des choix à confirmer dans chacun des menus fictifs. L'utilisateur ne peut passer au paiement qu'après les avoir complétés. En mode standard, le parcours de paiement initial reste disponible.

### Test rapide de la fonction

1. Ajouter un « Menu Classic » + un « Menu Enfant Nuggets ».
2. Accepter le mode Famille et ouvrir le panier.
3. Choisir « Vérifier ma commande » : la checklist présente des choix propres à chaque menu, dont la sauce des frites du Classic et la sauce des nuggets du menu enfant.
4. Compléter les champs : le nombre d'éléments à vérifier baisse et la progression avance.
5. À 100 %, continuer vers le paiement, avec ou sans les packs facultatifs.

## Suggestions adaptées au contenu des menus

Après la checklist « Rien oublier ! », la borne compare les **éléments déjà inclus** dans les menus avec les packs achetés :

- Menus avec **boissons incluses** et sans dessert : suggérer seulement le **pack desserts** à 6 € (facultatif).
- Menus avec **desserts inclus** et sans boisson : suggérer seulement le **pack boissons** à 5 € (facultatif).
- Menus comprenant déjà les deux, ou pack correspondant déjà ajouté : ne pas répéter l'offre.
- Les options obligatoires de chaque menu sont vérifiées séparément. La sauce des frites n'est demandée que si les frites ont été choisies ; la sauce des nuggets reste attachée aux nuggets.

**Tester l'adaptation :**
1. « Menu Classic » + « Menu Enfant Nuggets » : boissons incluses → pack desserts proposé après vérification.
2. « Menu Gourmand » + « Menu Enfant Douceur » : desserts inclus, pas de boissons → pack boissons proposé après vérification.
3. « Menu Classic » + « Menu Enfant Douceur » : boissons et desserts déjà couverts → pas d'offre supplémentaire.
4. Si vous ajoutez le pack suggéré sur la page Famille, il n'est plus reproposé à la vérification.

Les deux menus « Gourmand » et « Enfant Douceur » sont des produits fictifs destinés à illustrer l'adaptation.
