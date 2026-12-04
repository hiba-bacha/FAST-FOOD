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
| Préférences mémorisées et choix préremplis | ❌ | ✅ |
| « Comme la dernière fois » | ❌ | ✅ |
| Top 3 des menus commandés sur les 10 derniers achats | ❌ | ✅ |
| Suggestions personnalisées cliquables | ❌ | ✅ |
| Affichage des points de fidélité | ❌ | ✅ |
| Paiement total ou partiel avec des points | ❌ | ✅ |
| Gain de 10 points par euro payé | ❌ | ✅ |

### Programme fidélité d'Amir intégré à notre IHM

Le module `src/fidelite/suggestions.js` (ancien `src/famille/suggestionsAmir.js`, qui le réexporte) est repris de `src/presse/suggestions.js` sur `main` ; `src/fidelite/comptes.js` conserve les **10 commandes fictives de Mathis** fournies dans `src/data/comptes.js`. Le pont `src/famille/amirBridge.js` convertit les anciens menus `burger`, `salade`, `enfant` en identifiants compatibles avec le catalogue élargi (`classic-beef`, `chicken-classic`, `enfant-nuggets`, etc.). Aucun fichier de `main` n'est modifié.

Après un scan : le catalogue affiche **« Comme la dernière fois »**, le **Top 3 de ses compositions préférées** comptées sur les **10 dernières commandes**, les suggestions cliquables avec leur fréquence (« 6 fois sur 10 commandes »), et les préférences enregistrées. Les menus connus sont préremplis, mais l'obligation de compléter les choix manquants reste active. Les favoris sont remontés dans les rayons sans supprimer les menus standard.

Pour Mathis (`SNK-0042`), le Top 3 de départ est : **Classic Beef (6/10)**, **Chicken Classic (4/10)** et **Salade (1/10)**, d'après les 10 commandes fictives du `main`. Pour Camille (`FAM-0001`), la carte et la commande de démonstration restent disponibles. Les commandes faites ensuite dans cette branche sont mémorisées dans le navigateur, séparément par compte, sans effacer les anciens historiques de Mode Famille ni ceux d'Amir.

Les points suivent désormais **les mêmes règles qu'Amir** : **100 points = 1 €** de remise et **10 points gagnés par euro réellement payé** (après remise Famille, puis déduction des points utilisés). On peut régler tout ou partie de la commande avec ses points. Le débit et le gain n'ont lieu **qu'à la confirmation**. Le nouveau solde est conservé dans le navigateur. Les soldes déjà enregistrés dans le navigateur de `main` peuvent être relus au premier scan, puis cette branche utilise son stockage propre pour éviter de perturber le parcours d'Amir. Sans compte reconnu, aucun point n'est proposé.

Le Mode Famille demeure indépendant du compte : il est proposé **uniquement** après un menu adulte et un menu enfant, les −15 % sont facultatifs, et toutes les autres fonctionnalités (panier adultes/enfants, suggestions à partager, « Rien oublier ! », sauces, personnalisation obligatoire, alternatives économiques, trois langues et paiement simulé) sont conservées.

Pour la démonstration, les comptes et les points sont **fictifs**, enregistrés localement, sans synchronisation entre plusieurs navigateurs ou appareils. Le QR de démonstration affiché sur téléphone montre son solde de départ et ne se synchronise pas automatiquement avec la borne.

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
- Le lecteur reconnaît aussi le QR de l'appli fidélité (`app.html`) : si une commande a été préparée dans l'appli, la borne l'affiche directement (voir la section suivante).
- La webcam nécessite généralement `localhost` ou HTTPS ; ne pas ouvrir la borne avec une adresse HTTP du réseau local sur un appareil qui doit accéder à sa caméra.

Pour la démo, les comptes et les tarifs sont fictifs. L'identification n'est pas une authentification réelle.

```bash
npm run build
```

## Client fidélité pressé : appli téléphone et borne adaptative

Partie d'Amir. Le client a un compte fidélité et veut aller vite. La borne reconnaît son profil au scan de la carte et adapte **le contenu, la présentation et le dialogue**.

