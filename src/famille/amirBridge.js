// Pont entre les menus et le programme fidélité d'Amir (branche main).
// On garde ses règles "10 dernières commandes / fréquence / top 3",
// mais on convertit les anciens IDs pour conserver le catalogue IHM standard.
import { COMPTES } from './comptesAmir.js';
import { frequences, suggestions, preferences, popularite } from './suggestionsAmir.js';

const ancienVersNouveau = menu => {
  if (!menu || typeof menu.menuId !== 'string') return null;
  switch (menu.menuId) {
    case 'burger': return menu.meat === 'Poulet' ? 'chicken-classic' : 'classic-beef';
    case 'salade': return 'salade';
    case 'enfant': return menu.dish === 'Nuggets' ? 'enfant-nuggets' : 'enfant-burger';
    default: return menu.menuId;
  }
};

export function adapterMenuAmir(menu, availableMenuIds) {
  const menuId = ancienVersNouveau(menu);
  if (!menuId || !availableMenuIds.includes(menuId)) return null;
  return {
    menuId,
    qty: Number.isInteger(menu.qty) && menu.qty > 0 ? Math.min(menu.qty, 20) : 1,
    protein: typeof menu.protein === 'string' ? menu.protein : '',
    side: typeof menu.side === 'string' ? menu.side : '',
    sauce: typeof menu.sauce === 'string' ? menu.sauce : '',
    finish: typeof menu.finish === 'string' ? menu.finish : '',
    finishType: typeof menu.finishType === 'string' ? menu.finishType : '',
    removedIngredients: Array.isArray(menu.removedIngredients) ? [...menu.removedIngredients] : [],
  };
}

export function lireHistoriqueAmir(accountId, availableMenuIds, storage) {
  const base = COMPTES[accountId];
  if (!base) return [];
  let historique = base.historique;
  try {
    const raw = storage?.getItem('snackup-compte-' + accountId);
    if (raw !== null && raw !== undefined) {
      const sauvegarde = JSON.parse(raw);
      if (Array.isArray(sauvegarde?.historique)) historique = sauvegarde.historique;
    }
  } catch { /* Historique d'origine conservé si données corrompues. */ }
  return historique.slice(0, 40).map(order => ({
    date: typeof order?.date === 'string' ? order.date : '',
    items: Array.isArray(order?.menus)
      ? order.menus.map(menu => adapterMenuAmir(menu, availableMenuIds)).filter(Boolean)
      : [],
    ...(typeof order?.presse === 'boolean' ? { presse: order.presse } : {}),
  })).filter(order => order.items.length);
}

// Réutilise exactement les algorithmes de classement du programme d'Amir.
export function historiquePourAmir(history) {
  if (!Array.isArray(history)) return [];
  return history.map(row => ({ date: row?.date, menus: Array.isArray(row?.items) ? row.items : [] }));
}

export function recommandationsAmir(history) {
  const historique = historiquePourAmir(history);
  const recos = suggestions(historique, 2);
  const freq = frequences(historique, 10);
  return {
    top3: [recos.habituelle, ...recos.autres].filter(Boolean).map(row => ({
      menu: row.menu, fois: row.fois, total: freq.total,
    })),
    lastOrder: Array.isArray(history?.[0]?.items) ? history[0].items : [],
    popularite: popularite(historique),
  };
}

export function preferencesAmir(history, menuId) {
  if (!Array.isArray(history) || !history.some(order => order.items?.some(item => item.menuId === menuId))) {
    return null;
  }
  const adapted = preferences(historiquePourAmir(history), menuId);
  return adapted && adapted.menuId === menuId ? {
    protein: adapted.protein || '',
    side: adapted.side || '',
    sauce: adapted.sauce || '',
    finish: adapted.finish || '',
    finishType: adapted.finishType || '',
    removedIngredients: [...(adapted.removedIngredients || [])],
  } : null;
}
