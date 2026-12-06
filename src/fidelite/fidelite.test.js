import assert from 'node:assert/strict';
import test from 'node:test';
import { encoderCarte, lireCarte } from './qr.js';
import { PROFILS, detecterProfil, adaptations, pointsCochesDoffice, lireService, memoriserService } from './profil.js';
import { enregistrerCommandeAppli, lireCommandeAppli, effacerCommandeAppli } from './commandeAppli.js';
import { accountFromQR } from '../famille/famille.js';

const IDS = { menus: ['classic-beef', 'chicken-classic', 'salade', 'enfant-nuggets'], extras: ['solo-fries', 'solo-cookie'] };
const BURGER = { menuId: 'classic-beef', qty: 1, side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: ['Cornichons'] };
function storage() {
  const v = new Map();
  return { getItem: k => v.get(k) ?? null, setItem: (k, x) => v.set(k, String(x)), removeItem: k => v.delete(k) };
}

test('le QR sans commande reste lisible par la borne Famille', () => {
  const qr = encoderCarte('SNK-0042');
  assert.equal(qr, 'SNACKUP1:{"c":"SNK-0042"}');
  assert.deepEqual(lireCarte(qr, IDS), { compteId: 'SNK-0042', commande: null });
  assert.equal(accountFromQR(qr).prenom, 'Mathis');
});

test('le QR transporte la commande préparée dans l appli, sans perte', () => {
  const qr = encoderCarte('SNK-0042', { code: 'A042', service: 'take-away', menus: [BURGER, { ...BURGER, qty: 2 }], extras: { 'solo-fries': 1 } }, IDS);
  const lu = lireCarte(qr, IDS);
  assert.equal(lu.compteId, 'SNK-0042');
  assert.equal(lu.commande.code, 'A042');
  assert.equal(lu.commande.service, 'take-away');
  assert.equal(lu.commande.menus.length, 2);
  assert.equal(lu.commande.menus[0].sauce, 'Ketchup');
  assert.deepEqual(lu.commande.menus[0].removedIngredients, ['Cornichons']);
  assert.equal(lu.commande.menus[1].qty, 2);
  assert.deepEqual(lu.commande.extras, { 'solo-fries': 1 });
  assert.equal(accountFromQR(qr).prenom, 'Mathis', 'la borne Famille reconnaît toujours la carte');
});

test('un QR abîmé ou étranger est refusé, un menu inconnu est ignoré', () => {
  assert.equal(lireCarte('https://exemple.com', IDS), null);
  assert.equal(lireCarte('SNACKUP1:{pas du json', IDS), null);
  const qr = 'SNACKUP1:' + JSON.stringify({ c: 'SNK-0042', o: { n: 'A1', s: 'xx', m: [{ menuId: 'pizza' }], x: { 'solo-fries': -3 } } });
  assert.deepEqual(lireCarte(qr, IDS), { compteId: 'SNK-0042', commande: null });
});

test('QR compact : même commande, beaucoup moins de caractères', () => {
  const ids = { ...IDS, options: ['Frites classiques', 'Ketchup', 'Coca-Cola', 'Cornichons'] };
  const commande = { code: 'A042', service: 'take-away', menus: [BURGER, { ...BURGER, qty: 2, sauce: 'Moutarde', removedIngredients: [] }], extras: { 'solo-fries': 1 } };
  const long = encoderCarte('SNK-0042', commande, IDS);
  const court = encoderCarte('SNK-0042', commande, ids);
  assert.ok(court.length < long.length / 2, court);
  assert.equal(accountFromQR(court).prenom, 'Mathis');
  assert.deepEqual(lireCarte(court, ids), lireCarte(long, IDS));
});

test('reconnaissance du profil : sans carte, carte, habitué, commande anticipée', () => {
  const compte = { id: 'SNK-0042' };
  const dix = Array.from({ length: 10 }, () => ({ items: [BURGER] }));
  assert.equal(detecterProfil({}).profil, PROFILS.STANDARD);
  assert.equal(detecterProfil({ compte, historique: dix.slice(0, 1) }).profil, PROFILS.CLIENT_CARTE);
  assert.equal(detecterProfil({ compte, historique: dix.slice(0, 5) }).profil, PROFILS.HABITUE);
  assert.equal(detecterProfil({ compte, historique: [], commande: { menus: [BURGER] } }).profil, PROFILS.ANTICIPEE);
});

