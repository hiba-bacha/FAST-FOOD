// Décision : faut-il proposer le mode pressé, et avec quel message ?
// Ne modifie rien : l'adaptation n'est appliquée qu'après confirmation du client.

// Client « habituellement pressé » : au moins 3 de ses 5 dernières commandes renseignées en mode pressé.
export const PARAMS_HABITUDE = { dernieres: 5, minimum: 3 };

export function habituellementPresse(historique, params = PARAMS_HABITUDE) {
  if (!Array.isArray(historique)) return false;
  const renseignees = historique.filter(c => typeof c?.presse === 'boolean').slice(0, params.dernieres);
  return renseignees.filter(c => c.presse).length >= params.minimum;
}

// Écrans où l'on peut interrompre le client avec une proposition.
const ECRANS_OK = ['dining', 'catalogue', 'custom', 'cart'];

// etat = { actif, refuse, propose } ; contexte = { page, compte, historique, detecte, apresIdentification }
// Retourne null (ne rien proposer) ou la variante du message : 'standard' | 'aujourdhui' | 'habituel'.
export function decider(etat, contexte) {
  if (etat.actif || etat.refuse || etat.propose) return null;
  if (contexte.apresIdentification) {
    return contexte.compte && habituellementPresse(contexte.historique) ? 'habituel' : null;
  }
  if (!contexte.detecte || !ECRANS_OK.includes(contexte.page)) return null;
  return contexte.compte ? 'aujourdhui' : 'standard';
}
