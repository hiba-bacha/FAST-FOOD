// Prix de démonstration. Les anciens menus complets gardent leur tarif forfaitaire.
export const PLATS = {burger:{name:'Burger',price:6.90}, tacos:{name:'Tacos',price:7.90}, wrap:{name:'Wrap',price:5.90}, salade:{name:'Salade',price:6.50}};
export const TARIFS = {side:2, drink:1.50, dessert:2};
export const SIZES = ['XS','M','L','XL'];
export const sizeExtra = size => size==='XS'?-2:size==='XL'?3:size==='L'?1.5:0;
export const isPlat = item => item.aLaCarte===true && !!PLATS[item.menuId];
export const platName = (item, fallback) => isPlat(item)?(item.size==='XS'?'Mini '+PLATS[item.menuId].name+' (enfant)':PLATS[item.menuId].name):fallback;
export function prixArticle(item, menuPrice) {
  if(!isPlat(item)) return menuPrice;
  return Math.round((PLATS[item.menuId].price + (item.menuId==='tacos'||item.size==='XS'?sizeExtra(item.size):0) + ['side','drink','dessert'].reduce((s,k)=>s+(item[k]&&item[k]!=='Aucun'?TARIFS[k]:0),0))*100)/100;
}
export function platFields(item) { return [...(item.menuId==='tacos'?['size']:[]),item.menuId==='salade'?'protein':'meat','sauce']; }
export function platSteps(item) { return [...platFields(item).slice(0,-1),'removedIngredients','extras','sauce','side','drink','dessert']; }
