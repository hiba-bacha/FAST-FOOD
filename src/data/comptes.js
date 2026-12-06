// Comptes fidélité fictifs (aucune vraie donnée). Un menu a le même format
// que dans le reste de la borne : menuId + choix (meat, side, sauce, finish...).

const menu = (menuId, choix) => ({
  menuId, meat: '', protein: '', dish: '', side: '', sauce: '',
  finish: '', finishType: '', removedIngredients: [], ...choix
});

// Commandes types de Mathis
const DOUBLE_HABITUELLE = menu('burger', { meat: 'Bœuf', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink', removedIngredients: ['Cornichons'] });
const POULET_POTATOES = menu('burger', { meat: 'Poulet', side: 'Potatoes rustiques', sauce: 'Barbecue', finish: 'Ice Tea', finishType: 'drink' });
const SALADE_CESAR = menu('salade', { protein: 'Poulet', sauce: 'César', finish: 'Eau', finishType: 'drink' });

export const COMPTES = {
  'SNK-0042': {
    id: 'SNK-0042',
    prenom: 'Mathis',
    points: 1250,
    // Historique : les plus récentes d'abord. Sert à calculer les suggestions.
    historique: [
      { date: '2026-11-28', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-26', menus: [POULET_POTATOES] },
      { date: '2026-11-24', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-21', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-19', menus: [SALADE_CESAR] },
      { date: '2026-11-17', menus: [POULET_POTATOES] },
      { date: '2026-11-14', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-12', menus: [POULET_POTATOES] },
      { date: '2026-11-10', menus: [DOUBLE_HABITUELLE] },
      { date: '2026-11-07', menus: [DOUBLE_HABITUELLE, POULET_POTATOES] }
    ]
  }
};

// Deuxième compte fictif, réservé aux tests du profil express habituel.
COMPTES['SNK-0043'] = { ...COMPTES['SNK-0042'], id: 'SNK-0043', prenom: 'Alex (démo)', historique: COMPTES['SNK-0042'].historique.map((c,i)=>({...c, modePresse: i<5 ? i!==3 : undefined})) };

export const COMPTE_DEMO = 'SNK-0042';
export const nouveauMenu = menu;

// Camille : historique familial mixte, mais aucune habitude express établie.
const MINI_TACOS = menu('tacos',{aLaCarte:true,size:'XS',meat:'Poulet',sauce:'Ketchup',side:'Aucun',drink:'Eau',dessert:'Aucun',extras:[]});
COMPTES['FAM-0001']={id:'FAM-0001',prenom:'Camille (démo)',points:320,historique:[
  {date:'2026-12-01',menus:[DOUBLE_HABITUELLE,MINI_TACOS],modePresse:false,modeFamille:true},
  {date:'2026-11-29',menus:[SALADE_CESAR],modePresse:false,modeFamille:false},
  {date:'2026-11-25',menus:[POULET_POTATOES,MINI_TACOS],modePresse:false,modeFamille:true},
  {date:'2026-11-22',menus:[DOUBLE_HABITUELLE],modePresse:false,modeFamille:false},
  {date:'2026-11-19',menus:[DOUBLE_HABITUELLE,MINI_TACOS],modePresse:false,modeFamille:true}
]};
