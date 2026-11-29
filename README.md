# FAST-FOOD — IHM Standard

Prototype React de l'interface standard d'une borne tactile de commande pour le projet d'adaptation des IHM.

## Parcours

1. **Accueil** : démarrage de la commande.
2. **Catalogue des menus** : filtres (Tous, Adultes, Enfants) sur les 5 menus disponibles (Classic, Chicken, Veggie, Enfant Burger, Enfant Nuggets) avec gestion des quantités.
3. **Panier** : récapitulatif des articles, modification des quantités et calcul du total.
4. **Paiement** : écran de paiement simulé.
5. **Confirmation** : validation de la commande et réinitialisation de la borne.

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
