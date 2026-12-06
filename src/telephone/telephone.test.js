import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR } from '../famille/famille.js';
import { encoderCarteTelephone, lireCarteTelephone } from './qrCommande.js';
import {
  enregistrerCommandeTelephone,
  lireCommandeTelephone,
  effacerCommandeTelephone,
} from './stockageTelephone.js';
import { calculerAdaptationScan } from './adaptationScan.js';

const MENUS_TEST = [
  { id: 'classic-beef', kind: 'adult' },
  { id: 'double-cheese', kind: 'adult' },
  { id: 'salade', kind: 'adult' },
  { id: 'enfant-burger', kind: 'child' },
  { id: 'enfant-nuggets', kind: 'child' },
];

const QR_IDS_TEST = {
  menus: MENUS_TEST.map(m => m.id),
  extras: ['frites', 'cookie', 'eau'],
  options: ['Frites classiques', 'Petites frites', 'Ketchup', 'Mayonnaise', 'Coca-Cola', 'Jus de pomme', 'Cornichons', 'Salade'],
};

function mockStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

test('encode et décode une commande mobile complète au format compact SNACKUP1', () => {
  const qr = encoderCarteTelephone('FAM-0001', {
    code: 'T123',
    service: 'take-away',
    menus: [
      { menuId: 'double-cheese', qty: 1, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: ['Cornichons'] },
      { menuId: 'enfant-nuggets', qty: 2, side: 'Petites frites', sauce: 'Mayonnaise', finish: 'Jus de pomme', finishType: 'drink', removedIngredients: [] },
    ],
    extras: { frites: 1, cookie: 99 },
  }, QR_IDS_TEST);

  const res = lireCarteTelephone(qr, QR_IDS_TEST);
  assert.equal(res.compteId, 'FAM-0001');
  assert.equal(res.commande.code, 'T123');
  assert.equal(res.commande.service, 'take-away');
  assert.equal(res.commande.menus.length, 2);
  assert.deepEqual(res.commande.menus[0].removedIngredients, ['Cornichons']);
  assert.equal(res.commande.menus[1].qty, 2);
  assert.equal(res.commande.extras.frites, 1);
  assert.equal(res.commande.extras.cookie, 20); // plafonné à MAX_EXTRAS
});

test('reste rétrocompatible avec la carte fidélité simple sans commande (flux Hiba)', () => {
  const res = calculerAdaptationScan({
    qrTexte: 'SNACKUP1:{"c":"FAM-0001"}',
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(res.ok, true);
  assert.equal(res.compte.id, DEMO_ACCOUNT.id);
  assert.equal(res.aUneCommande, false);
  assert.equal(res.familleEligible, false);
  assert.equal(res.ciblePage, 'dining');
});

test('détecte le Mode Famille au scan si le QR contient au moins 1 menu adulte + 1 menu enfant', () => {
  const qr = encoderCarteTelephone('FAM-0001', {
    code: 'T404',
    service: 'dine-in',
    menus: [
      { menuId: 'classic-beef', qty: 1, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: [] },
      { menuId: 'enfant-burger', qty: 1, side: 'Petites frites', sauce: 'Ketchup', finish: 'Jus de pomme', finishType: 'drink', removedIngredients: [] },
    ],
    extras: {},
  }, QR_IDS_TEST);

  const res = calculerAdaptationScan({
    qrTexte: qr,
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(res.ok, true);
  assert.equal(res.aUneCommande, true);
  assert.equal(res.familleEligible, true);
  assert.equal(res.ciblePage, 'cart');
  assert.equal(res.orderType, 'dine-in');
  assert.equal(res.items.length, 2);
});

test('ne déclenche PAS le Mode Famille si le QR ne contient que des menus adultes ou enfants seuls', () => {
  const qrAdultes = encoderCarteTelephone('SNK-0042', {
    code: 'T501',
    service: 'take-away',
    menus: [
      { menuId: 'classic-beef', qty: 2, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: [] },
    ],
    extras: { cookie: 1 },
  }, QR_IDS_TEST);

  const resAdultes = calculerAdaptationScan({
    qrTexte: qrAdultes,
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(resAdultes.ok, true);
  assert.equal(resAdultes.aUneCommande, true);
  assert.equal(resAdultes.familleEligible, false);
  assert.equal(resAdultes.ciblePage, 'cart');

  const qrEnfantSeul = encoderCarteTelephone('FAM-0001', {
    code: 'T502',
    service: 'dine-in',
    menus: [
      { menuId: 'enfant-nuggets', qty: 1, side: 'Petites frites', sauce: 'Mayonnaise', finish: 'Jus de pomme', finishType: 'drink', removedIngredients: [] },
    ],
    extras: {},
  }, QR_IDS_TEST);

  const resEnfant = calculerAdaptationScan({
    qrTexte: qrEnfantSeul,
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(resEnfant.familleEligible, false);
});

test('en simulation sans caméra, reprend la commande locale puis la supprime après paiement', () => {
  const storage = mockStorage();
  const cmd = enregistrerCommandeTelephone(
    DEMO_ACCOUNT_AMIR.id,
    {
      service: 'take-away',
      menus: [
        { menuId: 'double-cheese', qty: 1, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: [] },
        { menuId: 'enfant-nuggets', qty: 1, side: 'Petites frites', sauce: 'Ketchup', finish: 'Jus de pomme', finishType: 'drink', removedIngredients: [] },
      ],
      extras: { frites: 2 },
    },
    storage,
    1700000123456
  );

  assert.ok(lireCommandeTelephone(DEMO_ACCOUNT_AMIR.id, storage));
  const sim = calculerAdaptationScan({
    compteForce: DEMO_ACCOUNT_AMIR,
    storage,
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(sim.aUneCommande, true);
  assert.equal(sim.code, cmd.code);
  assert.equal(sim.familleEligible, true);
  assert.equal(sim.extras.frites, 2);

  // Une carte fidélité simple scannée par caméra ne doit pas lire le stockage local par erreur
  const scanCarteSeule = calculerAdaptationScan({
    qrTexte: 'SNACKUP1:{"c":"SNK-0042"}',
    storage,
    qrIds: QR_IDS_TEST,
    menus: MENUS_TEST,
  });
  assert.equal(scanCarteSeule.aUneCommande, false);
  assert.equal(scanCarteSeule.ciblePage, 'dining');

  effacerCommandeTelephone(DEMO_ACCOUNT_AMIR.id, storage);
  assert.equal(lireCommandeTelephone(DEMO_ACCOUNT_AMIR.id, storage), null);
});
