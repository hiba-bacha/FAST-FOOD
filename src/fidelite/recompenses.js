// Récompenses : un produit offert contre des points. Certaines ne s'ouvrent qu'à partir d'un niveau.
import { auMoins } from './niveaux.js';

export const RECOMPENSES = [
  { id: 'r-cola', extraId: 'solo-cola', points: 250, niveau: 'bronze' },
  { id: 'r-cookie', extraId: 'solo-cookie', points: 250, niveau: 'bronze' },
  { id: 'r-fries', extraId: 'solo-fries', points: 300, niveau: 'bronze' },
  { id: 'r-icecream', extraId: 'solo-icecream', points: 300, niveau: 'argent' },
  { id: 'r-burger', extraId: 'solo-burger', points: 550, niveau: 'argent' },
  { id: 'r-double', extraId: 'solo-double-cheese', points: 700, niveau: 'or' },
];

export const recompense = id => RECOMPENSES.find(r => r.id === id) || null;

// Ne garde que des identifiants connus, au plus 5 par commande.
export const nettoyerRecompenses = ids => (Array.isArray(ids) ? ids.filter(id => recompense(id)).slice(0, 5) : []);

export const pointsReserves = ids => nettoyerRecompenses(ids).reduce((s, id) => s + recompense(id).points, 0);

// État de chaque récompense pour ce client : 'ok', 'points' (pas assez) ou 'niveau' (verrouillée).
export function etatRecompenses(niveauId, solde, dejaPrises = []) {
  const reste = solde - pointsReserves(dejaPrises);
  return RECOMPENSES.map(r => ({
    ...r,
    etat: !auMoins(niveauId, r.niveau) ? 'niveau' : r.points > reste ? 'points' : 'ok',
    manque: Math.max(0, r.points - reste),
  }));
}
