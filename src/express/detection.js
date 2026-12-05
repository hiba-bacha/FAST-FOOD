// Indices expérimentaux, pas une preuve d'intention. Confirmation obligatoire.
export function nouveauDetecteur(){return {actions:[],score:0};}
export function observer(etat,type,cible,temps){
  const actions=etat.actions.filter(a=>temps-a.temps<=12000);
  if(actions.some(a=>a.cible===cible)) return {actions,score:calcul(actions)};
  actions.push({type,cible,temps});
  return {actions,score:calcul(actions)};
}
function calcul(actions){
  const recent=actions.slice(-4);
  const rapides=recent.filter((a,i)=>i>0&&a.temps-recent[i-1].temps<=1800).length;
  const types=new Set(recent.map(a=>a.type));
  return rapides===3&&recent.length===4&&types.size>=2&&recent.some(a=>['menu','option','ingredient'].includes(a.type))?100:0;
}
export const doitProposer=etat=>etat.score>=100;
export function habitue(historique=[]){const connus=historique.slice(0,5).filter(c=>typeof c.modePresse==='boolean');return connus.length>=3&&connus.filter(c=>c.modePresse).length>=3;}
