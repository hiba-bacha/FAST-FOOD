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
4. Si le client accepte, la réduction **−15 %** est appliquée dans le panier, sans écran Famille supplémentaire. Pas de packs.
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

## Suggestions d'économies sans budget obligatoire

- **Accueil → Catalogue** : aucun écran de budget au démarrage.
- La borne examine les menus réellement ajoutés au panier et peut suggérer une **commande moins chère même sans budget**.
- Avec les tarifs fictifs actuels, elle peut remplacer un ou plusieurs Menus Burger (9,90 €) par des Menus Salade (9,50 €), tout en conservant le nombre de repas et de Menus Enfant.
- Le panier affiche la comparaison illustrée entre commande actuelle et proposition, avec les quantités, les économies et la remise Famille si elle est active.
- **« Choisir cette commande »** remplace le panier et ouvre directement le paiement ; « Garder ma commande » ne change rien.
- Si aucune solution moins chère n'existe dans les trois menus, aucune économie fictive n'est annoncée.
- Optionnellement, le client peut **définir ou modifier un budget dans le panier** à l'aide d'un curseur. L'alerte de dépassement et le montant restant se recalculent, sans bloquer le paiement.
- La borne ne demande jamais combien de personnes vont manger : elle estime le nombre de repas à partir des menus.

Exemple : 1 Burger + 1 Menu Enfant, sans budget renseigné. La borne peut proposer 1 Salade + 1 Menu Enfant. Si le Mode Famille a été activé, elle affiche les prix après remise de 15 %.

## Parcours sans doublons

- La proposition de réduction Famille apparaît une seule fois après détection d'un menu adulte et d'un menu enfant ; aucun écran intermédiaire « −15 % » n'est ajouté.
- Dans le panier, le total s'affiche une seule fois au récapitulatif, et le conseil budget évite de répéter le montant du dépassement déjà visible dans la jauge.
- « Rien oublier ! » reste accessible depuis le panier Famille. Le paiement reste possible malgré un dépassement ou des choix incomplets.
- Valider une proposition de menus remplace le panier et ouvre directement le paiement.
