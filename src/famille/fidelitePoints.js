// Paiement fidélité simulé : 100 points = 1 € (1 point = 1 centime).
// Les soldes sont stockés uniquement dans ce navigateur pour la démo.
export const POINTS_PAR_EURO = 100; // valeur de 1 euro dépensé en points
export const POINTS_GAGNES_PAR_EURO = 10; // repris du programme d'Amir (main)

// Comme chez Amir, on gagne 10 points pour chaque euro réellement payé,
// donc APRÈS la remise Famille et APRÈS la partie réglée en points.
export function pointsGagnes(montantPaye) {
  return Number.isFinite(montantPaye)
    ? Math.max(0, Math.round(Math.max(0, montantPaye) * POINTS_GAGNES_PAR_EURO))
    : 0;
}
export function nouveauSoldePoints(balance, pointsUtilises, montantPaye) {
  const dispon = validPoints(balance) ? balance : 0;
  const debites = Math.min(dispon, validPoints(pointsUtilises) ? pointsUtilises : 0);
  const gagnes = pointsGagnes(montantPaye);
  return { debites, gagnes, solde: dispon - debites + gagnes };
}
const PREFIX = 'fastfood-demo-fidelity-points-v1:';

const validPoints = value => Number.isSafeInteger(value) && value >= 0;

export function eligiblePoints(balance, total) {
  const available = validPoints(balance) ? balance : 0;
  const cents = Number.isFinite(total) ? Math.max(0, Math.round(total * 100)) : 0;
  return Math.min(available, cents);
}

export function calculatePointsPayment(balance, total, usePoints = false) {
  const totalCents = Number.isFinite(total) ? Math.max(0, Math.round(total * 100)) : 0;
  const pointsUsed = usePoints ? eligiblePoints(balance, total) : 0;
  return {
    pointsUsed,
    redeemedEuros: pointsUsed / POINTS_PAR_EURO,
    remainingEuros: (totalCents - pointsUsed) / POINTS_PAR_EURO,
    coveredByPoints: totalCents > 0 && pointsUsed === totalCents,
  };
}

export function loadPoints(account, storage) {
  const initial = validPoints(account?.points) ? account.points : 0;
  if (!account?.id || !storage) return initial;
  try {
    const saved = storage.getItem(PREFIX + account.id);
    if (saved !== null) {
      const value = Number(saved);
      return validPoints(value) ? value : initial;
    }
    // Migrer sans effacer le compte d'Amir : sa sauvegarde reste en lecture seule.
    const amir = storage.getItem('snackup-compte-' + account.id);
    if (amir !== null) {
      const compte = JSON.parse(amir);
      if (validPoints(compte?.points)) return compte.points;
    }
    return initial;
  } catch {
    return initial;
  }
}

export function savePoints(accountId, balance, storage) {
  if (!accountId || !validPoints(balance)) return false;
  if (!storage) return false;
  try {
    storage.setItem(PREFIX + accountId, String(balance));
    return true;
  } catch {
    return false;
  }
}
