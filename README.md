# FAST-FOOD — IHM Standard + Mode Famille

Prototype React/Vite d'une borne tactile réunissant l'IHM standard et le Mode Famille (branche `integration-ihm-famille`).

## Fonctionnalités

- **Multilingue en direct (`FR` / `EN` / `ES`)** : changement complet de la langue depuis le bandeau supérieur à tout moment.
- **Accueil & mode de service** : bouton *Commencer ma commande* (ou *Reprendre ma commande*), suivi du choix **Sur place** ou **À emporter** modifiable dans le panier.
- **Catalogue structuré comme un vrai fast-food** :
  - **Rayons par ordre naturel du repas** : *Menus Bœuf* (*Classic Beef*, *Double Cheese*, *Bacon BBQ*), *Menus Poulet* (*Crispy Chicken*, *Chicken Classic*, *Box Nuggets*), *Salades & Veggie* (*Menu Veggie*, *Salade Fraîcheur*), *Menus Enfants* (*Enfant Burger*, *Enfant Nuggets*) et *À la carte* (*Classic Beef*, *Double Cheese*, *Crispy Chicken*, *Burger Veggie*, *Boîte de 6 Nuggets*, *Petite Salade Fraîcheur*, *Frites*, *Potatoes*, boissons et desserts).
  - **Personnalisation guidée** : badges `* Obligatoire` / `✓ Choisi`, ingrédients retirables et bouton *← Annuler ce menu*. Le bouton *Terminer* est désactivé tant que des champs obligatoires manquent.
- **Panier & upselling** : récapitulatif par menu avec boutons `−` / `+` pour dupliquer un menu déjà personnalisé, *Modifier* / *Retirer*, modale de confirmation sur **Annuler**, et suggestion de dessert supplémentaire (*Glace vanille* / *Cookie aux pépites*).
- **Paiement & ticket dynamique** : choix entre *Carte bancaire sans contact* et *Espèces au comptoir*, puis ticket avec préfixe selon le mode (`CB100` par carte, `ESP100` en espèces).

## Lancement

```bash
npm install
npm run dev
```

Ouvrir ensuite `http://localhost:5173`.

## Développement

```bash
npm run test
npm run build
```

Les menus, prix et paiements sont simulés : aucun achat réel. Interface responsive pour borne tactile et smartphone.


## Intégration de l'IHM standard et du Mode Famille

La branche `integration-ihm-famille` part de l'interface `ihm-standard` et y ajoute les fonctionnalités de `mode-famille` **sans modifier les deux branches d'origine ni `main`**.

### Parcours
1. À l'accueil, le client peut **scanner une carte fidélité** ou **commander sans carte**.
2. Le scan sert seulement à reconnaître le compte ; **le Mode Famille n'est jamais activé par la carte**.
3. On conserve les menus bœuf, poulet, veggie, enfants, les produits à la carte, le choix sur place/à emporter et les langues FR/EN/ES de l'IHM standard.
4. Si le panier contient **un menu adulte et un menu enfant**, la borne propose une seule fois le Mode Famille facultatif.
5. Le client qui l'accepte bénéficie de **−15 % sur les menus** (les produits à la carte ne sont pas remisés). La remise s'adapte lorsque les quantités changent.
6. **Tous les champs obligatoires sont vérifiés dès la personnalisation.** Après l'activation du Mode Famille, **« Rien oublier ! »** reste très simple : serviettes et pailles à cocher, et **sauce supplémentaire à choisir** (Ketchup, Mayonnaise ou Barbecue). Le choix de sauce est repris sur le récapitulatif et le ticket fictif. Cette option ne modifie pas le prix.
7. Le **Mode Famille** présente un **bandeau mauve et vert** qui affiche le nombre de menus adultes/enfants et la réduction. Le panier sépare clairement les **menus adultes** des **menus enfants**. Des recommandations adaptées sont proposées à partir des produits réels du catalogue : **potatoes à partager (3,50 €)**, **glace vanille (2,90 €)** et **alternative moins chère** lorsqu'un remplacement existe. On peut comparer les deux commandes, ajuster les quantités et choisir la nouvelle commande. Après le remplacement, les nouveaux menus doivent être personnalisés avant paiement.
8. Le paiement est une simulation. L'interface reste compacte, au format d'une borne verticale.

