# Mode pressé V3
Patch à appliquer après V1 et V2. Pas de bouton d'activation manuelle. Le moteur observe quatre actions distinctes enchaînées (écart maximal 1,8 s, fenêtre 12 s), au moins deux types et un choix de menu/option/ingrédient. Les seuils sont expérimentaux. La proposition reste facultative et unique par session. L'historique fidélité reste pris en compte.

En mode pressé, l'écran de personnalisation réutilise le même objet du panier : aucune réinitialisation. Les choix obligatoires restent à compléter, les ingrédients retirés et suppléments sont des cases à cocher. Les nouveaux menus Tacos M et Wrap, prix et garnitures sont fictifs. Suppléments gratuits uniquement (pas de changement de calcul de prix). Le modèle existant prévoit une boisson OU un dessert inclus. Les nouveaux produits ont des pictogrammes temporaires. Le catalogue mobile utilise les mêmes compositions par défaut ; le QR conserve les suppléments.

## Tests
- `node --test tests/mode-presse.test.js`
- `npm run build`
- `npm run dev`
- Sans compte : commencer, continuer sans budget, choisir directement un menu puis la viande rapidement. La proposition apparaît sur le menu en cours. Accepter et vérifier la viande ; compléter les autres champs. Variante : sélectionner l'onglet Tacos avant de choisir le menu pour un déclenchement encore plus tôt.
- Faire des pauses de plus de deux secondes avant les actions pour vérifier le parcours normal. Tester un refus.
- Alex : accepter la proposition historique, retrouver favoris et menus généraux, puis composer un menu via les raccourcis.
- Vérifier le retour normal, les ingrédients retirés, les suppléments, le panier, les points et le paiement.

La compilation Vite n'a pas été possible dans l'environnement de préparation (dépendances manquantes). Les tests unitaires et la syntaxe JSX ont été contrôlés ; le rendu navigateur reste à vérifier.
