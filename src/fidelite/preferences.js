// Préférences du compte, choisies dans l'appli et appliquées par la borne dès le scan :
//   langue de l'interface, ingrédients jamais voulus (retirés d'office), allergènes signalés.
const CLE = 'fastfood-fidelite-prefs:';
export const LANGUES = ['fr', 'en', 'es'];
export const ALLERGENES = ['gluten', 'lait', 'oeuf', 'moutarde', 'sesame', 'soja', 'celeri'];

// Allergènes par produit (fiches fictives de démonstration).
const BURGER = ['gluten', 'lait', 'moutarde', 'sesame'];
export const ALLERGENES_PRODUIT = {
  'classic-beef': BURGER, 'double-cheese': BURGER, 'bacon-beef': BURGER, 'enfant-burger': ['gluten', 'lait', 'sesame'],
  'crispy-chicken': ['gluten', 'oeuf', 'lait'], 'chicken-classic': ['gluten', 'lait'],
  'box-nuggets': ['gluten', 'celeri'], 'enfant-nuggets': ['gluten', 'celeri'],
  veggie: ['gluten', 'soja', 'lait'], salade: ['oeuf', 'lait', 'moutarde'],
  'solo-burger': BURGER, 'solo-double-cheese': BURGER, 'solo-chicken': ['gluten', 'oeuf', 'lait'],
  'solo-veggie': ['gluten', 'soja'], 'solo-nuggets-6': ['gluten', 'celeri'], 'solo-salad': ['oeuf', 'lait'],
  'solo-icecream': ['lait'], 'solo-cookie': ['gluten', 'lait', 'oeuf'],
  'big-beef': BURGER, 'wrap-chicken': ['gluten', 'lait'], 'veggie-wrap': ['gluten', 'sesame'], 'enfant-wrap': ['gluten', 'lait'],
  'solo-bacon': BURGER, 'solo-wrap': ['gluten', 'lait'], 'solo-wings': ['celeri'], 'solo-sauce-mayo': ['oeuf', 'moutarde'],
  'solo-sauce-bbq': ['moutarde'], 'solo-chocolate': ['lait', 'soja'], 'solo-yogurt': ['lait'],
  steakhouse: BURGER, montagnard: BURGER, 'spicy-chicken': ['gluten', 'oeuf', 'lait'], tenders: ['gluten', 'oeuf'],
  'veggie-halloumi': ['gluten', 'lait'], 'veggie-champignon': ['gluten', 'lait', 'soja'], 'veggie-spicy': ['gluten', 'soja'],
  'enfant-cheese': ['gluten', 'lait', 'sesame'], 'enfant-poisson': ['gluten', 'poisson'], 'enfant-tenders': ['gluten', 'oeuf'],
};

export const VIDES = { langue: '', sans: [], allergenes: [] };

export function nettoyerPreferences(p, options = null) {
  if (!p || typeof p !== 'object') return { ...VIDES };
  return {
    langue: LANGUES.includes(p.langue) ? p.langue : '',
    sans: Array.isArray(p.sans) ? p.sans.filter(v => typeof v === 'string' && (!options || options.includes(v))).slice(0, 10) : [],
    allergenes: Array.isArray(p.allergenes) ? p.allergenes.filter(a => ALLERGENES.includes(a)) : [],
  };
}

export function lirePreferences(compteId, storage) {
  try { return nettoyerPreferences(JSON.parse(storage?.getItem(CLE + compteId) || 'null')); }
  catch { return { ...VIDES }; }
}

export function enregistrerPreferences(compteId, prefs, storage) {
  const propre = nettoyerPreferences(prefs);
  try { storage?.setItem(CLE + compteId, JSON.stringify(propre)); } catch { /* stockage bloqué */ }
  return propre;
}

export const allergenesDe = (produitId, prefs) =>
  (ALLERGENES_PRODUIT[produitId] || []).filter(a => (prefs?.allergenes || []).includes(a));

// Retire d'office les ingrédients que le client ne veut jamais, s'ils font partie du produit.
export function appliquerSans(item, prefs, ingredientsDuMenu = []) {
  const aRetirer = (prefs?.sans || []).filter(i => ingredientsDuMenu.includes(i));
  if (!aRetirer.length) return item;
  return { ...item, removedIngredients: [...new Set([...(item.removedIngredients || []), ...aRetirer])] };
}
