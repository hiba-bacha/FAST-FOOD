// Encodage et lecture du QR code Snack'Up pour le transfert téléphone -> borne.
// Compatible avec les cartes simples de Hiba (SNACKUP1:{"c":"FAM-0001"})
// et les commandes préparées (SNACKUP1:{"c":"FAM-0001","o":{...}}).
import { cleanOrder } from '../famille/fideliteHistorique.js';

export const QR_PREFIXE = 'SNACKUP1:';
const SERVICES = ['dine-in', 'take-away'];
const MAX_EXTRAS = 20;
const CHAMPS_COMPACTS = ['protein', 'side', 'sauce', 'finish'];
const TYPES_FIN = ['', 'drink', 'dessert'];

function nettoyerExtras(extras, extraIds = []) {
  if (!extras || typeof extras !== 'object') return {};
  return Object.fromEntries(
    Object.entries(extras)
      .filter(([id, qty]) => extraIds.includes(id) && Number.isInteger(qty) && qty > 0)
      .map(([id, qty]) => [id, Math.min(qty, MAX_EXTRAS)])
  );
}

function compacterMenu(item, ids) {
  const options = ids?.options;
  if (!Array.isArray(options)) {
    return Object.fromEntries(
      Object.entries(item).filter(
        ([cle, val]) => !(val === '' || (Array.isArray(val) && !val.length) || (cle === 'qty' && val === 1))
      )
    );
  }
  const indexOuTexte = (liste, val) => (val ? liste.indexOf(val) + 1 || val : 0);
  const ligne = [
    indexOuTexte(ids.menus || [], item.menuId),
    item.qty || 1,
    ...CHAMPS_COMPACTS.map(champ => indexOuTexte(options, item[champ])),
    Math.max(0, TYPES_FIN.indexOf(item.finishType)),
    (item.removedIngredients || []).map(v => indexOuTexte(options, v)).filter(Boolean),
  ];
  if (!ligne[7].length) ligne.pop();
  while (ligne.length > 2 && ligne[ligne.length - 1] === 0) ligne.pop();
  return ligne;
}

function decompacterMenu(entree, ids) {
  if (!Array.isArray(entree)) return entree;
  const options = ids?.options || [];
  const valeur = (liste, idx) =>
    typeof idx === 'string' ? idx : Number.isInteger(idx) && idx > 0 ? liste[idx - 1] || '' : '';
  const item = {
    menuId: valeur(ids?.menus || [], entree[0]),
    qty: entree[1],
  };
  CHAMPS_COMPACTS.forEach((champ, index) => {
    item[champ] = valeur(options, entree[2 + index]);
  });
  item.finishType = TYPES_FIN[entree[6]] || '';
  item.removedIngredients = Array.isArray(entree[7])
    ? entree[7].map(idx => valeur(options, idx)).filter(Boolean)
    : [];
  return item;
}

/**
 * Encode un identifiant de compte et une éventuelle commande mobile au format QR SNACKUP1.
 */
export function encoderCarteTelephone(compteId, commande = null, ids = { menus: [], extras: [] }) {
  const charge = { c: compteId };
  if (commande) {
    const menusPropres = cleanOrder(commande.menus, ids.menus || []);
    const menus = menusPropres.map(item => compacterMenu(item, ids));
    let extras = nettoyerExtras(commande.extras, ids.extras || []);
    if (Array.isArray(ids.options) && Array.isArray(ids.extras)) {
      extras = Object.fromEntries(
        Object.entries(extras).map(([id, qty]) => [ids.extras.indexOf(id) + 1, qty])
      );
    }
    if (menus.length > 0 || Object.keys(extras).length > 0) {
      charge.o = {
        n: commande.code || '',
        s: SERVICES.includes(commande.service) ? commande.service : 'dine-in',
        m: menus,
      };
      if (Object.keys(extras).length > 0) charge.o.x = extras;
    }
  }
  return QR_PREFIXE + JSON.stringify(charge);
}

/**
 * Décode un QR SNACKUP1 et retourne { compteId, commande } ou null si invalide.
 */
export function lireCarteTelephone(texte, ids = { menus: [], extras: [] }) {
  if (typeof texte !== 'string' || !texte.startsWith(QR_PREFIXE)) return null;
  let data;
  try {
    data = JSON.parse(texte.slice(QR_PREFIXE.length));
  } catch {
    return null;
  }
  if (!data || typeof data.c !== 'string') return null;

  const brut = data.o;
  if (!brut || typeof brut !== 'object') return { compteId: data.c, commande: null };

  const menusBruts = Array.isArray(brut.m) ? brut.m.map(m => decompacterMenu(m, ids)) : [];
  const menus = cleanOrder(menusBruts, ids.menus || []);
  const extrasBruts =
    brut.x && typeof brut.x === 'object'
      ? Object.fromEntries(
          Object.entries(brut.x).map(([cle, qty]) => [
            /^\d+$/.test(cle) && Array.isArray(ids.extras) ? ids.extras[Number(cle) - 1] || cle : cle,
            qty,
          ])
        )
      : {};
  const extras = nettoyerExtras(extrasBruts, ids.extras || []);
  const vide = menus.length === 0 && Object.keys(extras).length === 0;

  return {
    compteId: data.c,
    commande: vide
      ? null
      : {
          code: typeof brut.n === 'string' ? brut.n.slice(0, 8) : '',
          service: SERVICES.includes(brut.s) ? brut.s : 'dine-in',
          menus,
          extras,
        },
  };
}