test('les adaptations du mode pressé et le premier écran', () => {
  assert.equal(adaptations(PROFILS.STANDARD).premierEcran, 'dining');
  assert.equal(adaptations(PROFILS.CLIENT_CARTE).premierEcran, 'dining');
  assert.equal(adaptations(PROFILS.HABITUE).premierEcran, 'catalogue');
  assert.equal(adaptations(PROFILS.ANTICIPEE).premierEcran, 'ready');
  assert.equal(adaptations(PROFILS.HABITUE).suggestionDessert, false);
  assert.equal(adaptations(PROFILS.STANDARD).suggestionDessert, true);
});

test('les points ne sont cochés d office que s ils paient tout', () => {
  assert.equal(pointsCochesDoffice(PROFILS.HABITUE, 1250, 9.9), true);
  assert.equal(pointsCochesDoffice(PROFILS.HABITUE, 1250, 21.4), false);
  assert.equal(pointsCochesDoffice(PROFILS.CLIENT_CARTE, 5000, 9.9), false);
});

test('le service sur place / à emporter est mémorisé par compte', () => {
  const s = storage();
  assert.equal(lireService('SNK-0042', s), 'take-away');
  assert.equal(lireService('FAM-0001', s), 'dine-in');
  memoriserService('SNK-0042', 'dine-in', s);
  assert.equal(lireService('SNK-0042', s), 'dine-in');
});

test('la commande de l appli reste sur le téléphone jusqu à son annulation', () => {
  const s = storage();
  const c = enregistrerCommandeAppli('SNK-0042', { menus: [BURGER], service: 'take-away' }, s, 1234567);
  assert.equal(c.code, 'A567');
  assert.equal(lireCommandeAppli('SNK-0042', s).menus.length, 1);
  effacerCommandeAppli('SNK-0042', s);
  assert.equal(lireCommandeAppli('SNK-0042', s), null);
});

test('la carte est rangée par rayons, les habitudes en tête de chaque rayon', async () => {
  const { rayons } = await import('./rayons.js');
  const ordre = [{ id: 'beef', title: 'Bœuf' }, { id: 'chicken', title: 'Poulet' }, { id: 'alacarte', title: 'À la carte' }];
  const menus = [{ id: 'b1', category: 'beef' }, { id: 'b2', category: 'beef' }, { id: 'c1', category: 'chicken' }];
  const alacarte = [{ id: 'cola', kind: 'drink' }, { id: 'frites', kind: 'side' }, { id: 'burger', kind: 'burger' }];
  const textes = { groupBurgers: 'Burgers', groupSides: 'Accompagnements', groupDrinks: 'Boissons', groupDesserts: 'Desserts' };
  const tout = rayons({ ordre, menus, alacarte, popularite: { b2: 3 }, textes });
  assert.deepEqual(tout.map(s => s.titre), ['Bœuf', 'Poulet', 'Burgers', 'Accompagnements', 'Boissons']);
  assert.deepEqual(tout[0].produits.map(m => m.id), ['b2', 'b1']);
  assert.deepEqual(rayons({ ordre, menus, alacarte, textes, filtre: 'alacarte' }).map(s => s.id),
    ['alacarte-burgers', 'alacarte-sides', 'alacarte-drinks']);
});

test('niveaux : bronze, argent, or selon le nombre de commandes', async () => {
  const { niveauDe, progression, niveauGagne } = await import('./niveaux.js');
  assert.equal(niveauDe(1).id, 'bronze');
  assert.equal(niveauDe(3).id, 'argent');
  assert.equal(niveauDe(10).id, 'or');
  assert.deepEqual([progression(1).suivant.id, progression(1).manque], ['argent', 2]);
  assert.equal(progression(12).suivant, null);
  assert.equal(niveauGagne(2, 3).id, 'argent');
  assert.equal(niveauGagne(3, 4), null);
});