### Fonctions fidélité : avec carte / sans carte

| Fonctionnalité | Sans carte | Avec carte |
| --- | :---: | :---: |
| Mode Famille détecté selon les menus | ✅ | ✅ |
| Réduction de 15 % sur les menus si l'offre est acceptée | ✅ | ✅ |
| « Rien oublier ! » (pense-bête facultatif) après activation du Mode Famille | ✅ | ✅ |
| Reconnaissance du client | ❌ | ✅ |
| Préférences mémorisées | ❌ | ✅ |
| Commande habituelle proposée | ❌ | ✅ |
| Affichage des points de fidélité | ❌ | ✅ |
| Paiement total ou partiel avec des points | ❌ | ✅ |

Après avoir scanné la carte de Camille, le catalogue propose une **commande habituelle d'exemple (Classic Beef + Enfant Nuggets)** avec les choix déjà personnalisés. Le client peut la reprendre en un clic et modifier le panier ; l'offre de −15 % ne se déclenche qu'une fois les menus ajoutés, pas au scan. Avec une carte, les choix sont **enregistrés au moment de la confirmation de commande**, puis réutilisés lors d'un prochain scan du même compte.

Pour la démonstration, l'historique est conservé dans **localStorage sur le navigateur de la borne**. Il est séparé par compte, ne se synchronise **pas entre les appareils**, et les historiques de Camille et Mathis sont fictifs. Sans carte, rien n'est mémorisé. **Les points peuvent désormais servir au paiement** : 100 points = 1 € (taux fictif pour le cours), après la réduction Famille éventuelle. Le client active « Utiliser mes points » pour déduire le maximum disponible, puis règle le reste par carte sans contact ou en espèces. Si les points couvrent tout, aucun autre moyen de paiement n'est demandé. **Le débit des points a lieu à la confirmation seulement**. Le nouveau solde est conservé par compte dans le localStorage de la borne, y compris au prochain scan sur le même navigateur. Aucun point supplémentaire n'est gagné à l'achat dans cette version. Le QR de démonstration sur téléphone affiche son solde initial fictif et ne se synchronise pas avec la borne.

### Démonstration du vrai scan sur deux appareils

Dans VS Code :

```bash
git switch integration-ihm-famille
git pull origin integration-ihm-famille
npm install
npm run dev
```

- **Sur l'ordinateur (borne) :** `http://localhost:5173/`. Cliquer sur « Scanner ma carte fidélité » et autoriser la webcam.
- **Sur le téléphone (carte de Camille) :** ouvrir `http://IP-DU-PC:5173/carte-famille.html`, sur le même Wi-Fi. Présenter le QR à la webcam de l'ordinateur.
- La borne reconnaît alors **Camille (FAM-0001)**, mais **ne déclenche pas encore le Mode Famille**.
- Choisir par exemple un Menu Double Cheese (adulte) et un Menu Enfant Nuggets pour voir apparaître l'offre de −15 % après la sélection des menus.
- Sans webcam, utiliser « Simuler le scan (démo) ».
- Le lecteur peut aussi reconnaître le QR fidélité du compte `SNK-0042` de la branche `main`, mais il ne récupère pas les commandes anticipées : seul le compte est utilisé.
- La webcam nécessite généralement `localhost` ou HTTPS ; ne pas ouvrir la borne avec une adresse HTTP du réseau local sur un appareil qui doit accéder à sa caméra.

Pour la démo, les comptes et les tarifs sont fictifs. L'identification n'est pas une authentification réelle.

```bash
npm run build
```

### Écran de paiement simplifié

La borne propose **l'utilisation facultative des points fidélité** pour les clients ayant scanné une carte, puis **carte sans contact** ou **espèces au comptoir** pour régler le reste. La comparaison de commandes moins chères se fait dans le panier, jamais sur l'écran de paiement. La longue mention « prototype étudiant » n'est plus affichée sur l'écran, mais les paiements restent simulés.
