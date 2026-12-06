// Comptes créés depuis la borne : le client sans carte scanne le QR du ticket,
// crée son compte dans l'appli et récupère les points de la commande qu'il vient de payer.
const CLE_COMPTES = 'fastfood-appli-comptes';
const CLE_TICKETS = 'fastfood-appli-tickets-credites';
const MAX_POINTS_TICKET = 2000;

export const estInvite = id => typeof id === 'string' && /^NEW-\d{4}$/.test(id);

// ?inscription=<points>-<ticket>, produit par la borne sur l'écran de fin.
export function lireInscription(param) {
  const m = /^(\d{1,4})-([A-Z]{2,3}\d{1,12})$/.exec(param || '');
  if (!m) return null;
  const points = Number(m[1]);
  return points > MAX_POINTS_TICKET ? null : { points, ticket: m[2] };
}

const lireJSON = (storage, cle, defaut) => {
  try { const v = JSON.parse(storage?.getItem(cle) || 'null'); return v ?? defaut; } catch { return defaut; }
};

export function lireComptesInvites(storage) {
  const liste = lireJSON(storage, CLE_COMPTES, []);
  return Array.isArray(liste) ? liste.filter(c => estInvite(c?.id) && typeof c.prenom === 'string') : [];
}

export function creerCompte(prenom, inscription, storage, alea = Math.random) {
  const nom = String(prenom || '').trim().slice(0, 20);
  if (!nom) return { erreur: 'prenom' };
  const tickets = lireJSON(storage, CLE_TICKETS, []);
  const dejaCredite = inscription && tickets.includes(inscription.ticket);
  const compte = {
    id: 'NEW-' + String(Math.floor(alea() * 10000)).padStart(4, '0'),
    prenom: nom,
    points: inscription && !dejaCredite ? inscription.points : 0,
  };
  try {
    storage?.setItem(CLE_COMPTES, JSON.stringify([...lireComptesInvites(storage), compte]));
    if (inscription && !dejaCredite) storage?.setItem(CLE_TICKETS, JSON.stringify([...tickets, inscription.ticket]));
  } catch { /* stockage bloqué */ }
  return { compte, dejaCredite: Boolean(dejaCredite) };
}
