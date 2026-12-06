import { useCallback, useEffect, useMemo, useState } from 'react';
import { FAMILLE, DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR, accountFromQR, eligibleFamily, cheaperMenuCounts, rounded, requiredMenuFields, missingMenuFields, incompleteMenus } from './famille/famille.js';
import ScannerQr from './famille/ScannerQr.jsx';
import { cleanOrder, favoriteOptions, habitualOrder, readLoyaltyHistory, rememberLoyaltyOrder } from './famille/fideliteHistorique.js';
import { calculatePointsPayment, eligiblePoints, loadPoints, savePoints, nouveauSoldePoints, pointsGagnes } from './famille/fidelitePoints.js';
import { recommandationsAmir, preferencesAmir } from './famille/amirBridge.js';
import { TEXTES } from './fidelite/textes.js';
import { PROFILS, detecterProfil, adaptations, pointsCochesDoffice, lireService, memoriserService } from './fidelite/profil.js';
import { lireCarte } from './fidelite/qr.js';
import { lireCommandeAppli, effacerCommandeAppli } from './fidelite/commandeAppli.js';
import CommandePrete from './fidelite/borne/CommandePrete.jsx';
import Recompenses from './fidelite/borne/Recompenses.jsx';
import Inscription from './fidelite/borne/Inscription.jsx';
import { niveauDe, niveauGagne } from './fidelite/niveaux.js';
import { rayons } from './fidelite/rayons.js';
import { etatRecompenses, nettoyerRecompenses, pointsReserves, recompense } from './fidelite/recompenses.js';
import { VIDES, lirePreferences, allergenesDe, appliquerSans } from './fidelite/preferences.js';
import './styles.css';
import './fidelite/fidelite.css';
import './carte.css';
// Mode client pressé (src/presse/) : détection, décision et adaptation séparées.
import { PRESSE } from './presse/textes.js';
import { MENUS_EXPRESS, menuExpressVersArticle, commandesHabituelles, groupesCompacts } from './presse/adaptation.js';
import { useModePresse } from './presse/borne/useModePresse.js';
import { PropositionPresse, BandeauPresse, RayonExpress, PersonnalisationCompacte } from './presse/borne/EcransPresse.jsx';
import './presse/presse.css';

// Menus triés par rayons comme dans un vrai fastfood :
// 1. Menus Bœuf -> 2. Menus Poulet -> 3. Salades & Veggie -> 4. Menus Enfants -> 5. À la carte
export const MENUS = [
  // --- 1. MENUS BŒUF ---
  {
    id: 'classic-beef',
    kind: 'adult',
    category: 'beef',
    price: 9.90,
    popular: true,
    image: 'burger',
    names: { fr: 'Menu Classic Beef', en: 'Classic Beef Meal', es: 'Menú Classic Beef' },
    subtitles: {
      fr: 'Steak bœuf grillé, cheddar, sauce maison, accompagnement et boisson ou dessert',
      en: 'Grilled beef patty, cheddar, house sauce, side and drink or dessert',
      es: 'Carne a la parrilla, cheddar, salsa especial, guarnición y bebida o postre',
    },
  },
  {
    id: 'double-cheese',
    kind: 'adult',
    category: 'beef',
    price: 11.50,
    popular: true,
    image: 'mini',
    names: { fr: 'Menu Double Cheese', en: 'Double Cheese Meal', es: 'Menú Doble Queso' },
    subtitles: {
      fr: 'Double steak bœuf, double cheddar fondant, accompagnement et boisson ou dessert',
      en: 'Double beef patty, double melted cheddar, side and drink or dessert',
      es: 'Doble carne de res, doble cheddar fundido, guarnición y bebida o postre',
    },
  },
  {
    id: 'bacon-beef',
    kind: 'adult',
    category: 'beef',
    price: 11.90,
    image: 'bacon',
    names: { fr: 'Menu Bacon BBQ', en: 'Bacon BBQ Meal', es: 'Menú Bacon BBQ' },
    subtitles: {
      fr: 'Steak bœuf, cheddar, sauce barbecue fumée, accompagnement et boisson ou dessert',
      en: 'Beef patty, cheddar, smoky BBQ sauce, side and drink or dessert',
      es: 'Carne de res, cheddar, salsa barbacoa ahumada, guarnición y bebida o postre',
    },
  },

  // --- 2. MENUS POULET ---
  {
    id: 'crispy-chicken',
    kind: 'adult',
    category: 'chicken',
    price: 10.50,
    popular: true,
    image: 'nuggets',
    names: { fr: 'Menu Crispy Chicken', en: 'Crispy Chicken Meal', es: 'Menú Crispy Chicken' },
    subtitles: {
      fr: 'Filet de poulet pané croustillant, salade, tomates, accompagnement et boisson ou dessert',
      en: 'Crispy breaded chicken fillet, lettuce, tomato, side and drink or dessert',
      es: 'Pechuga de pollo crujiente, lechuga, tomate, guarnición y bebida o postre',
    },
  },
  {
    id: 'chicken-classic',
    kind: 'adult',
    category: 'chicken',
    price: 9.90,
    image: 'chicken',
    names: { fr: 'Menu Chicken Classic', en: 'Classic Chicken Meal', es: 'Menú Pollo Classic' },
    subtitles: {
      fr: 'Poulet grillé tendre, cheddar, accompagnement et boisson ou dessert',
      en: 'Tender grilled chicken, cheddar, side and drink or dessert',
      es: 'Pollo asado tierno, cheddar, guarnición y bebida o postre',
    },
  },
  {
    id: 'box-nuggets',
    kind: 'adult',
    category: 'chicken',
    price: 10.20,
    image: 'nuggets',
    names: { fr: 'Menu Box Nuggets (x9)', en: 'Nuggets Box Meal (9 pcs)', es: 'Menú Caja Nuggets (x9)' },
    subtitles: {
      fr: '9 nuggets dorés croustillants, accompagnement, sauce et boisson ou dessert',
      en: '9 golden crispy nuggets, side, dipping sauce and drink or dessert',
      es: '9 nuggets dorados crujientes, guarnición, salsa y bebida o postre',
    },
  },

  // --- 3. SALADES & VEGGIE ---
  {
    id: 'veggie',
    kind: 'adult',
    category: 'veggie',
    price: 9.50,
    image: 'lettuce',
    names: { fr: 'Menu Veggie', en: 'Veggie Meal', es: 'Menú Veggie' },
    subtitles: {
      fr: 'Burger galette végétale croustillante, accompagnement et boisson ou dessert',
      en: 'Crispy plant-based burger, side and drink or dessert',
      es: 'Burger vegetal crujiente, guarnición y bebida o postre',
    },
  },
  {
    id: 'salade',
    kind: 'adult',
    category: 'veggie',
    price: 9.50,
    image: 'salad',
    names: { fr: 'Menu Salade Fraîcheur', en: 'Fresh Salad Meal', es: 'Menú Ensalada Fresca' },
    subtitles: {
      fr: 'Grande salade composée au choix (poulet, bœuf ou veggie), sauce et boisson ou dessert',
      en: 'Large custom salad (chicken, beef or veggie), dressing and drink or dessert',
      es: 'Ensalada completa a elegir (pollo, carne o veggie), salsa y bebida o postre',
    },
  },

  // --- 4. MENUS ENFANTS ---
  {
    id: 'enfant-burger',
    kind: 'child',
    category: 'child',
    price: 5.90,
    image: 'mini',
    names: { fr: 'Menu Enfant Burger', en: 'Kids Burger Meal', es: 'Menú Infantil Burger' },
    subtitles: {
      fr: 'Mini-burger bœuf, petites frites ou potatoes, jus ou boisson et dessert au choix',
      en: 'Beef mini-burger, small fries or wedges, juice or drink and dessert',
      es: 'Mini burger de carne, patatas pequeñas o gajo, zumo o bebida y postre',
    },
  },
  {
    id: 'enfant-nuggets',
    kind: 'child',
    category: 'child',
    price: 5.90,
    image: 'nuggets',
    names: { fr: 'Menu Enfant Nuggets', en: 'Kids Nuggets Meal', es: 'Menú Infantil Nuggets' },
    subtitles: {
      fr: '4 nuggets de poulet, petites frites ou potatoes, sauce et boisson ou dessert',
      en: '4 chicken nuggets, small fries or wedges, sauce and drink or dessert',
      es: '4 nuggets de pollo, patatas pequeñas o gajo, salsa y bebida o postre',
    },
  },
  // --- Ajouts : un menu de plus par rayon (ajoutés en fin de liste pour garder les QR déjà générés valides) ---
  {
    id: 'big-beef',
    kind: 'adult',
    category: 'beef',
    price: 12.90,
    image: 'bigbeef',
    names: { fr: 'Menu Big Beef', en: 'Big Beef Meal', es: 'Menú Big Beef' },
    subtitles: {
      fr: 'Gros steak bœuf, cheddar, tomates, oignons, accompagnement et boisson ou dessert',
      en: 'Large beef patty, cheddar, tomatoes, onions, side and drink or dessert',
      es: 'Carne grande, cheddar, tomate, cebolla, guarnición y bebida o postre',
    },
  },
  {
    id: 'wrap-chicken',
    kind: 'adult',
    category: 'chicken',
    price: 9.50,
    image: 'chickenwrap',
    names: { fr: 'Menu Wrap Poulet', en: 'Chicken Wrap Meal', es: 'Menú Wrap de Pollo' },
    subtitles: {
      fr: 'Galette de blé, poulet croustillant, salade, accompagnement et boisson ou dessert',
      en: 'Wheat wrap, crispy chicken, lettuce, side and drink or dessert',
      es: 'Tortilla de trigo, pollo crujiente, lechuga, guarnición y bebida o postre',
    },
  },
  {
    id: 'veggie-wrap',
    kind: 'adult',
    category: 'veggie',
    price: 9.20,
    image: 'veggiewrap',
    names: { fr: 'Menu Wrap Veggie', en: 'Veggie Wrap Meal', es: 'Menú Wrap Veggie' },
    subtitles: {
      fr: 'Galette de blé, falafels, crudités, accompagnement et boisson ou dessert',
      en: 'Wheat wrap, falafel, raw vegetables, side and drink or dessert',
      es: 'Tortilla de trigo, falafel, verduras, guarnición y bebida o postre',
    },
  },
  {
    id: 'enfant-wrap',
    kind: 'child',
    category: 'child',
    price: 5.70,
    image: 'wrapsolo',
    names: { fr: 'Menu Enfant Mini Wrap', en: 'Kids Mini Wrap Meal', es: 'Menú Infantil Mini Wrap' },
    subtitles: {
      fr: 'Mini wrap au poulet, petites frites ou potatoes, sauce et boisson ou dessert',
      en: 'Mini chicken wrap, small fries or wedges, sauce and drink or dessert',
      es: 'Mini wrap de pollo, patatas pequeñas o gajo, salsa y bebida o postre',
    },
  },
  // --- Ajouts : deux ou trois menus de plus par rayon ---
  {
    id: 'steakhouse',
    kind: 'adult',
    category: 'beef',
    price: 12.50,
    image: 'steakhouse',
    names: { fr: 'Menu Steakhouse', en: 'Steakhouse Meal', es: 'Menú Steakhouse' },
    subtitles: {
      fr: 'Steak bœuf, oignons frits, sauce au poivre, accompagnement et boisson ou dessert',
      en: 'Beef patty, crispy onions, pepper sauce, side and drink or dessert',
      es: 'Carne de res, cebolla crujiente, salsa a la pimienta, guarnición y bebida o postre',
    },
  },
  {
    id: 'montagnard',
    kind: 'adult',
    category: 'beef',
    price: 12.90,
    image: 'montagnard',
    names: { fr: 'Menu Montagnard', en: 'Mountain Cheese Meal', es: 'Menú Montañés' },
    subtitles: {
      fr: 'Steak bœuf, raclette fondue, oignons confits, accompagnement et boisson ou dessert',
      en: 'Beef patty, melted raclette, caramelised onions, side and drink or dessert',
      es: 'Carne de res, raclette fundida, cebolla confitada, guarnición y bebida o postre',
    },
  },
  {
    id: 'spicy-chicken',
    kind: 'adult',
    category: 'chicken',
    price: 10.50,
    image: 'spicychicken',
    names: { fr: 'Menu Spicy Chicken', en: 'Spicy Chicken Meal', es: 'Menú Pollo Picante' },
    subtitles: {
      fr: 'Filet de poulet pané épicé, sauce piquante, accompagnement et boisson ou dessert',
      en: 'Spicy breaded chicken fillet, hot sauce, side and drink or dessert',
      es: 'Filete de pollo empanado picante, salsa picante, guarnición y bebida o postre',
    },
  },
  {
    id: 'tenders',
    kind: 'adult',
    category: 'chicken',
    price: 10.20,
    image: 'tenders',
    names: { fr: 'Menu Tenders (x5)', en: 'Tenders Meal (x5)', es: 'Menú Tenders (x5)' },
    subtitles: {
      fr: '5 aiguillettes de poulet croustillantes, accompagnement, sauce et boisson ou dessert',
      en: '5 crispy chicken tenders, side, sauce and drink or dessert',
      es: '5 tiras de pollo crujientes, guarnición, salsa y bebida o postre',
    },
  },
  {
    id: 'veggie-halloumi',
    kind: 'adult',
    category: 'veggie',
    price: 10.20,
    image: 'halloumi',
    names: { fr: 'Menu Halloumi', en: 'Halloumi Meal', es: 'Menú Halloumi' },
    subtitles: {
      fr: 'Halloumi grillé, légumes rôtis, accompagnement et boisson ou dessert',
      en: 'Grilled halloumi, roasted vegetables, side and drink or dessert',
      es: 'Halloumi a la parrilla, verduras asadas, guarnición y bebida o postre',
    },
  },
  {
    id: 'veggie-champignon',
    kind: 'adult',
    category: 'veggie',
    price: 9.90,
    image: 'mushroom',
    names: { fr: 'Menu Veggie Champignon', en: 'Mushroom Veggie Meal', es: 'Menú Veggie Champiñón' },
    subtitles: {
      fr: 'Galette champignons et lentilles, fromage, accompagnement et boisson ou dessert',
      en: 'Mushroom and lentil patty, cheese, side and drink or dessert',
      es: 'Hamburguesa de champiñones y lentejas, queso, guarnición y bebida o postre',
    },
  },
  {
    id: 'veggie-spicy',
    kind: 'adult',
    category: 'veggie',
    price: 9.50,
    image: 'veggiebowl',
    names: { fr: 'Menu Veggie Spicy', en: 'Spicy Veggie Meal', es: 'Menú Veggie Picante' },
    subtitles: {
      fr: 'Galette haricots rouges et maïs, sauce piquante, accompagnement et boisson ou dessert',
      en: 'Red bean and corn patty, hot sauce, side and drink or dessert',
      es: 'Hamburguesa de alubias rojas y maíz, salsa picante, guarnición y bebida o postre',
    },
  },
  {
    id: 'enfant-cheese',
    kind: 'child',
    category: 'child',
    price: 5.90,
    image: 'kidsburger',
    names: { fr: 'Menu Enfant Cheeseburger', en: 'Kids Cheeseburger Meal', es: 'Menú Infantil Cheeseburger' },
    subtitles: {
      fr: 'Petit cheeseburger, petites frites ou potatoes, sauce et boisson ou dessert',
      en: 'Small cheeseburger, small fries or wedges, sauce and drink or dessert',
      es: 'Cheeseburger pequeño, patatas pequeñas o gajo, salsa y bebida o postre',
    },
  },
  {
    id: 'enfant-poisson',
    kind: 'child',
    category: 'child',
    price: 5.50,
    image: 'fish',
    names: { fr: 'Menu Enfant Poisson', en: 'Kids Fish Meal', es: 'Menú Infantil Pescado' },
    subtitles: {
      fr: 'Bâtonnets de poisson pané, petites frites ou potatoes, sauce et boisson ou dessert',
      en: 'Breaded fish fingers, small fries or wedges, sauce and drink or dessert',
      es: 'Palitos de pescado empanado, patatas pequeñas o gajo, salsa y bebida o postre',
    },
  },
  {
    id: 'enfant-tenders',
    kind: 'child',
    category: 'child',
    price: 5.80,
    image: 'kidstenders',
    names: { fr: 'Menu Enfant Tenders', en: 'Kids Tenders Meal', es: 'Menú Infantil Tenders' },
    subtitles: {
      fr: '3 aiguillettes de poulet, petites frites ou potatoes, sauce et boisson ou dessert',
      en: '3 chicken tenders, small fries or wedges, sauce and drink or dessert',
      es: '3 tiras de pollo, patatas pequeñas o gajo, salsa y bebida o postre',
    },
  },
];