| Profil (`src/fidelite/profil.js`) | Quand | Premier écran de la borne |
| --- | --- | --- |
| `STANDARD` | pas de carte | choix sur place / à emporter, parcours classique |
| `CLIENT_CARTE` | carte, moins de 5 commandes | parcours classique avec Top 3 et points (ex. Camille) |
| `HABITUE` | carte, 5 commandes ou plus | **mode express** (ex. Mathis) |
| `ANTICIPEE` | carte + commande préparée dans l'appli | **commande prête à payer** |

### L'appli téléphone (`app.html`)

- Connexion au compte de démo (Mathis ou Camille), en FR / EN / ES.
- **Accueil** : « Commander en 1 clic » son menu habituel avec ses choix habituels, « Reprendre ma dernière commande », ses menus préférés.
- **La carte complète** (10 menus en 4 rayons + 12 produits à la carte), triée par ce que le client prend le plus, avec un badge « Pris N fois ».
- **Fiche de personnalisation** pré-remplie avec ses choix habituels, mêmes choix obligatoires qu'à la borne, ingrédients à retirer.
- **Panier** : quantités, sur place / à emporter, points estimés. **Pas de paiement dans l'appli** : le bouton « Envoyer à la borne » prépare la commande.
- **Ma carte** : un vrai QR code contenant le compte et la commande en attente (format compact, voir `src/fidelite/qr.js`). Possibilité d'annuler la commande.
- **Historique** des commandes avec « Recommander ».
- `app.html?reset` efface toutes les données de démo de ce navigateur (historique, points, commande en attente).

### La borne pour le client pressé

- **Commande anticipée** (`src/fidelite/borne/CommandePrete.jsx`) : après le scan, la borne montre la commande venue de l'appli, le service choisi et le total. Un seul bouton : **Payer**. « Modifier ma commande » ouvre le mode express avec la commande déjà dans le panier.
- **Mode express sans commande** (`src/fidelite/borne/EcranExpress.jsx`) :
  - l'habituelle en **une touche** (ajoutée avec ses choix habituels), « Comme la dernière fois », « Vous aimez aussi » ;
  - la carte entière sur une page courte : rayons sur une ligne, vignettes compactes triées par ses habitudes, ajout direct d'un menu déjà connu (la personnalisation ne s'ouvre que pour un menu jamais pris) ;
  - la commande **toujours visible** en bas de l'écran, avec −/+ et Modifier ;
  - le service (sur place / à emporter) est **mémorisé** d'une visite à l'autre ;
  - pas de vente additionnelle ; les points sont cochés d'office seulement s'ils couvrent tout le total ;
  - « Affichage classique » ramène au parcours standard à tout moment.
- Le Mode Famille reste prioritaire : si le client pressé ajoute un menu adulte et un menu enfant, l'offre −15 % lui est proposée une fois.

### Tester

```bash
npm install
npm run dev
```

- **Sur un seul ordinateur** : ouvrir `http://localhost:5173/app.html`, se connecter en Mathis, envoyer une commande. Dans un autre onglet, ouvrir la borne `http://localhost:5173/`, « Scanner ma carte fidélité » puis « Tester le compte Mathis » : la borne reprend la commande de l'appli (même navigateur). Sans commande en attente, Mathis arrive sur le mode express.
- **Avec le téléphone** : sur le même Wi-Fi, ouvrir `http://IP-DU-PC:5173/app.html` sur le téléphone, envoyer une commande, aller dans « Ma carte » et présenter le QR à la webcam de la borne.
- Tests : `npm test` (dont `src/fidelite/fidelite.test.js` : QR, profils, service mémorisé, commande de l'appli).

Les comptes sont fictifs et enregistrés dans chaque navigateur : l'historique et les points ne se synchronisent pas entre le téléphone et l'ordinateur. La commande, elle, voyage dans le QR.

### Écran de paiement simplifié

La borne propose **l'utilisation facultative des points fidélité** pour les clients ayant scanné une carte, puis **carte sans contact** ou **espèces au comptoir** pour régler le reste. Après confirmation, un récapitulatif indique les points gagnés et le nouveau solde. La comparaison de commandes moins chères se fait dans le panier, jamais sur l'écran de paiement. La longue mention « prototype étudiant » n'est plus affichée sur l'écran, mais les paiements restent simulés.
