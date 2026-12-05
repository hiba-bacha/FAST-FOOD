// Suggestions d'après l'historique : règle simple et explicable
// (adaptation du CONTENU dans la matrice d'adaptation).
//  - « Votre habituelle » = le menu identique commandé le plus souvent.
//  - Les suggestions suivantes = les autres menus fréquents, avec leur justification.

const choixPrincipal = m => m.meat || m.protein || m.dish;

export function signature(m) {
  return [m.menuId, m.aLaCarte===true?'plat':'menu', m.size||'', m.drink==='Aucun'?'':m.drink||'', m.dessert==='Aucun'?'':m.dessert||'', choixPrincipal(m), m.side==='Aucun'?'':m.side, m.sauce, m.finish, [...(m.removedIngredients || [])].sort().join('+'), m.finishType, [...(m.extras || [])].sort().join('+')].join('|');
}

export function decrire(m) {
  const morceaux = [m.size, choixPrincipal(m), m.side, m.sauce, m.finish, m.drink, m.dessert].filter(v=>v&&v!=='Aucun');
  const retires = (m.removedIngredients || []).map(i => 'sans ' + i.toLowerCase());
  return [...morceaux, ...retires, ...(m.extras || []).map(x=>'avec '+x)].join(' · ');
}

export function frequences(historique, dernieres = 10) {
  const recentes = historique.slice(0, dernieres);
  const compte = new Map();
  recentes.forEach(commande => {
    const vus = new Set(); // un menu compte une fois par commande
    commande.menus.forEach(m => {
      const cle = signature(m);
      if (vus.has(cle)) return;
      vus.add(cle);
      const ligne = compte.get(cle) || { menu: m, fois: 0 };
      ligne.fois += 1;
      compte.set(cle, ligne);
    });
  });
  return { total: recentes.length, lignes: [...compte.values()].sort((a, b) => b.fois - a.fois) };
}

export function suggestions(historique, nombre = 2) {
  const { total, lignes } = frequences(historique);
  const [habituelle, ...autres] = lignes;
  return {
    habituelle: habituelle && { ...habituelle, raison: `Commandée ${habituelle.fois} fois sur vos ${total} dernières commandes` },
    autres: autres.slice(0, nombre).map(l => ({ ...l, raison: `Revient dans ${l.fois} de vos ${total} dernières commandes` }))
  };
}

// ---------- Préférences : choix pré-remplis ----------
// Pour chaque menu, on reprend le choix le plus fréquent de chaque champ dans l'historique.
// Sans historique pour ce menu, on prend une composition par défaut.
export const PAR_DEFAUT = {
  burger: { meat: 'Bœuf', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink' },
  salade: { protein: 'Poulet', sauce: 'Vinaigrette', finish: 'Eau', finishType: 'drink' },
  tacos: { meat: 'Poulet', side: 'Frites classiques', sauce: 'Algérienne', finish: 'Coca-Cola', finishType: 'drink' },
  wrap: { meat: 'Poulet', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Eau', finishType: 'drink' },
  enfant: { dish: 'Nuggets', side: 'Petites frites', sauce: 'Ketchup', finish: 'Jus de pomme', finishType: 'drink' }
};
const VIDE = { meat: '', protein: '', dish: '', side: '', sauce: '', finish: '', finishType: '', removedIngredients: [] };

const plusFrequent = valeurs => {
  const n = new Map();
  valeurs.forEach(v => n.set(v, (n.get(v) || 0) + 1));
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
};

export function preferences(historique, menuId) {
  const passes = historique.flatMap(c => c.menus).filter(m => m.menuId === menuId);
  if (!passes.length) return { ...VIDE, menuId, ...PAR_DEFAUT[menuId] };
  // On garde le menu passé le plus fréquent en entier : ses choix vont ensemble
  // (ex. sauce barbecue avec potatoes), ce qui évite des combinaisons incohérentes.
  const cle = plusFrequent(passes.map(signature));
  const modele = passes.find(m => signature(m) === cle);
  return { ...VIDE, ...modele, removedIngredients: [...(modele.removedIngredients || [])] };
}

// Nombre de fois où chaque menu (Burger, Salade, Enfant) a été pris : sert à trier la carte.
export function popularite(historique) {
  const n = {};
  historique.forEach(c => c.menus.forEach(m => { n[m.menuId] = (n[m.menuId] || 0) + 1; }));
  return n;
}
