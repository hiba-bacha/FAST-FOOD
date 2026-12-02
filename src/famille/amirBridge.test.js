import assert from 'node:assert/strict';
import test from 'node:test';
import { lireHistoriqueAmir, adapterMenuAmir, recommandationsAmir, preferencesAmir } from './amirBridge.js';
import { readLoyaltyHistory, rememberLoyaltyOrder } from './fideliteHistorique.js';
import { POINTS_GAGNES_PAR_EURO, pointsGagnes, nouveauSoldePoints } from './fidelitePoints.js';

const MENUS = [
  'classic-beef', 'double-cheese', 'chicken-classic', 'crispy-chicken',
  'salade', 'enfant-nuggets', 'enfant-burger', 'veggie'
];

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('reprise des dix dernières commandes d Amir dans le catalogue standard', () => {
  const history = lireHistoriqueAmir('SNK-0042', MENUS, storage());
  assert.equal(history.length, 10);
  assert.equal(history[0].date, '2026-11-28');
  assert.equal(history[0].items[0].menuId, 'classic-beef');
  assert.equal(history[1].items[0].menuId, 'chicken-classic');
  assert.equal(history[4].items[0].menuId, 'salade');
});

test('top 3 exact selon Amir : 6 burgers boeuf, 4 poulet, 1 salade', () => {
  const history = lireHistoriqueAmir('SNK-0042', MENUS, storage());
  const recos = recommandationsAmir(history);
  assert.deepEqual(recos.top3.map(row => [row.menu.menuId, row.fois]), [
    ['classic-beef', 6], ['chicken-classic', 4], ['salade', 1]
  ]);
  assert.equal(recos.top3[0].total, 10);
});

test('les préférences du client reprennent la composition complète du burger habituel', () => {
  const history = lireHistoriqueAmir('SNK-0042', MENUS, storage());
  const prefs = preferencesAmir(history, 'classic-beef');
  assert.equal(prefs.side, 'Frites classiques');
  assert.equal(prefs.sauce, 'Ketchup');
  assert.equal(prefs.finish, 'Coca-Cola');
  assert.deepEqual(prefs.removedIngredients, ['Cornichons']);
  assert.equal(preferencesAmir(history, 'enfant-nuggets'), null);
});

test('le format historique d Amir est converti en menus enfants sans perdre le choix', () => {
  const result = adapterMenuAmir({
    menuId: 'enfant', dish: 'Nuggets', side: 'Petites frites',
    sauce: 'Barbecue', finish: 'Jus de pomme', finishType: 'drink',
  }, MENUS);
  assert.equal(result.menuId, 'enfant-nuggets');
  assert.equal(result.sauce, 'Barbecue');
  assert.equal(result.finish, 'Jus de pomme');
});

test('le classement prend les dix commandes les plus récentes, pas les plus anciennes', () => {
  const history = lireHistoriqueAmir('SNK-0042', MENUS, storage());
  const extra = Array.from({ length: 10 }, (_, index) => ({
    date: `2026-12-${String(index + 1).padStart(2, '0')}`,
    items: [{ menuId: 'enfant-nuggets', side: 'Petites frites', sauce: 'Ketchup', finish: 'Eau', finishType: 'drink', qty: 1 }],
  }));
  const r = recommandationsAmir([...extra, ...history]);
  assert.equal(r.top3[0].menu.menuId, 'enfant-nuggets');
  assert.equal(r.top3[0].fois, 10);
  assert.equal(r.top3[0].total, 10);
});

test('la migration des anciennes commandes Famille conserve toutes les données d Amir', () => {
  const store = storage();
  store.setItem('fastfood-loyalty-history-v1:SNK-0042', JSON.stringify([{
    items: [{ menuId: 'enfant-nuggets', side: 'Petites frites', sauce: 'Barbecue', finish: 'Eau', qty: 1 }]
  }]));
  const historique = readLoyaltyHistory('SNK-0042', MENUS, store);
  assert.equal(historique.length, 11);
  assert.equal(historique[0].items[0].menuId, 'enfant-nuggets');
  assert.equal(historique[1].items[0].menuId, 'classic-beef');
  const maj = rememberLoyaltyOrder('SNK-0042', [{ menuId: 'salade', protein: 'Poulet', sauce: 'César', finish: 'Eau', qty: 1 }], MENUS, store);
  assert.equal(maj.length, 12);
  assert.equal(readLoyaltyHistory('SNK-0042', MENUS, store).length, 12);
});

test('une sauvegarde du compte d Amir est reprise en lecture seule', () => {
  const store = storage();
  const sauvegarde = { points: 999, historique: [{ date: '2026-12-01',
    menus: [{ menuId: 'burger', meat: 'Poulet', side: 'Potatoes rustiques', sauce: 'Barbecue', finish: 'Ice Tea' }]
  }] };
  store.setItem('snackup-compte-SNK-0042', JSON.stringify(sauvegarde));
  const history = lireHistoriqueAmir('SNK-0042', MENUS, store);
  assert.equal(history.length, 1);
  assert.equal(history[0].items[0].menuId, 'chicken-classic');
});

test('on gagne 10 points par euro réellement payé après remises et points débités', () => {
  assert.equal(POINTS_GAGNES_PAR_EURO, 10);
  assert.equal(pointsGagnes(10.23), 102);
  assert.deepEqual(nouveauSoldePoints(320, 320, 10.23), {
    debites: 320, gagnes: 102, solde: 102,
  });
  assert.deepEqual(nouveauSoldePoints(1250, 990, 0), {
    debites: 990, gagnes: 0, solde: 260,
  });
  assert.equal(pointsGagnes(0), 0);
});
