# Mode pressé — contribution individuelle

Base : archive FAST-FOOD-main, commit 8e206e37719ae99de8a4a08ed26503f4b0421e7a.
Copier les fichiers de ce ZIP à la racine du dépôt (respecter les dossiers). En cas de divergence avec main, faire une fusion manuelle plutôt que remplacer le travail des collègues.

## Démarrage
Node.js 22.12+ recommandé. `npm ci`, `node --test tests/mode-presse.test.js`, `npm run build`, `npm run dev`. Borne : http://localhost:5173 ; application mobile : http://localhost:5173/app.html.

## Détection
Fenêtre de 20 secondes, au moins 3 types d'action, seuil 70 : 3 transitions rapides (≤ 1,8 s) +35 ; menu +20 ; choix d'option +15 ; fin de personnalisation +20 ; choix budgétaire +10. Répétitions sur la même cible en moins de 700 ms ignorées. Proposition uniquement sur catalogue/panier, pas pendant une personnalisation ni une autre offre. Les règles sont des hypothèses à valider avec des utilisateurs, pas un diagnostic. Le bouton manuel reste disponible.

## Tests manuels
- Sans compte, commencer, continuer sans budget, choisir Burger, sélectionner rapidement viande, accompagnement, sauce, boisson, terminer : proposition express. Accepter ; vérifier le panier et ajouter un menu préconfiguré. Refuser lors d'une nouvelle session : pas de nouvelle proposition automatique.
- Même scénario avec des pauses de plus de 2 secondes entre les actions : pas de proposition automatique.
- Carte fidélité, bouton « Je n'arrive pas à scanner » : Mathis, historique initial sans mode renseigné. Pas de proposition immédiate ; suivre le parcours rapide.
- Carte fidélité, bouton « Démo : client habituellement pressé » : Alex, historique fictif avec 4/5 commandes pressées ; proposition immédiate. Accepter, ajouter un favori, payer en points ; vérifier le solde et l'historique. Refuser lors d'une nouvelle session et vérifier la commande normale.
- Smartphone : préparer et envoyer une commande pour Mathis, scanner ou simuler le scan ; vérifier le panier récupéré, terminer le paiement. Le mode pressé n'est pas automatiquement imposé.
- Ajouter un menu adulte et un enfant, accepter l'offre Famille ; vérifier le cumul avec compte et points, et le retour au catalogue. Le panier reste commun.
- Quitter le mode pressé et vérifier que les menus restent présents. Recommencer une session et vérifier que l'état temporaire est remis à zéro.

Les données et les paiements sont simulés. Les menus anonymes sont des compositions par défaut (pas des statistiques de vente). Aucun temps de préparation ni budget temporel ajouté. Les données de fidélité restent locales au navigateur, comme dans le projet d'origine. Le profil habituel est calculé sur les 5 dernières commandes : au moins 3 commandes explicitement enregistrées comme pressées. Les modes inconnus ne valent pas « normal ». L'historique de Mathis est conservé sans inventer des modes ; Alex est une donnée de démonstration distincte. Le mode enregistré est celui actif au paiement. Pour réinitialiser les profils de démo, supprimer les clés snackup-compte-SNK-0042 et snackup-compte-SNK-0043 dans le stockage local du navigateur (cela efface les commandes de démonstration).

## Vérification effectuée
Six tests Node passent ; syntaxe JS/JSX analysée sans erreur. Installation des dépendances indisponible dans l'environnement de génération (cache npm incomplet et accès réseau indisponible), donc compilation Vite et essais navigateur à réaliser localement.
