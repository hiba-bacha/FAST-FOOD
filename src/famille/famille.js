// Fonctions communes au parcours Famille. La carte ne déclenche jamais le mode Famille.
export const FAMILLE = {
  fr: {
    withCard: '⭐ Scanner ma carte fidélité',
    withoutCard: 'Commander sans carte',
    scanEyebrow: 'CARTE FIDÉLITÉ',
    scanTitle: 'Scannez votre carte',
    scanSub: 'Présentez le QR code de votre carte devant la caméra.',
    scanDemo: 'Simuler le scan (Camille)',
    scanAmirDemo: 'Tester le compte Mathis (Top 3)',
    scanBack: '← Continuer sans carte',
    scanError: 'Carte non reconnue. Vous pouvez réessayer ou continuer sans carte.',
    accountHello: 'Bonjour',
    accountVerified: 'Compte fidélité reconnu',
    accountPoints: 'points de fidélité',
    pointsPayTitle: 'Payer avec mes points',
    pointsPayRate: '100 points = 1 €',
    pointsPayActivate: 'Utiliser mes points',
    pointsPayDeactivate: 'Ne pas utiliser mes points',
    pointsPayAvailable: 'Points disponibles',
    pointsPayUsed: 'Points utilisés',
    pointsPayDiscount: 'Payé avec mes points',
    pointsPayDue: 'Reste à payer',
    pointsPayFully: 'Commande réglée avec les points ✓',
    pointsPayMethod: 'Pour le reste, choisissez un moyen de paiement.',
    pointsPayAfter: 'Points restants',
    pointsPayDone: 'Paiement avec points confirmé !',
    pointsPayConfirm: 'Confirmer avec mes points →',
    habitTitle: 'Comme la dernière fois',
    habitSubtitle: 'Votre dernière commande',
    top3Title: 'Vos 3 menus favoris',
    top3Count: 'sur vos dernières commandes',
    top3Add: 'Ajouter ce menu',
    top3Times: 'fois sur',
    top3Orders: 'commandes',
    pointsEarned: 'Points gagnés',
    habitPreferences: 'Vos préférences mémorisées',
    habitResume: 'Reprendre cette commande →',
    habitAdd: 'Ajouter la dernière commande →',
    habitNotice: 'Vous pourrez modifier les menus et leurs choix dans le panier.',
    badge: '👨‍👩‍👧 Mode Famille',
    familyActive: 'Mode Famille activé',
    familyAdults: 'Menus adultes',
    familyChildren: 'Menus enfants',
    familyExtras: 'Produits à la carte',
    familySuggestions: 'Suggestions pour votre famille',
    suggestionShare: 'À partager en famille',
    suggestionKids: 'Petit dessert pour les enfants',
    suggestionAdd: 'Ajouter',
    suggestionAdded: 'Ajouté au panier',
    suggestionCheaper: 'Comparer une alternative moins chère',
    optionalCheckTitle: 'Rien oublier !',
    optionalCheckSub: 'Petits détails à prévoir pour votre repas en famille.',
    optionalCheckInfo: 'Pense-bête facultatif : cochez ce que vous avez prévu. Cela ne modifie pas le prix ni la commande en cuisine.',
    optionalCheckProgress: 'rappels cochés',
    checkNapkins: 'Serviettes supplémentaires',
    checkStraws: 'Pailles pour les boissons',
    checkSauces: 'Sauces supplémentaires',
    sauceChoose: 'Choisir une sauce',
    sauceNone: 'Aucune sauce supplémentaire',
    optionalCheckSkip: 'Tout est facultatif : vous pouvez payer même sans cocher de case.',
    familyTitle: 'Vous commandez en famille ?',
    familyOffer: 'Un menu adulte et un menu enfant ont été choisis. Activez le Mode Famille pour profiter de 15 % de remise sur les menus.',
    familyDetail: 'Le compte fidélité seul ne déclenche pas la remise.',
    accept: 'Activer le Mode Famille →',
    decline: 'Non merci, continuer',
    familyDiscount: 'Remise Famille (−15 %)',
    familyWarning: 'La remise Famille nécessite au moins un menu adulte et un menu enfant.',
    checkTitle: 'Rien oublier !',
    checkIntro: 'Vérifiez les choix de chaque menu avant de payer.',
    missing: 'À compléter',
    completed: 'Choix enregistrés',
    complete: 'Ce menu est complet ✓',
    edit: 'Compléter ce menu →',
    checkHint: 'Complétez les champs obligatoires pour passer au paiement.',
    checkBack: '← Retour au panier',
    checkPay: 'Payer ma commande →',
    savingsTitle: '💡 Une commande moins chère ?',
    savingsIntro: 'Voici une proposition plus économique qui conserve le nombre de menus et les menus enfant.',
    savingsBtn: 'Voir une proposition moins chère →',
    compareTitle: 'Comparer les deux commandes',
    currentOrder: 'Commande actuelle',
    cheaperOrder: 'Proposition moins chère',
    savings: 'Économie possible',
    total: 'Total',
    qtyHelp: 'Vous pouvez ajuster les quantités de la proposition.',
    apply: 'Choisir cette commande →',
    keep: 'Garder ma commande',
    minOne: 'Conservez au moins un menu pour continuer.',
    noSavings: 'Cette proposition ne réduit plus le total.',
    newChoices: 'Les menus remplacés restent à personnaliser.',
    paymentSavings: '💡 Voir une commande moins chère',
    customOptional: 'Complétez tous les champs obligatoires (*) pour valider ce menu.',
    missingRequiredCart: 'Certains menus ont encore des choix obligatoires à compléter avant le paiement.',
    missingRequiredMenu: 'Choix obligatoires manquants',
    missingRequiredAction: 'Compléter ce menu →',
    missingRequiredCheck: 'Complétez les champs obligatoires ci-dessus pour pouvoir payer.',
  },
  en: {
    withCard: '⭐ Scan loyalty card', withoutCard: 'Order without card',
    scanEyebrow: 'LOYALTY CARD',
    scanTitle: 'Scan your card', scanSub: 'Show the QR code on your loyalty card to the camera.',
    scanDemo: 'Simulate scan (Camille)',
    scanAmirDemo: 'Try Mathis account (top 3)', scanBack: '← Continue without card',
    scanError: 'Card not recognized. Try again or continue without a card.',
    accountHello: 'Hello', accountVerified: 'Loyalty account recognized',
    accountPoints: 'loyalty points',
    pointsPayTitle: 'Pay with loyalty points',
    pointsPayRate: '100 points = €1',
    pointsPayActivate: 'Use my points',
    pointsPayDeactivate: 'Do not use my points',
    pointsPayAvailable: 'Available points',
    pointsPayUsed: 'Points redeemed',
    pointsPayDiscount: 'Paid with points',
    pointsPayDue: 'Remaining to pay',
    pointsPayFully: 'Fully covered by points ✓',
    pointsPayMethod: 'Choose how to pay the remainder.',
    pointsPayAfter: 'Points remaining',
    pointsPayDone: 'Points payment confirmed!',
    pointsPayConfirm: 'Confirm with points →',
    habitTitle: 'Same as last time',
    habitSubtitle: 'Your most recent order',
    top3Title: 'Your top 3 favourite meals',
    top3Count: 'from your latest orders',
    top3Add: 'Add this meal',
    top3Times: 'times in',
    top3Orders: 'orders',
    pointsEarned: 'Points earned',
    habitPreferences: 'Remembered preferences',
    habitResume: 'Repeat this order →',
    habitAdd: 'Add the last order →',
    habitNotice: 'You can customize these meals in the cart.',
    badge: '👨‍👩‍👧 Family Mode',
    familyActive: 'Family Mode enabled',
    familyAdults: 'Adult meals',
    familyChildren: 'Kids meals',
    familyExtras: 'À la carte items',
    familySuggestions: 'Suggestions for your family',
    suggestionShare: 'Something to share',
    suggestionKids: 'A small treat for the kids',
    suggestionAdd: 'Add',
    suggestionAdded: 'Already in cart',
    suggestionCheaper: 'Compare a cheaper alternative',
    optionalCheckTitle: 'Anything missing?',
    optionalCheckSub: 'Little details for your family meal.',
    optionalCheckInfo: 'Optional reminder: tick the things you have planned. This does not change the price or send requests to the kitchen.',
    optionalCheckProgress: 'reminders checked',
    checkNapkins: 'Extra napkins',
    checkStraws: 'Straws for drinks',
    checkSauces: 'Extra sauces',
    sauceChoose: 'Choose a sauce',
    sauceNone: 'No extra sauce',
    optionalCheckSkip: 'Every item is optional: you can pay without ticking any box.',
    familyTitle: 'Ordering as a family?',
    familyOffer: 'You chose an adult meal and a kids meal. Activate Family Mode for 15% off meals.',
    familyDetail: 'A loyalty card alone does not activate the discount.',
    accept: 'Activate Family Mode →', decline: 'No thanks, continue',
    familyDiscount: 'Family discount (−15%)',
    familyWarning: 'Family discount requires an adult meal and a kids meal.',
    checkTitle: 'Anything missing?', checkIntro: 'Review every meal before paying.',
    missing: 'To complete', completed: 'Saved choices', complete: 'This meal is complete ✓',
    edit: 'Complete this meal →',
    checkHint: 'Complete the required choices before paying.',
    checkBack: '← Back to cart', checkPay: 'Pay for my order →',
    savingsTitle: '💡 A cheaper order?',
    savingsIntro: 'Here is a lower-priced proposal keeping the same number of meals and kids meals.',
    savingsBtn: 'View cheaper option →', compareTitle: 'Compare the two orders',
    currentOrder: 'Current order', cheaperOrder: 'Cheaper option',
    savings: 'Potential savings', total: 'Total',
    qtyHelp: 'You can adjust the proposed quantities.',
    apply: 'Choose this order →', keep: 'Keep my order',
    minOne: 'Keep at least one meal to continue.',
    noSavings: 'This proposal no longer saves money.',
    newChoices: 'Replacement meals still need to be customized.',
    paymentSavings: '💡 View a cheaper order',
    customOptional: 'Complete all required fields (*) to validate this meal.',
    missingRequiredCart: 'Some meals still have required choices to complete before payment.',
    missingRequiredMenu: 'Missing required choices',
    missingRequiredAction: 'Complete this meal →',
    missingRequiredCheck: 'Complete the required fields above before paying.',
  },
  es: {
    withCard: '⭐ Escanear mi tarjeta', withoutCard: 'Pedir sin tarjeta',
    scanEyebrow: 'TARJETA DE FIDELIDAD',
    scanTitle: 'Escanea tu tarjeta', scanSub: 'Muestra el código QR de tu tarjeta a la cámara.',
    scanDemo: 'Simular escaneo (Camille)',
    scanAmirDemo: 'Probar la cuenta de Mathis (Top 3)', scanBack: '← Continuar sin tarjeta',
    scanError: 'Tarjeta no reconocida. Reintenta o continúa sin tarjeta.',
    accountHello: 'Hola', accountVerified: 'Cuenta de fidelidad reconocida',
    accountPoints: 'puntos de fidelidad',
    pointsPayTitle: 'Pagar con mis puntos',
    pointsPayRate: '100 puntos = 1 €',
    pointsPayActivate: 'Usar mis puntos',
    pointsPayDeactivate: 'No usar mis puntos',
    pointsPayAvailable: 'Puntos disponibles',
    pointsPayUsed: 'Puntos utilizados',
    pointsPayDiscount: 'Pagado con puntos',
    pointsPayDue: 'Resto por pagar',
    pointsPayFully: 'Pedido pagado con puntos ✓',
    pointsPayMethod: 'Elige cómo pagar la diferencia.',
    pointsPayAfter: 'Puntos restantes',
    pointsPayDone: '¡Pago con puntos confirmado!',
    pointsPayConfirm: 'Confirmar con puntos →',
    habitTitle: 'Como la última vez',
    habitSubtitle: 'Tu último pedido',
    top3Title: 'Tus 3 menús favoritos',
    top3Count: 'de tus últimos pedidos',
    top3Add: 'Añadir este menú',
    top3Times: 'veces en',
    top3Orders: 'pedidos',
    pointsEarned: 'Puntos ganados',
    habitPreferences: 'Preferencias guardadas',
    habitResume: 'Repetir este pedido →',
    habitAdd: 'Añadir el último pedido →',
    habitNotice: 'Puedes personalizar los menús en el carrito.',
    badge: '👨‍👩‍👧 Modo Familia',
    familyActive: 'Modo Familia activado',
    familyAdults: 'Menús adultos',
    familyChildren: 'Menús infantiles',
    familyExtras: 'Productos a la carta',
    familySuggestions: 'Sugerencias para tu familia',
    suggestionShare: 'Para compartir en familia',
    suggestionKids: 'Un postre para los niños',
    suggestionAdd: 'Añadir',
    suggestionAdded: 'Ya en el carrito',
    suggestionCheaper: 'Comparar una alternativa más barata',
    optionalCheckTitle: '¿Falta algo?',
    optionalCheckSub: 'Pequeños detalles para vuestra comida familiar.',
    optionalCheckInfo: 'Recordatorio opcional: marca lo que hayas previsto. Esto no cambia el precio ni envía pedidos a cocina.',
    optionalCheckProgress: 'recordatorios marcados',
    checkNapkins: 'Servilletas adicionales',
    checkStraws: 'Pajitas para las bebidas',
    checkSauces: 'Salsas adicionales',
    sauceChoose: 'Elegir una salsa',
    sauceNone: 'Ninguna salsa extra',
    optionalCheckSkip: 'Todo es opcional: puedes pagar sin marcar ninguna casilla.',
    familyTitle: '¿Pedís en familia?',
    familyOffer: 'Has elegido un menú de adulto y uno infantil. Activa el Modo Familia para ahorrar un 15 % en los menús.',
    familyDetail: 'La tarjeta de fidelidad por sí sola no activa el descuento.',
    accept: 'Activar Modo Familia →', decline: 'No, continuar',
    familyDiscount: 'Descuento Familia (−15 %)',
    familyWarning: 'El descuento requiere un menú de adulto y otro infantil.',
    checkTitle: '¿Falta algo?', checkIntro: 'Revisa las opciones de cada menú antes de pagar.',
    missing: 'Por completar', completed: 'Opciones guardadas', complete: 'Menú completo ✓',
    edit: 'Completar este menú →',
    checkHint: 'Completa las opciones obligatorias antes de pagar.',
    checkBack: '← Volver al carrito', checkPay: 'Pagar mi pedido →',
    savingsTitle: '💡 ¿Un pedido más barato?',
    savingsIntro: 'Propuesta más económica con el mismo número de menús y menús infantiles.',
    savingsBtn: 'Ver propuesta más barata →', compareTitle: 'Comparar los pedidos',
    currentOrder: 'Pedido actual', cheaperOrder: 'Propuesta más barata',
    savings: 'Ahorro posible', total: 'Total',
    qtyHelp: 'Puedes ajustar las cantidades propuestas.',
    apply: 'Elegir este pedido →', keep: 'Mantener mi pedido',
    minOne: 'Conserva al menos un menú para continuar.',
    noSavings: 'Esta propuesta ya no ahorra dinero.',
    newChoices: 'Hay que personalizar los menús reemplazados.',
    paymentSavings: '💡 Ver un pedido más barato',
    customOptional: 'Completa todos los campos obligatorios (*) para validar este menú.',
    missingRequiredCart: 'Faltan opciones obligatorias en algunos menús antes de pagar.',
    missingRequiredMenu: 'Faltan opciones obligatorias',
    missingRequiredAction: 'Completar este menú →',
    missingRequiredCheck: 'Completa los campos obligatorios anteriores antes de pagar.',
  },
};

