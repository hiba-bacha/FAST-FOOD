# Mode client pressé

Adaptation dynamique de la borne : elle détecte un client pressé et lui propose un parcours plus rapide.
Le code est dans `src/presse/`, séparé en trois parties :

| Partie | Fichier | Rôle |
| --- | --- | --- |
| Détection | `detection.js` | Observe les actions de la session. Ne décide rien. |
| Décision | `decision.js` | Proposer ou non, et avec quel message. |
| Adaptation | `adaptation.js` + `borne/` | Menus express, commandes habituelles, personnalisation compacte. |

Ces trois parties sont indépendantes. On peut donc remplacer la détection par un modèle d'IA sans toucher au reste.

## Détection

Le système observe chaque appui sur la borne : navigation dans les rayons, produits, options de personnalisation et étapes.

La règle actuelle est la suivante : **4 actions distinctes enchaînées, avec au plus 1,8 s entre deux actions**.

- Les paramètres sont dans `PARAMS_DETECTION`.
- Un appui répété sur le même élément n'est pas compté.
- Ne comptent pas non plus : la langue, l'annulation, les fenêtres et le bandeau du mode pressé.

La détection repart de zéro à chaque nouvelle commande.

## Décision

| Situation | Proposition |
| --- | --- |
| Sans compte, comportement pressé détecté | « Vous êtes pressé ? » |
| Compte, comportement pressé détecté | « Vous êtes pressé aujourd'hui, Camille ? » |
| Compte habituellement pressé (au moins 3 des 5 dernières commandes renseignées) | Proposé dès le scan : « On fait vite, Mathis ? » |
| Refus, ou retour au parcours normal | Plus jamais proposé pendant la session |
| Commande de l'appli prête à payer | Pas de proposition |

Le mode ne s'active jamais sans l'accord du client. Le système ne demande pas non plus combien de temps il a.

Chaque commande terminée avec un compte enregistre `presse: true/false` dans l'historique.

## Matrice d'adaptation

| Situation | Contenu | Présentation | Dialogue |
| --- | --- | --- | --- |
| Pressé avant le premier plat, sans compte | Menus express du restaurant (`MENUS_EXPRESS`) | Rayon « ⚡ Express » en tête de la carte | Un appui ajoute un menu complet au panier |
| Pressé avant le premier plat, avec compte | « Vos commandes habituelles » (compositions exactes, par fréquence), puis menus express | Même rayon | « Commander » ajoute toute la commande d'un coup |
| Pressé pendant la personnalisation d'un plat | Tous les choix déjà faits sont conservés | Un seul écran compact : ingrédients à retirer, suppléments, sauce, accompagnement, boisson, dessert | Les options restantes sont accessibles sans changer d'écran. Les suppléments payants ne sont jamais cochés d'office |
| Pressé au panier | Pas de suggestion de dessert | – | Le récapitulatif Famille est sauté (s'il ne manque rien), on va directement au paiement |
| Pressé + Famille + fidélité | La remise −15 %, les suggestions Famille, les points et les récompenses restent | Bandeau « ⚡ Mode pressé » | « Revenir au parcours normal » à tout moment, sans perdre le panier |

## Comptes de test

| Compte | Comportement |
| --- | --- |
| Mathis | Habituellement pressé : 4 de ses 5 dernières commandes. Le mode est proposé au scan |
| Camille | Pas d'habitude : proposé seulement si elle va vite |

`app.html?reset` remet l'historique de démonstration à zéro.
