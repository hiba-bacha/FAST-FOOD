// Résumé lisible d'un menu : « Bœuf · Frites classiques · Ketchup · Coca-Cola · sans cornichons ».
const SANS = { fr: 'sans', en: 'no', es: 'sin' };
export function decrireMenu(item, lang = 'fr', optText = v => v) {
  const choix = [item.protein, item.side, item.sauce, item.finish].filter(Boolean).map(v => optText(v, lang));
  const retires = (item.removedIngredients || []).map(i => SANS[lang] + ' ' + optText(i, lang).toLowerCase());
  return [...choix, ...retires].join(' · ');
}
