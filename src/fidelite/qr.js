// Format du QR de la carte fidélité, lu par la borne et produit par l'appli.
//   SNACKUP1:{"c":"SNK-0042"}                       -> carte seule
//   SNACKUP1:{"c":"SNK-0042","o":{...commande...}}  -> carte + commande préparée dans l'appli
// Le préfixe et le champ "c" restent compatibles avec accountFromQR (famille.js).
import { cleanOrder } from '../famille/fideliteHistorique.js';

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

export function encoderCarte(compteId, commande = null, ids = { menus: [], extras: [] }) {
  const donnees = { c: compteId };
  if (commande) {
    const menus = cleanOrder(commande.menus, ids.menus).map(compacter);
    const extras = nettoyerExtras(commande.extras, ids.extras);
    if (menus.length || Object.keys(extras).length) {
      donnees.o = { n: commande.code, s: SERVICES.includes(commande.service) ? commande.service : 'dine-in', m: menus };
      if (Object.keys(extras).length) donnees.o.x = extras;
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
  const o = data.o;
  if (!o || typeof o !== 'object') return { compteId: data.c, commande: null };
  const menus = cleanOrder(Array.isArray(o.m) ? o.m : [], ids.menus);
  const extras = nettoyerExtras(o.x, ids.extras);
  const vide = !menus.length && !Object.keys(extras).length;
  return {
    compteId: data.c,
    commande: vide ? null : {
      code: typeof o.n === 'string' ? o.n.slice(0, 8) : '',
      service: SERVICES.includes(o.s) ? o.s : 'dine-in',
      menus,
      extras,
    },
  };
}
