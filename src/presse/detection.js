// Détection du client pressé : observe les actions de la session, sans rien décider.
// Règle expérimentale : N actions DISTINCTES enchaînées, chacune à moins de X ms de la précédente.
// Les paramètres sont regroupés ici pour pouvoir être ajustés (ou remplacés plus tard par un modèle).
export const PARAMS_DETECTION = {
  actionsDistinctes: 4,
  intervalleMaxMs: 1800,
};

// Types d'indices observés (servent à expliquer la détection, et à l'enrichir plus tard).
export const TYPES = ['navigation', 'produit', 'option', 'etape', 'autre'];

export function nouvelleDetection() {
  return { chaine: [], derniereCle: '', dernierT: null, indices: {}, detecte: false };
}

// action = { cle: identifiant stable de l'élément touché, type: un des TYPES, t: horodatage en ms }
// Retourne un nouvel état. Un clic répété sur le même élément est ignoré : ce n'est pas un indice fiable.
export function observer(etat, action, params = PARAMS_DETECTION) {
  if (!action || typeof action.cle !== 'string' || !action.cle || !Number.isFinite(action.t)) return etat;
  if (action.cle === etat.derniereCle) return etat;
  const type = TYPES.includes(action.type) ? action.type : 'autre';
  const rapide = etat.dernierT !== null && action.t - etat.dernierT <= params.intervalleMaxMs;
  const chaine = rapide ? [...etat.chaine, { cle: action.cle, type }] : [{ cle: action.cle, type }];
  const distinctes = new Set(chaine.map(a => a.cle)).size;
  const indices = {};
  for (const a of chaine) indices[a.type] = (indices[a.type] || 0) + 1;
  return {
    chaine: chaine.slice(-20),
    derniereCle: action.cle,
    dernierT: action.t,
    indices,
    detecte: etat.detecte || distinctes >= params.actionsDistinctes,
  };
}
