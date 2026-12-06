// Reconnaissance du profil et règles d'adaptation de la borne.
// Toutes les décisions « quelle interface montrer » sont ici, pour être testées
// et reprises telles quelles dans la matrice d'adaptation.

export const PROFILS = {
  STANDARD: 'standard',            // pas de carte : IHM standard
  CLIENT_CARTE: 'client-carte',    // carte reconnue mais client peu connu : IHM standard + encart fidélité
  HABITUE: 'habitue-presse',       // carte reconnue et client habitué : service mémorisé, carte directement
  ANTICIPEE: 'commande-anticipee', // carte + commande préparée dans l'appli : il ne reste qu'à payer
};

// Un client est « habitué » s'il a au moins 5 commandes enregistrées.
// En dessous, on ne connaît pas assez ses goûts pour raccourcir son parcours.
export const SEUIL_HABITUE = 5;

export function detecterProfil({ compte, historique = [], commande = null }) {
  if (!compte) return { profil: PROFILS.STANDARD, raison: 'aucune-carte' };
  if (commande && (commande.menus?.length || Object.keys(commande.extras || {}).length)) {
    return { profil: PROFILS.ANTICIPEE, raison: 'commande-dans-le-qr' };
  }
  if (historique.length >= SEUIL_HABITUE) return { profil: PROFILS.HABITUE, raison: 'habitue' };
  return { profil: PROFILS.CLIENT_CARTE, raison: 'peu-de-commandes' };
}

// Ce que chaque profil change dans l'interface (contenu, présentation, dialogue).
export function adaptations(profil) {
  const rapide = profil === PROFILS.HABITUE || profil === PROFILS.ANTICIPEE;
  return {
    premierEcran: profil === PROFILS.ANTICIPEE ? 'ready' : profil === PROFILS.HABITUE ? 'catalogue' : 'dining',
    serviceMemorise: rapide,          // dialogue : on ne redemande pas sur place / à emporter
    ajoutUneTouche: rapide,           // dialogue : menu ajouté avec ses choix habituels, sans écran de personnalisation
    carteCompacte: profil === PROFILS.HABITUE, // présentation : une seule page courte, panier visible
    suggestionDessert: !rapide,       // contenu : pas de vente additionnelle pour un client pressé
    pointsPreselectionnes: rapide,    // dialogue : ses points sont proposés d'office s'ils couvrent tout
    retourClassique: rapide,          // transition : lien « Affichage classique » toujours visible
  };
}

// Les points sont cochés d'office seulement s'ils paient toute la commande :
// un paiement mixte reste un choix explicite du client.
export function pointsCochesDoffice(profil, solde, total) {
  if (!adaptations(profil).pointsPreselectionnes) return false;
  return Number.isFinite(total) && total > 0 && solde >= Math.round(total * 100);
}

// Service (sur place / à emporter) mémorisé par compte, sur l'appareil.
const CLE_SERVICE = 'fastfood-loyalty-service:';
const SERVICE_PAR_DEFAUT = { 'SNK-0042': 'take-away' };
export function lireService(compteId, storage) {
  try {
    const v = storage?.getItem(CLE_SERVICE + compteId);
    if (v === 'dine-in' || v === 'take-away') return v;
  } catch { /* stockage bloqué */ }
  return SERVICE_PAR_DEFAUT[compteId] || 'dine-in';
}
export function memoriserService(compteId, service, storage) {
  if (!compteId || !['dine-in', 'take-away'].includes(service)) return;
  try { storage?.setItem(CLE_SERVICE + compteId, service); } catch { /* stockage bloqué */ }
}
