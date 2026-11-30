import { useMemo, useState } from 'react';
import './styles.css';

// Menus principaux du catalogue (template avec photos illustratives)
const MENUS = [
  {
    id: 'burger',
    kind: 'adult',
    category: 'burger',
    price: 9.90,
    image: 'burger',
    names: { fr: 'Menu Burger', en: 'Burger Meal', es: 'Menú Burger' },
    subtitles: {
      fr: 'Burger personnalisé, accompagnement et boisson ou dessert',
      en: 'Custom burger, side and drink or dessert',
      es: 'Burger personalizada, guarnición y bebida o postre',
    },
  },
  {
    id: 'salade',
    kind: 'adult',
    category: 'salad',
    price: 9.50,
    image: 'salad',
    names: { fr: 'Menu Salade', en: 'Salad Meal', es: 'Menú Ensalada' },
    subtitles: {
      fr: 'Salade fraîche, sauce et boisson ou dessert',
      en: 'Fresh salad, dressing and drink or dessert',
      es: 'Ensalada fresca, salsa y bebida o postre',
    },
  },
  {
    id: 'enfant',
    kind: 'child',
    category: 'child',
    price: 5.90,
    image: 'kids',
    names: { fr: 'Menu Enfant', en: 'Kids Meal', es: 'Menú Infantil' },
    subtitles: {
      fr: 'Mini-burger ou nuggets, accompagnement et boisson ou dessert',
      en: 'Mini-burger or nuggets, side and drink or dessert',
      es: 'Mini-burger o nuggets, guarnición y bebida o postre',
    },
  },
];