// --- 5. À LA CARTE (ordre du plateau : Burgers -> Accompagnements -> Boissons -> Desserts) ---
export const ALACARTE = [
  {
    id: 'solo-burger',
    category: 'alacarte',
    kind: 'burger',
    price: 5.90,
    image: 'mini',
    names: { fr: 'Classic Beef (seul)', en: 'Classic Beef Burger', es: 'Classic Beef (suelta)' },
    subtitles: {
      fr: 'Steak bœuf, cheddar, salade et cornichons',
      en: 'Beef patty, cheddar, lettuce and pickles',
      es: 'Carne de res, cheddar, lechuga y pepinillos',
    },
  },
  {
    id: 'solo-double-cheese',
    category: 'alacarte',
    kind: 'burger',
    price: 7.50,
    image: 'burger',
    names: { fr: 'Double Cheese (seul)', en: 'Double Cheeseburger', es: 'Doble Queso (suelta)' },
    subtitles: {
      fr: 'Double steak bœuf, double cheddar fondant et cornichons',
      en: 'Double beef patty, double melted cheddar and pickles',
      es: 'Doble carne de res, doble cheddar fundido y pepinillos',
    },
  },
  {
    id: 'solo-chicken',
    category: 'alacarte',
    kind: 'burger',
    price: 6.50,
    image: 'chicken',
    names: { fr: 'Crispy Chicken (seul)', en: 'Crispy Chicken Burger', es: 'Crispy Chicken (suelta)' },
    subtitles: {
      fr: 'Filet de poulet croustillant, salade et tomates',
      en: 'Crispy chicken fillet, lettuce and tomatoes',
      es: 'Pechuga crujiente, lechuga y tomate',
    },
  },
  {
    id: 'solo-veggie',
    category: 'alacarte',
    kind: 'burger',
    price: 5.80,
    image: 'lettuce',
    names: { fr: 'Burger Veggie (seul)', en: 'Veggie Burger', es: 'Burger Veggie (suelta)' },
    subtitles: {
      fr: 'Galette végétale croustillante, salade et tomates',
      en: 'Crispy plant-based patty, lettuce and tomatoes',
      es: 'Medallón vegetal crujiente, lechuga y tomate',
    },
  },
  {
    id: 'solo-nuggets-6',
    category: 'alacarte',
    kind: 'snack',
    price: 5.20,
    image: 'nuggets',
    names: { fr: 'Boîte de 6 Nuggets', en: '6 Chicken Nuggets', es: 'Caja de 6 Nuggets' },
    subtitles: {
      fr: '6 morceaux de poulet panés dorés et croustillants',
      en: '6 golden crispy breaded chicken nuggets',
      es: '6 nuggets de pollo dorados y crujientes',
    },
  },
  {
    id: 'solo-salad',
    category: 'alacarte',
    kind: 'side',
    price: 4.50,
    image: 'salad',
    names: { fr: 'Petite Salade Fraîcheur', en: 'Side Fresh Salad', es: 'Ensalada pequeña' },
    subtitles: {
      fr: 'Salade verte croquante, tomates et concombre',
      en: 'Crisp green lettuce, tomatoes and cucumber',
      es: 'Lechuga crujiente, tomates y pepino',
    },
  },
  {
    id: 'solo-fries',
    category: 'alacarte',
    kind: 'side',
    price: 3.20,
    image: 'fries',
    names: { fr: 'Frites classiques', en: 'Classic Fries', es: 'Patatas clásicas' },
    subtitles: {
      fr: 'Portion moyenne dorée et croustillante',
      en: 'Crispy golden medium fries',
      es: 'Ración mediana crujiente y dorada',
    },
  },
  {
    id: 'solo-potatoes',
    category: 'alacarte',
    kind: 'side',
    price: 3.50,
    image: 'potatoes',
    names: { fr: 'Potatoes rustiques', en: 'Country Wedges', es: 'Patatas gajo' },
    subtitles: {
      fr: 'Quartiers de pommes de terre épicés',
      en: 'Seasoned potato wedges',
      es: 'Gajos de patata especiados',
    },
  },
  {
    id: 'solo-cola',
    category: 'alacarte',
    kind: 'drink',
    price: 2.80,
    image: 'cola',
    names: { fr: 'Coca-Cola (50 cl)', en: 'Coca-Cola (500 ml)', es: 'Coca-Cola (500 ml)' },
    subtitles: {
      fr: 'Boisson fraîche gazeuse en format standard',
      en: 'Chilled sparkling drink',
      es: 'Refresco bien frío',
    },
  },
  {
    id: 'solo-water',
    category: 'alacarte',
    kind: 'drink',
    price: 2.00,
    image: 'water',
    names: { fr: 'Eau minérale (50 cl)', en: 'Mineral Water (500 ml)', es: 'Agua mineral (500 ml)' },
    subtitles: {
      fr: 'Eau de source plate bien fraîche',
      en: 'Chilled still spring water',
      es: 'Agua mineral natural fría',
    },
  },
  {
    id: 'solo-icecream',
    category: 'alacarte',
    kind: 'dessert',
    price: 2.90,
    image: 'icecream',
    names: { fr: 'Glace vanille', en: 'Vanilla ice cream', es: 'Helado de vainilla' },
    subtitles: {
      fr: 'Crème glacée onctueuse à la vanille',
      en: 'Creamy vanilla ice cream',
      es: 'Cremoso helado de vainilla',
    },
  },
  {
    id: 'solo-cookie',
    category: 'alacarte',
    kind: 'dessert',
    price: 2.50,
    image: 'cookie',
    names: { fr: 'Cookie aux pépites', en: 'Chocolate chip cookie', es: 'Cookie con pepitas' },
    subtitles: {
      fr: 'Grand cookie tiède au chocolat',
      en: 'Warm chocolate chip cookie',
      es: 'Cookie grande con pepitas de chocolate',
    },
  },
  // --- Ajouts (en fin de liste pour garder les QR déjà générés valides) ---
  {
    id: 'solo-bacon',
    category: 'alacarte',
    kind: 'burger',
    price: 7.90,
    image: 'burgersolo',
    names: { fr: 'Bacon BBQ (seul)', en: 'Bacon BBQ Burger', es: 'Bacon BBQ (suelta)' },
    subtitles: {
      fr: 'Steak bœuf, bacon, cheddar et sauce barbecue',
      en: 'Beef patty, bacon, cheddar and barbecue sauce',
      es: 'Carne de res, bacon, cheddar y salsa barbacoa',
    },
  },
  {
    id: 'solo-wrap',
    category: 'alacarte',
    kind: 'snack',
    price: 5.50,
    image: 'wrapsolo',
    names: { fr: 'Wrap Poulet (seul)', en: 'Chicken Wrap', es: 'Wrap de Pollo (suelto)' },
    subtitles: {
      fr: 'Poulet croustillant, salade et sauce maison',
      en: 'Crispy chicken, lettuce and house sauce',
      es: 'Pollo crujiente, lechuga y salsa especial',
    },
  },
  {
    id: 'solo-wings',
    category: 'alacarte',
    kind: 'snack',
    price: 6.20,
    image: 'wings',
    names: { fr: 'Ailes de poulet (×6)', en: 'Chicken Wings (×6)', es: 'Alitas de pollo (×6)' },
    subtitles: {
      fr: 'Ailes marinées et grillées, sauce au choix',
      en: 'Marinated grilled wings',
      es: 'Alitas marinadas a la parrilla',
    },
  },
  {
    id: 'solo-fries-large',
    category: 'alacarte',
    kind: 'side',
    price: 3.90,
    image: 'bigfries',
    names: { fr: 'Grandes frites', en: 'Large fries', es: 'Patatas grandes' },
    subtitles: {
      fr: 'Grande portion de frites classiques',
      en: 'Large portion of classic fries',
      es: 'Ración grande de patatas clásicas',
    },
  },
  {
    id: 'solo-sauce-bbq',
    category: 'alacarte',
    kind: 'side',
    supplement: true,
    price: 0.50,
    image: 'Barbecue',
    names: { fr: 'Sauce barbecue', en: 'Barbecue sauce', es: 'Salsa barbacoa' },
    subtitles: {
      fr: 'Pot de sauce en plus',
      en: 'Extra sauce pot',
      es: 'Tarrina de salsa extra',
    },
  },
  {
    id: 'solo-sauce-mayo',
    category: 'alacarte',
    kind: 'side',
    supplement: true,
    price: 0.50,
    image: 'Mayonnaise',
    names: { fr: 'Sauce mayonnaise', en: 'Mayonnaise', es: 'Mayonesa' },
    subtitles: {
      fr: 'Pot de sauce en plus',
      en: 'Extra sauce pot',
      es: 'Tarrina de salsa extra',
    },
  },
  {
    id: 'solo-icetea',
    category: 'alacarte',
    kind: 'drink',
    price: 2.80,
    image: 'Ice Tea',
    names: { fr: 'Ice Tea (50 cl)', en: 'Iced Tea (500 ml)', es: 'Té helado (500 ml)' },
    subtitles: {
      fr: 'Thé glacé à la pêche',
      en: 'Peach iced tea',
      es: 'Té helado de melocotón',
    },
  },
  {
    id: 'solo-orange',
    category: 'alacarte',
    kind: 'drink',
    price: 2.90,
    image: "Jus d'orange",
    names: { fr: "Jus d'orange (33 cl)", en: 'Orange juice (330 ml)', es: 'Zumo de naranja (330 ml)' },
    subtitles: {
      fr: '100 % pur jus',
      en: '100% pure juice',
      es: 'Zumo 100 % natural',
    },
  },
  {
    id: 'solo-apple',
    category: 'alacarte',
    kind: 'drink',
    price: 2.50,
    image: 'Jus de pomme',
    names: { fr: 'Jus de pomme (20 cl)', en: 'Apple juice (200 ml)', es: 'Zumo de manzana (200 ml)' },
    subtitles: {
      fr: 'Petite bouteille, idéale pour les enfants',
      en: 'Small bottle, ideal for kids',
      es: 'Botella pequeña, ideal para niños',
    },
  },
  {
    id: 'solo-cola-large',
    category: 'alacarte',
    kind: 'drink',
    price: 3.50,
    image: 'cola',
    names: { fr: 'Coca-Cola (75 cl)', en: 'Coca-Cola (750 ml)', es: 'Coca-Cola (750 ml)' },
    subtitles: {
      fr: 'Grand format à partager',
      en: 'Large size to share',
      es: 'Tamaño grande para compartir',
    },
  },
  {
    id: 'solo-chocolate',
    category: 'alacarte',
    kind: 'dessert',
    price: 2.90,
    image: 'chocolateicecream',
    names: { fr: 'Glace chocolat', en: 'Chocolate ice cream', es: 'Helado de chocolate' },
    subtitles: {
      fr: 'Crème glacée au chocolat noir',
      en: 'Dark chocolate ice cream',
      es: 'Helado de chocolate negro',
    },
  },
  {
    id: 'solo-fruit',
    category: 'alacarte',
    kind: 'dessert',
    price: 2.20,
    image: 'fruit',
    names: { fr: 'Salade de fruits', en: 'Fruit salad', es: 'Macedonia de frutas' },
    subtitles: {
      fr: 'Fruits frais de saison',
      en: 'Fresh seasonal fruit',
      es: 'Fruta fresca de temporada',
    },
  },
  {
    id: 'solo-yogurt',
    category: 'alacarte',
    kind: 'dessert',
    price: 1.90,
    image: 'yogurt',
    names: { fr: 'Yaourt à boire', en: 'Drinking yogurt', es: 'Yogur bebible' },
    subtitles: {
      fr: 'Yaourt nature sucré, format enfant',
      en: 'Sweetened plain yogurt, kids size',
      es: 'Yogur natural azucarado, tamaño infantil',
    },
  },
  // Supplément proposé dans la personnalisation compacte du mode pressé (jamais coché d'office).
  {
    id: 'supp-cheddar',
    category: 'alacarte',
    kind: 'side',
    supplement: true,
    price: 0.80,
    image: 'Fromage',
    names: { fr: 'Supplément cheddar', en: 'Extra cheddar', es: 'Extra de cheddar' },
    subtitles: {
      fr: 'Une tranche de cheddar en plus',
      en: 'An extra slice of cheddar',
      es: 'Una loncha de cheddar extra',
    },
  },
];

// Photos illustratives via Unsplash (avec pictogramme de secours si hors-ligne)
const PHOTO = {
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=640&q=85&fit=crop',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=640&q=85&fit=crop',
  kids: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=640&q=85&fit=crop',
  beef: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=85&fit=crop',
  chicken: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=400&q=85&fit=crop',
  lettuce: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=320&q=85&fit=crop',
  tomato: 'https://images.unsplash.com/photo-1546470427-e5b89f3ced7d?w=320&q=85&fit=crop',
  cucumber: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=320&q=85&fit=crop',
  fries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=85&fit=crop',
  potatoes: 'https://images.unsplash.com/photo-1773848948025-275cc700d34a?w=400&q=85&fit=crop',
  nuggets: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=85&fit=crop',
  mini: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=85&fit=crop',
  water: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=350&q=85&fit=crop',
  cola: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=350&q=85&fit=crop',
  cookie: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=350&q=85&fit=crop',
  icecream: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=350&q=85&fit=crop',
  chocolateicecream: 'https://images.unsplash.com/photo-1674595605055-fa617cb4f8d7?w=350&q=85&fit=crop',
  yogurt: 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?w=350&q=85&fit=crop',
  fruit: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=350&q=85&fit=crop',
  bacon: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=85&fit=crop',
  bigbeef: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&q=85&fit=crop',
  steakhouse: 'https://images.unsplash.com/photo-1550317138-10000687a72b?w=400&q=85&fit=crop',
  montagnard: 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?w=400&q=85&fit=crop',
  chickenwrap: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=85&fit=crop',
  spicychicken: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?w=400&q=85&fit=crop',
  tenders: 'https://images.unsplash.com/photo-1600555379765-f82335a7b1b0?w=400&q=85&fit=crop',
  kidstenders: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&q=85&fit=crop',
  veggiewrap: 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=400&q=85&fit=crop',
  halloumi: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400&q=85&fit=crop',
  mushroom: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?w=400&q=85&fit=crop',
  veggiebowl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=85&fit=crop',
  kidsburger: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&q=85&fit=crop',
  fish: 'https://images.unsplash.com/photo-1599921841143-819065a55cc6?w=400&q=85&fit=crop',
  wings: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&q=85&fit=crop',
  burgersolo: 'https://images.unsplash.com/photo-1603064752734-4c48eff53d05?w=400&q=85&fit=crop',
  wrapsolo: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&q=85&fit=crop',
  bigfries: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400&q=85&fit=crop',
};

