// Côté téléphone : la commande préparée dans l'appli, en attente d'être scannée à la borne.
// Elle n'est jamais payée dans l'appli. Elle vit sur le téléphone, et voyage vers la borne dans le QR.
const CLE = 'fastfood-appli-commande:';

export function lireCommandeAppli(compteId, storage) {
  try {
    const data = JSON.parse(storage?.getItem(CLE + compteId) || 'null');
    return data && Array.isArray(data.menus) ? data : null;
  } catch { return null; }
}

export function enregistrerCommandeAppli(compteId, { menus, extras, service, recompenses, famille }, storage, maintenant = Date.now()) {
  const commande = {
    code: 'A' + String(maintenant % 1000).padStart(3, '0'),
    service: service === 'take-away' ? 'take-away' : 'dine-in',
    menus: menus || [],
    extras: extras || {},
    recompenses: Array.isArray(recompenses) ? recompenses : [],
    famille: famille === true,
    creeeLe: maintenant,
  };
  try { storage?.setItem(CLE + compteId, JSON.stringify(commande)); } catch { /* stockage bloqué */ }
  return commande;
}

export function effacerCommandeAppli(compteId, storage) {
  try { storage?.removeItem(CLE + compteId); } catch { /* stockage bloqué */ }
}
