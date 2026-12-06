// Composition des adaptations : un compte n'est pas une preuve de commande familiale.
// La portion XS est une offre enfant explicite, et non une estimation de l'âge.
export const enfant = item => item.menuId === 'enfant' || (item.aLaCarte === true && ['burger','tacos','wrap'].includes(item.menuId) && item.size === 'XS');
export const groupesFamille = items => ({adultes:items.filter(i=>!enfant(i)), enfants:items.filter(enfant)});
export function eligibleFamille(items) { const g=groupesFamille(items); return g.adultes.length>0 && g.enfants.length>0; }
export function remiseFamille(items, active, prix) { return active && eligibleFamille(items) ? Math.round(items.reduce((s,i)=>s+prix(i),0)*15)/100 : 0; }
export function historiqueFamille(historique=[]) {
  const recent=historique.slice(0,5).filter(c=>Array.isArray(c.menus)&&c.menus.length);
  return recent.length>=3 && recent.filter(c=>eligibleFamille(c.menus)).length>=3;
}
export function derniereFamille(historique=[]) { return historique.find(c=>Array.isArray(c.menus)&&eligibleFamille(c.menus)); }
// Proposition explicite : conserver tous les plats et leurs ingrédients ; retirer seulement
// des compléments facultatifs adultes. Aucun enfant ni choix n'est modifié sans accord.
export function alternativeFamille(items, prix, active, budget=null) {
  const cout=rows=>Math.round((rows.reduce((s,i)=>s+prix(i),0)-remiseFamille(rows,active,prix))*100)/100;
  const avant=cout(items); let rows=items.map(i=>({...i})); const changements=[];
  for(const field of ['dessert','side','drink']) for(const i of rows) {
    if(enfant(i)||!i.aLaCarte||!i[field]||i[field]==='Aucun') continue;
    const old=i[field]; i[field]='Aucun'; changements.push({id:i.id,menuId:i.menuId,field,old});
    const total=cout(rows);
    if(total<avant && (budget===null||total<=budget)) return {rows,changements,proposedTotal:total,savings:Math.round((avant-total)*100)/100,fits:budget===null||total<=budget};
  }
  const total=cout(rows);
  return total<avant?{rows,changements,proposedTotal:total,savings:Math.round((avant-total)*100)/100,fits:budget===null||total<=budget}:null;
}