// Les options marquées obligatoires doivent être renseignées avant toute validation.
export const requiredMenuFields = item =>
  item.menuId === 'salade' ? ['protein', 'sauce', 'finish'] : ['side', 'sauce', 'finish'];

export const missingMenuFields = item =>
  requiredMenuFields(item).filter(field => typeof item[field] !== 'string' || !item[field].trim());

export const incompleteMenus = items =>
  items.filter(item => (item.qty ?? 1) > 0 && missingMenuFields(item).length > 0);

export const rounded = value => Math.round((value + Number.EPSILON) * 100) / 100;

export function eligibleFamily(items, menus) {
  const hasKind = kind => items.some(item => (item.qty || 1) > 0 && menus.some(menu => menu.id === item.menuId && menu.kind === kind));
  return hasKind('adult') && hasKind('child');
}

// Une carte identifie uniquement le client ; les menus décident ensuite du Mode Famille.
// Format QR compatible avec la branche main : SNACKUP1:{"c":"SNK-0042"}
const ACCOUNTS = {
  'FAM-0001': { id: 'FAM-0001', prenom: 'Camille', points: 320 }, // compte fictif de démonstration
  'SNK-0042': { id: 'SNK-0042', prenom: 'Mathis', points: 1250 }, // même solde de démonstration que dans main
};
export const DEMO_ACCOUNT = ACCOUNTS['FAM-0001'];
export const DEMO_ACCOUNT_AMIR = ACCOUNTS['SNK-0042'];
export function accountFromQR(value) {
  if (typeof value !== 'string' || !value.startsWith('SNACKUP1:')) return null;
  try {
    const data = JSON.parse(value.slice('SNACKUP1:'.length));
    return ACCOUNTS[data.c] || null;
  } catch {
    return null;
  }
}

// Priorité au même rayon, puis à une salade si c'est moins cher.
// Aucun menu enfant n'est remplacé, et aucun repas n'est supprimé automatiquement.
export function cheaperMenuFor(menu, menus) {
  if (menu.kind !== 'adult') return null;
  const cheaperSameCategory = menus
    .filter(option => option.kind === 'adult' && option.category === menu.category && option.price < menu.price)
    .sort((a, b) => a.price - b.price)[0];
  return cheaperSameCategory || menus.find(option => option.id === 'salade' && option.price < menu.price) || null;
}

export function cheaperMenuCounts(items, menus) {
  const counts = Object.fromEntries(menus.map(menu => [menu.id, 0]));
  let replacements = 0;
  items.forEach(item => {
    const selected = menus.find(menu => menu.id === item.menuId);
    if (!selected) return;
    const substitute = cheaperMenuFor(selected, menus);
    counts[substitute?.id || item.menuId] += item.qty || 1;
    if (substitute) replacements += item.qty || 1;
  });
  return replacements ? counts : null;
}
