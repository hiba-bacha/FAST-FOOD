import assert from 'node:assert/strict';
import test from 'node:test';
import { POINTS_PAR_EURO, eligiblePoints, calculatePointsPayment, loadPoints, savePoints } from './fidelitePoints.js';

function fakeStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    entries: () => [...values.entries()],
  };
}

test('100 points équivalent à 1 euro de paiement simulé', () => {
  assert.equal(POINTS_PAR_EURO, 100);
  assert.equal(eligiblePoints(320, 13.43), 320);
  assert.equal(eligiblePoints(1250, 9.90), 990);
});

test('320 points payent 3,20 euros, le reste de la commande est à régler', () => {
  const value = calculatePointsPayment(320, 13.43, true);
  assert.deepEqual(value, {
    pointsUsed: 320,
    redeemedEuros: 3.2,
    remainingEuros: 10.23,
    coveredByPoints: false,
  });
});

test('une commande entièrement couverte ne demande plus de carte ou espèces', () => {
  const value = calculatePointsPayment(1250, 9.90, true);
  assert.equal(value.pointsUsed, 990);
  assert.equal(value.remainingEuros, 0);
  assert.equal(value.coveredByPoints, true);
});

test('les points restent intacts si le client refuse de les utiliser', () => {
  const value = calculatePointsPayment(1250, 9.90, false);
  assert.equal(value.pointsUsed, 0);
  assert.equal(value.remainingEuros, 9.9);
  assert.equal(value.coveredByPoints, false);
});

test('le paiement avec points ne peut jamais dépasser le total ou le solde', () => {
  assert.equal(eligiblePoints(320, 2.5), 250);
  assert.equal(eligiblePoints(320, 0), 0);
  assert.equal(eligiblePoints(-5, 10), 0);
  assert.equal(eligiblePoints(1000, -2), 0);
  assert.equal(calculatePointsPayment(320, 2.50, true).remainingEuros, 0);
});

test('le solde est sauvegardé par compte sur le même navigateur', () => {
  const store = fakeStorage();
  const camille = { id: 'FAM-0001', points: 320 };
  const mathis = { id: 'SNK-0042', points: 1250 };
  assert.equal(loadPoints(camille, store), 320);
  assert.equal(savePoints(camille.id, 0, store), true);
  assert.equal(loadPoints(camille, store), 0);
  assert.equal(loadPoints(mathis, store), 1250);
  assert.equal(savePoints(mathis.id, 260, store), true);
  assert.equal(loadPoints(mathis, store), 260);
  assert.equal(loadPoints(camille, store), 0);
});

test('stockage absent ou bloqué : on garde le solde fictif de départ', () => {
  const account = { id: 'FAM-0001', points: 320 };
  const blocked = { getItem: () => { throw Error('private'); }, setItem: () => { throw Error('private'); } };
  assert.equal(loadPoints(account, blocked), 320);
  assert.equal(savePoints(account.id, 120, blocked), false);
  assert.equal(loadPoints(account, null), 320);
});

test('les montants mal formés dans le stockage sont ignorés', () => {
  const store = fakeStorage();
  const account = { id: 'FAM-0001', points: 320 };
  store.setItem('fastfood-demo-fidelity-points-v1:FAM-0001', '-100');
  assert.equal(loadPoints(account, store), 320);
  store.setItem('fastfood-demo-fidelity-points-v1:FAM-0001', 'Infinity');
  assert.equal(loadPoints(account, store), 320);
  store.setItem('fastfood-demo-fidelity-points-v1:FAM-0001', '320.5');
  assert.equal(loadPoints(account, store), 320);
});
