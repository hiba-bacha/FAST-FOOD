// Range la carte en rayons, dans l'ordre naturel du repas, pour qu'on ne s'y perde pas :
//   Menus Bœuf, Menus Poulet, Salades & Veggie, Menus Enfants, puis À la carte
//   découpé en Burgers & snacks, Accompagnements, Boissons, Desserts.
// Dans chaque rayon, les produits que le client prend le plus passent en premier.
const GROUPES_CARTE = [
  { id: 'alacarte-burgers', kinds: ['burger', 'snack'], titre: 'groupBurgers' },
  { id: 'alacarte-sides', kinds: ['side'], titre: 'groupSides' },
  { id: 'alacarte-drinks', kinds: ['drink'], titre: 'groupDrinks' },
  { id: 'alacarte-desserts', kinds: ['dessert'], titre: 'groupDesserts' },
];

export function rayons({ ordre, menus, alacarte, popularite = {}, textes, filtre = 'all' }) {
  const parPopularite = (a, b) => (popularite[b.id] || 0) - (popularite[a.id] || 0);
  const sections = [];
  for (const sec of ordre) {
    if (sec.id === 'alacarte') {
      for (const g of GROUPES_CARTE) {
        const produits = alacarte.filter(e => g.kinds.includes(e.kind));
        if (produits.length) sections.push({ id: g.id, parent: 'alacarte', titre: textes[g.titre], type: 'extra', produits });
      }
    } else {
      const produits = menus.filter(m => m.category === sec.id).sort(parPopularite);
      if (produits.length) sections.push({ id: sec.id, parent: sec.id, titre: sec.title, type: 'menu', produits });
    }
  }
  return filtre === 'all' ? sections : sections.filter(s => s.parent === filtre);
}