// Produits seuls ("À la carte") pour satisfaire les clients sans menu complet
const ALACARTE = [
  {
    id: 'solo-burger',
    category: 'alacarte',
    kind: 'burger',
    price: 5.90,
    image: 'mini',
    names: { fr: 'Burger Classic', en: 'Classic Burger', es: 'Burger Clásica' },
    subtitles: {
      fr: 'Steak bœuf, cheddar, salade et cornichons',
      en: 'Beef patty, cheddar, lettuce and pickles',
      es: 'Carne de res, cheddar, lechuga y pepinillos',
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
};

const BITS = {
  'Bœuf': { image: 'beef' }, 'Poulet': { image: 'chicken' }, 'Sans protéine': { empty: true },
  'Mini-burger': { image: 'mini' }, 'Nuggets': { image: 'nuggets' },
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

// Libellés localisés des options (les clés canoniques FR restent stockées pour préserver la compatibilité)
const OPT_LABEL = {
  'Bœuf': { fr: 'Bœuf', en: 'Beef', es: 'Carne' },
  'Poulet': { fr: 'Poulet', en: 'Chicken', es: 'Pollo' },
  'Sans protéine': { fr: 'Sans protéine', en: 'No protein', es: 'Sin proteína' },
  'Mini-burger': { fr: 'Mini-burger', en: 'Mini-burger', es: 'Mini-burger' },
  'Nuggets': { fr: 'Nuggets', en: 'Nuggets', es: 'Nuggets' },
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

const COPY = {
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
    step1Eyebrow: 'ÉTAPE 1 · CHOIX DES PRODUITS',
    step1Title: 'Nos menus & produits',
    step1Sub: 'Choisissez un menu complet ou des produits à la carte.',
    tabs: [
      ['all', 'Tous'],
      ['burger', 'Menu Burger'],
      ['salad', 'Menu Salade'],
      ['child', 'Menu Enfant'],
      ['alacarte', 'À la carte'],
    ],
    adultTag: 'Menu adulte',
    childTag: 'Menu enfant',
    soloTags: {
      burger: 'Burger seul',
      side: 'Accompagnement',
      drink: 'Boisson',
      dessert: 'Dessert',
    },
    chooseBtn: 'Choisir +',
    customEyebrow: 'PERSONNALISATION · MENU N°',
    customSub: 'Tous les choix marqués obligatoires doivent être complétés pour valider le menu.',
    reqTodo: '* Obligatoire',
    reqOk: '✓ Choisi',
    optTag: 'Optionnel',
    sections: {
      meat: '🥩 Choix de la viande',
      protein: '🍗 Choix de la protéine',
      dish: '🧒 Choix du plat',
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
      meat: 'Viande',
      protein: 'Protéine',
      dish: 'Plat',
      side: 'Accompagnement',
      sauce: 'Sauce',
      finish: 'Boisson ou dessert',
    },
    missingHintPrefix: 'Choix requis restants : ',
    sauceWaitBurger: "Choisissez d'abord les frites ou les potatoes pour afficher les sauces.",
    sauceWaitKid: "Choisissez d'abord le plat du menu enfant.",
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
      { id: 'card', icon: '🔢', label: 'Carte bancaire avec code' },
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
    step1Eyebrow: 'STEP 1 · CHOOSE YOUR ITEMS',
    step1Title: 'Menus & À la carte',
    step1Sub: 'Pick a full meal or individual items.',
    tabs: [
      ['all', 'All'],
      ['burger', 'Burger Meal'],
      ['salad', 'Salad Meal'],
      ['child', 'Kids Meal'],
      ['alacarte', 'À la carte'],
    ],
    adultTag: 'Adult meal',
    childTag: 'Kids meal',
    soloTags: {
      burger: 'Single burger',
      side: 'Side',
      drink: 'Drink',
      dessert: 'Dessert',
    },
    chooseBtn: 'Choose +',
    customEyebrow: 'CUSTOMIZE · MEAL #',
    customSub: 'Please complete all required choices to confirm your meal.',
    reqTodo: '* Required',
    reqOk: '✓ Selected',
    optTag: 'Optional',
    sections: {
      meat: '🥩 Choose your meat',
      protein: '🍗 Choose your protein',
      dish: '🧒 Choose kids main dish',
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
      meat: 'Meat',
      protein: 'Protein',
      dish: 'Main dish',
      side: 'Side',
      sauce: 'Sauce',
      finish: 'Drink or dessert',
    },
    missingHintPrefix: 'Remaining required choices: ',
    sauceWaitBurger: 'Select fries or wedges first to pick your sauce.',
    sauceWaitKid: 'Select the kids main dish first.',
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
      { id: 'card', icon: '🔢', label: 'Card with PIN' },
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
    step1Eyebrow: 'PASO 1 · ELEGIR PRODUCTOS',
    step1Title: 'Menús y a la carta',
    step1Sub: 'Elige un menú completo o productos sueltos.',
    tabs: [
      ['all', 'Todos'],
      ['burger', 'Menú Burger'],
      ['salad', 'Menú Ensalada'],
      ['child', 'Menú Infantil'],
      ['alacarte', 'A la carta'],
    ],
    adultTag: 'Menú adulto',
    childTag: 'Menú infantil',
    soloTags: {
      burger: 'Burger suelta',
      side: 'Guarnición',
      drink: 'Bebida',
      dessert: 'Postre',
    },
    chooseBtn: 'Elegir +',
    customEyebrow: 'PERSONALIZACIÓN · MENÚ N.º',
    customSub: 'Completa todas las opciones obligatorias para validar el menú.',
    reqTodo: '* Obligatorio',
    reqOk: '✓ Elegido',
    optTag: 'Opcional',
    sections: {
      meat: '🥩 Elige la carne',
      protein: '🍗 Elige la proteína',
      dish: '🧒 Elige el plato principal',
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
      meat: 'Carne',
      protein: 'Proteína',
      dish: 'Plato principal',
      side: 'Guarnición',
      sauce: 'Salsa',
      finish: 'Bebida o postre',
    },
    missingHintPrefix: 'Opciones obligatorias restantes: ',
    sauceWaitBurger: 'Elige primero patatas clásicas o gajo para ver las salsas.',
    sauceWaitKid: 'Elige primero el plato del menú infantil.',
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
      { id: 'card', icon: '🔢', label: 'Tarjeta con PIN' },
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

const MENU_DEFAULTS = {
  burger: ['Salade', 'Cornichons', 'Fromage'],
  salade: ['Salade', 'Tomates', 'Concombre', 'Maïs'],
};

const MONEY = (n, lang = 'fr') =>
  n.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
  });

const menuOf = id => MENUS.find(menu => menu.id === id);
const optText = (value, lang) => OPT_LABEL[value]?.[lang] || value;

const choices = (item, field) => {
  if (field === 'meat') return ['Bœuf', 'Poulet'];
  if (field === 'protein') return ['Poulet', 'Bœuf', 'Sans protéine'];
  if (field === 'dish') return ['Mini-burger', 'Nuggets'];
  if (field === 'side') {
    return item.menuId === 'enfant'
      ? ['Petites frites', 'Potatoes rustiques']
      : ['Frites classiques', 'Potatoes rustiques'];
  }
  if (field === 'sauce') {
    if (item.menuId === 'salade') return ['Vinaigrette', 'César', 'Sans sauce'];
    return item.menuId === 'enfant' && item.dish === 'Nuggets'
      ? ['Barbecue', 'Ketchup', 'Sans sauce']
      : ['Ketchup', 'Mayonnaise', 'Barbecue', 'Sans sauce'];
  }
  return [];
};

const drinkChoices = item =>
  item.menuId === 'enfant' ? ['Eau', 'Jus de pomme', "Jus d'orange"] : ['Eau', 'Coca-Cola', 'Ice Tea'];

const dessertChoices = item =>
  item.menuId === 'enfant' ? ['Mini glace', 'Compote', 'Yaourt'] : ['Cookie', 'Glace vanille', 'Fruit'];

const fieldSet = item =>
  item.menuId === 'salade'
    ? ['protein', 'sauce', 'finish']
    : item.menuId === 'enfant'
      ? ['dish', 'side', 'sauce', 'finish']
      : ['meat', 'side', 'sauce', 'finish'];

const missingFields = item => fieldSet(item).filter(field => !item[field]);

function FoodPicture({ value, className = '' }) {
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

function PhotoChoice({ options, selected, onSelect, compact = false, lang = 'fr' }) {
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

export default function App() {
  const [lang, setLang] = useState('fr');
  const [page, setPage] = useState('welcome');
  const [orderType, setOrderType] = useState('dine-in');
  const [paymentMethod, setPaymentMethod] = useState('contactless');
  const [items, setItems] = useState([]);
  const [extras, setExtras] = useState({});
  const [nextId, setNextId] = useState(1);
  const [orderNumber, setOrderNumber] = useState(100);
  const [editingId, setEditingId] = useState(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [editBackup, setEditBackup] = useState(null);
  const [returnTo, setReturnTo] = useState('catalogue');
  const [filter, setFilter] = useState('all');
  const [confirmCancel, setConfirmCancel] = useState(false);

  const t = COPY[lang];
  const active = items.find(item => item.id === editingId);
  const activeMissing = active ? missingFields(active) : [];
  const extraCount = Object.values(extras).reduce((sum, q) => sum + q, 0);
  const cartCount = items.reduce((sum, item) => sum + (item.qty || 1), 0) + extraCount;

  const menusSubtotal = items.reduce((sum, item) => sum + menuOf(item.menuId).price * (item.qty || 1), 0);
  const extrasSubtotal = ALACARTE.reduce((sum, ex) => sum + ex.price * (extras[ex.id] || 0), 0);
  const total = Math.round((menusSubtotal + extrasSubtotal) * 100) / 100;

  const visibleMenus = useMemo(
    () => MENUS.filter(menu => filter === 'all' || menu.category === filter),
    [filter]
  );

  const visibleAlaCarte = useMemo(
    () => ALACARTE.filter(product => filter === 'all' || product.category === filter),
    [filter]
  );

  function chooseDining(type) {
    setOrderType(type);
    setPage('catalogue');
  }

  function updateItem(id, change) {
    setItems(old => old.map(item => (item.id === id ? { ...item, ...change } : item)));
  }

  function newMenu(menuId) {
    const id = nextId;
    setNextId(n => n + 1);
    setItems(old => [
      ...old,
      {
        id,
        menuId,
        meat: '',
        protein: '',
        dish: '',
        side: '',
        sauce: '',
        finish: '',
        finishType: '',
        removedIngredients: [],
        qty: 1,
      },
    ]);
    setEditingId(id);
    setIsNewItem(true);
    setEditBackup(null);
    setReturnTo('catalogue');
    setPage('custom');
  }

  function editMenu(id) {
    const target = items.find(item => item.id === id);
    setEditBackup(target ? { ...target, removedIngredients: [...(target.removedIngredients || [])] } : null);
    setEditingId(id);
    setIsNewItem(false);
    setReturnTo('cart');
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
    if (activeMissing.length > 0) return;
    setEditingId(null);
    setIsNewItem(false);
    setEditBackup(null);
    setPage(returnTo);
  }

  function chooseItemField(item, field, value) {
    const update = { [field]: value };
    if (field === 'side' || field === 'dish') update.sauce = '';
    if (field === 'dish' && value === 'Nuggets') update.removedIngredients = [];
    updateItem(item.id, update);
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
        .filter(item => (item.qty || 1) > 0)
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
    setItems([]);
    setExtras({});
    setNextId(1);
    setEditingId(null);
    setIsNewItem(false);
    setEditBackup(null);
    setReturnTo('catalogue');
    setFilter('all');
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

      if (field === 'sauce' && item.menuId !== 'salade' && !(item.menuId === 'enfant' ? item.dish : item.side)) {
        return (
          <Section key={field} title={t.sections.sauce} badge={badge} badgeType={badgeType}>
            <p className="custom-info">{item.menuId === 'enfant' ? t.sauceWaitKid : t.sauceWaitBurger}</p>
          </Section>
        );
      }

      const sectionTitle =
        field === 'meat'
          ? t.sections.meat
          : field === 'protein'
            ? t.sections.protein
            : field === 'dish'
              ? t.sections.dish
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
    const ingredients =
      MENU_DEFAULTS[item.menuId] ||
      (item.menuId === 'enfant' && item.dish === 'Mini-burger' ? MENU_DEFAULTS.burger : []);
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
      <div className="kiosk">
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
                <span className="family-label">{diningLabel}</span>
                {page !== 'custom' && (
                  <button className="cart-icon" onClick={() => setPage('cart')} aria-label={t.cartAria}>
                    🛒 <b>{cartCount}</b>
                  </button>
                )}
              </>
            )}
          </div>
        </header>

        {page === 'welcome' && (
          <main className="welcome">
            <div className="hero-icon">🍔</div>
            <p className="eyebrow">{t.welcomeEyebrow}</p>
            <h1>{t.welcomeTitle}</h1>
            <p>{t.welcomeSub}</p>
            <button
              className="primary big"
              onClick={() => setPage(cartCount > 0 ? 'catalogue' : 'dining')}
            >
              {cartCount > 0 ? `${t.resumeCta} (${cartCount})` : t.welcomeCta} →
            </button>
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

        {page === 'catalogue' && (
          <main className="content">
            <div className="page-title">
              <p className="eyebrow">{t.step1Eyebrow}</p>
              <h1>{t.step1Title}</h1>
              <p>{t.step1Sub}</p>
            </div>
            <div className="tabs" role="group" aria-label={t.step1Title}>
              {t.tabs.map(([value, label]) => (
                <button
                  key={value}
                  className={filter === value ? 'active' : ''}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <section className="menu-grid photo-menu-grid">
              {visibleMenus.map(menu => (
                <article className="product-card photo-product" key={menu.id}>
                  <FoodPicture value={menu.image} className="menu-cover" />
                  <div className="product-text">
                    <span className="type-tag">{menu.kind === 'child' ? t.childTag : t.adultTag}</span>
                    <h2>{menu.names[lang]}</h2>
                    <p>{menu.subtitles[lang]}</p>
                    <strong>{MONEY(menu.price, lang)}</strong>
                  </div>
                  <button className="primary mini" onClick={() => newMenu(menu.id)}>
                    {t.chooseBtn}
                  </button>
                </article>
              ))}

              {visibleAlaCarte.map(product => {
                const qty = extras[product.id] || 0;
                return (
                  <article className="product-card photo-product" key={product.id}>
                    <FoodPicture value={product.image} className="menu-cover" />
                    <div className="product-text">
                      <span className="type-tag">{t.soloTags[product.kind]}</span>
                      <h2>{product.names[lang]}</h2>
                      <p>{product.subtitles[lang]}</p>
                      <strong>{MONEY(product.price, lang)}</strong>
                    </div>
                    <div className="qty">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            aria-label={`${t.removeBtn} ${product.names[lang]}`}
                            onClick={() => changeExtra(product.id, -1)}
                          >
                            −
                          </button>
                          <span>{qty}</span>
                        </>
                      )}
                      <button
                        type="button"
                        className="add"
                        aria-label={`${t.upsellAdd} ${product.names[lang]}`}
                        onClick={() => changeExtra(product.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </main>
        )}

        {page === 'custom' && active && (
          <main className="content customization">
            <div className="page-title visual-custom-heading">
              <FoodPicture value={menuOf(active.menuId).image} className="heading-photo" />
              <div>
                <p className="eyebrow">
                  {t.customEyebrow}{items.findIndex(row => row.id === active.id) + 1}
                </p>
                <h1>{menuOf(active.menuId).names[lang]}</h1>
                <p>{t.customSub}</p>
              </div>
            </div>
            {fieldsView(active).slice(0, 1)}
            {ingredientView(active)}
            {fieldsView(active).slice(1)}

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
            {cartCount === 0 && (
              <div className="empty">
                <span>🛒</span>
                <h2>{t.emptyTitle}</h2>
                <button className="secondary" onClick={() => setPage('catalogue')}>{t.emptyCta}</button>
              </div>
            )}
            {items.map((item, index) => {
              const menu = menuOf(item.menuId);
              const qty = item.qty || 1;
              const mainChoice = item.meat || item.protein || item.dish;
              const sideChoice = item.side ? optText(item.side, lang) : item.menuId === 'salade' ? t.saladLabel : t.sidePick;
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
                    <small>{mainChoice ? optText(mainChoice, lang) : t.toCustom} · {sideChoice}{sauceChoice}</small>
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

            {cartCount > 0 && suggestedExtra && (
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
                <div><span>{t.subtotal}</span><b>{MONEY(total, lang)}</b></div>
                <div className="total"><strong>{t.total}</strong><strong>{MONEY(total, lang)}</strong></div>
              </div>
            )}
            <button className="back-link" onClick={() => setPage('catalogue')}>{t.addAnother}</button>
          </main>
        )}

        {page === 'payment' && (
          <main className="content payment">
            <p className="eyebrow">{t.payEyebrow}</p>
            <h1>{t.payTitle}</h1>
            <p>{t.paySub}</p>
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
            <div className="summary">
              <div className="total"><strong>{t.amountDue}</strong><strong>{MONEY(total, lang)}</strong></div>
            </div>
            <button className="back-link" onClick={() => setPage('cart')}>{t.backCart}</button>
            <p className="fineprint">{t.simNote}</p>
          </main>
        )}

        {page === 'done' && (
          <main className="done">
            <div className="done-icon">✓</div>
            <h1>{t.doneTitle}</h1>
            <p>{paymentMethod === 'cash' ? t.doneSubCash : t.doneSubCard}</p>
            <div className="confirmation">
              {t.orderNoPrefix}{paymentMethod === 'cash' ? 'ESP' : 'CB'}{orderNumber}<br />
              <span>{diningLabel} · {selectedPayment.icon} {selectedPayment.label}</span><br />
              <strong>{t.preparing}</strong>
            </div>
            <button className="primary" onClick={() => resetOrder(true)}>{t.newOrder}</button>
          </main>
        )}

        {!['welcome', 'dining', 'done', 'custom'].includes(page) && (
          <footer className="footer">
            <div>
              <span>{t.footerTotal}</span>
              <strong>{MONEY(total, lang)}</strong>
            </div>
            {page === 'catalogue' && (
              <button className="primary" disabled={cartCount === 0} onClick={() => setPage('cart')}>
                {t.footerCart}
              </button>
            )}
            {page === 'cart' && (
              <button className="primary" disabled={cartCount === 0} onClick={() => setPage('payment')}>
                {t.footerPay}
              </button>
            )}
            {page === 'payment' && (
              <button className="primary" onClick={() => setPage('done')}>
                {t.footerConfirm}
              </button>
            )}
          </footer>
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
