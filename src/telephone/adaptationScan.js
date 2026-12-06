// Logique d'adaptation au scan : relie la commande préparée sur téléphone
// aux règles exactes de détection du Mode Famille définies par Hiba.
import { accountFromQR, DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR, eligibleFamily } from '../famille/famille.js';
import { lireCarteTelephone } from './qrCommande.js';
import { lireCommandeTelephone } from './stockageTelephone.js';

const COMPTES_PAR_ID = {
  [DEMO_ACCOUNT.id]: DEMO_ACCOUNT,
  [DEMO_ACCOUNT_AMIR.id]: DEMO_ACCOUNT_AMIR,
};

const SANS = { fr: 'sans', en: 'no', es: 'sin' };

/**
 * Résume en une ligne les choix d'un menu personnalisé.
 */
export function resumerCommande(item, lang = 'fr', optText = val => val) {
  const choix = [item.protein, item.side, item.sauce, item.finish]
    .filter(Boolean)
    .map(val => optText(val, lang));
  const retires = (item.removedIngredients || []).map(
    ing => `${SANS[lang] || SANS.fr} ${optText(ing, lang).toLowerCase()}`
  );
  return [...choix, ...retires].join(' · ');
}

/**
 * Résout le compte et l'éventuelle commande mobile lors d'un scan QR ou d'une simulation locale.
 * La détection Famille suit strictement eligibleFamily (au moins 1 menu adulte + 1 menu enfant).
 */
export function calculerAdaptationScan({
  qrTexte = '',
  compteForce = null,
  storage = null,
  qrIds = { menus: [], extras: [], options: [] },
  menus = [],
  cleanItem = item => item,
  startId = 1,
}) {
  let compte = compteForce;
  let commande = null;

  if (qrTexte) {
    const decode = lireCarteTelephone(qrTexte, qrIds);
    compte = decode ? COMPTES_PAR_ID[decode.compteId] || accountFromQR(qrTexte) : null;
    commande = decode?.commande || null;
  } else if (compteForce) {
    // En simulation locale sans caméra, on reprend la commande préparée dans le même navigateur.
    commande = lireCommandeTelephone(compteForce.id, storage);
  }

  if (!compte) return { ok: false };

  if (!commande) {
    return {
      ok: true,
      compte,
      aUneCommande: false,
      ciblePage: 'dining',
      familleEligible: false,
    };
  }

  const items = (commande.menus || [])
    .map(cleanItem)
    .filter(Boolean)
    .map((item, idx) => ({ ...item, id: startId + idx }));

  const extras = { ...(commande.extras || {}) };
  const aDesArticles = items.length > 0 || Object.keys(extras).length > 0;

  if (!aDesArticles) {
    return {
      ok: true,
      compte,
      aUneCommande: false,
      ciblePage: 'dining',
      familleEligible: false,
    };
  }

  return {
    ok: true,
    compte,
    aUneCommande: true,
    code: commande.code || '',
    orderType: commande.service === 'take-away' ? 'take-away' : 'dine-in',
    items,
    extras,
    familleEligible: eligibleFamily(items, menus),
    ciblePage: 'cart',
  };
}
