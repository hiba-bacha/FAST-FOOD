// Stockage local isolé pour la commande préparée sur téléphone (par compte fidélité).
const CLE_COMMANDE = 'fastfood-telephone-commande:';
const CLE_SERVICE = 'fastfood-telephone-service:';

/**
 * Lit la commande en attente préparée sur téléphone pour un compte donné.
 */
export function lireCommandeTelephone(compteId, storage) {
  if (!compteId) return null;
  try {
    const brut = JSON.parse(storage?.getItem(CLE_COMMANDE + compteId) || 'null');
    if (!brut || !Array.isArray(brut.menus)) return null;
    return {
      code: typeof brut.code === 'string' ? brut.code : '',
      service: brut.service === 'take-away' ? 'take-away' : 'dine-in',
      menus: brut.menus,
      extras: brut.extras && typeof brut.extras === 'object' ? brut.extras : {},
      creeeLe: brut.creeeLe || 0,
    };
  } catch {
    return null;
  }
}

/**
 * Enregistre localement la commande mobile avant son scan sur la borne.
 */
export function enregistrerCommandeTelephone(compteId, { menus, extras, service }, storage, maintenant = Date.now()) {
  const commande = {
    code: 'T' + String(maintenant % 1000).padStart(3, '0'),
    service: service === 'take-away' ? 'take-away' : 'dine-in',
    menus: menus || [],
    extras: extras || {},
    creeeLe: maintenant,
  };
  try {
    storage?.setItem(CLE_COMMANDE + compteId, JSON.stringify(commande));
  } catch {
    /* Stockage bloqué en navigation privée */
  }
  return commande;
}

/**
 * Supprime la commande en attente après son règlement sur la borne ou son annulation.
 */
export function effacerCommandeTelephone(compteId, storage) {
  if (!compteId) return;
  try {
    storage?.removeItem(CLE_COMMANDE + compteId);
  } catch {
    /* Stockage bloqué */
  }
}

/**
 * Lit le dernier mode de service choisi sur téléphone pour ce compte.
 */
export function lireServiceTelephone(compteId, storage) {
  try {
    const val = storage?.getItem(CLE_SERVICE + compteId);
    if (val === 'dine-in' || val === 'take-away') return val;
  } catch {
    /* Stockage bloqué */
  }
  return 'dine-in';
}

/**
 * Mémorise le mode de service du compte sur l'appareil.
 */
export function memoriserServiceTelephone(compteId, service, storage) {
  if (!compteId || !['dine-in', 'take-away'].includes(service)) return;
  try {
    storage?.setItem(CLE_SERVICE + compteId, service);
  } catch {
    /* Stockage bloqué */
  }
}
