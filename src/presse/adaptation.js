// Adaptation du mode pressé : contenu (menus express, commandes habituelles)
// et présentation (personnalisation compacte). Fonctions pures, sans état React.

// Menus express prédéfinis par le restaurant : compositions complètes, commandées en un geste.
// Les prix restent ceux des menus du catalogue (aucun supplément ajouté).
export const MENUS_EXPRESS = [
  { id: 'express-beef', menuId: 'classic-beef', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink' },
  { id: 'express-chicken', menuId: 'crispy-chicken', side: 'Frites classiques', sauce: 'Mayonnaise', finish: 'Ice Tea', finishType: 'drink' },
  { id: 'express-veggie', menuId: 'veggie', side: 'Potatoes rustiques', sauce: 'Ketchup', finish: 'Eau', finishType: 'drink' },
  { id: 'express-kids', menuId: 'enfant-nuggets', side: 'Petites frites', sauce: 'Ketchup', finish: 'Jus de pomme', finishType: 'drink' },
];

export const menuExpressVersArticle = express => ({
  menuId: express.menuId, qty: 1, protein: express.protein || '', side: express.side, sauce: express.sauce,
  finish: express.finish, finishType: express.finishType, removedIngredients: [],
});

// Signature exacte d'un menu (tous ses choix) puis d'une commande (tous ses menus, ordre indifférent).
const CHAMPS = ['menuId', 'protein', 'side', 'sauce', 'finish'];
const signatureMenu = m => [...CHAMPS.map(c => m?.[c] || ''), [...(m?.removedIngredients || [])].sort().join('+'), m?.qty || 1].join('|');
const signatureCommande = c => (c.items || []).map(signatureMenu).sort().join(' / ');

// « Vos commandes habituelles » : compositions exactes tirées de l'historique, de la plus fréquente
// à la moins fréquente (la plus récente départage les égalités).
export function commandesHabituelles(historique, max = 3) {
  if (!Array.isArray(historique)) return [];
  const groupes = new Map();
  historique.forEach((commande, rang) => {
    if (!Array.isArray(commande?.items) || !commande.items.length) return;
    const cle = signatureCommande(commande);
    const g = groupes.get(cle);
    if (g) g.fois += 1;
    else groupes.set(cle, { items: commande.items, fois: 1, rang });
  });
  return [...groupes.values()].sort((a, b) => b.fois - a.fois || a.rang - b.rang).slice(0, max);
}

// Personnalisation compacte : toutes les options du plat en cours sur un seul écran.
// Générique : les groupes sont construits à partir des règles du catalogue (champs, choix, ingrédients),
// donc un groupe absent pour un plat (ex. viande) n'est simplement pas affiché.
// outils = { champs(item), choix(item, champ), boissons(item), desserts(item), ingredients(menuId), supplements }
export function groupesCompacts(item, outils) {
  const champs = outils.champs(item);
  const groupes = [];
  if (champs.includes('protein')) {
    groupes.push({ id: 'protein', type: 'choix', champ: 'protein', options: outils.choix(item, 'protein'), choisi: item.protein });
  }
  const ingredients = outils.ingredients(item.menuId);
  if (ingredients.length) {
    groupes.push({ id: 'retirer', type: 'retirer', options: ingredients, coches: item.removedIngredients || [] });
  }
  if (outils.supplements.length) groupes.push({ id: 'supplements', type: 'supplements', options: outils.supplements });
  for (const champ of ['sauce', 'side']) {
    if (champs.includes(champ)) groupes.push({ id: champ, type: 'choix', champ, options: outils.choix(item, champ), choisi: item[champ] });
  }
  if (champs.includes('finish')) {
    groupes.push({ id: 'drink', type: 'fin', finishType: 'drink', options: outils.boissons(item), choisi: item.finishType === 'drink' ? item.finish : '' });
    groupes.push({ id: 'dessert', type: 'fin', finishType: 'dessert', options: outils.desserts(item), choisi: item.finishType === 'dessert' ? item.finish : '' });
  }
  return groupes;
}
