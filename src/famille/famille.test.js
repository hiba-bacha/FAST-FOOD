import assert from 'node:assert/strict';
import test from 'node:test';
import { FAMILLE, accountFromQR, cheaperMenuCounts, eligibleFamily, rounded, requiredMenuFields, missingMenuFields, incompleteMenus } from './famille.js';

const MENUS = [
  { id: 'classic-beef', kind: 'adult', category: 'beef', price: 9.90 },
  { id: 'double-cheese', kind: 'adult', category: 'beef', price: 11.50 },
  { id: 'chicken-classic', kind: 'adult', category: 'chicken', price: 9.90 },
  { id: 'crispy-chicken', kind: 'adult', category: 'chicken', price: 10.50 },
  { id: 'salade', kind: 'adult', category: 'veggie', price: 9.50 },
  { id: 'enfant-burger', kind: 'child', category: 'child', price: 5.90 },
  { id: 'enfant-nuggets', kind: 'child', category: 'child', price: 5.90 }
];

test('scanner une carte ne décide pas si la commande est familiale', () => {
  const account = accountFromQR('SNACKUP1:{"c":"FAM-0001"}');
  assert.equal(account.prenom, 'Camille');
  assert.equal(account.points, 320);
  assert.equal(eligibleFamily([], MENUS), false);
  assert.equal(eligibleFamily([{ menuId: 'enfant-nuggets', qty: 2 }], MENUS), false);
  assert.equal(eligibleFamily([{ menuId: 'classic-beef', qty: 1 }], MENUS), false);
  assert.equal(eligibleFamily([
    { menuId: 'classic-beef', qty: 1 }, { menuId: 'enfant-nuggets', qty: 1 }
  ], MENUS), true);
});

test('la carte QR reste compatible avec le format du main', () => {
  assert.equal(accountFromQR('SNACKUP1:{"c":"SNK-0042"}').prenom, 'Mathis');
  assert.equal(accountFromQR('SNACKUP1:{"c":"SNK-0042"}').points, 1250);
  assert.equal(accountFromQR('QR quelconque'), null);
  assert.equal(accountFromQR('SNACKUP1:{"c":"UNKNOWN"}'), null);
});

test('une proposition moins chère préserve le nombre de menus et les menus enfant', () => {
  const counts = cheaperMenuCounts([
    { menuId: 'double-cheese', qty: 2 },
    { menuId: 'enfant-nuggets', qty: 1 }
  ], MENUS);
  assert.equal(counts['classic-beef'], 2);
  assert.equal(counts['double-cheese'], 0);
  assert.equal(counts['enfant-nuggets'], 1);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 3);
});

test('on ne propose pas de réduction inexistante', () => {
  assert.equal(cheaperMenuCounts([
    { menuId: 'salade', qty: 1 },
    { menuId: 'enfant-burger', qty: 1 }
  ], MENUS), null);
});

test('la remise de 15% porte sur les menus, pas sur les suppléments', () => {
  const menus = 9.90 + 5.90;
  const supplement = 2.50;
  assert.equal(rounded(menus + supplement - rounded(menus * 0.15)), 15.93);
});

test('un menu Burger, Poulet ou Enfant exige accompagnement, sauce et boisson/dessert', () => {
  for (const id of ['classic-beef', 'crispy-chicken', 'enfant-nuggets']) {
    const item = { menuId: id, side: 'Frites classiques', sauce: '', finish: '' };
    assert.deepEqual(requiredMenuFields(item), ['side', 'sauce', 'finish']);
    assert.deepEqual(missingMenuFields(item), ['sauce', 'finish']);
    assert.deepEqual(missingMenuFields({ ...item, sauce: 'Sans sauce', finish: 'Eau' }), []);
  }
});

test('la salade oblige le choix de protéine, sauce et boisson/dessert', () => {
  const item = { menuId: 'salade', protein: '', sauce: 'César', finish: 'Eau' };
  assert.deepEqual(requiredMenuFields(item), ['protein', 'sauce', 'finish']);
  assert.deepEqual(missingMenuFields(item), ['protein']);
  assert.deepEqual(missingMenuFields({ ...item, protein: 'Sans viande' }), []);
});

test('une commande habituelle incomplète bloque le paiement jusqu’à correction', () => {
  const rows = [
    { menuId: 'classic-beef', qty: 1, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Eau' },
    { menuId: 'enfant-nuggets', qty: 1, side: 'Petites frites', sauce: '', finish: 'Jus de pomme' },
  ];
  assert.equal(incompleteMenus(rows).length, 1);
  assert.equal(incompleteMenus(rows)[0].menuId, 'enfant-nuggets');
  assert.deepEqual(incompleteMenus(rows.map(item => ({ ...item, sauce: item.sauce || 'Sans sauce' }))), []);
  assert.deepEqual(incompleteMenus([{ ...rows[1], qty: 0 }]), []);
});

test('le pense-bête Famille reste facultatif et indépendant des champs du menu', () => {
  const item = { menuId: 'enfant-nuggets', side: 'Petites frites', sauce: 'Ketchup', finish: 'Eau' };
  const reminders = { napkins: false, straws: false, sauces: false };
  assert.deepEqual(missingMenuFields(item), []);
  assert.deepEqual(incompleteMenus([item]), []);
  assert.equal(Object.values(reminders).some(Boolean), false);
  for (const language of ['fr', 'en', 'es']) {
    assert.ok(FAMILLE[language].checkNapkins);
    assert.ok(FAMILLE[language].checkStraws);
    assert.ok(FAMILLE[language].checkSauces);
    assert.ok(FAMILLE[language].familyActive);
    assert.ok(FAMILLE[language].familySuggestions);
  }
});
