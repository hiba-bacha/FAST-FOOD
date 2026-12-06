import test from 'node:test';
import assert from 'node:assert/strict';
import { nouvelleDetection, observer, PARAMS_DETECTION } from './detection.js';
import { decider, habituellementPresse } from './decision.js';
import { commandesHabituelles, groupesCompacts, MENUS_EXPRESS, menuExpressVersArticle } from './adaptation.js';
import { readLoyaltyHistory, rememberLoyaltyOrder } from '../famille/fideliteHistorique.js';
// Identifiants du catalogue utilisés ici (App.jsx ne se charge pas sous node --test).
const MENUS = ['classic-beef', 'double-cheese', 'crispy-chicken', 'chicken-classic', 'veggie', 'salade', 'enfant-burger', 'enfant-nuggets'].map(id => ({ id }));

const suite = (cles, pas) => cles.reduce((e, cle, i) => observer(e, { cle, type: 'option', t: i * pas }), nouvelleDetection());

test('pressé : 4 actions distinctes à moins de 1,8 s sont détectées', () => {
  assert.equal(suite(['a', 'b', 'c', 'd'], 1000).detecte, true);
  assert.equal(suite(['a', 'b', 'c'], 1000).detecte, false);
});

test('pressé : une pause trop longue remet la chaîne à zéro', () => {
  assert.equal(suite(['a', 'b', 'c', 'd'], 2500).detecte, false);
});

test('pressé : les clics répétés sur le même élément ne comptent pas', () => {
  assert.equal(suite(['a', 'a', 'a', 'a', 'b', 'b', 'c'], 300).detecte, false);
});

test('pressé : les paramètres de la règle sont modifiables', () => {
  const params = { ...PARAMS_DETECTION, actionsDistinctes: 3 };
  const e = ['a', 'b', 'c'].reduce((s, cle, i) => observer(s, { cle, type: 'etape', t: i * 500 }, params), nouvelleDetection());
  assert.equal(e.detecte, true);
});

test('pressé : jamais proposé après un refus, ni deux fois', () => {
  const ctx = { page: 'catalogue', detecte: true, compte: null, historique: [] };
  assert.equal(decider({ actif: false, refuse: false, propose: false }, ctx), 'standard');
  assert.equal(decider({ actif: false, refuse: true, propose: false }, ctx), null);
  assert.equal(decider({ actif: true, refuse: false, propose: false }, ctx), null);
  assert.equal(decider({ actif: false, refuse: false, propose: false }, { ...ctx, page: 'payment' }), null);
  assert.equal(decider({ actif: false, refuse: false, propose: false }, { ...ctx, compte: { prenom: 'Camille' } }), 'aujourdhui');
});

test('pressé : habituellement pressé si 3 des 5 dernières commandes renseignées', () => {
  const h = flags => flags.map(p => ({ items: [{}], ...(p === null ? {} : { presse: p }) }));
  assert.equal(habituellementPresse(h([true, true, false, true, false])), true);
  assert.equal(habituellementPresse(h([true, false, false, true, false, true])), false);
  assert.equal(habituellementPresse(h([true, null, true, null, true])), true);
  const ctx = { apresIdentification: true, compte: { prenom: 'Mathis' } };
  assert.equal(decider({ actif: false, refuse: false, propose: false }, { ...ctx, historique: h([true, true, true]) }), 'habituel');
  assert.equal(decider({ actif: false, refuse: false, propose: false }, { ...ctx, historique: h([false, true]) }), null);
});

test('pressé : Mathis est un client habituellement pressé, et chaque commande garde le mode', () => {
  const store = new Map();
  const storage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, v) };
  const ids = MENUS.map(m => m.id);
  assert.equal(habituellementPresse(readLoyaltyHistory('SNK-0042', ids, storage)), true);
  assert.equal(habituellementPresse(readLoyaltyHistory('FAM-0001', ids, storage)), false);
  const apres = rememberLoyaltyOrder('FAM-0001', [{ menuId: 'veggie', qty: 1 }], ids, storage, true);
  assert.equal(apres[0].presse, true);
  assert.equal(readLoyaltyHistory('FAM-0001', ids, storage)[0].presse, true);
});

test('pressé : commandes habituelles classées par fréquence, compositions exactes', () => {
  const A = { menuId: 'classic-beef', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', qty: 1 };
  const B = { menuId: 'veggie', side: 'Potatoes rustiques', sauce: 'Ketchup', finish: 'Eau', qty: 1 };
  const res = commandesHabituelles([{ items: [B] }, { items: [A] }, { items: [A] }, { items: [{ ...A, sauce: 'Mayonnaise' }] }]);
  assert.equal(res[0].fois, 2);
  assert.equal(res[0].items[0].menuId, 'classic-beef');
  assert.equal(res.length, 3);
});

test('pressé : menus express complets, sans supplément', () => {
  for (const e of MENUS_EXPRESS) {
    assert.ok(MENUS.some(m => m.id === e.menuId));
    const a = menuExpressVersArticle(e);
    assert.ok(a.side && a.sauce && a.finish);
  }
});

test('pressé : personnalisation compacte générique, choix conservés', () => {
  const outils = {
    champs: item => item.menuId === 'salade' ? ['protein', 'sauce', 'finish'] : ['side', 'sauce', 'finish'],
    choix: (item, champ) => ({ protein: ['Poulet'], side: ['Frites'], sauce: ['Ketchup'] })[champ],
    boissons: () => ['Eau'], desserts: () => ['Cookie'],
    ingredients: id => id === 'salade' ? ['Tomates'] : ['Salade', 'Cornichons'],
    supplements: [{ id: 'supp-cheddar' }],
  };
  const burger = groupesCompacts({ menuId: 'classic-beef', sauce: 'Ketchup', finish: 'Eau', finishType: 'drink', removedIngredients: ['Cornichons'] }, outils);
  assert.deepEqual(burger.map(g => g.id), ['retirer', 'supplements', 'sauce', 'side', 'drink', 'dessert']);
  assert.deepEqual(burger.find(g => g.id === 'retirer').coches, ['Cornichons']);
  assert.equal(burger.find(g => g.id === 'sauce').choisi, 'Ketchup');
  assert.equal(burger.find(g => g.id === 'drink').choisi, 'Eau');
  const salade = groupesCompacts({ menuId: 'salade', protein: 'Poulet', removedIngredients: [] }, outils);
  assert.equal(salade[0].id, 'protein');
  assert.equal(salade[0].choisi, 'Poulet');
});
