// Historique local de démonstration, isolé par compte fidélité.
// Aucune requête réseau ni stockage des informations de la carte QR.
const PREFIX = 'fastfood-loyalty-history-v1:';
const FIELDS = ['protein', 'side', 'sauce', 'finish', 'finishType'];

const DEMO_ORDERS = {
  'FAM-0001': [{
    items: [
      {
        menuId: 'classic-beef', qty: 1, side: 'Frites classiques',
        sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink',
        removedIngredients: ['Cornichons']
      },
      {
        menuId: 'enfant-nuggets', qty: 1, side: 'Petites frites',
        sauce: 'Barbecue', finish: 'Jus de pomme', finishType: 'drink',
        removedIngredients: []
      }
    ]
  }],
  'SNK-0042': [{
    items: [{
      menuId: 'classic-beef', qty: 1, side: 'Frites classiques',
      sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink',
      removedIngredients: ['Cornichons']
    }]
  }]
};

// N'enregistrer que les choix du menu, jamais un identifiant React ou un paiement.
export function cleanOrder(items, availableMenuIds) {
  if (!Array.isArray(items)) return [];
  return items.filter(item => item && availableMenuIds.includes(item.menuId))
    .slice(0, 30)
    .map(item => {
      const row = {
        menuId: item.menuId,
        qty: Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 20 ? item.qty : 1,
        removedIngredients: Array.isArray(item.removedIngredients)
          ? item.removedIngredients.filter(value => typeof value === 'string').slice(0, 12)
          : [],
      };
      for (const field of FIELDS) {
        row[field] = typeof item[field] === 'string' ? item[field].slice(0, 100) : '';
      }
      return row;
    });
}

const knownDemoId = accountId => Object.hasOwn(DEMO_ORDERS, accountId);
const keyFor = accountId => PREFIX + accountId;

// Retourne uniquement les commandes sauvegardées. Une commande de démo sert
// de modèle initial si le compte ne possède encore aucun historique local.
export function readLoyaltyHistory(accountId, availableMenuIds, storage) {
  if (!knownDemoId(accountId)) return [];
  let saved = [];
  if (storage) {
    try {
      const data = JSON.parse(storage.getItem(keyFor(accountId)) || '[]');
      if (Array.isArray(data)) {
        saved = data.slice(0, 10)
          .map(order => ({ items: cleanOrder(order?.items, availableMenuIds) }))
          .filter(order => order.items.length);
      }
    } catch { /* Stockage inaccessible ou données invalides : démo sans historique. */ }
  }
  return saved.length ? saved : DEMO_ORDERS[accountId]
    .map(order => ({ items: cleanOrder(order.items, availableMenuIds) }));
}

// Ajouter les menus confirmés au compte identifié, pas à un client anonyme.
// Le navigateur de la borne conserve au maximum 10 commandes pour cette démo.
export function rememberLoyaltyOrder(accountId, items, availableMenuIds, storage) {
  if (!knownDemoId(accountId)) return [];
  const clean = cleanOrder(items, availableMenuIds);
  if (!clean.length) return readLoyaltyHistory(accountId, availableMenuIds, storage);
  let previous = [];
  if (storage) {
    try {
      const data = JSON.parse(storage.getItem(keyFor(accountId)) || '[]');
      if (Array.isArray(data)) previous = data.slice(0, 9)
        .map(row => ({ items: cleanOrder(row?.items, availableMenuIds) }))
        .filter(row => row.items.length);
    } catch { /* On redémarre avec la commande actuelle. */ }
  }
  const history = [{ items: clean }, ...previous].slice(0, 10);
  if (storage) {
    try { storage.setItem(keyFor(accountId), JSON.stringify(history)); }
    catch { /* Stockage indisponible : la commande reste accessible en session. */ }
  }
  return history;
}

export function habitualOrder(history) {
  if (!Array.isArray(history)) return [];
  return history.find(order => Array.isArray(order?.items) && order.items.length)?.items || [];
}

// Prend les choix les plus fréquents (les plus récents départagent les égalités).
export function favoriteOptions(history) {
  if (!Array.isArray(history)) return [];
  const counters = new Map();
  for (const order of history) {
    if (!Array.isArray(order?.items)) continue;
    for (const item of order.items) {
      for (const field of ['side', 'sauce', 'finish']) {
        const value = item?.[field];
        if (typeof value !== 'string' || !value) continue;
        const key = field + ':' + value;
        const previous = counters.get(key);
        counters.set(key, { value, count: (previous?.count || 0) + (item.qty || 1), field });
      }
    }
  }
  return [...counters.values()].sort((a, b) => b.count - a.count)
    .filter((entry, index, list) => list.findIndex(other => other.field === entry.field) === index)
    .slice(0, 3).map(entry => entry.value);
}
