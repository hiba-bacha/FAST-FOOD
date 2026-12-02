import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanOrder, favoriteOptions, habitualOrder, readLoyaltyHistory, rememberLoyaltyOrder } from './fideliteHistorique.js';

const MENUS = ['classic-beef', 'double-cheese', 'enfant-nuggets', 'enfant-burger', 'salade'];

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
    entries: () => [...values]
  };
}

test('la carte fidélité propose une commande habituelle déjà personnalisée', () => {
  const history = readLoyaltyHistory('FAM-0001', MENUS, memoryStorage());
  const meals = habitualOrder(history);
  assert.deepEqual(meals.map(item => item.menuId), ['classic-beef', 'enfant-nuggets']);
  assert.equal(meals[0].sauce, 'Ketchup');
  assert.equal(meals[1].finish, 'Jus de pomme');
  assert.ok(favoriteOptions(history).includes('Ketchup'));
});

test('la commande confirmée remplace le modèle démo au prochain scan', () => {
  const store = memoryStorage();
  rememberLoyaltyOrder('FAM-0001', [
    { menuId: 'salade', qty: 1, protein: 'Poulet', sauce: 'César', finish: 'Eau', finishType: 'drink' }
  ], MENUS, store);
  const history = readLoyaltyHistory('FAM-0001', MENUS, store);
  assert.equal(habitualOrder(history)[0].menuId, 'salade');
  // La nouvelle commande s'ajoute à l'historique au lieu d'écraser les anciens favoris.
  const prefs = favoriteOptions(history);
  assert.ok(prefs.includes('César'));
  assert.ok(prefs.includes('Eau'));
});

test('historique isolé par compte : Mathis ne voit pas les commandes de Camille', () => {
  const store = memoryStorage();
  rememberLoyaltyOrder('FAM-0001', [{ menuId: 'salade', qty: 1 }], MENUS, store);
  const history = readLoyaltyHistory('SNK-0042', MENUS, store);
  assert.equal(habitualOrder(history)[0].menuId, 'classic-beef');
});

test('sans carte ou avec compte inconnu : pas de mémorisation', () => {
  const store = memoryStorage();
  assert.deepEqual(rememberLoyaltyOrder(null, [{ menuId: 'salade' }], MENUS, store), []);
  assert.deepEqual(readLoyaltyHistory(null, MENUS, store), []);
  assert.deepEqual(store.entries(), []);
});

test('ne conserve que les vrais menus et les choix personnalisables', () => {
  const original = [
    { menuId: 'enfant-nuggets', id: 201, qty: 2, sauce: 'Barbecue', finish: 'Eau', removedIngredients: [], secret: 'ne pas enregistrer' },
    { menuId: 'inconnu', qty: 3 }
  ];
  const cleaned = cleanOrder(original, MENUS);
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].qty, 2);
  assert.equal(cleaned[0].menuId, 'enfant-nuggets');
  assert.equal(cleaned[0].secret, undefined);
  assert.equal(cleaned[0].id, undefined);
});

test('si le stockage est illisible, la commande de démonstration reste disponible', () => {
  const bad = { getItem: () => '{pas du JSON', setItem: () => { throw Error('disabled'); } };
  const history = readLoyaltyHistory('FAM-0001', MENUS, bad);
  assert.equal(habitualOrder(history)[0].menuId, 'classic-beef');
  const stored = rememberLoyaltyOrder('FAM-0001', [{ menuId: 'salade' }], MENUS, bad);
  assert.equal(habitualOrder(stored)[0].menuId, 'salade');
});
