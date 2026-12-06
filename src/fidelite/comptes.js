// Comptes fidélité fictifs. Historique de Mathis dans l'ancien format (3 menus), converti
// vers le catalogue complet par src/famille/amirBridge.js.
// Comptes fidélité fictifs (aucune vraie donnée). Un menu a le même format
// que dans le reste de la borne : menuId + choix (meat, side, sauce, finish...).

const menu = (menuId, choix) => ({
  menuId, meat: '', protein: '', dish: '', side: '', sauce: '',
  finish: '', finishType: '', removedIngredients: [], ...choix
});

// Commandes types de Mathis
const DOUBLE_HABITUELLE = menu('burger', { meat: 'Bœuf', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: ['Cornichons'] });
const POULET_POTATOES = menu('burger', { meat: 'Poulet', side: 'Potatoes rustiques', sauce: 'Barbecue', finish: 'Ice Tea', finishType: 'drink' });
const SALADE_CESAR = menu('salade', { protein: 'Poulet', sauce: 'César', finish: 'Eau', finishType: 'drink' });

export const COMPTES = {
  'SNK-0042': {
    id: 'SNK-0042',
    prenom: 'Mathis',
    points: 1250,
    // Historique : les plus récentes d'abord. Sert à calculer les suggestions.
    historique: [
      // presse : commande passée en mode pressé (4 des 5 dernières : Mathis est un client habituellement pressé).
      { date: '2026-11-28', menus: [DOUBLE_HABITUELLE], presse: true },
      { date: '2026-11-26', menus: [POULET_POTATOES], presse: true },
      { date: '2026-11-24', menus: [DOUBLE_HABITUELLE], presse: false },
      { date: '2026-11-21', menus: [DOUBLE_HABITUELLE], presse: true },
      { date: '2026-11-19', menus: [SALADE_CESAR], presse: true },
      { date: '2026-11-17', menus: [POULET_POTATOES] },
      { date: '2026-11-14', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-12', menus: [POULET_POTATOES] },
      { date: '2026-11-10', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-07', menus: [DOUBLE_HABITUELLE, POULET_POTATOES] }
    ]
  }
};

export const COMPTE_DEMO = 'SNK-0042';
export const nouveauMenu = menu;
