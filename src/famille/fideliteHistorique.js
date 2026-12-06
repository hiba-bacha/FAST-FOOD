// Historique local par compte. Version 2 : migration de l'historique du main d'Amir
// et conservation des anciennes commandes créées dans la branche Famille.
import { lireHistoriqueAmir } from './amirBridge.js';
const PREFIX = 'fastfood-loyalty-history-v2:';
const ANCIEN_PREFIX = 'fastfood-loyalty-history-v1:';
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
const oldKeyFor = accountId => ANCIEN_PREFIX + accountId;
const cleanedHistory = (data, availableMenuIds) => Array.isArray(data)
  ? data.slice(0, 40)
    .map(order => ({
      date: typeof order?.date === 'string' ? order.date : '',
      items: cleanOrder(order?.items, availableMenuIds),
      // Mode pressé : renseigné seulement pour les commandes où on le connaît.
      ...(typeof order?.presse === 'boolean' ? { presse: order.presse } : {}),
    }))
    .filter(order => order.items.length)
  : [];

// Au premier scan : reprend l'historique déjà utilisé par Amir sur main.
// Si notre ancienne branche Famille a enregistré des commandes, elles sont conservées.
// Ensuite tout passe par une clé locale version 2 : plus de doublons au scan suivant.
export function readLoyaltyHistory(accountId, availableMenuIds, storage) {
  if (!knownDemoId(accountId)) return [];
  if (storage) {
    try {
      const raw = storage.getItem(keyFor(accountId));
      if (raw !== null) {
        const saved = cleanedHistory(JSON.parse(raw), availableMenuIds);
        if (saved.length) return saved;
      }
    } catch { /* Une sauvegarde corrompue ne bloque jamais le scan. */ }
  }
  let previous = [];
  if (storage) {
    try { previous = cleanedHistory(JSON.parse(storage.getItem(oldKeyFor(accountId)) || '[]'), availableMenuIds); }
    catch { /* Les anciens choix restent facultatifs. */ }
  }
  const amir = lireHistoriqueAmir(accountId, availableMenuIds, storage);
  const initial = amir.length ? [...previous, ...amir] : previous.length ? previous : DEMO_ORDERS[accountId];
  return cleanedHistory(initial, availableMenuIds).slice(0, 30);
}

// Conserve les préférences et la composition exacte (dont les choix personnalisés).
// presse : la commande a-t-elle été terminée en mode pressé (sert à apprendre les habitudes du client).
export function rememberLoyaltyOrder(accountId, items, availableMenuIds, storage, presse = false) {
  if (!knownDemoId(accountId)) return [];
  const clean = cleanOrder(items, availableMenuIds);
  if (!clean.length) return readLoyaltyHistory(accountId, availableMenuIds, storage);
  const previous = readLoyaltyHistory(accountId, availableMenuIds, storage);
  const history = [{ date: new Date().toISOString().slice(0, 10), items: clean, presse: presse === true }, ...previous].slice(0, 30);
  if (storage) {
    try { storage.setItem(keyFor(accountId), JSON.stringify(history)); }
    catch { /* Mode navigation privée : mémorisation en session uniquement. */ }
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