const BITS = {
  'Bœuf': { image: 'beef' }, 'Poulet': { image: 'chicken' }, 'Sans viande': { empty: true },
  'Salade': { image: 'lettuce' }, 'Cornichons': { ingredient: 'pickles' }, 'Fromage': { ingredient: 'cheese' },
  'Tomates': { image: 'tomato' }, 'Concombre': { image: 'cucumber' }, 'Maïs': { ingredient: 'corn' },
  'Frites classiques': { image: 'fries' }, 'Petites frites': { image: 'fries' }, 'Potatoes rustiques': { image: 'potatoes' },
  'Eau': { image: 'water' }, 'Coca-Cola': { image: 'cola' }, 'Ice Tea': { drink: '#ad5b29', garnish: '🍋' },
  'Jus de pomme': { drink: '#d8a645', garnish: '🍎' }, "Jus d'orange": { drink: '#f69019', garnish: '🍊' },
  'Cookie': { image: 'cookie' }, 'Glace vanille': { image: 'icecream' }, 'Glace chocolat': { image: 'chocolateicecream' },
  'Mini glace': { image: 'icecream' }, 'Compote': { purée: '#d5ba68' }, 'Yaourt': { image: 'yogurt' }, 'Fruit': { image: 'fruit' },
  'Ketchup': { sauce: '#cf0c16' }, 'Mayonnaise': { sauce: '#f1dfab' },
  'Barbecue': { sauce: '#24130d' }, 'Sans sauce': { empty: true },
  'Vinaigrette': { sauce: '#987233' }, 'César': { sauce: '#e5d7a8' },
};

export const OPT_LABEL = {
  'Bœuf': { fr: 'Bœuf', en: 'Beef', es: 'Carne' },
  'Poulet': { fr: 'Poulet', en: 'Chicken', es: 'Pollo' },
  'Sans viande': { fr: 'Sans viande', en: 'No meat', es: 'Sin carne' },
  'Salade': { fr: 'Salade', en: 'Lettuce', es: 'Lechuga' },
  'Cornichons': { fr: 'Cornichons', en: 'Pickles', es: 'Pepinillos' },
  'Fromage': { fr: 'Fromage', en: 'Cheese', es: 'Queso' },
  'Tomates': { fr: 'Tomates', en: 'Tomatoes', es: 'Tomates' },
  'Concombre': { fr: 'Concombre', en: 'Cucumber', es: 'Pepino' },
  'Maïs': { fr: 'Maïs', en: 'Corn', es: 'Maíz' },
  'Frites classiques': { fr: 'Frites classiques', en: 'Classic fries', es: 'Patatas clásicas' },
  'Petites frites': { fr: 'Petites frites', en: 'Small fries', es: 'Patatas pequeñas' },
  'Potatoes rustiques': { fr: 'Potatoes rustiques', en: 'Country wedges', es: 'Patatas gajo' },
  'Eau': { fr: 'Eau', en: 'Water', es: 'Agua' },
  'Coca-Cola': { fr: 'Coca-Cola', en: 'Coca-Cola', es: 'Coca-Cola' },
  'Ice Tea': { fr: 'Ice Tea', en: 'Iced Tea', es: 'Té helado' },
  'Jus de pomme': { fr: 'Jus de pomme', en: 'Apple juice', es: 'Zumo de manzana' },
  "Jus d'orange": { fr: "Jus d'orange", en: 'Orange juice', es: 'Zumo de naranja' },
  'Cookie': { fr: 'Cookie', en: 'Cookie', es: 'Cookie' },
  'Glace vanille': { fr: 'Glace vanille', en: 'Vanilla ice cream', es: 'Helado vainilla' },
  'Glace chocolat': { fr: 'Glace chocolat', en: 'Chocolate ice cream', es: 'Helado chocolate' },
  'Mini glace': { fr: 'Mini glace', en: 'Mini ice cream', es: 'Mini helado' },
  'Compote': { fr: 'Compote', en: 'Apple sauce', es: 'Compota' },
  'Yaourt': { fr: 'Yaourt', en: 'Yogurt', es: 'Yogur' },
  'Fruit': { fr: 'Fruit', en: 'Fresh fruit', es: 'Fruta' },
  'Ketchup': { fr: 'Ketchup', en: 'Ketchup', es: 'Kétchup' },
  'Mayonnaise': { fr: 'Mayonnaise', en: 'Mayonnaise', es: 'Mayonesa' },
  'Barbecue': { fr: 'Barbecue', en: 'Barbecue', es: 'Barbacoa' },
  'Sans sauce': { fr: 'Sans sauce', en: 'No sauce', es: 'Sin salsa' },
  'Vinaigrette': { fr: 'Vinaigrette', en: 'Vinaigrette', es: 'Vinagreta' },
  'César': { fr: 'César', en: 'Caesar sauce', es: 'Salsa César' },
};

// Dictionnaire partagé par l'appli et la borne pour le QR compact (src/fidelite/qr.js).
export const QR_IDS = { menus: MENUS.map(menu => menu.id), extras: ALACARTE.map(ex => ex.id), options: Object.keys(OPT_LABEL) };

export const COPY = {
  fr: {
    cartAria: 'Voir mon panier',
    cancelOrder: 'Annuler',
    welcomeEyebrow: 'BIENVENUE CHEZ FASTFOOD',
    welcomeTitle: 'Une petite faim ?',
    welcomeSub: 'Composez votre repas à votre goût.',
    welcomeCta: 'Commencer ma commande',
    resumeCta: 'Reprendre ma commande',
    diningEyebrow: 'MODE DE RETRAIT',
    diningTitle: 'Sur place ou à emporter ?',
    diningSub: 'Choisissez comment vous souhaitez déguster votre commande.',
    dineIn: 'Sur place',
    dineInSub: 'Service sur plateau en salle',
    takeAway: 'À emporter',
    takeAwaySub: 'Préparé en sac prêt à emporter',
    backHome: "← Retour à l'accueil",
    step1Eyebrow: 'ÉTAPE 1 · LA CARTE',
    step1Title: 'Nos menus & produits',
    step1Sub: 'Menus bœuf, poulet, veggie, enfants ou produits à la carte.',
    tabs: [
      ['all', 'Tous'],
      ['beef', 'Menus Bœuf'],
      ['chicken', 'Menus Poulet'],
      ['veggie', 'Salades & Veggie'],
      ['child', 'Menus Enfants'],
      ['alacarte', 'À la carte'],
    ],
    sectionsOrder: [
      { id: 'beef', title: '🍔 Menus Bœuf' },
      { id: 'chicken', title: '🍗 Menus Poulet' },
      { id: 'veggie', title: '🥗 Salades & Veggie' },
      { id: 'child', title: '🧒 Menus Enfants' },
      { id: 'alacarte', title: '🍟 À la carte' },
    ],
    itemsWord: 'produits',
    popularBadge: 'Best-seller',
    categoryTags: {
      beef: 'Menu bœuf',
      chicken: 'Menu poulet',
      veggie: 'Veggie / Salade',
      child: 'Menu enfant',
    },
    soloTags: {
      burger: 'Burger seul',
      snack: 'Poulet & Snacks',
      side: 'Accompagnement',
      drink: 'Boisson',
      dessert: 'Dessert',
    },
    chooseBtn: 'Choisir +',
    customEyebrow: 'PERSONNALISATION · MENU N°',
    customSub: 'Complétez les étapes obligatoires pour ajouter ce menu à votre panier.',
    reqTodo: '* Obligatoire',
    reqOk: '✓ Choisi',
    optTag: 'Optionnel',
    sections: {
      protein: '🥩 Choix de la viande',
      side: '🍟 Choix de l’accompagnement',
      saladSauce: '🥗 Sauce de la salade',
      sauce: '🥣 Choix de la sauce',
      finishTitle: '🥤 Boisson ou 🍨 dessert',
      finishNote: 'Votre menu comprend une boisson ou un dessert au choix.',
      drinkTitle: '🥤 Boisson',
      dessertTitle: '🍨 Dessert',
      ingredientsTitle: '🥬 Ingrédients à retirer',
      ingredientsNote: 'Tout est inclus par défaut. Touchez une carte pour retirer ou remettre un ingrédient.',
    },
    fieldNames: {
      protein: 'Viande',
      side: 'Accompagnement',
      sauce: 'Sauce',
      finish: 'Boisson ou dessert',
    },
    missingHintPrefix: 'Choix requis restants : ',
    includedState: '✓ Inclus',
    removedState: 'Retiré ✕',
    cancelCustom: '← Annuler ce menu',
    finishCustom: 'Terminer →',
    cartEyebrow: 'RÉCAPITULATIF',
    cartTitle: 'Mon panier',
    cartSub: 'Vérifiez vos menus personnalisés et vos produits à la carte.',
    emptyTitle: 'Panier vide',
    emptyCta: 'Choisir des produits',
    toCustom: 'À personnaliser',
    sidePick: 'Accompagnement',
    saladLabel: 'Salade',
    finishPick: 'Boisson ou dessert',
    removedPrefix: 'Sans : ',
    editBtn: 'Modifier',
    removeBtn: 'Retirer',
    duplicateAria: 'Ajouter un autre',
    cancelEyebrow: 'CONFIRMATION',
    cancelModalTitle: 'Annuler votre commande en cours ?',
    cancelModalSub: 'Tous les articles déjà ajoutés à votre panier seront supprimés.',
    cancelModalYes: 'Oui, annuler la commande',
    cancelModalNo: 'Non, continuer ma commande',
    upsellEyebrow: 'UNE PETITE DOUCEUR ?',
    upsellTitle: 'Un dessert en plus ?',
    upsellAdd: '+ Ajouter',
    serviceLabel: 'Service',
    switchService: 'Changer',
    subtotal: 'Sous-total',
    total: 'Total',
    addAnother: '← Ajouter un autre produit',
    payEyebrow: 'PAIEMENT',
    payTitle: 'Règlement',
    paySub: 'Choisissez votre moyen de paiement.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Carte bancaire sans contact' },
      { id: 'cash', icon: '💶', label: 'Espèces au comptoir' },
    ],
    amountDue: 'À régler',
    backCart: '← Retour au panier',
    simNote: "Prototype étudiant : aucun paiement réel n'est effectué.",
    doneTitle: 'Commande validée !',
    doneSubCard: 'Merci, bon appétit !',
    doneSubCash: 'Merci ! Veuillez régler votre commande directement au comptoir.',
    orderNoPrefix: 'Commande n° ',
    preparing: 'En préparation',
    newOrder: 'Nouvelle commande',
    footerTotal: 'Total de la commande',
    footerCart: 'Mon panier →',
    footerPay: 'Passer au paiement →',
    footerConfirm: 'Confirmer →',
  },
  en: {
    cartAria: 'View cart',
    cancelOrder: 'Cancel',
    welcomeEyebrow: 'WELCOME TO FASTFOOD',
    welcomeTitle: 'Feeling hungry?',
    welcomeSub: 'Build your meal just the way you like it.',
    welcomeCta: 'Start my order',
    resumeCta: 'Resume my order',
    diningEyebrow: 'DINING OPTION',
    diningTitle: 'Eat in or take away?',
    diningSub: 'Choose how you would like to enjoy your meal.',
    dineIn: 'Eat in',
    dineInSub: 'Served on a tray in our dining area',
    takeAway: 'Take away',
    takeAwaySub: 'Packed in a bag to go',
    backHome: '← Back to home',
    step1Eyebrow: 'STEP 1 · MENU',
    step1Title: 'Our menus & items',
    step1Sub: 'Beef, chicken, veggie, kids meals or à la carte.',
    tabs: [
      ['all', 'All'],
      ['beef', 'Beef Meals'],
      ['chicken', 'Chicken Meals'],
      ['veggie', 'Salads & Veggie'],
      ['child', 'Kids Meals'],
      ['alacarte', 'À la carte'],
    ],
    sectionsOrder: [
      { id: 'beef', title: '🍔 Beef Meals' },
      { id: 'chicken', title: '🍗 Chicken Meals' },
      { id: 'veggie', title: '🥗 Salads & Veggie' },
      { id: 'child', title: '🧒 Kids Meals' },
      { id: 'alacarte', title: '🍟 À la carte' },
    ],
    itemsWord: 'items',
    popularBadge: 'Best-seller',
    categoryTags: {
      beef: 'Beef meal',
      chicken: 'Chicken meal',
      veggie: 'Veggie / Salad',
      child: 'Kids meal',
    },
    soloTags: {
      burger: 'Single burger',
      snack: 'Chicken & Snacks',
      side: 'Side',
      drink: 'Drink',
      dessert: 'Dessert',
    },
    chooseBtn: 'Choose +',
    customEyebrow: 'CUSTOMIZE · MEAL #',
    customSub: 'Please complete all required choices to add this meal to your cart.',
    reqTodo: '* Required',
    reqOk: '✓ Selected',
    optTag: 'Optional',
    sections: {
      protein: '🥩 Choose your meat',
      side: '🍟 Choose your side',
      saladSauce: '🥗 Salad dressing',
      sauce: '🥣 Choose your sauce',
      finishTitle: '🥤 Drink or 🍨 dessert',
      finishNote: 'Your meal includes your choice of a drink or dessert.',
      drinkTitle: '🥤 Drink',
      dessertTitle: '🍨 Dessert',
      ingredientsTitle: '🥬 Ingredients to remove',
      ingredientsNote: 'Everything is included by default. Tap a card to remove or add an ingredient back.',
    },
    fieldNames: {
      protein: 'Meat',
      side: 'Side',
      sauce: 'Sauce',
      finish: 'Drink or dessert',
    },
    missingHintPrefix: 'Remaining required choices: ',
    includedState: '✓ Included',
    removedState: 'Removed ✕',
    cancelCustom: '← Cancel meal',
    finishCustom: 'Done →',
    cartEyebrow: 'SUMMARY',
    cartTitle: 'My cart',
    cartSub: 'Review your customized meals and à la carte items.',
    emptyTitle: 'Empty cart',
    emptyCta: 'Choose items',
    toCustom: 'Customize',
    sidePick: 'Side',
    saladLabel: 'Salad',
    finishPick: 'Drink or dessert',
    removedPrefix: 'No: ',
    editBtn: 'Edit',
    removeBtn: 'Remove',
    duplicateAria: 'Add another',
    cancelEyebrow: 'CONFIRMATION',
    cancelModalTitle: 'Cancel your current order?',
    cancelModalSub: 'All items already added to your cart will be removed.',
    cancelModalYes: 'Yes, cancel order',
    cancelModalNo: 'No, continue my order',
    upsellEyebrow: 'SWEET TREAT?',
    upsellTitle: 'Add an extra dessert?',
    upsellAdd: '+ Add',
    serviceLabel: 'Service',
    switchService: 'Switch',
    subtotal: 'Subtotal',
    total: 'Total',
    addAnother: '← Add more items',
    payEyebrow: 'PAYMENT',
    payTitle: 'Checkout',
    paySub: 'Select your payment method.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Contactless card' },
      { id: 'cash', icon: '💶', label: 'Cash at counter' },
    ],
    amountDue: 'Amount due',
    backCart: '← Back to cart',
    simNote: 'Student prototype: no real payment is processed.',
    doneTitle: 'Order confirmed!',
    doneSubCard: 'Thank you, enjoy your meal!',
    doneSubCash: 'Thank you! Please pay at the counter.',
    orderNoPrefix: 'Order #',
    preparing: 'Preparing',
    newOrder: 'New order',
    footerTotal: 'Order total',
    footerCart: 'My cart →',
    footerPay: 'Proceed to payment →',
    footerConfirm: 'Confirm →',
  },
  es: {
    cartAria: 'Ver mi carrito',
    cancelOrder: 'Cancelar',
    welcomeEyebrow: 'BIENVENIDO A FASTFOOD',
    welcomeTitle: '¿Tienes hambre?',
    welcomeSub: 'Prepara tu comida exactamente a tu gusto.',
    welcomeCta: 'Empezar mi pedido',
    resumeCta: 'Continuar mi pedido',
    diningEyebrow: 'TIPO DE SERVICIO',
    diningTitle: '¿Para comer aquí o para llevar?',
    diningSub: 'Elige cómo prefieres disfrutar de tu pedido.',
    dineIn: 'Comer aquí',
    dineInSub: 'Servido en bandeja en el salón',
    takeAway: 'Para llevar',
    takeAwaySub: 'En bolsa listo para llevar',
    backHome: '← Volver al inicio',
    step1Eyebrow: 'PASO 1 · LA CARTA',
    step1Title: 'Menús y a la carta',
    step1Sub: 'Menús de carne, pollo, veggie, infantil o productos sueltos.',
    tabs: [
      ['all', 'Todos'],
      ['beef', 'Menús Carne'],
      ['chicken', 'Menús Pollo'],
      ['veggie', 'Ensaladas & Veggie'],
      ['child', 'Menús Infantil'],
      ['alacarte', 'A la carta'],
    ],
    sectionsOrder: [
      { id: 'beef', title: '🍔 Menús Carne' },
      { id: 'chicken', title: '🍗 Menús Pollo' },
      { id: 'veggie', title: '🥗 Ensaladas & Veggie' },
      { id: 'child', title: '🧒 Menús Infantil' },
      { id: 'alacarte', title: '🍟 A la carta' },
    ],
    itemsWord: 'productos',
    popularBadge: 'Top ventas',
    categoryTags: {
      beef: 'Menú carne',
      chicken: 'Menú pollo',
      veggie: 'Veggie / Ensalada',
      child: 'Menú infantil',
    },
    soloTags: {
      burger: 'Burger suelta',
      snack: 'Pollo & Snacks',
      side: 'Guarnición',
      drink: 'Bebida',
      dessert: 'Postre',
    },
    chooseBtn: 'Elegir +',
    customEyebrow: 'PERSONALIZACIÓN · MENÚ N.º',
    customSub: 'Completa todas las opciones obligatorias para añadir el menú.',
    reqTodo: '* Obligatorio',
    reqOk: '✓ Elegido',
    optTag: 'Opcional',
    sections: {
      protein: '🥩 Elige la carne',
      side: '🍟 Elige la guarnición',
      saladSauce: '🥗 Salsa para la ensalada',
      sauce: '🥣 Elige la salsa',
      finishTitle: '🥤 Bebida o 🍨 postre',
      finishNote: 'Tu menú incluye una bebida o un postre a elegir.',
      drinkTitle: '🥤 Bebida',
      dessertTitle: '🍨 Postre',
      ingredientsTitle: '🥬 Ingredientes a retirar',
      ingredientsNote: 'Todo está incluido por defecto. Toca una tarjeta para retirar o volver a añadir un ingrediente.',
    },
    fieldNames: {
      protein: 'Carne',
      side: 'Guarnición',
      sauce: 'Salsa',
      finish: 'Bebida o postre',
    },
    missingHintPrefix: 'Opciones obligatorias restantes: ',
    includedState: '✓ Incluido',
    removedState: 'Retirado ✕',
    cancelCustom: '← Cancelar menú',
    finishCustom: 'Terminar →',
    cartEyebrow: 'RESUMEN',
    cartTitle: 'Mi carrito',
    cartSub: 'Revisa tus menús personalizados y productos a la carta.',
    emptyTitle: 'Carrito vacío',
    emptyCta: 'Elegir productos',
    toCustom: 'Personalizar',
    sidePick: 'Guarnición',
    saladLabel: 'Ensalada',
    finishPick: 'Bebida o postre',
    removedPrefix: 'Sin: ',
    editBtn: 'Editar',
    removeBtn: 'Quitar',
    duplicateAria: 'Añadir otro',
    cancelEyebrow: 'CONFIRMACIÓN',
    cancelModalTitle: '¿Cancelar tu pedido actual?',
    cancelModalSub: 'Se eliminarán todos los productos ya añadidos a tu carrito.',
    cancelModalYes: 'Sí, cancelar pedido',
    cancelModalNo: 'No, seguir con mi pedido',
    upsellEyebrow: '¿ALGO DULCE?',
    upsellTitle: '¿Un postre extra?',
    upsellAdd: '+ Añadir',
    serviceLabel: 'Servicio',
    switchService: 'Cambiar',
    subtotal: 'Subtotal',
    total: 'Total',
    addAnother: '← Añadir otro producto',
    payEyebrow: 'PAGO',
    payTitle: 'Pago',
    paySub: 'Elige tu método de pago.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Tarjeta sin contacto' },
      { id: 'cash', icon: '💶', label: 'Efectivo en mostrador' },
    ],
    amountDue: 'A pagar',
    backCart: '← Volver al carrito',
    simNote: 'Prototipo estudiantil: no se realiza ningún pago real.',
    doneTitle: '¡Pedido confirmado!',
    doneSubCard: '¡Gracias, buen provecho!',
    doneSubCash: '¡Gracias! Paga tu pedido directamente en el mostrador.',
    orderNoPrefix: 'Pedido n.º ',
    preparing: 'En preparación',
    newOrder: 'Nuevo pedido',
    footerTotal: 'Total del pedido',
    footerCart: 'Mi carrito →',
    footerPay: 'Ir al pago →',
    footerConfirm: 'Confirmar →',
  },
};

