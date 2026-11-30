# FAST-FOOD — Borne de commande et Mode Famille

Prototype React/Vite d'une interface de commande tactile pour le projet d'IHM adaptative.
Branche de travail : `mode-famille`.

## Catalogue

Trois catégories principales avec des photos illustratives :
- **Burger** : viande bœuf ou poulet ; retirer salade, cornichons, fromage ; frites classiques ou potatoes rustiques ; ketchup, mayonnaise, barbecue ou sans sauce ; boisson **ou** dessert.
- **Salade** : protéine poulet, bœuf ou sans protéine ; retirer éventuellement salade verte, tomates, concombre ou maïs ; vinaigrette, sauce César ou sans sauce ; boisson **ou** dessert. **Pas de frites obligatoires pour la salade.**
- **Menu Enfant** : mini-burger ou nuggets ; petites frites ou potatoes rustiques ; sauce adaptée au plat ; boisson **ou** dessert. Le mini-burger permet de retirer les ingrédients ; les nuggets non.

Pour faciliter le choix, les produits sont illustrés avec des photos, les sauces avec des bols aux couleurs distinctes : ketchup rouge, mayonnaise claire, barbecue brun très foncé. Le cadre rouge et la coche indiquent la sélection.

Les photos proviennent de liens Unsplash externes ; si elles ne chargent pas, un pictogramme de secours est affiché. Pour éviter les associations trompeuses, les cornichons en rondelles, le fromage, le maïs en grains, les jus, le thé glacé et la compote ont des illustrations de produit dédiées. Le yaourt et la glace chocolat ont des photos distinctes. Les visuels restent illustratifs et ne représentent pas des produits commerciaux précis.

## Parcours Famille

1. Choisir et personnaliser les menus dans l'interface standard. Tous les choix sont enregistrés **par exemplaire**, même pour deux menus identiques.
2. On peut cliquer sur **Terminer** en laissant volontairement des choix vides.
3. Dès que la commande contient **au moins un menu adulte (Burger ou Salade) et un Menu Enfant**, une proposition facultative de Mode Famille apparaît une seule fois.
4. Si le client accepte, la page Famille affiche uniquement **−15 %** au centre et le bouton **Rien oublier !**. Pas de packs.
5. Le panier intelligent affiche une carte **par menu**, des oublis rouges, les choix déjà faits en vert, et une barre de progression.
6. Cliquer sur un oubli ouvre la correction **du bon menu** avec des choix imagés. Appuyer sur **Terminer** retourne à la liste.
7. Le paiement est une simulation. La remise est recalculée si les conditions d'éligibilité changent.

## Tests utiles

- **Burger sans frites :** ajouter un Burger, choisir bœuf et Coca-Cola, ne pas sélectionner l'accompagnement ; ajouter un Menu Enfant complet. Dans Rien oublier !, le Burger doit signaler frites/potatoes et sauce, **sans redemander la viande ni la boisson**.
- **Salade sans sauce :** ajouter une Salade, choisir la protéine et la boisson mais pas la vinaigrette. L'écran doit signaler la sauce uniquement, sans frites.
- **Menu Enfant Nuggets :** choisir Nuggets et les autres options ; vérifier que la sauce correspond aux nuggets.
- **Deux Burgers :** compléter le premier et laisser des choix vides dans le second. Le rappel doit être associé uniquement au bon exemplaire.
- **Tous complets :** la progression atteint 100 % et le bouton de paiement est activé.

Les ingrédients volontairement retirés ne sont jamais considérés comme des oublis.

## Mode pressé (branche `mode-presse`)

Persona Mathis : client avec un compte fidélité, pressé. Reconnaissance **explicite** par le QR code de sa carte.

- **Appli smartphone** (`/app.html`) : connexion, « Votre habituelle » en 1 clic, suggestions calculées sur l'historique, onglet Historique (Recommander), panier, **Envoyer à la borne**. L'onglet **Ma carte** affiche un vrai QR code qui contient le compte et la commande anticipée.
- **Borne** (`/`) : bouton « J'ai une carte fidélité », puis **scan du QR par la caméra**. Avec une commande anticipée : il ne reste qu'à payer. Sinon : habituelle en 1 clic + suggestions. Paiement possible en points (100 pts = 1 €), 10 pts gagnés par euro.
- Démo : borne sur l'ordinateur (`http://localhost:5173`, la caméra exige localhost ou https), appli sur l'iPhone (`http://<IP de l'ordinateur>:5173/app.html`). Sans caméra : bouton « Simuler le scan ».
- Code : `src/data/comptes.js` (compte fictif), `src/presse/` (fidélité, suggestions, QR, scanner, écrans borne), `src/app/` (appli).

## Lancer le prototype

```bash
npm install
npm run dev -- --host 0.0.0.0
```

- Ordinateur : `http://localhost:5173`.
- iPhone : même réseau que l'ordinateur ; ouvrir l'adresse **Network** affichée par Vite, avec le port annoncé (par exemple `http://10.188.104.27:5173` si c'est toujours l'IP de l'ordinateur).
- Si nécessaire, autoriser Node.js dans le pare-feu.

## Mettre à jour la branche

```bash
git switch mode-famille
git pull origin mode-famille
```

Vérifier la compilation localement avec `npm run build`.

Les menus et les prix sont fictifs, aucun paiement réel n'est exécuté.

## Vérification des visuels

Les associations d'images et de choix ont été revues dans `src/App.jsx` : tous les noms de photos référencés existent, le ketchup est rouge, la mayonnaise claire, le barbecue brun foncé. Les ingrédients en option ne réutilisent plus des photos d'autres aliments. Les photos externes restent dépendantes de la connexion et de leur hébergeur : leur affichage exact doit être contrôlé sur l'iPhone.

## Budget intelligent (facultatif)

- Juste après l'accueil, choisir un budget (montant libre, suggestions 20/30/40 €) ou « Continuer sans budget ».
- Le budget restant et la jauge se mettent à jour dans le catalogue et le panier.
- La borne **ne demande pas le nombre de personnes** : elle estime les repas à partir des menus réellement ajoutés.
- En cas de dépassement, elle avertit sans bloquer la commande et recherche une alternative conservant le même nombre de repas et de menus enfant (remplacement éventuel de Burger par Salade, si le gain suffit).
- La proposition est facultative. En cas d'acceptation, les menus remplacés restent à personnaliser ; « Rien oublier ! » vérifie leurs choix.
- Dès l'activation du mode Famille, la remise de 15 % recalcule automatiquement le total, le budget restant et l'alerte éventuelle.
- S'il n'existe pas d'alternative compatible avec le budget, la borne le précise sans en inventer.

Exemple de test : fixer 15 €, ajouter un Burger et un Menu Enfant. Le panier dépasse 15 € (15,80 €) avant l'activation Famille ; après acceptation de la réduction, le total devient 13,43 € et l'alerte disparaît.