test('récompenses : verrouillées par niveau, limitées par les points déjà réservés', async () => {
  const { etatRecompenses, pointsReserves } = await import('./recompenses.js');
  const etat = id => (niv, solde, prises) => etatRecompenses(niv, solde, prises).find(r => r.id === id).etat;
  assert.equal(etat('r-double')('argent', 5000), 'niveau');
  assert.equal(etat('r-double')('or', 5000), 'ok');
  assert.equal(etat('r-cookie')('bronze', 200), 'points');
  assert.equal(pointsReserves(['r-cookie', 'r-fries', 'inconnue']), 550);
  assert.equal(etat('r-cookie')('bronze', 500, ['r-fries']), 'points');
});

test('préférences : ingrédients retirés d\'office et allergènes signalés', async () => {
  const { appliquerSans, allergenesDe, enregistrerPreferences, lirePreferences } = await import('./preferences.js');
  const prefs = { langue: 'en', sans: ['Cornichons', 'Oignons'], allergenes: ['lait', 'xx'] };
  const s = storage();
  assert.deepEqual(enregistrerPreferences('SNK-0042', prefs, s).allergenes, ['lait']);
  assert.equal(lirePreferences('SNK-0042', s).langue, 'en');
  assert.deepEqual(appliquerSans({ menuId: 'classic-beef', removedIngredients: [] }, prefs, ['Salade', 'Cornichons']).removedIngredients, ['Cornichons']);
  assert.deepEqual(allergenesDe('solo-icecream', prefs), ['lait']);
  assert.deepEqual(allergenesDe('solo-fries', prefs), []);
});

test('le QR transporte préférences, récompenses et compte créé à la borne', () => {
  const ids = { ...IDS, options: ['Frites classiques', 'Ketchup', 'Coca-Cola', 'Cornichons'] };
  const qr = encoderCarte('NEW-0007', { code: 'A1', service: 'dine-in', menus: [BURGER], extras: {}, recompenses: ['r-cookie'] }, ids,
    { prenom: 'Sarah', points: 213, preferences: { langue: 'es', sans: ['Cornichons'], allergenes: ['lait'] } });
  const lu = lireCarte(qr, ids);
  assert.deepEqual(lu.invite, { id: 'NEW-0007', prenom: 'Sarah', points: 213 });
  assert.deepEqual(lu.preferences, { langue: 'es', sans: ['Cornichons'], allergenes: ['lait'] });
  assert.deepEqual(lu.commande.recompenses, ['r-cookie']);
  assert.equal(accountFromQR(qr), null);
});

test('création de compte : les points d\'un ticket ne sont crédités qu\'une fois', async () => {
  const { lireInscription, creerCompte, lireComptesInvites } = await import('./comptesInvites.js');
  const s = storage();
  const ins = lireInscription('213-CB104');
  assert.deepEqual(ins, { points: 213, ticket: 'CB104' });
  assert.equal(lireInscription('99999-CB1'), null);
  const a = creerCompte('Sarah', ins, s, () => 0.0042);
  assert.deepEqual(a.compte, { id: 'NEW-0042', prenom: 'Sarah', points: 213 });
  const b = creerCompte('Sarah', ins, s, () => 0.5);
  assert.equal(b.dejaCredite, true);
  assert.equal(b.compte.points, 0);
  assert.equal(lireComptesInvites(s).length, 2);
  assert.equal(creerCompte('  ', null, s).erreur, 'prenom');
});

test('le Mode Famille accepté dans l appli voyage dans le QR et dans la commande enregistrée', () => {
  const commande = { code: 'A100', service: 'dine-in', menus: [BURGER], extras: {}, famille: true };
  assert.equal(lireCarte(encoderCarte('FAM-0001', commande, IDS), IDS).commande.famille, true);
  assert.equal(lireCarte(encoderCarte('FAM-0001', { ...commande, famille: false }, IDS), IDS).commande.famille, false);
  const s = storage();
  assert.equal(enregistrerCommandeAppli('FAM-0001', { menus: [BURGER], famille: true }, s).famille, true);
  assert.equal(enregistrerCommandeAppli('FAM-0001', { menus: [BURGER], famille: 'oui' }, s).famille, false);
});

// Tests du mode pressé (src/presse/), lancés avec ceux de la fidélité.
import '../presse/presse.test.js';
