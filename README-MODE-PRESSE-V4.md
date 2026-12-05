# Mode pressé V4
Patch à extraire à la racine du projet après V3. Aucun nouveau paquet.
- Catalogue standard : plats seuls Burger, Tacos, Wrap, Salade ; menu enfant conservé pour le mode famille.
- Personnalisation progressive, taille du tacos, viande/protéine, retraits, suppléments, sauce puis accompagnement, boisson et dessert facultatifs. Prix de démonstration ; suppléments d'ingrédients gratuits. Les menus historiques gardent leurs tarifs et leur composition.
- Détection V3 : quatre actions distinctes rapides, délai maximal 1,8 s ; les transitions entre étapes sont maintenant observées. Confirmation obligatoire. Même objet de commande avant et après adaptation : pas de remise à zéro.
- Express : mêmes champs sur un écran, les favoris et menus généraux restent disponibles depuis le catalogue. Retour normal possible.
- Les prix sont partagés avec panier, paiement et application mobile ; QR et historique conservent les nouveaux champs. L'application mobile garde son catalogue de menus complets.
- Alternative budget automatique existante limitée aux anciens menus complets Burger ; la remise famille de 15 % reste active selon les règles existantes.
## Vérifications
`node --test tests/mode-presse.test.js` puis `npm run build` puis `npm run dev`.
Tester lentement un tacos seul sans compléments ; puis rapidement un tacos avec taille et viande, accepter le pop-up, vérifier les choix, ajouter boisson et dessert, contrôler le total. Tester refus et retour normal ; tester Alex, Mathis, famille et paiement. Pas de push avant tests visuels.
