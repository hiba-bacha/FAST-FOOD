// Niveaux de fidélité : ils dépendent du nombre de commandes (pas du solde, pour ne pas
// redescendre quand le client dépense ses points). Chaque niveau adapte l'interface :
//   CONTENU      récompenses débloquées
//   PRÉSENTATION couleur et badge de la carte, sur la borne et dans l'appli
//   DIALOGUE     au niveau Or, les récompenses sont proposées en premier dans le panier
export const NIVEAUX = [
  { id: 'bronze', min: 0, icone: '🥉' },
  { id: 'argent', min: 3, icone: '🥈' },
  { id: 'or', min: 8, icone: '🥇' },
];

const rang = id => NIVEAUX.findIndex(n => n.id === id);

export function niveauDe(nbCommandes) {
  const n = Number.isInteger(nbCommandes) && nbCommandes > 0 ? nbCommandes : 0;
  return [...NIVEAUX].reverse().find(niv => n >= niv.min);
}

// Prochain palier et nombre de commandes qui manquent (null au niveau maximum).
export function progression(nbCommandes) {
  const actuel = niveauDe(nbCommandes);
  const suivant = NIVEAUX[rang(actuel.id) + 1];
  if (!suivant) return { actuel, suivant: null, manque: 0, pourcentage: 100 };
  const fait = Math.max(0, nbCommandes) - actuel.min;
  const etape = suivant.min - actuel.min;
  return { actuel, suivant, manque: suivant.min - Math.max(0, nbCommandes), pourcentage: Math.round((fait / etape) * 100) };
}

// Le niveau atteint grâce à la commande qui vient d'être payée, ou null.
export function niveauGagne(avant, apres) {
  const a = niveauDe(avant);
  const b = niveauDe(apres);
  return rang(b.id) > rang(a.id) ? b : null;
}

export const auMoins = (niveauId, requis) => rang(niveauId) >= rang(requis);
