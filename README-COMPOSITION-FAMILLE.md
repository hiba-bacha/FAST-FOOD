# Intégration Famille + Pressé + Fidélité (prototype)

Base : V4 du mode pressé, reconstruite depuis FAST-FOOD-main et les ZIP V1–V4. Référence fonctionnelle : FAST-FOOD-integration-ihm-famille (Hiba/Hafidh, archive 1f634c6). Ce n'est pas une fusion Git complète : leur application autonome comporte notamment des traductions et des produits à la carte indépendants qui ne sont pas repris ici. Ne pas écraser leur branche.

## Règles
- Le catalogue standard conserve ses plats seuls. Mini Burger, Mini Tacos et Mini Wrap sont explicitement signalés « Enfant · XS » ; Tacos XS est également sélectionnable dans la personnalisation du tacos. Un choix XS n'est pas une estimation de l'âge réel.
- Au moins un repas adulte et un repas enfant dans le panier : proposition unique après la personnalisation, acceptation/refus. Aucun changement de page ni perte de choix lors de l'acceptation. Le compte seul ne suffit pas.
- Remise de 15 % sur le total des articles du panier éligible (y compris les compléments attachés aux plats) ; le calcul des points intervient après la remise. Si un groupe disparaît, la remise disparaît. Les mini portions coûtent 2 € de moins dans ce prototype.
- En mode famille : portions enfants prioritaires, bandeau avec compteurs et économie, panier regroupé, checklist facultative (sans effet cuisine/prix), proposition de retirer des compléments adultes sur accord. Le mécanisme de remplacement Burger/Salade historique reste disponible pour certains paniers hors budget. En mode pressé, les mini plats express apparaissent et la checklist facultative est ignorée.
- Camille (FAM-0001) : 3 commandes familiales sur 5, historique mixte fictif. La dernière commande familiale peut être reprise sur action explicite ; seule la composition du panier déclenche la remise. Les modes famille et pressé sont enregistrés séparément. Mathis et Alex sont conservés.
- Le smartphone garde son catalogue de menus historiques, et peut reprendre des plats XS depuis l'historique. Pas de nouveau serveur ni de synchronisation multi-appareils des points.

## Installer depuis la V4 déjà commitée
Créer une branche d'intégration distincte. Extraire le ZIP à la racine du dépôt. Puis `node --test tests/mode-presse.test.js tests/composition-famille.test.js`, `npm run build`, `npm run dev`. Les 24 tests Node passent et la syntaxe des JSX modifiés a été contrôlée. La compilation Vite n'a pas été exécutée dans l'environnement de création (dépendances npm indisponibles en cache). Tester visuellement avant de pousser.

## Scénarios manuels
1. Commander un Burger seul puis un Tacos XS : accepter l'offre, vérifier les deux groupes et les −15 %.
2. Refuser l'offre : aucun changement ni remise ; l'offre ne se répète pas pendant la session.
3. Commander seulement un Tacos XS : pas de remise. Retirer un repas adulte après acceptation : la remise disparaît.
4. Scanner Camille : aucun mode famille automatique. Commander seul, puis dans une nouvelle session reprendre sa dernière commande familiale. Vérifier la proposition, les points et le paiement.
5. Commander rapidement des plats adulte et enfant : accepter les deux adaptations, vérifier la conservation des choix et le paiement.
6. Comparer une alternative économique avec des compléments adultes : vérifier le nouveau total, refuser puis accepter ; les repas enfants et ingrédients restent intacts.
7. Tester l'ancienne commande anticipée de Mathis, le profil Alex et le QR avec XS.
