// Format du QR de la carte fidélité, lu par la borne et produit par l'appli.
//   SNACKUP1:{"c":"SNK-0042"}                       -> carte seule
//   SNACKUP1:{"c":"SNK-0042","o":{...commande...}}  -> carte + commande préparée dans l'appli
// Forme compacte (quand ids.options est fourni) : chaque menu devient un tableau de numéros
//   [menu, qté, viande, accompagnement, sauce, boisson/dessert, 1=boisson|2=dessert, [ingrédients retirés]]
//   (0 = vide, n = n-ième valeur + 1). Le QR passe d'environ 330 à 120 caractères :
//   moins de modules, donc lisible par la webcam de la borne sur un écran de téléphone.
// Le préfixe et le champ "c" restent compatibles avec accountFromQR (famille.js).
import { cleanOrder } from '../famille/fideliteHistorique.js';
import { nettoyerRecompenses } from './recompenses.js';
import { nettoyerPreferences, ALLERGENES } from './preferences.js';
import { estInvite } from './comptesInvites.js';

export const PREFIXE = 'SNACKUP1:';
const SERVICES = ['dine-in', 'take-away'];
const MAX_EXTRAS = 20;

function nettoyerExtras(extras, extraIds) {
  if (!extras || typeof extras !== 'object') return {};
  return Object.fromEntries(Object.entries(extras)
    .filter(([id, qty]) => extraIds.includes(id) && Number.isInteger(qty) && qty > 0)
    .map(([id, qty]) => [id, Math.min(qty, MAX_EXTRAS)]));
}

// Ne garde que les champs utiles et retire les valeurs vides : le QR reste lisible par une webcam.
const compacter = item => Object.fromEntries(Object.entries(item)
  .filter(([k, v]) => !(v === '' || (Array.isArray(v) && !v.length) || (k === 'qty' && v === 1))));

const CHAMPS = ['protein', 'side', 'sauce', 'finish'];
const TYPES_FIN = ['', 'drink', 'dessert'];

function versTableau(item, ids) {
  // Valeur absente du dictionnaire : on garde le texte tel quel (rien n'est perdu).
  const num = (liste, v) => (v ? (liste.indexOf(v) + 1 || v) : 0);
  const ligne = [num(ids.menus, item.menuId), item.qty,
    ...CHAMPS.map(f => num(ids.options, item[f])), Math.max(0, TYPES_FIN.indexOf(item.finishType)),
    item.removedIngredients.map(v => num(ids.options, v)).filter(Boolean)];
  if (!ligne[7].length) ligne.pop();
  while (ligne.length > 2 && ligne[ligne.length - 1] === 0) ligne.pop();
  return ligne;
}

function depuisTableau(ligne, ids) {
  if (!Array.isArray(ligne)) return ligne;
  const val = (liste, n) => (typeof n === 'string' ? n : Number.isInteger(n) && n > 0 ? liste[n - 1] || '' : '');
  const item = { menuId: val(ids.menus, ligne[0]), qty: ligne[1] };
  CHAMPS.forEach((f, i) => { item[f] = val(ids.options || [], ligne[2 + i]); });
  item.finishType = TYPES_FIN[ligne[6]] || '';
  item.removedIngredients = Array.isArray(ligne[7]) ? ligne[7].map(n => val(ids.options || [], n)).filter(Boolean) : [];
  return item;
}

// extra = { prenom, points } pour un compte créé à la borne (inconnu des comptes de démo),
//         { preferences } pour que la borne applique langue, ingrédients et allergènes.
export function encoderCarte(compteId, commande = null, ids = { menus: [], extras: [] }, extra = {}) {
  const donnees = { c: compteId };
  if (estInvite(compteId) && extra.prenom) { donnees.n = extra.prenom; donnees.pt = extra.points || 0; }
  if (extra.preferences) {
    const p = nettoyerPreferences(extra.preferences);
    const pc = {};
    if (p.langue) pc.l = p.langue;
    if (p.sans.length) pc.s = p.sans.map(v => (ids.options || []).indexOf(v) + 1 || v);
    if (p.allergenes.length) pc.a = p.allergenes.map(a => ALLERGENES.indexOf(a) + 1);
    if (Object.keys(pc).length) donnees.p = pc;
  }
  if (commande) {
    const compact = Array.isArray(ids.options);
    const propres = cleanOrder(commande.menus, ids.menus);
    const menus = compact ? propres.map(m => versTableau(m, ids)) : propres.map(compacter);
    let extras = nettoyerExtras(commande.extras, ids.extras);
    if (compact) extras = Object.fromEntries(Object.entries(extras).map(([id, q]) => [ids.extras.indexOf(id) + 1, q]));
    const recompenses = nettoyerRecompenses(commande.recompenses);
    if (menus.length || Object.keys(extras).length) {
      donnees.o = { n: commande.code, s: SERVICES.includes(commande.service) ? commande.service : 'dine-in', m: menus };
      if (Object.keys(extras).length) donnees.o.x = extras;
      if (recompenses.length) donnees.o.r = recompenses;
      if (commande.famille) donnees.o.f = 1;
    }
  }
  return PREFIXE + JSON.stringify(donnees);
}

// Renvoie { compteId, commande } ou null si ce n'est pas une carte Snack'Up valide.
// Les menus inconnus du catalogue sont ignorés : un QR ancien ou modifié ne casse pas la borne.
export function lireCarte(texte, ids = { menus: [], extras: [] }) {
  if (typeof texte !== 'string' || !texte.startsWith(PREFIXE)) return null;
  let data;
  try { data = JSON.parse(texte.slice(PREFIXE.length)); } catch { return null; }
  if (!data || typeof data.c !== 'string') return null;
  const base = { compteId: data.c };
  if (estInvite(data.c) && typeof data.n === 'string' && data.n.trim()) {
    base.invite = { id: data.c, prenom: data.n.trim().slice(0, 20), points: Number.isInteger(data.pt) && data.pt >= 0 ? Math.min(data.pt, 100000) : 0 };
  }
  if (data.p && typeof data.p === 'object') {
    const val = (liste, n) => (typeof n === 'string' ? n : liste[n - 1]);
    base.preferences = nettoyerPreferences({
      langue: data.p.l,
      sans: Array.isArray(data.p.s) ? data.p.s.map(n => val(ids.options || [], n)) : [],
      allergenes: Array.isArray(data.p.a) ? data.p.a.map(n => ALLERGENES[n - 1]) : [],
    }, ids.options || null);
  }
  const o = data.o;
  if (!o || typeof o !== 'object') return { ...base, commande: null };
  const menus = cleanOrder(Array.isArray(o.m) ? o.m.map(m => depuisTableau(m, ids)) : [], ids.menus);
  // Extras de la forme compacte : clé = numéro du produit à la carte.
  const x = o.x && typeof o.x === 'object' ? Object.fromEntries(Object.entries(o.x)
    .map(([k, q]) => [/^\d+$/.test(k) ? ids.extras[Number(k) - 1] || k : k, q])) : o.x;
  const extras = nettoyerExtras(x, ids.extras);
  const vide = !menus.length && !Object.keys(extras).length;
  return {
    ...base,
    commande: vide ? null : {
      code: typeof o.n === 'string' ? o.n.slice(0, 8) : '',
      service: SERVICES.includes(o.s) ? o.s : 'dine-in',
      menus,
      extras,
      recompenses: nettoyerRecompenses(o.r),
      famille: o.f === 1,
    },
  };
}
