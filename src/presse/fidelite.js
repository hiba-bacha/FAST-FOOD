// Logique du compte fidélité, partagée entre l'appli smartphone et la borne.
import { COMPTES } from '../data/comptes.js';

export const POINTS_PAR_EURO = 10;   // gagnés à chaque commande
export const POINTS_POUR_UN_EURO = 100; // valeur d'un euro en points

const CLE = id => 'snackup-compte-' + id;
const CLE_ANTICIPEE = id => 'snackup-anticipee-' + id;

function lire(cle) {
  try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; }
}
function ecrire(cle, valeur) {
  try { valeur === null ? localStorage.removeItem(cle) : localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* navigation privée */ }
}

// Le compte = données fictives de départ + ce qui a été commandé pendant la démo.
export function chargerCompte(id) {
  const base = COMPTES[id];
  if (!base) return null;
  const sauvegarde = lire(CLE(id));
  return sauvegarde ? { ...base, ...sauvegarde } : structuredClone(base);
}

export function enregistrerCommande(compte, menus, total, pointsUtilises = 0, contexte = {}) {
  const gagnes = Math.round((total - pointsUtilises / POINTS_POUR_UN_EURO) * POINTS_PAR_EURO);
  const maj = {
    ...compte,
    points: compte.points - pointsUtilises + Math.max(0, gagnes),
    historique: [{ date: new Date().toISOString().slice(0, 10), menus: menus.map(nettoyer), ...contexte }, ...compte.historique]
  };
  ecrire(CLE(compte.id), { points: maj.points, historique: maj.historique });
  return { compte: maj, gagnes: Math.max(0, gagnes) };
}

export function reinitialiserDemo(id) {
  ecrire(CLE(id), null);
  ecrire(CLE_ANTICIPEE(id), null);
}

// Commande anticipée : préparée sur l'appli, retrouvée à la borne après le scan.
export function envoyerCommandeAnticipee(id, menus) {
  const commande = { code: 'A' + Math.floor(100 + Math.random() * 900), menus: menus.map(nettoyer), creeeLe: Date.now() };
  ecrire(CLE_ANTICIPEE(id), commande);
  return commande;
}
export const lireCommandeAnticipee = id => lire(CLE_ANTICIPEE(id));
export const effacerCommandeAnticipee = id => ecrire(CLE_ANTICIPEE(id), null);

// Garde seulement les choix d'un menu (pas l'id interne de la borne).
function nettoyer({ id, ...choix }) { return choix; }

// ---------- QR code de la carte fidélité ----------
// Le QR contient l'identifiant du compte ET, s'il y en a une, la commande anticipée.
// Ainsi le téléphone et la borne n'ont pas besoin de serveur commun :
// la borne lit la commande directement dans le QR.
const PREFIXE = 'SNACKUP1:';
const CHAMPS = ['menuId', 'aLaCarte', 'size', 'drink', 'dessert', 'meat', 'protein', 'dish', 'side', 'sauce', 'finish', 'finishType', 'removedIngredients', 'extras'];

const compacter = m => Object.fromEntries(CHAMPS
  .filter(k => Array.isArray(m[k]) ? m[k].length : m[k])
  .map(k => [k, m[k]]));

export function encoderQR(compteId, commande = null) {
  const donnees = { c: compteId };
  if (commande) donnees.o = { code: commande.code, m: commande.menus.map(compacter) };
  return PREFIXE + JSON.stringify(donnees);
}

export function decoderQR(texte) {
  if (!texte || !texte.startsWith(PREFIXE)) return null;
  try {
    const { c, o } = JSON.parse(texte.slice(PREFIXE.length));
    if (!COMPTES[c]) return null;
    const commande = o ? {
      code: o.code,
      menus: o.m.map(m => ({ meat: '', protein: '', dish: '', side: '', sauce: '', finish: '', finishType: '', removedIngredients: [], ...m }))
    } : null;
    return { compteId: c, commande };
  } catch { return null; }
}