export const MENU_DEFAULTS = {
  'classic-beef': ['Salade', 'Cornichons', 'Fromage'],
  'double-cheese': ['Salade', 'Cornichons', 'Fromage'],
  'bacon-beef': ['Salade', 'Cornichons', 'Fromage'],
  'crispy-chicken': ['Salade', 'Tomates', 'Fromage'],
  'chicken-classic': ['Salade', 'Tomates', 'Fromage'],
  'veggie': ['Salade', 'Tomates', 'Fromage'],
  'salade': ['Salade', 'Tomates', 'Concombre', 'Maïs'],
  'enfant-burger': ['Salade', 'Cornichons', 'Fromage'],
  'big-beef': ['Salade', 'Tomates', 'Cornichons', 'Fromage'],
  'wrap-chicken': ['Salade', 'Tomates', 'Fromage'],
  'veggie-wrap': ['Salade', 'Tomates', 'Concombre'],
  'enfant-wrap': ['Salade', 'Fromage'],
  'steakhouse': ['Salade', 'Cornichons', 'Fromage'],
  'montagnard': ['Salade', 'Cornichons', 'Fromage'],
  'spicy-chicken': ['Salade', 'Tomates', 'Fromage'],
  'veggie-halloumi': ['Salade', 'Tomates', 'Concombre'],
  'veggie-champignon': ['Salade', 'Tomates', 'Fromage'],
  'veggie-spicy': ['Salade', 'Tomates', 'Maïs'],
  'enfant-cheese': ['Salade', 'Cornichons', 'Fromage'],
};

export const MONEY = (n, lang = 'fr') =>
  n.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
  });

export const menuOf = id => MENUS.find(menu => menu.id === id);
export const optText = (value, lang) => OPT_LABEL[value]?.[lang] || value;

export const choices = (item, field) => {
  if (field === 'protein') return ['Poulet', 'Bœuf', 'Sans viande'];
  if (field === 'side') {
    return item.menuId.startsWith('enfant-')
      ? ['Petites frites', 'Potatoes rustiques']
      : ['Frites classiques', 'Potatoes rustiques'];
  }
  if (field === 'sauce') {
    if (item.menuId === 'salade') return ['Vinaigrette', 'César', 'Sans sauce'];
    if (item.menuId === 'enfant-nuggets' || item.menuId === 'box-nuggets') {
      return ['Barbecue', 'Ketchup', 'Mayonnaise', 'Sans sauce'];
    }
    return ['Ketchup', 'Mayonnaise', 'Barbecue', 'Sans sauce'];
  }
  return [];
};

export const drinkChoices = item =>
  item.menuId.startsWith('enfant-') ? ['Eau', 'Jus de pomme', "Jus d'orange"] : ['Eau', 'Coca-Cola', 'Ice Tea'];

export const dessertChoices = item =>
  item.menuId.startsWith('enfant-') ? ['Mini glace', 'Compote', 'Yaourt'] : ['Cookie', 'Glace vanille', 'Fruit'];

const fieldSet = requiredMenuFields;
const missingFields = missingMenuFields;

export function FoodPicture({ value, className = '' }) {
  const visual = BITS[value] || { image: value };
  if (visual.sauce) {
    return (
      <span className={'food-photo sauce-photo ' + className} aria-hidden="true">
        <span className="sauce-bowl">
          <span className="sauce-surface" style={{ '--sauce-color': visual.sauce }} />
        </span>
      </span>
    );
  }
  if (visual.ingredient) {
    return (
      <span className={'food-photo ingredient-illustration ingredient-' + visual.ingredient + ' ' + className} aria-hidden="true">
        <span className="ingredient-piece p1" />
        <span className="ingredient-piece p2" />
        <span className="ingredient-piece p3" />
        {visual.ingredient === 'corn' && <span className="ingredient-piece p4" />}
      </span>
    );
  }
  if (visual.drink) {
    return (
      <span className={'food-photo illustrated-drink ' + className} aria-hidden="true">
        <span className="drink-cup" style={{ '--drink-color': visual.drink }}>
          <span className="drink-straw" />
        </span>
        <span className="drink-garnish">{visual.garnish}</span>
      </span>
    );
  }
  if (visual.purée) {
    return (
      <span className={'food-photo illustrated-compote ' + className} aria-hidden="true">
        <span className="compote-cup">
          <span className="compote-top" />
        </span>
        <span className="compote-apple">🍎</span>
      </span>
    );
  }
  if (visual.empty) {
    return <span className={'food-photo empty-photo ' + className} aria-hidden="true">∅</span>;
  }
  const fallback = {
    burger: '🍔', salad: '🥗', kids: '🍗', beef: '🥩', chicken: '🍗', plant: '🥬',
    lettuce: '🥬', pickles: '🥒', cheese: '🧀', tomato: '🍅', cucumber: '🥒', corn: '🌽',
    fries: '🍟', potatoes: '🍟', nuggets: '🍗', mini: '🍔', water: '💧', cola: '🥤',
    juice: '🧃', cookie: '🍪', icecream: '🍦', chocolateicecream: '🍫', yogurt: '🥣', fruit: '🍎',
  };
  return (
    <span className={'food-photo ' + className}>
      <span className="photo-fallback" aria-hidden="true">{fallback[visual.image] || '🍽️'}</span>
      <img
        alt=""
        loading="lazy"
        src={PHOTO[visual.image] || PHOTO.burger}
        onError={event => {
          event.currentTarget.style.display = 'none';
        }}
      />
    </span>
  );
}

export function PhotoChoice({ options, selected, onSelect, compact = false, lang = 'fr' }) {
  return (
    <div className={'photo-choice-grid' + (compact ? ' compact-choices' : '')}>
      {options.map(value => (
        <button
          key={value}
          type="button"
          className={'photo-choice' + (selected === value ? ' picked' : '')}
          onClick={() => onSelect(value)}
          aria-pressed={selected === value}
        >
          <FoodPicture value={value} />
          <span className="photo-choice-name">{optText(value, lang)}</span>
          <span className="photo-choice-check" aria-hidden="true">{selected === value ? '✓' : ''}</span>
        </button>
      ))}
    </div>
  );
}

function Section({ title, children, note, badge, badgeType = 'todo' }) {
  return (
    <section className="custom-box visual-section">
      <div className="custom-title">
        <h2>{title}</h2>
        {badge && <span className={'section-req-badge ' + badgeType}>{badge}</span>}
      </div>
      {note && <p className="visual-note">{note}</p>}
      {children}
    </section>
  );
}


function SavingsOrder({ title, rows, lang, discount, extraTotal, total, onChangeQty }) {
  const f = FAMILLE[lang];
  return <section className="family-mini-cart">
    <h3>{title}</h3>
    {rows.filter(menu => menu.qty > 0).map(menu => <div className="family-mini-row" key={menu.id}>
      <FoodPicture value={menu.image} className="family-mini-photo" />
      <div className="family-mini-description">
        <strong>{menu.qty} × {menu.names[lang]}</strong>
        <small>{MONEY(menu.price, lang)} / menu</small>
      </div>
      {onChangeQty && <div className="family-mini-controls">
        <button type="button" aria-label={'− ' + menu.names[lang]} onClick={() => onChangeQty(menu.id, -1)}>−</button>
        <button type="button" aria-label={'+ ' + menu.names[lang]} onClick={() => onChangeQty(menu.id, 1)}>+</button>
      </div>}
      <strong>{MONEY(menu.qty * menu.price, lang)}</strong>
    </div>)}
    {extraTotal > 0 && <div className="family-mini-detail"><span>🍟 {lang === 'en' ? 'Other products' : lang === 'es' ? 'Otros productos' : 'Produits à la carte'}</span><b>{MONEY(extraTotal, lang)}</b></div>}
    {discount > 0 && <div className="family-mini-detail family-mini-saving"><span>{f.familyDiscount}</span><b>−{MONEY(discount, lang)}</b></div>}
    <div className="family-mini-total"><strong>{f.total}</strong><strong>{MONEY(total, lang)}</strong></div>
  </section>;
}

export default function App() {
  const [lang, setLang] = useState('fr');
  const [page, setPage] = useState('welcome');
  const [orderType, setOrderType] = useState('dine-in');
  const [paymentMethod, setPaymentMethod] = useState('contactless');
  const [payWithPoints, setPayWithPoints] = useState(false);
  const [lastPointsPayment, setLastPointsPayment] = useState(null);
  const [items, setItems] = useState([]);
  const [extras, setExtras] = useState({});
  const [nextId, setNextId] = useState(1);
  const [orderNumber, setOrderNumber] = useState(100);
  const [editingId, setEditingId] = useState(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [editBackup, setEditBackup] = useState(null);
  const [returnTo, setReturnTo] = useState('catalogue');
  const [rayon, setRayon] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [account, setAccount] = useState(null);
  const [accountHistory, setAccountHistory] = useState([]);
  const [scanError, setScanError] = useState('');
  const [family, setFamily] = useState(false);
  const [familyChecklist, setFamilyChecklist] = useState({ napkins: false, straws: false });
  const [familySauce, setFamilySauce] = useState('');
  const [saucePickerOpen, setSaucePickerOpen] = useState(false);
  const [offerSeen, setOfferSeen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [proposalQty, setProposalQty] = useState(null);
  const [showCheaper, setShowCheaper] = useState(false);
  // Partie fidélité : profil reconnu au scan, code de la commande venue de l'appli, retour depuis le paiement.
  const [profil, setProfil] = useState(PROFILS.STANDARD);
  const [codeAnticipee, setCodeAnticipee] = useState('');
  const [retourPaiement, setRetourPaiement] = useState('cart');
  // Fidélité : récompenses choisies, préférences du compte, niveau gagné à la dernière commande.
  const [recompensesPrises, setRecompensesPrises] = useState([]);
  const [prefs, setPrefs] = useState(VIDES);
  const [niveauMonte, setNiveauMonte] = useState(null);
  const [ticketInscription, setTicketInscription] = useState('');
  const presse = useModePresse();

  const t = COPY[lang];
  const ft = FAMILLE[lang];
  const fx = TEXTES[lang];
  const pt = PRESSE[lang];
  const habitual = account ? habitualOrder(accountHistory) : [];
  const favoritePreferences = account ? favoriteOptions(accountHistory) : [];
  const recosFidelite = account ? recommandationsAmir(accountHistory) : null;
  const top3Fidelite = recosFidelite?.top3 || [];
  const populariteFidelite = recosFidelite?.popularite || {};
  const menuIds = MENUS.map(menu => menu.id);
  const active = items.find(item => item.id === editingId);
  const activeMissing = active ? missingFields(active) : [];
  const extraCount = Object.values(extras).reduce((sum, q) => sum + q, 0);
  const cartCount = items.reduce((sum, item) => sum + (item.qty || 1), 0) + extraCount;

  const menusSubtotal = items.reduce((sum, item) => sum + menuOf(item.menuId).price * (item.qty || 1), 0);
  const extrasSubtotal = ALACARTE.reduce((sum, ex) => sum + ex.price * (extras[ex.id] || 0), 0);
  const eligible = eligibleFamily(items, MENUS);
  const familyModeActive = family && eligible;
  const adultQty = items.filter(item => menuOf(item.menuId)?.kind === 'adult').reduce((sum, item) => sum + (item.qty || 1), 0);
  const childQty = items.filter(item => menuOf(item.menuId)?.kind === 'child').reduce((sum, item) => sum + (item.qty || 1), 0);
  const familyChecklistItems = [
    { id: 'napkins', icon: '🧻', label: ft.checkNapkins },
    { id: 'straws', icon: '🥤', label: ft.checkStraws },
  ];
  const discount = familyModeActive ? rounded(menusSubtotal * 0.15) : 0;
  const total = rounded(menusSubtotal + extrasSubtotal - discount);
  // Les points réservés pour des récompenses ne servent plus à payer.
  const niveau = niveauDe(accountHistory.length);
  const pointsRecompenses = pointsReserves(recompensesPrises);
  const soldeDispo = account ? Math.max(0, account.points - pointsRecompenses) : 0;
  const pointsPayment = calculatePointsPayment(soldeDispo, total, Boolean(account && payWithPoints));
  const usablePoints = account ? eligiblePoints(soldeDispo, total) : 0;
  const ticketCode = (lastPointsPayment?.coveredByPoints ? 'PTS' : paymentMethod === 'cash' ? 'ESP' : 'CB') + orderNumber;

  const unfinishedMenus = incompleteMenus(items);
  const hasMissingRequired = unfinishedMenus.length > 0;

  const cheaperCounts = items.length ? cheaperMenuCounts(items, MENUS) : null;
  const currentRows = MENUS.map(menu => ({
    ...menu, qty: items.filter(item => item.menuId === menu.id).reduce((sum, item) => sum + (item.qty || 1), 0)
  })).filter(menu => menu.qty > 0);
  const proposalRows = proposalQty ? MENUS.filter(menu => (proposalQty[menu.id] || 0) > 0).map(menu => ({
    ...menu, qty: proposalQty[menu.id], amount: rounded(menu.price * proposalQty[menu.id])
  })) : [];
  const proposalMenusSubtotal = rounded(proposalRows.reduce((sum, row) => sum + row.amount, 0));
  const proposalEligible = proposalRows.some(row => row.kind === 'adult') && proposalRows.some(row => row.kind === 'child');
  const proposalDiscount = family && proposalEligible ? rounded(proposalMenusSubtotal * 0.15) : 0;
  const proposalTotal = rounded(proposalMenusSubtotal + extrasSubtotal - proposalDiscount);
  const proposalCount = proposalRows.reduce((sum, row) => sum + row.qty, 0);

  // Carte en rayons : un seul rayon affiché à la fois, la liste des rayons reste visible sur le côté.
  // Pour un client reconnu, un rayon « Pour vous » (dernière commande, favoris) passe en premier.
  const pourVous = Boolean(account && (habitual.length > 0 || top3Fidelite.length > 0));
  const rayonsCarte = useMemo(() => rayons({
    ordre: t.sectionsOrder,
    menus: MENUS.map(m => ({ ...m, entryType: 'menu' })),
    alacarte: ALACARTE.map(s => ({ ...s, entryType: 'solo' })),
    popularite: populariteFidelite,
    textes: fx,
  }), [lang, accountHistory, account?.id]);
  // Mode pressé accepté : un rayon « ⚡ Express » passe en tête (commandes habituelles + menus express).
  const ongletsCarte = [
    ...(presse.actif ? [{ id: 'express', titre: pt.rayon, produits: [] }] : []),
    ...(pourVous ? [{ id: 'pourvous', titre: '⭐ ' + fx.forYou, produits: [] }] : []),
    ...rayonsCarte,
  ];
  const habituellesPresse = presse.actif && account ? commandesHabituelles(accountHistory) : [];
  const supplementsPresse = ALACARTE.filter(ex => ex.supplement);
  const rayonActif = ongletsCarte.find(o => o.id === rayon) || ongletsCarte[0];
  const dansLePanier = onglet => onglet.type === 'menu'
    ? items.filter(row => onglet.produits.some(m => m.id === row.menuId)).reduce((n, row) => n + (row.qty || 1), 0)
    : onglet.produits.reduce((n, e) => n + (extras[e.id] || 0), 0);

  useEffect(() => {
    // Carte reconnue ou non, le Mode Famille est proposé UNIQUEMENT après les menus.
    if (eligible && !family && !offerSeen && (page === 'catalogue' || page === 'cart')) {
      setOfferSeen(true);
      setOfferOpen(true);
    }
  }, [eligible, family, offerSeen, page]);

  function loginWithAccount(found, commande = null, prefsCarte = null) {
    // Même borne / même navigateur : commandes mémorisées localement pour la démo.
    let storage = null;
    try { storage = window.localStorage; } catch { /* Navigation privée ou stockage bloqué. */ }
    const history = readLoyaltyHistory(found.id, MENUS.map(menu => menu.id), storage);
    setAccountHistory(history);
    setAccount({ ...found, points: loadPoints(found, storage) });
    setPayWithPoints(false);
    setLastPointsPayment(null);
    setScanError('');
    // Préférences du compte : celles du QR (venues du téléphone), sinon celles de ce navigateur.
    const p = prefsCarte || lirePreferences(found.id, storage);
    setPrefs(p);
    if (p.langue) setLang(p.langue);
    setRecompensesPrises([]);
    setNiveauMonte(null);
    // Reconnaissance du profil (src/fidelite/profil.js) : elle décide du premier écran.
    const detected = detecterProfil({ compte: found, historique: history, commande });
    const regles = adaptations(detected.profil);
    setProfil(detected.profil);
    if (regles.serviceMemorise) setOrderType(commande?.service || lireService(found.id, storage));
    if (detected.profil === PROFILS.ANTICIPEE) {
      const copies = commande.menus.map(cleanPreferredItem).filter(Boolean)
        .map((menu, index) => ({ ...menu, id: nextId + index }));
      setItems(copies);
      setNextId(id => id + copies.length);
      setExtras({ ...commande.extras });
      setCodeAnticipee(commande.code || '');
      // Récompenses choisies dans l'appli : gardées seulement si le solde et le niveau le permettent.
      const solde = loadPoints(found, storage);
      const niv = niveauDe(history.length).id;
      const gardees = [];
      for (const id of nettoyerRecompenses(commande.recompenses)) {
        if (etatRecompenses(niv, solde, gardees).find(rec => rec.id === id)?.etat === 'ok') gardees.push(id);
      }
      setRecompensesPrises(gardees);
      // Mode Famille accepté dans l'appli : la remise s'applique si le panier a toujours un menu adulte et un menu enfant.
      if (commande.famille) { setFamily(true); setOfferSeen(true); }
    }
    // Commande en Mode Famille depuis l'appli : on ouvre directement le panier Famille de la borne
    // (menus adultes / enfants, suggestions, remise). Sinon, écran « prête à payer ».
    const familleAppli = commande?.famille && eligibleFamily(commande.menus || [], MENUS);
    setPage(familleAppli ? 'cart' : regles.premierEcran);
    // Client habituellement pressé : proposé dès l'identification (sauf commande déjà prête à payer).
    if (detected.profil !== PROFILS.ANTICIPEE) presse.apresIdentification({ compte: found, historique: history });
  }

  const onScan = useCallback(value => {
    const carte = lireCarte(value, QR_IDS);
    // Compte de démo, ou compte créé depuis la borne (son prénom et ses points voyagent dans le QR).
    const found = accountFromQR(value) || carte?.invite || null;
    if (!found) {
      setScanError(FAMILLE[lang].scanError);
      return false;
    }
    loginWithAccount(found, carte?.commande || null, carte?.preferences || null);
    return true;
  }, [lang, nextId]);

  // Sans caméra (même ordinateur) : on reprend la commande que l'appli a laissée dans ce navigateur.
  function simulerScanMathis() {
    let storage = null;
    try { storage = window.localStorage; } catch { /* stockage bloqué */ }
    const enAttente = lireCommandeAppli(DEMO_ACCOUNT_AMIR.id, storage);
    loginWithAccount(DEMO_ACCOUNT_AMIR, enAttente ? {
      code: enAttente.code, service: enAttente.service, menus: enAttente.menus, extras: enAttente.extras || {},
      recompenses: enAttente.recompenses || [], famille: enAttente.famille === true,
    } : null);
  }

  function allerPaiement(depuis) {
    if (account) setPayWithPoints(pointsCochesDoffice(profil, soldeDispo, total));
    setRetourPaiement(depuis);
    setPage('payment');
  }

  const fidUi = {
    FoodPicture, MONEY, menuOf, optText,
    extraOf: id => ALACARTE.find(ex => ex.id === id),
    serviceLabel: type => (type === 'dine-in' ? `🍽️ ${t.dineIn}` : `🛍️ ${t.takeAway}`),
  };

  function cleanPreferredItem(item) {
    if (!item || !menuOf(item.menuId)) return null;
    const base = {
      menuId: item.menuId, qty: Number.isInteger(item.qty) ? Math.min(20, Math.max(1, item.qty)) : 1,
      protein: '', side: '', sauce: '', finish: '', finishType: '',
      removedIngredients: (item.removedIngredients || []).filter(choice =>
        (MENU_DEFAULTS[item.menuId] || []).includes(choice)),
    };
    for (const field of fieldSet(base)) {
      if (field !== 'finish' && choices(base, field).includes(item[field])) {
        base[field] = item[field];
      }
    }
    const drinks = drinkChoices(base);
    const desserts = dessertChoices(base);
    if (drinks.includes(item.finish)) {
      base.finish = item.finish; base.finishType = 'drink';
    } else if (desserts.includes(item.finish)) {
      base.finish = item.finish; base.finishType = 'dessert';
    }
    return base;
  }

  function addLoyaltyMenus(menus, destination = 'cart') {
    if (!account || !menus?.length) return;
    const copies = cleanOrder(menus, menuIds).map(cleanPreferredItem)
      .filter(Boolean).map(menu => appliquerSans(menu, prefs, MENU_DEFAULTS[menu.menuId]))
      .map((menu, index) => ({ ...menu, id: nextId + index }));
    if (!copies.length) return;
    setItems(old => [...old, ...copies]);
    setNextId(id => id + copies.length);
    // Le scan ne déclenche jamais le Mode Famille : ce sont les menus du panier.
    setPage(destination);
  }

  function addHabitualOrder() {
    addLoyaltyMenus(habitual);
  }

  // --- Mode pressé ---
  function accepterPresse() {
    presse.accepter();
    // Avant le premier plat : on ouvre directement le rayon Express. Sinon on ne bouge pas
    // (plat en cours, panier) : l'écran courant s'adapte sur place.
    if (items.length === 0) setRayon('express');
  }

  function revenirParcoursNormal() {
    presse.revenir();
    if (rayon === 'express') setRayon(null);
  }

  function ajouterMenuExpress(express) {
    const base = menuExpressVersArticle(express);
    const item = appliquerSans(cleanPreferredItem(base), account ? prefs : null, MENU_DEFAULTS[express.menuId]);
    setItems(old => [...old, { ...item, id: nextId }]);
    setNextId(id => id + 1);
    setPage('cart');
  }

  function basculerSupplement(id) {
    changeExtra(id, (extras[id] || 0) > 0 ? -(extras[id] || 0) : 1);
  }

  function confirmOrder() {
    if (hasMissingRequired || cartCount === 0) {
      // Défense supplémentaire : aucune commande incomplète ne peut être confirmée.
      setPage(family && eligible ? 'check' : 'cart');
      return;
    }
    let storage = null;
    try { storage = window.localStorage; } catch { /* Stockage bloqué. */ }

    // Règle d'Amir : 10 points / euro vraiment payé, après les −15 % et les points utilisés.
    if (account) {
      const bilan = nouveauSoldePoints(account.points - pointsRecompenses, pointsPayment.pointsUsed, pointsPayment.remainingEuros);
      savePoints(account.id, bilan.solde, storage);
      setAccount(previous => previous ? { ...previous, points: bilan.solde } : null);
      setLastPointsPayment({ ...pointsPayment, remainingPoints: bilan.solde, earnedPoints: bilan.gagnes, recompenses: recompensesPrises });
      if (items.length) {
        const avant = accountHistory.length;
        const apres = rememberLoyaltyOrder(account.id, items, menuIds, storage, presse.actif);
        setAccountHistory(apres);
        // Transition de niveau : annoncée sur l'écran de fin.
        setNiveauMonte(niveauGagne(avant, apres.length || avant + 1));
      }
      memoriserService(account.id, orderType, storage);
      // La commande de l'appli est payée : elle ne doit plus revenir au prochain scan.
      if (profil === PROFILS.ANTICIPEE) effacerCommandeAppli(account.id, storage);
    } else {
      setLastPointsPayment(null);
      // Ticket unique pour l'inscription : ses points ne peuvent être crédités qu'une fois.
      setTicketInscription((paymentMethod === 'cash' ? 'ESP' : 'CB') + orderNumber + String(Date.now()).slice(-5));
    }
    setPage('done');
  }

  function openCheaperProposal() {
    if (!cheaperCounts) return;
    setProposalQty({ ...cheaperCounts });
    setShowCheaper(true);
  }

  function changeProposedQty(menuId, delta) {
    setProposalQty(prev => prev ? {
      ...prev, [menuId]: Math.max(0, (prev[menuId] || 0) + delta)
    } : prev);
  }

  function applyCheaperProposal() {
    if (!proposalQty || proposalCount === 0) return;
    const updated = [];
    let newId = nextId;
    for (const menu of MENUS) {
      let remaining = proposalQty[menu.id] || 0;
      for (const old of items.filter(item => item.menuId === menu.id)) {
        const keepQty = Math.min(remaining, old.qty || 1);
        if (keepQty > 0) updated.push({ ...old, qty: keepQty });
        remaining -= keepQty;
      }
      if (remaining > 0) updated.push({
        id: newId++, menuId: menu.id, protein: '', side: '', sauce: '',
        finish: '', finishType: '', removedIngredients: [], qty: remaining
      });
    }
    setItems(updated);
    setNextId(newId);
    setProposalQty(null);
    setShowCheaper(false);
    // Les menus substitués doivent d'abord être personnalisés.
    setPage('cart');
  }

  function chooseDining(type) {
    setOrderType(type);
    setPage('catalogue');
  }

  function updateItem(id, change) {
    setItems(old => old.map(item => (item.id === id ? { ...item, ...change } : item)));
  }

  function newMenu(menuId, retour = 'catalogue') {
    const id = nextId;
    setNextId(n => n + 1);
    // Les choix les plus fréquents sont préremplis uniquement pour un compte reconnu.
    const preferred = account ? preferencesAmir(accountHistory, menuId) : null;
    const item = appliquerSans(cleanPreferredItem({ menuId, qty: 1, ...(preferred || {}) }), account ? prefs : null, MENU_DEFAULTS[menuId]);
    setItems(old => [...old, { ...item, id }]);
    setEditingId(id);
    setIsNewItem(true);
    setEditBackup(null);
    setReturnTo(retour);
    setPage('custom');
  }

  function editMenu(id, destination = 'cart') {
    const target = items.find(item => item.id === id);
    setEditBackup(target ? { ...target, removedIngredients: [...(target.removedIngredients || [])] } : null);
    setEditingId(id);
    setIsNewItem(false);
    setReturnTo(destination);
    setPage('custom');
  }

  function cancelEditing() {
    if (isNewItem && editingId !== null) {
      setItems(old => old.filter(item => item.id !== editingId));
    } else if (editBackup && editingId !== null) {
      setItems(old => old.map(item => (item.id === editingId ? editBackup : item)));
    }
    setEditingId(null);
    setIsNewItem(false);
    setEditBackup(null);
    setPage(returnTo);
  }

  function finishEditing() {
    if (!active || missingFields(active).length > 0) return;
    setEditingId(null);
    setIsNewItem(false);
    setEditBackup(null);
    setPage(returnTo);
  }

  function chooseItemField(item, field, value) {
    updateItem(item.id, { [field]: value });
  }

  function chooseFinish(item, type, value) {
    updateItem(item.id, { finish: value, finishType: type });
  }

  function toggleIngredient(item, ingredient) {
    const removed = item.removedIngredients || [];
    updateItem(item.id, {
      removedIngredients: removed.includes(ingredient)
        ? removed.filter(name => name !== ingredient)
        : [...removed, ingredient],
    });
  }

  function changeExtra(id, delta) {
    setExtras(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  }

  function changeMenuQty(id, delta) {
    setItems(old =>
      old
        .map(item => (item.id === id ? { ...item, qty: (item.qty || 1) + delta } : item))
        .filter(item => (item.qty ?? 1) > 0)
    );
  }

  function requestCancel() {
    if (cartCount > 0) {
      setConfirmCancel(true);
    } else {
      resetOrder(false);
    }
  }

  function resetOrder(advanceTicket = false) {
    if (advanceTicket) setOrderNumber(n => n + 1);
    setConfirmCancel(false);
    setPage('welcome');
    setOrderType('dine-in');
    setPaymentMethod('contactless');
    setPayWithPoints(false);
    setLastPointsPayment(null);
    setItems([]);
    setExtras({});
    setNextId(1);
    setEditingId(null);
    setIsNewItem(false);
    setEditBackup(null);
    setReturnTo('catalogue');
    setRayon(null);
    setAccount(null);
    setAccountHistory([]);
    setScanError('');
    setFamily(false);
    setFamilyChecklist({ napkins: false, straws: false });
    setFamilySauce('');
    setSaucePickerOpen(false);
    setOfferSeen(false);
    setOfferOpen(false);
    setProposalQty(null);
    setShowCheaper(false);
    setProfil(PROFILS.STANDARD);
    setCodeAnticipee('');
    setRetourPaiement('cart');
    setRecompensesPrises([]);
    setPrefs(VIDES);
    setNiveauMonte(null);
    presse.reinitialiser();
  }

  function handleBrandClick() {
    if (page === 'done') {
      resetOrder(true);
      return;
    }
    if (page === 'custom') {
      cancelEditing();
      return;
    }
    setPage('welcome');
  }

  // Tuile compacte : photo, nom, prix et un seul bouton.
  function renderTile(entry, { key = entry.id, sous, ajouter, label } = {}) {
    const menu = entry.entryType === 'menu';
    const qty = menu ? 0 : (extras[entry.id] || 0);
    const action = ajouter || (menu ? () => newMenu(entry.id) : () => changeExtra(entry.id, 1));
    const allergenes = account ? allergenesDe(entry.id, prefs) : [];
    return (
      <article className={'tile' + (qty > 0 ? ' tile-pris' : '')} key={key}>
        <button type="button" className="tile-main" onClick={action} aria-label={label || entry.names[lang]}>
          <FoodPicture value={entry.image} className="tile-photo" />
          {entry.popular && !ajouter && <span className="tile-badge">{t.popularBadge}</span>}
          <span className="tile-name">{entry.names[lang]}</span>
          <span className="tile-sub">{sous ?? entry.subtitles[lang]}</span>
          {allergenes.length > 0 && <span className="fid-allergen tile-allergen">⚠️ {allergenes.map(a => fx.allergenNames[a]).join(', ')}</span>}
        </button>
        <div className="tile-foot">
          <strong>{MONEY(entry.price, lang)}</strong>
          {qty > 0 ? (
            <span className="tile-qty">
              <button type="button" aria-label={`${t.removeBtn} ${entry.names[lang]}`} onClick={() => changeExtra(entry.id, -1)}>−</button>
              <b>{qty}</b>
              <button type="button" className="add" aria-label={entry.names[lang]} onClick={() => changeExtra(entry.id, 1)}>+</button>
            </span>
          ) : (
            <button type="button" className="tile-plus add" aria-label={label || entry.names[lang]} onClick={action}>+</button>
          )}
        </div>
      </article>
    );
  }

  function renderFamilyRecommendations() {
    if (!familyModeActive) return null;
    return (
      <section className="family-advice" aria-label={ft.familySuggestions}>
        <div className="family-advice-heading">
          <span className="family-advice-symbol" aria-hidden="true">💡</span>
          <div>
            <span className="eyebrow">{ft.badge}</span>
            <h2>{ft.familySuggestions}</h2>
          </div>
        </div>
        {[
          { id: 'solo-potatoes', purpose: ft.suggestionShare },
          { id: 'solo-icecream', purpose: ft.suggestionKids },
        ].map(suggestion => {
          const product = ALACARTE.find(entry => entry.id === suggestion.id);
          if (!product) return null;
          const added = (extras[product.id] || 0) > 0;
          return (
            <article key={product.id} className="family-advice-item">
              <FoodPicture value={product.image} className="family-advice-photo" />
              <div className="family-advice-info">
                <small>{suggestion.purpose}</small>
                <strong>{product.names[lang]}</strong>
                <span>{MONEY(product.price, lang)}</span>
              </div>
              <button
                type="button"
                className="family-advice-add"
                disabled={added}
                onClick={() => changeExtra(product.id, 1)}
              >
                {added ? '✓ ' + ft.suggestionAdded : '+ ' + ft.suggestionAdd}
              </button>
            </article>
          );
        })}
        {cheaperCounts && (
          <button type="button" className="family-advice-budget" onClick={() => { setPage('cart'); openCheaperProposal(); }}>
            💰 {ft.suggestionCheaper} →
          </button>
        )}
      </section>
    );
  }

  function fieldsView(item) {
    return fieldSet(item).map(field => {
      const isDone = Boolean(item[field]);
      const badge = isDone ? t.reqOk : t.reqTodo;
      const badgeType = isDone ? 'ok' : 'todo';

      if (field === 'finish') {
        return (
          <Section
            key={field}
            title={t.sections.finishTitle}
            note={t.sections.finishNote}
            badge={badge}
            badgeType={badgeType}
          >
            <div className="finish-options">
              <div>
                <h3>{t.sections.drinkTitle}</h3>
                <PhotoChoice
                  compact
                  lang={lang}
                  options={drinkChoices(item)}
                  selected={item.finishType === 'drink' ? item.finish : ''}
                  onSelect={value => chooseFinish(item, 'drink', value)}
                />
              </div>
              <div>
                <h3>{t.sections.dessertTitle}</h3>
                <PhotoChoice
                  compact
                  lang={lang}
                  options={dessertChoices(item)}
                  selected={item.finishType === 'dessert' ? item.finish : ''}
                  onSelect={value => chooseFinish(item, 'dessert', value)}
                />
              </div>
            </div>
          </Section>
        );
      }

      const sectionTitle =
        field === 'protein'
          ? t.sections.protein
          : field === 'side'
            ? t.sections.side
            : item.menuId === 'salade'
              ? t.sections.saladSauce
              : t.sections.sauce;

      return (
        <Section key={field} title={sectionTitle} badge={badge} badgeType={badgeType}>
          <PhotoChoice
            lang={lang}
            options={choices(item, field)}
            selected={item[field]}
            onSelect={value => chooseItemField(item, field, value)}
          />
        </Section>
      );
    });
  }

  function ingredientView(item) {
    const ingredients = MENU_DEFAULTS[item.menuId] || [];
    if (!ingredients.length) return null;
    return (
      <Section
        title={t.sections.ingredientsTitle}
        note={t.sections.ingredientsNote}
        badge={t.optTag}
        badgeType="ok"
      >
        <div className="photo-choice-grid ingredient-grid">
          {ingredients.map(value => {
            const removed = item.removedIngredients.includes(value);
            return (
              <button
                key={value}
                type="button"
                className={'photo-choice ingredient-choice' + (removed ? ' ingredient-off' : ' picked')}
                onClick={() => toggleIngredient(item, value)}
                aria-pressed={!removed}
              >
                <FoodPicture value={value} />
                <span className="photo-choice-name">{optText(value, lang)}</span>
                <span className="ingredient-choice-state">
                  {removed ? t.removedState : t.includedState}
                </span>
              </button>
            );
          })}
        </div>
      </Section>
    );
  }

  const diningLabel = orderType === 'dine-in' ? `🍽️ ${t.dineIn}` : `🛍️ ${t.takeAway}`;
  const selectedPayment = t.paymentMethods.find(m => m.id === paymentMethod) || t.paymentMethods[0];
  const extraEntries = ALACARTE.filter(ex => extras[ex.id] > 0);
  const suggestedExtra = !extras['solo-icecream']
    ? ALACARTE.find(ex => ex.id === 'solo-icecream')
    : !extras['solo-cookie']
      ? ALACARTE.find(ex => ex.id === 'solo-cookie')
      : null;

  return (
    <div className="app">
      <div className="kiosk" onClickCapture={event => presse.observerClic(event, { page, compte: account, historique: accountHistory })}>
        <header className="header">
          <button className="brand" onClick={handleBrandClick}>
            🍔 <span>FastFood</span>
          </button>
          <div className="header-right">
            <div className="lang-switch" role="group" aria-label="Language">
              {['fr', 'en', 'es'].map(code => (
                <button
                  key={code}
                  type="button"
                  className={lang === code ? 'active' : ''}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            {(page !== 'done' && (page !== 'welcome' || cartCount > 0)) && (
              <button type="button" className="header-cancel" onClick={requestCancel}>
                {t.cancelOrder}
              </button>
            )}
            {!['welcome', 'dining', 'done'].includes(page) && (
              <>
                <span className="family-label">{family && eligible ? ft.badge : diningLabel}</span>
                {page !== 'custom' && (
                  <button className="cart-icon" onClick={() => setPage('cart')} aria-label={t.cartAria}>
                    🛒 <b>{cartCount}</b>
                  </button>
                )}
              </>
            )}
          </div>
        </header>

        {account && !['welcome', 'scan', 'done'].includes(page) && (
          <div className="family-account-banner" role="status">
            <span className="family-account-identity">👤 {ft.accountHello} <strong>{account.prenom}</strong></span>
            <span className="family-account-points">⭐ <strong>{account.points.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE')}</strong> {ft.accountPoints}</span>
            <span className={'fid-level fid-level-' + niveau.id}>{niveau.icone} {fx.levels[niveau.id]}</span>
            {(prefs.sans.length > 0 || prefs.allergenes.length > 0) && <span className="fid-prefs-note">
              ✓ {fx.prefsApplied} : {[
                prefs.sans.length ? fx.prefsSansShort(prefs.sans.map(v => optText(v, lang).toLowerCase()).join(', ')) : '',
                prefs.allergenes.length ? '⚠️ ' + prefs.allergenes.map(a => fx.allergenNames[a]).join(', ') : '',
              ].filter(Boolean).join(' · ')}
            </span>}
          </div>
        )}

        {presse.actif && ['dining', 'catalogue', 'custom', 'cart', 'check', 'payment'].includes(page) && (
          <BandeauPresse t={pt} onRevenir={revenirParcoursNormal} />
        )}

        {familyModeActive && ['catalogue', 'custom', 'cart', 'check', 'payment'].includes(page) && (
          <section className="family-active-hero" aria-label={ft.familyActive}>
            <div className="family-active-head">
              <span className="family-active-emoji" aria-hidden="true">👨‍👩‍👧‍👦</span>
              <div>
                <span className="family-active-kicker">{ft.badge}</span>
                <h2>{ft.familyActive}</h2>
              </div>
              <strong className="family-active-discount">−15 %</strong>
            </div>
            <div className="family-active-stats">
              <div><span aria-hidden="true">🍔</span><strong>{adultQty}</strong><small>{ft.familyAdults}</small></div>
              <div><span aria-hidden="true">🧒</span><strong>{childQty}</strong><small>{ft.familyChildren}</small></div>
            </div>
          </section>
        )}

        {page === 'welcome' && (
          <main className="welcome">
            <div className="hero-icon">🍔</div>
            <p className="eyebrow">{t.welcomeEyebrow}</p>
            <h1>{t.welcomeTitle}</h1>
            <p>{t.welcomeSub}</p>
            {!account && cartCount === 0 && <button className="primary big loyalty-start" onClick={() => {setScanError('');setPage('scan');}}>
              {ft.withCard}
            </button>}
            <button className={account || cartCount > 0 ? 'primary big' : 'secondary big'} onClick={() => setPage(cartCount > 0 ? 'catalogue' : 'dining')}>
              {cartCount > 0 ? t.resumeCta : ft.withoutCard} →
            </button>
          </main>
        )}

        {page === 'scan' && (
          <main className="content family-scan-page">
            <p className="eyebrow">⭐ {ft.scanEyebrow}</p>
            <h1>{ft.scanTitle}</h1>
            <p>{ft.scanSub}</p>
            <ScannerQr onLecture={onScan} />
            {scanError && <p className="family-scan-error" role="alert">{scanError}</p>}
            <button className="secondary" onClick={() => loginWithAccount(DEMO_ACCOUNT)}>{ft.scanDemo}</button>
            <button className="secondary" onClick={simulerScanMathis}>{ft.scanAmirDemo}</button>
            <button className="back-link" onClick={() => {setAccount(null);setAccountHistory([]);setPage('dining');}}>{ft.scanBack}</button>
          </main>
        )}

        {page === 'dining' && (
          <main className="content">
            <div className="page-title">
              <p className="eyebrow">{t.diningEyebrow}</p>
              <h1>{t.diningTitle}</h1>
              <p>{t.diningSub}</p>
            </div>
            <div className="dining-grid">
              <button type="button" className="dining-card" onClick={() => chooseDining('dine-in')}>
                <div className="pack-emoji">🍽️</div>
                <h2>{t.dineIn}</h2>
                <p>{t.dineInSub}</p>
              </button>
              <button type="button" className="dining-card" onClick={() => chooseDining('take-away')}>
                <div className="pack-emoji">🛍️</div>
                <h2>{t.takeAway}</h2>
                <p>{t.takeAwaySub}</p>
              </button>
            </div>
            <button className="back-link" onClick={() => setPage('welcome')}>{t.backHome}</button>
          </main>
        )}

        {page === 'ready' && (
          <CommandePrete lang={lang} t={fx} ui={fidUi} code={codeAnticipee} items={items} extras={extras} recompenses={recompensesPrises}
            famille={familyModeActive ? { label: ft.familyDiscount, montant: discount } : null}
            service={orderType} total={total} onPay={() => allerPaiement('ready')} onEdit={() => setPage('catalogue')} />
        )}

        {page === 'catalogue' && (
          <main className="content carte-page">
            {renderFamilyRecommendations()}
            <div className="carte">
              <nav className="carte-rail" aria-label={t.step1Title}>
                {ongletsCarte.map(onglet => {
                  const [icone, ...mots] = onglet.titre.split(' ');
                  const n = onglet.id === 'pourvous' ? 0 : dansLePanier(onglet);
                  return (
                    <button key={onglet.id} type="button"
                      className={(onglet.id === rayonActif.id ? 'active' : '') + (onglet.id === 'pourvous' ? ' pourvous' : '') + (onglet.id === 'express' ? ' express' : '')}
                      aria-pressed={onglet.id === rayonActif.id}
                      onClick={() => { setRayon(onglet.id); window.scrollTo?.({ top: 0 }); }}>
                      <span className="carte-rail-icone" aria-hidden="true">{icone}</span>
                      <span>{mots.join(' ')}</span>
                      {n > 0 && <b className="carte-rail-compte">{n}</b>}
                    </button>
                  );
                })}
              </nav>

              <section className="carte-rayon" aria-live="polite">
                <p className="eyebrow">{t.step1Eyebrow}</p>
                <div className="carte-head">
                  <h1>{rayonActif.titre}</h1>
                  {!['pourvous', 'express'].includes(rayonActif.id) && <span>{rayonActif.produits.length} {t.itemsWord}</span>}
                </div>

                {rayonActif.id === 'express' ? (
                  <RayonExpress t={pt} lang={lang} ui={fidUi} habituelles={habituellesPresse} express={MENUS_EXPRESS}
                    renderTile={renderTile} onHabituelle={commande => addLoyaltyMenus(commande.items)} onExpress={ajouterMenuExpress} />
                ) : rayonActif.id === 'pourvous' ? (
                  <>
                    {habitual.length > 0 && (
                      <div className="carte-derniere">
                        <h2>{ft.habitTitle}</h2>
                        <ul>
                          {habitual.map((choice, index) => {
                            const menu = menuOf(choice.menuId);
                            if (!menu) return null;
                            return <li key={index}>
                              <FoodPicture value={menu.image} className="carte-derniere-photo" />
                              <span><strong>{menu.names[lang]} ×{choice.qty || 1}</strong>
                                <small>{[choice.side, choice.sauce, choice.finish].filter(Boolean).map(value => optText(value, lang)).join(' · ')}</small></span>
                            </li>;
                          })}
                        </ul>
                        <button type="button" className="primary" onClick={addHabitualOrder}>
                          {items.length > 0 ? ft.habitAdd : ft.habitResume}
                        </button>
                      </div>
                    )}
                    {top3Fidelite.length > 0 && <>
                      <h2 className="carte-sous-titre">🏆 {ft.top3Title}</h2>
                      <div className="carte-grid">
                        {top3Fidelite.map((row, index) => {
                          const menu = menuOf(row.menu.menuId);
                          if (!menu) return null;
                          return renderTile({ ...menu, entryType: 'menu' }, {
                            key: 'fav' + index,
                            sous: [row.menu.side, row.menu.sauce, row.menu.finish].filter(Boolean).map(value => optText(value, lang)).join(' · '),
                            ajouter: () => addLoyaltyMenus([row.menu]),
                            label: ft.top3Add + ' : ' + menu.names[lang],
                          });
                        })}
                      </div>
                    </>}
                    {favoritePreferences.length > 0 && <p className="carte-prefs">
                      ♡ {ft.habitPreferences} : {favoritePreferences.map(value => optText(value, lang)).join(' · ')}
                    </p>}
                  </>
                ) : (
                  <div className="carte-grid">
                    {rayonActif.produits.map(entry => renderTile(entry))}
                  </div>
                )}
              </section>
            </div>
          </main>
        )}

        {page === 'custom' && active && presse.actif && (
          <PersonnalisationCompacte t={pt} lang={lang} ui={fidUi} item={active} manquants={activeMissing} extras={extras}
            groupes={groupesCompacts(active, {
              champs: fieldSet, choix: choices, boissons: drinkChoices, desserts: dessertChoices,
              ingredients: menuId => MENU_DEFAULTS[menuId] || [], supplements: supplementsPresse,
            })}
            onChoix={(champ, valeur) => chooseItemField(active, champ, valeur)}
            onFin={(type, valeur) => chooseFinish(active, type, valeur)}
            onRetirer={valeur => toggleIngredient(active, valeur)}
            onSupplement={basculerSupplement}
            onValider={finishEditing} onAnnuler={cancelEditing} />
        )}

        {page === 'custom' && active && !presse.actif && (
          <main className="content customization">
            <div className="page-title visual-custom-heading">
              <FoodPicture value={menuOf(active.menuId).image} className="heading-photo" />
              <div>
                <p className="eyebrow">
                  {t.customEyebrow}{items.findIndex(row => row.id === active.id) + 1}
                </p>
                <h1>{menuOf(active.menuId).names[lang]}</h1>
                <p>{ft.customOptional}</p>
              </div>
            </div>
            {active.menuId === 'salade' ? (
              <>
                {fieldsView(active).slice(0, 1)}
                {ingredientView(active)}
                {fieldsView(active).slice(1)}
              </>
            ) : (
              <>
                {ingredientView(active)}
                {fieldsView(active)}
              </>
            )}

            {activeMissing.length > 0 && (
              <p className="custom-missing-hint">
                {t.missingHintPrefix}
                {activeMissing.map(field => t.fieldNames[field]).join(', ')}
              </p>
            )}

            <div className="custom-actions">
              <button type="button" className="secondary" onClick={cancelEditing}>
                {t.cancelCustom}
              </button>
              <button
                type="button"
                className="primary"
                disabled={activeMissing.length > 0}
                onClick={finishEditing}
              >
                {t.finishCustom}
              </button>
            </div>
          </main>
        )}

        {page === 'cart' && (
          <main className="content">
            <div className="page-title">
              <p className="eyebrow">{t.cartEyebrow}</p>
              <h1>{t.cartTitle}</h1>
              <p>{t.cartSub}</p>
            </div>
            {account && niveau.id === 'or' && <Recompenses lang={lang} t={fx} ui={fidUi} niveau={niveau} solde={account.points}
              prises={recompensesPrises} enAvant onToggle={id => setRecompensesPrises(old => (old.includes(id) ? old.filter(x => x !== id) : [...old, id]))} />}
            {cartCount === 0 && (
              <div className="empty">
                <span>🛒</span>
                <h2>{t.emptyTitle}</h2>
                <button className="secondary" onClick={() => setPage('catalogue')}>{t.emptyCta}</button>
              </div>
            )}
            {(familyModeActive ? ['adult', 'child'] : ['all']).map(group => {
              const groupItems = group === 'all' ? items : items.filter(item => menuOf(item.menuId)?.kind === group);
              if (!groupItems.length) return null;
              const groupCount = groupItems.reduce((sum, item) => sum + (item.qty || 1), 0);
              return (
                <section key={group} className={familyModeActive ? 'family-cart-group' : 'regular-cart-group'}>
                  {familyModeActive && (
                    <div className="family-cart-group-head">
                      <span aria-hidden="true">{group === 'adult' ? '🍔' : '🧒'}</span>
                      <h2>{group === 'adult' ? ft.familyAdults : ft.familyChildren}</h2>
                      <strong>{groupCount}</strong>
                    </div>
                  )}
                  {groupItems.map((item, index) => {
              const menu = menuOf(item.menuId);
              const qty = item.qty || 1;
              const sideOrProtein =
                item.menuId === 'salade'
                  ? `${item.protein ? optText(item.protein, lang) : t.toCustom} · ${t.saladLabel}`
                  : item.side
                    ? optText(item.side, lang)
                    : t.sidePick;
              const sauceChoice = item.sauce ? ` · ${optText(item.sauce, lang)}` : '';
              const removedText =
                item.removedIngredients?.length > 0
                  ? ` · ${t.removedPrefix}${item.removedIngredients.map(ing => optText(ing, lang)).join(', ')}`
                  : '';

              return (
                <article className="cart-row" key={item.id}>
                  <FoodPicture value={menu.image} className="cart-photo" />
                  <div className="cart-info">
                    <strong>{menu.names[lang]} n°{index + 1}{qty > 1 ? ` ×${qty}` : ''}</strong>
                    <small>{sideOrProtein}{sauceChoice}</small>
                    <small>{item.finish ? optText(item.finish, lang) : t.finishPick}{removedText}</small>
                  </div>
                  <div className="cart-controls">
                    <button
                      type="button"
                      aria-label={`${t.removeBtn} ${menu.names[lang]}`}
                      onClick={() => changeMenuQty(item.id, -1)}
                    >
                      −
                    </button>
                    <span>{qty}</span>
                    <button
                      type="button"
                      aria-label={`${t.duplicateAria} ${menu.names[lang]}`}
                      onClick={() => changeMenuQty(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="cart-manage">
                    <b>{MONEY(menu.price * qty, lang)}</b>
                    <button onClick={() => editMenu(item.id)}>{t.editBtn}</button>
                    <button onClick={() => setItems(old => old.filter(row => row.id !== item.id))}>
                      {t.removeBtn}
                    </button>
                  </div>
                </article>
              );
                  })}
                </section>
              );
            })}

            {familyModeActive && extraEntries.length > 0 && (
              <div className="family-cart-group-head family-cart-extra-head">
                <span aria-hidden="true">🍟</span><h2>{ft.familyExtras}</h2>
                <strong>{extraCount}</strong>
              </div>
            )}
            {extraEntries.map(ex => (
              <article className="cart-row" key={ex.id}>
                <FoodPicture value={ex.image} className="cart-photo" />
                <div className="cart-info">
                  <strong>{ex.names[lang]}</strong>
                  <small>{MONEY(ex.price, lang)} · {t.soloTags[ex.kind]}</small>
                </div>
                <div className="cart-controls">
                  <button
                    type="button"
                    aria-label={`${t.removeBtn} ${ex.names[lang]}`}
                    onClick={() => changeExtra(ex.id, -1)}
                  >
                    −
                  </button>
                  <span>{extras[ex.id]}</span>
                  <button
                    type="button"
                    aria-label={`${t.upsellAdd} ${ex.names[lang]}`}
                    onClick={() => changeExtra(ex.id, 1)}
                  >
                    +
                  </button>
                </div>
                <b>{MONEY(ex.price * extras[ex.id], lang)}</b>
              </article>
            ))}

            {familyModeActive && renderFamilyRecommendations()}

            {cartCount > 0 && suggestedExtra && !familyModeActive && !presse.actif && (
              <div className="upsell-row">
                <FoodPicture value={suggestedExtra.image} className="cart-photo" />
                <div className="cart-info">
                  <span className="eyebrow">{t.upsellEyebrow}</span>
                  <strong>{t.upsellTitle} · {suggestedExtra.names[lang]}</strong>
                  <small>{suggestedExtra.subtitles[lang]} · {MONEY(suggestedExtra.price, lang)}</small>
                </div>
                <button className="primary" onClick={() => changeExtra(suggestedExtra.id, 1)}>
                  {t.upsellAdd} · {MONEY(suggestedExtra.price, lang)}
                </button>
              </div>
            )}

            {cartCount > 0 && (
              <div className="summary">
                <div>
                  <span>{t.serviceLabel}</span>
                  <span>
                    <b>{diningLabel}</b>
                    <button
                      type="button"
                      className="switch-dining-btn"
                      onClick={() => setOrderType(prev => (prev === 'dine-in' ? 'take-away' : 'dine-in'))}
                    >
                      {t.switchService}
                    </button>
                  </span>
                </div>
                <div><span>{t.subtotal}</span><b>{MONEY(rounded(menusSubtotal + extrasSubtotal), lang)}</b></div>
                {discount > 0 && <div className="saved"><span>{ft.familyDiscount}</span><b>−{MONEY(discount, lang)}</b></div>}
                <div className="total"><strong>{t.total}</strong><strong>{MONEY(total, lang)}</strong></div>
              </div>
            )}
            {hasMissingRequired && <section className="required-menus-warning" role="status">
              <strong>⚠️ {ft.missingRequiredCart}</strong>
              {unfinishedMenus.map((item, index) => {
                const menu = menuOf(item.menuId);
                return <div key={item.id} className="required-menu-row">
                  <div>
                    <b>{menu.names[lang]}{(item.qty || 1) > 1 ? ' ×' + item.qty : ''}</b>
                    <small>{missingFields(item).map(field => t.fieldNames[field] || field).join(' · ')}</small>
                  </div>
                  <button type="button" className="secondary" onClick={() => editMenu(item.id)}>{ft.missingRequiredAction}</button>
                </div>;
              })}
            </section>}
            {family && !eligible && <div className="notice warning">{ft.familyWarning}</div>}
            {cheaperCounts && !familyModeActive && <section className="family-savings-card">
              <h2>{ft.savingsTitle}</h2>
              <p>{ft.savingsIntro}</p>
              <button type="button" className="primary" onClick={openCheaperProposal}>{ft.savingsBtn}</button>
            </section>}
            {account && niveau.id !== 'or' && <Recompenses lang={lang} t={fx} ui={fidUi} niveau={niveau} solde={account.points}
              prises={recompensesPrises} onToggle={id => setRecompensesPrises(old => (old.includes(id) ? old.filter(x => x !== id) : [...old, id]))} />}
            <button className="back-link" onClick={() => setPage('catalogue')}>{t.addAnother}</button>
          </main>
        )}

        {page === 'check' && (
          <main className="content family-optional-check">
            <div className="family-check-header">
              <span className="family-check-header-icon" aria-hidden="true">📋</span>
              <div>
                <p className="eyebrow">{ft.badge}</p>
                <h1>{ft.optionalCheckTitle}</h1>
              </div>
            </div>
            <div className="family-checklist" role="group" aria-label={ft.optionalCheckTitle}>
              {familyChecklistItems.map(entry => (
                <label key={entry.id} className={'family-checklist-item' + (familyChecklist[entry.id] ? ' family-checklist-done' : '')}>
                  <input
                    type="checkbox"
                    checked={Boolean(familyChecklist[entry.id])}
                    onChange={event => setFamilyChecklist(previous => ({ ...previous, [entry.id]: event.target.checked }))}
                  />
                  <span className="family-checklist-icon" aria-hidden="true">{entry.icon}</span>
                  <strong>{entry.label}</strong>
                  <span className="family-checklist-tick" aria-hidden="true">{familyChecklist[entry.id] ? '✓' : '○'}</span>
                </label>
              ))}
              <div className="family-sauce-choice">
                <button
                  type="button"
                  className={'family-checklist-item family-sauce-toggle' + (familySauce ? ' family-checklist-done' : '')}
                  aria-expanded={saucePickerOpen}
                  aria-controls="family-sauce-options"
                  onClick={() => setSaucePickerOpen(open => !open)}
                >
                  <span className="family-checklist-icon family-sauce-icon" aria-hidden="true">
                    {familySauce ? <FoodPicture value={familySauce} className="family-sauce-selected-photo" /> : '🥣'}
                  </span>
                  <span className="family-sauce-title"><strong>{ft.checkSauces}</strong>
                    {familySauce && <small>{optText(familySauce, lang)}</small>}
                  </span>
                  <span className="family-checklist-tick" aria-hidden="true">{familySauce ? '✓' : '⌄'}</span>
                </button>
                {saucePickerOpen && (
                  <div className="family-sauce-options" id="family-sauce-options" role="group" aria-label={ft.sauceChoose}>
                    {['Ketchup', 'Mayonnaise', 'Barbecue'].map(choice => (
                      <button
                        type="button"
                        key={choice}
                        className={'family-sauce-option' + (familySauce === choice ? ' selected' : '')}
                        aria-pressed={familySauce === choice}
                        onClick={() => { setFamilySauce(choice); setSaucePickerOpen(false); }}
                      >
                        <FoodPicture value={choice} className="family-sauce-photo" />
                        <span className="family-sauce-option-label">{optText(choice, lang)}</span>
                        {familySauce === choice && <span className="family-sauce-selected-mark" aria-hidden="true">✓</span>}
                      </button>
                    ))}
                    {familySauce && (
                      <button type="button" className="family-sauce-clear" onClick={() => { setFamilySauce(''); setSaucePickerOpen(false); }}>
                        {ft.sauceNone}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            {hasMissingRequired && <div className="required-menus-warning" role="alert">
              <strong>⚠️ {ft.missingRequiredCheck}</strong>
              <button type="button" className="secondary" onClick={() => setPage('cart')}>{ft.checkBack}</button>
            </div>}
            <button type="button" className="back-link" onClick={() => setPage('cart')}>{ft.checkBack}</button>
          </main>
        )}

        {page === 'payment' && (
          <main className="content payment">
            <p className="eyebrow">{t.payEyebrow}</p>
            <h1>{t.payTitle}</h1>
            <p>{t.paySub}</p>
            {account && (
              <section className="points-pay" aria-label={ft.pointsPayTitle}>
                <div className="points-pay-title">
                  <span className="points-pay-icon" aria-hidden="true">⭐</span>
                  <div><h2>{ft.pointsPayTitle}</h2><p>{ft.pointsPayRate}</p></div>
                </div>
                <div className="points-pay-balance">
                  <span>{ft.pointsPayAvailable}</span>
                  <strong>{soldeDispo.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE')} ⭐</strong>
                </div>
                {pointsRecompenses > 0 && <p className="fid-reserved">🎁 {fx.rewardsReserved(pointsRecompenses)}</p>}
                <button
                  type="button"
                  className={'points-pay-toggle' + (pointsPayment.pointsUsed > 0 ? ' active' : '')}
                  aria-pressed={pointsPayment.pointsUsed > 0}
                  disabled={usablePoints === 0}
                  onClick={() => setPayWithPoints(current => !current)}
                >
                  <span>{pointsPayment.pointsUsed > 0 ? '✓ ' + ft.pointsPayDeactivate : ft.pointsPayActivate}</span>
                  <strong>−{MONEY(usablePoints / 100, lang)}</strong>
                </button>
                {pointsPayment.pointsUsed > 0 && (
                  <div className="points-pay-details">
                    <span>{ft.pointsPayUsed} : <strong>{pointsPayment.pointsUsed.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE')}</strong></span>
                    <span>{ft.pointsPayAfter} : <strong>{soldeDispo - pointsPayment.pointsUsed}</strong></span>
                  </div>
                )}
              </section>
            )}
            {pointsPayment.coveredByPoints ? (
              <div className="points-fully-paid" role="status">✅ {ft.pointsPayFully}</div>
            ) : (
              <>
                {pointsPayment.pointsUsed > 0 && <p className="points-pay-method-note">{ft.pointsPayMethod}</p>}
                <div className="payment-list" role="radiogroup" aria-label={t.payTitle}>
              {t.paymentMethods.map(method => (
                <button
                  key={method.id}
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === method.id}
                  className={`payment-choice ${paymentMethod === method.id ? '' : 'inactive'}`}
                  onClick={() => setPaymentMethod(method.id)}
                >
                  <span>{method.icon}</span>
                  <span>{method.label}</span>
                  {paymentMethod === method.id && <span className="check">✓</span>}
                </button>
              ))}
                </div>
              </>
            )}
            <div className="summary">
              {discount > 0 && <div className="saved"><span>{ft.familyDiscount}</span><b>−{MONEY(discount, lang)}</b></div>}
              {recompensesPrises.map(id => <div key={id} className="fid-pay-gift">
                <span>🎁 {ALACARTE.find(ex => ex.id === recompense(id).extraId)?.names[lang]} ({fx.rewardFree}, −{recompense(id).points} pts)</span><b>{MONEY(0, lang)}</b>
              </div>)}
              {pointsPayment.pointsUsed > 0 && <div className="points-summary-line">
                <span>⭐ {ft.pointsPayDiscount} ({pointsPayment.pointsUsed} pts)</span>
                <b>−{MONEY(pointsPayment.redeemedEuros, lang)}</b>
              </div>}
              {familyModeActive && familySauce && <div className="family-sauce-recap"><span>🥣 {ft.checkSauces}</span><b>{optText(familySauce, lang)}</b></div>}
              <div className="total"><strong>{pointsPayment.pointsUsed > 0 ? ft.pointsPayDue : t.amountDue}</strong><strong>{MONEY(pointsPayment.remainingEuros, lang)}</strong></div>
              {account && <div className="loyalty-earn-preview">⭐ +{pointsGagnes(pointsPayment.remainingEuros)} {ft.pointsEarned}</div>}
            </div>
            <button className="back-link" onClick={() => setPage(retourPaiement)}>{retourPaiement === 'cart' ? t.backCart : '← ' + fx.myOrder}</button>
          </main>
        )}

        {page === 'done' && (
          <main className="done">
            <div className="done-icon">✓</div>
            <h1>{t.doneTitle}</h1>
            <p>{lastPointsPayment?.coveredByPoints ? ft.pointsPayDone : paymentMethod === 'cash' ? t.doneSubCash : t.doneSubCard}</p>
            <div className="confirmation">
              {t.orderNoPrefix}{ticketCode}<br />
              <span>{diningLabel} · {lastPointsPayment?.coveredByPoints ? '⭐ ' + ft.pointsPayTitle : selectedPayment.icon + ' ' + selectedPayment.label}</span><br />
              {lastPointsPayment?.pointsUsed > 0 && <>
                <span>⭐ {ft.pointsPayUsed} : {lastPointsPayment.pointsUsed} (−{MONEY(lastPointsPayment.redeemedEuros, lang)})</span><br />
              </>}
              {lastPointsPayment?.recompenses?.map(id => <span key={id}>🎁 {ALACARTE.find(ex => ex.id === recompense(id).extraId)?.names[lang]} : {fx.rewardFree} (−{recompense(id).points} pts)<br /></span>)}
              {lastPointsPayment?.earnedPoints > 0 && <><span>⭐ {ft.pointsEarned} : +{lastPointsPayment.earnedPoints}</span><br /></>}
              {lastPointsPayment && <><span>{ft.pointsPayAfter} : {lastPointsPayment.remainingPoints}</span><br /></>}
              {familyModeActive && familySauce && <><span>🥣 {ft.checkSauces} : {optText(familySauce, lang)}</span><br /></>}
              <strong>{t.preparing}</strong>
            </div>
            {niveauMonte && <div className={'fid-levelup fid-level-' + niveauMonte.id} role="status">
              <span aria-hidden="true">{niveauMonte.icone}</span>
              <div><strong>{fx.levelUp(fx.levels[niveauMonte.id])}</strong><small>{fx.levelUpSub}</small></div>
            </div>}
            {!account && <Inscription t={fx} points={pointsGagnes(total)} ticket={ticketInscription} />}
            <button className="primary" onClick={() => resetOrder(true)}>{t.newOrder}</button>
          </main>
        )}

        {!['welcome', 'dining', 'done', 'custom', 'scan', 'ready'].includes(page) && (
          <footer className={'footer' + (['cart', 'payment'].includes(page) ? ' footer-action-only' : '')}>
            {!['cart', 'payment'].includes(page) && <div>
              <span>{t.footerTotal}</span>
              <strong>{MONEY(total, lang)}</strong>
            </div>}
            {page === 'catalogue' && (
              <button className="primary" disabled={cartCount === 0} onClick={() => setPage('cart')}>
                {t.footerCart}
              </button>
            )}
            {page === 'cart' && (
              <button className="primary" disabled={cartCount === 0 || (hasMissingRequired && !(family && eligible && !presse.actif))} onClick={() => { setRetourPaiement('cart'); setPage(family && eligible && !presse.actif ? 'check' : 'payment'); }}>
                {family && eligible && !presse.actif ? ft.checkTitle + ' →' : t.footerPay}
              </button>
            )}
            {page === 'check' && (
              <button className="primary" disabled={hasMissingRequired} onClick={() => !hasMissingRequired && setPage('payment')}>{ft.checkPay}</button>
            )}
            {page === 'payment' && (
              <button className="primary" disabled={hasMissingRequired} onClick={confirmOrder}>
                {pointsPayment.coveredByPoints ? ft.pointsPayConfirm : t.footerConfirm}
              </button>
            )}
          </footer>
        )}

        {offerOpen && !family && (
          <div className="modal-backdrop" role="presentation">
            <div className="modal family-offer-modal" role="dialog" aria-modal="true" aria-labelledby="family-heading">
              <div className="modal-icon">👨‍👩‍👧</div>
              <p className="eyebrow">{ft.badge}</p>
              <h2 id="family-heading">{ft.familyTitle}</h2>
              <p>{ft.familyOffer}</p>
              <div className="family-discount-big">−15 %</div>
              <p className="family-modal-note">{ft.familyDetail}</p>
              <button type="button" className="primary" onClick={() => {setFamily(true);setOfferOpen(false);setPage('cart');}}>{ft.accept}</button>
              <button type="button" className="secondary" onClick={() => setOfferOpen(false)}>{ft.decline}</button>
            </div>
          </div>
        )}

        {showCheaper && proposalQty && page === 'cart' && (
          <div className="modal-backdrop" role="presentation">
            <div className="modal family-savings-modal" role="dialog" aria-modal="true" aria-labelledby="cheaper-heading">
              <p className="eyebrow">{ft.savingsTitle}</p>
              <h2 id="cheaper-heading">{ft.compareTitle}</h2>
              <div className="family-compare-grid">
                <SavingsOrder title={ft.currentOrder} rows={currentRows} lang={lang} discount={discount} extraTotal={extrasSubtotal} total={total} />
                <SavingsOrder title={ft.cheaperOrder} rows={proposalRows} lang={lang} discount={proposalDiscount} extraTotal={extrasSubtotal} total={proposalTotal} onChangeQty={changeProposedQty} />
              </div>
              <p className="family-proposal-help">{ft.qtyHelp}</p>
              {proposalCount === 0 && <p className="family-proposal-warning">{ft.minOne}</p>}
              {proposalCount > 0 && proposalTotal < total
                ? <p className="family-proposal-positive">{ft.savings} : {MONEY(rounded(total - proposalTotal), lang)}</p>
                : proposalCount > 0 && <p className="family-proposal-warning">{ft.noSavings}</p>}
              <p className="family-proposal-help">{ft.newChoices}</p>
              <button type="button" className="primary" disabled={proposalCount === 0} onClick={applyCheaperProposal}>{ft.apply}</button>
              <button type="button" className="secondary" onClick={() => {setShowCheaper(false);setProposalQty(null);}}>{ft.keep}</button>
            </div>
          </div>
        )}

        {presse.proposition && !offerOpen && !showCheaper && !confirmCancel && (
          <PropositionPresse t={pt} variante={presse.proposition} prenom={account?.prenom || ''}
            onOui={accepterPresse} onNon={presse.refuser} />
        )}

        {confirmCancel && (
          <div className="modal-backdrop" role="presentation">
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cancel-heading">
              <div className="modal-icon">⚠️</div>
              <p className="eyebrow">{t.cancelEyebrow}</p>
              <h2 id="cancel-heading">{t.cancelModalTitle}</h2>
              <p>{t.cancelModalSub}</p>
              <button className="primary" onClick={() => resetOrder(false)}>
                {t.cancelModalYes}
              </button>
              <button className="secondary" onClick={() => setConfirmCancel(false)}>
                {t.cancelModalNo}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
