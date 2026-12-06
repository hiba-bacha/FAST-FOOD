import { useEffect, useMemo, useState, useRef } from 'react';
import './styles.css';
import './famille/composition.css';
import { enfant, groupesFamille, eligibleFamille, remiseFamille, historiqueFamille, derniereFamille, alternativeFamille } from './famille/composition.js';
import { nouveauDetecteur, observer, doitProposer, habitue } from './express/detection.js';
import ExpressPopup from './express/ExpressPopup.jsx';
import { suggestions, decrire } from './presse/suggestions.js';
import PlatCustomize from './express/PlatCustomize.jsx';
import { PLATS, SIZES, isPlat, platName, prixArticle, platFields } from './express/plats.js';
import ExpressCustomize from './express/ExpressCustomize.jsx';
import ExpressMenu from './express/ExpressMenu.jsx';
import { enregistrerCommande, effacerCommandeAnticipee, POINTS_POUR_UN_EURO } from './presse/fidelite.js';
import BornePresse from './presse/BornePresse.jsx';

// Menus fictifs : cinq catégories, et des choix propres à chacune.
export const MENUS = [
  { id: 'burger', name: 'Menu Burger', kind: 'adult', category: 'burger', price: 9.90, subtitle: 'Burger personnalisé, accompagnement et boisson ou dessert', image: 'burger' },
  { id: 'salade', name: 'Menu Salade', kind: 'adult', category: 'salad', price: 9.50, subtitle: 'Salade fraîche, sauce et boisson ou dessert', image: 'salad' },
  { id: 'tacos', name: 'Menu Tacos M', kind: 'adult', category: 'tacos', price: 10.50, subtitle: 'Tacos, accompagnement et boisson ou dessert', image: 'tacos' },
  { id: 'wrap', name: 'Menu Wrap', kind: 'adult', category: 'wrap', price: 9.80, subtitle: 'Wrap personnalisé, accompagnement et boisson ou dessert', image: 'wrap' },
  { id: 'enfant', name: 'Menu Enfant', kind: 'child', category: 'child', price: 5.90, subtitle: 'Mini-burger ou nuggets, accompagnement et boisson ou dessert', image: 'kids' }
];

// Photos illustratives via Unsplash (aucune marque ni produit commercial représenté).
const PHOTO = {
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=640&q=85&fit=crop',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=640&q=85&fit=crop',
  kids: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=640&q=85&fit=crop',
  beef: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=85&fit=crop',
  chicken: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=400&q=85&fit=crop',
  lettuce: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=320&q=85&fit=crop',
  tomato: 'https://images.unsplash.com/photo-1546470427-e5b89f3ced7d?w=320&q=85&fit=crop',
  cucumber: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=320&q=85&fit=crop',
  fries: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=85&fit=crop',
  potatoes: 'https://images.unsplash.com/photo-1773848948025-275cc700d34a?w=400&q=85&fit=crop',
  nuggets: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=85&fit=crop',
  mini: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=85&fit=crop',
  water: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=350&q=85&fit=crop',
  cola: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=350&q=85&fit=crop',
  cookie: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=350&q=85&fit=crop',
  icecream: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=350&q=85&fit=crop',
  chocolateicecream: 'https://images.unsplash.com/photo-1674595605055-fa617cb4f8d7?w=350&q=85&fit=crop',
  yogurt: 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?w=350&q=85&fit=crop',
  fruit: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=350&q=85&fit=crop'
};

const BITS = {
  'Bœuf': { image: 'beef' }, 'Poulet': { image: 'chicken' }, 'Sans protéine': { empty: true },
  'Mini-burger': { image: 'mini' }, 'Nuggets': { image: 'nuggets' },
  'Salade': { image: 'lettuce' }, 'Cornichons': { ingredient: 'pickles' }, 'Fromage': { ingredient: 'cheese' },
  'Tomates': { image: 'tomato' }, 'Concombre': { image: 'cucumber' }, 'Maïs': { ingredient: 'corn' },
  'Frites classiques': { image: 'fries' }, 'Petites frites': { image: 'fries' }, 'Potatoes rustiques': { image: 'potatoes' },
  'Eau': { image: 'water' }, 'Coca-Cola': { image: 'cola' }, 'Ice Tea': { drink: '#ad5b29', garnish: '🍋' },
  'Jus de pomme': { drink: '#d8a645', garnish: '🍎' }, "Jus d'orange": { drink: '#f69019', garnish: '🍊' },
  'Cookie': { image: 'cookie' }, 'Glace vanille': { image: 'icecream' }, 'Glace chocolat': { image: 'chocolateicecream' },
  'Mini glace': { image: 'icecream' }, 'Compote': { purée: '#d5ba68' }, 'Yaourt': { image: 'yogurt' }, 'Fruit': { image: 'fruit' },
  'Ketchup': { sauce: '#cf0c16' }, 'Mayonnaise': { sauce: '#f1dfab' },
  'Barbecue': { sauce: '#24130d' }, 'Sans sauce': { empty: true },
  'Vinaigrette': { sauce: '#987233' }, 'César': { sauce: '#e5d7a8' }
};
export const MENU_DEFAULTS = { burger: ['Salade', 'Cornichons', 'Fromage'], salade: ['Salade', 'Tomates', 'Concombre', 'Maïs'], tacos: ['Frites', 'Sauce fromagère'], wrap: ['Salade', 'Tomates', 'Oignons'] };
export const extrasFor = item => item.menuId === 'tacos' ? ['Oignons', 'Piments'] : item.menuId === 'enfant' ? [] : ['Oignons', 'Piments'].filter(x => !(MENU_DEFAULTS[item.menuId] || []).includes(x));
export const ingredientsFor = item => MENU_DEFAULTS[item.menuId] || (item.menuId === 'enfant' && item.dish === 'Mini-burger' ? MENU_DEFAULTS.burger : []);
export const MONEY = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
export const menuOf = id => MENUS.find(menu => menu.id === id);
export const itemPrice = item => prixArticle(item, menuOf(item.menuId).price);
export const itemName = item => platName(item, menuOf(item.menuId).name);
export const choices = (item, field) => {
  if (field === 'size') return SIZES;
  if (field === 'meat') return ['Bœuf', 'Poulet'];
  if (field === 'protein') return ['Poulet', 'Bœuf', 'Sans protéine'];
  if (field === 'dish') return ['Mini-burger', 'Nuggets'];
  if (field === 'side') return item.menuId === 'enfant' ? ['Petites frites', 'Potatoes rustiques'] : ['Frites classiques', 'Potatoes rustiques'];
  if (field === 'sauce') {
    if (item.menuId === 'tacos') return ['Algérienne', 'Samouraï', 'Ketchup', 'Sans sauce'];
    if (item.menuId === 'salade') return ['Vinaigrette', 'César', 'Sans sauce'];
    return item.menuId === 'enfant' && item.dish === 'Nuggets' ? ['Barbecue', 'Ketchup', 'Sans sauce'] : ['Ketchup', 'Mayonnaise', 'Barbecue', 'Sans sauce'];
  }
  return [];
};
export const drinkChoices = item => item.menuId === 'enfant' ? ['Eau', 'Jus de pomme', "Jus d'orange"] : ['Eau', 'Coca-Cola', 'Ice Tea'];
export const dessertChoices = item => item.menuId === 'enfant' ? ['Mini glace', 'Compote', 'Yaourt'] : ['Cookie', 'Glace vanille', 'Fruit'];
export const fieldSet = item => isPlat(item) ? platFields(item) : item.menuId === 'salade' ? ['protein', 'sauce', 'finish'] : item.menuId === 'enfant' ? ['dish', 'side', 'sauce', 'finish'] : ['meat', 'side', 'sauce', 'finish'];
const missingFields = item => fieldSet(item).filter(field => !item[field]);
export const LABEL = {
  size: 'Taille', meat: 'Viande', protein: 'Protéine', dish: 'Plat du menu enfant',
  side: 'Accompagnement', sauce: 'Sauce', finish: 'Boisson ou dessert'
};
const alertLabel = field => field === 'finish' ? 'Boisson ou dessert manquant' : LABEL[field] + (field === 'protein' ? ' non choisie' : field === 'side' ? ' manquant' : field === 'meat' ? ' non choisie' : field === 'dish' ? ' non choisi' : ' manquante');
const roundEuros = value => Math.round(value * 100) / 100;
// Une alternative conserve le nombre de repas et les menus enfant.
function findBudgetAlternative(items, budget, familyActive) {
  // On conserve les repas : seuls les Burgers peuvent devenir des Salades.
  const burgers = items.filter(item => item.menuId === 'burger' && !isPlat(item)).length;
  if (!burgers) return null;
  const factor = familyActive ? 0.85 : 1;
  const subtotal = items.reduce((sum, item) => sum + itemPrice(item), 0);
  let candidate = null;
  for (let count = 1; count <= burgers; count++) {
    const proposedTotal = roundEuros((subtotal - count * (menuOf('burger').price - menuOf('salade').price)) * factor);
    const option = { count, proposedTotal, savings: roundEuros(subtotal * factor - proposedTotal), fits: proposedTotal <= budget };
    candidate = option;
    if (option.fits) return option;
  }
  // Même si le budget est impossible à respecter, présenter la meilleure économie possible.
  return candidate;
}
function BudgetBanner({ budget, total, family }) {
  if (budget === null) return null;
  const remaining = roundEuros(budget - total);
  const used = budget > 0 ? Math.round(total / budget * 100) : 0;
  return <section className={'budget-banner' + (remaining < 0 ? ' budget-over' : '')} aria-live="polite">
    <div className="budget-banner-top"><span>💳 {family ? 'Budget Famille' : 'Mon budget'} : <strong>{MONEY(budget)}</strong></span>
      <span className="budget-balance">{remaining < 0 ? 'Dépassement : ' + MONEY(-remaining) : 'Restant : ' + MONEY(remaining)}</span></div>
    <div className="budget-meter" role="progressbar" aria-label="Budget utilisé" aria-valuenow={Math.min(100, used)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: Math.min(100, used) + '%' }} /></div>
    {family && <small>✓ Remise Famille de 15 % incluse</small>}
  </section>;
}

export function FoodPicture({ value, className = '' }) {
  if (['tacos','wrap'].includes(value)) return <span className={'food-photo empty-photo '+className} aria-hidden="true">{value==='tacos'?'🌯':'🥙'}</span>;
  const visual = BITS[value] || { image: value };
  if (visual.sauce) return <span className={'food-photo sauce-photo ' + className} aria-hidden="true">
    <span className="sauce-bowl"><span className="sauce-surface" style={{ '--sauce-color': visual.sauce }} /></span>
  </span>;
  if (visual.ingredient) return <span className={'food-photo ingredient-illustration ingredient-' + visual.ingredient + ' ' + className} aria-hidden="true">
    <span className="ingredient-piece p1"/><span className="ingredient-piece p2"/><span className="ingredient-piece p3"/>
    {visual.ingredient === 'corn' && <span className="ingredient-piece p4"/>}
  </span>;
  if (visual.drink) return <span className={'food-photo illustrated-drink ' + className} aria-hidden="true">
    <span className="drink-cup" style={{ '--drink-color': visual.drink }}><span className="drink-straw" /></span>
    <span className="drink-garnish">{visual.garnish}</span>
  </span>;
  if (visual.purée) return <span className={'food-photo illustrated-compote ' + className} aria-hidden="true">
    <span className="compote-cup"><span className="compote-top" /></span><span className="compote-apple">🍎</span>
  </span>;
  if (visual.empty) return <span className={'food-photo empty-photo ' + className} aria-hidden="true">∅</span>;
  const fallback = {
    burger: '🍔', salad: '🥗', kids: '🍗', beef: '🥩', chicken: '🍗', plant: '🥬',
    lettuce: '🥬', pickles: '🥒', cheese: '🧀', tomato: '🍅', cucumber: '🥒', corn: '🌽',
    fries: '🍟', potatoes: '🍟', nuggets: '🍗', mini: '🍔', water: '💧', cola: '🥤',
    juice: '🧃', cookie: '🍪', icecream: '🍦', chocolateicecream: '🍫', yogurt: '🥣', fruit: '🍎'
  };
  return <span className={'food-photo ' + className}>
    <span className="photo-fallback" aria-hidden="true">{fallback[visual.image] || '🍽️'}</span>
    <img alt="" loading="lazy" src={PHOTO[visual.image] || PHOTO.burger} onError={event => { event.currentTarget.style.display = 'none'; }} />
  </span>;
}

export function PhotoChoice({ options, selected, onSelect, compact = false }) {
  return <div className={'photo-choice-grid' + (compact ? ' compact-choices' : '')}>
    {options.map(value => <button key={value} type="button" className={'photo-choice' + (selected === value ? ' picked' : '')} onClick={() => onSelect(value)} aria-pressed={selected === value}>
      <FoodPicture value={value} />
      <span className="photo-choice-name">{value}</span>
      <span className="photo-choice-check" aria-hidden="true">{selected === value ? '✓' : ''}</span>
    </button>)}
  </div>;
}

function Section({ title, children, note }) {
  return <section className="custom-box visual-section">
    <div className="custom-title"><h2>{title}</h2></div>
    {note && <p className="visual-note">{note}</p>}
    {children}
  </section>;
}

export default function App() {
  const [page, setPage] = useState('welcome');
  const [items, setItems] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [returnTo, setReturnTo] = useState('catalogue');
  const [filter, setFilter] = useState('all');
  const [family, setFamily] = useState(false);
  const [offerSeen, setOfferSeen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [fixingId, setFixingId] = useState(null);
  const [budget, setBudget] = useState(null);
  const [budgetInput, setBudgetInput] = useState(30);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [familyChecklist,setFamilyChecklist]=useState({});
  const [familySauce,setFamilySauce]=useState('');

  const [compte, setCompte] = useState(null);
  const [express, setExpress] = useState(false);
  const [expressVu, setExpressVu] = useState(false);
  const [expressPropose, setExpressPropose] = useState(false);
  const [raisonHabitude, setRaisonHabitude] = useState(false);
  const [avecPoints, setAvecPoints] = useState(false);
  const detecteur = useRef(nouveauDetecteur());
  const debut = useRef(Date.now());
  const paiementVerrou = useRef(false);
  function signal(type, cible) {
    if (expressVu || express) return;
    detecteur.current = observer(detecteur.current, type, cible, Date.now());
    if (doitProposer(detecteur.current)) setExpressPropose(true);
  }
  function accepterExpress() { setExpress(true); setExpressVu(true); setExpressPropose(false); }
  function refuserExpress() { setExpressVu(true); setExpressPropose(false); }
  function ajouterExpress(menu) {
    setItems(old=>[...old,{...menu,id:nextId,removedIngredients:[...(menu.removedIngredients||[])]}]);
    setNextId(n=>n+1);
  }
  function identifier(c, cmd) {
    debut.current=Date.now();
    setCompte(c);
    if (cmd) { setItems(cmd.menus.map((m,i)=>({...m,id:i+1}))); setNextId(cmd.menus.length+1); setPage('cart'); }
    else setPage('catalogue');
    if (habitue(c.historique)) { setRaisonHabitude(true); setExpressPropose(true); }
  }
  const favori = compte ? suggestions(compte.historique).habituelle : null;
  const active = items.find(item => item.id === editingId);
  const fixing = items.find(item => item.id === fixingId);
  const groupes = groupesFamille(items);
  const adults = groupes.adultes.length;
  const children = groupes.enfants.length;
  const eligible = eligibleFamille(items);
  const familleActive = family && eligible;
  const habitudeFamille = compte && historiqueFamille(compte.historique);
  const commandeFamille = habitudeFamille && derniereFamille(compte.historique);
  const subtotal = items.reduce((sum, item) => sum + itemPrice(item), 0);
  const discount = remiseFamille(items,family,itemPrice);
  const total = Math.round((subtotal - discount) * 100) / 100;
  const pointsUtilises = compte && avecPoints ? Math.min(compte.points, Math.round(total * POINTS_POUR_UN_EURO)) : 0;
  const aPayer = roundEuros(Math.max(0,total-pointsUtilises/POINTS_POUR_UN_EURO));
  function payer() {
    if (paiementVerrou.current || !items.length || issues.length) return;
    paiementVerrou.current = true;
    if (compte) {
      const r = enregistrerCommande(compte,items,total,pointsUtilises,{modeFamille:familleActive,modePresse:express,dureeCommande:Math.round((Date.now()-debut.current)/1000)});
      setCompte(r.compte); effacerCommandeAnticipee(compte.id);
    }
    setPage('done');
  }
  const issues = useMemo(() => items.flatMap(item => missingFields(item).map(field => ({ item, field }))), [items]);
  const allCount = items.reduce((sum, item) => sum + fieldSet(item).length, 0);
  const completed = allCount - issues.length;
  const progress = allCount ? Math.round(completed / allCount * 100) : 100;
  const overBudget = budget !== null && total > budget;
  const alternative = familleActive ? alternativeFamille(items,itemPrice,true,overBudget?budget:null) || (overBudget?findBudgetAlternative(items,budget,true):null) : overBudget ? findBudgetAlternative(items, budget, false) : null;

  useEffect(() => {
    // L'offre n'interrompt jamais la personnalisation ; elle n'apparaît qu'une fois.
    if (eligible && !family && !offerSeen && ['catalogue','cart'].includes(page)) {
      setOfferSeen(true);
      setOfferOpen(true);
    }
  }, [eligible, family, offerSeen, page]);

  function updateItem(id, change) {
    setItems(old => old.map(item => item.id === id ? { ...item, ...change } : item));
  }
  function newMenu(menuId, portion='') {
    signal("menu",menuId+':'+portion);
    const id = nextId;
    setNextId(n => n + 1);
    setItems(old => [...old, {
      id, menuId, aLaCarte: !!PLATS[menuId], size: portion, drink: '', dessert: '', meat: '', protein: '', dish: '', side: '', sauce: '',
      finish: '', finishType: '', removedIngredients: [], extras: []
    }]);
    setEditingId(id);
    setReturnTo('catalogue');
    setPage('custom');
  }
  function editMenu(id) {
    setEditingId(id);
    setReturnTo('cart');
    setPage('custom');
  }
  function finishEditing() {
    signal("fin","terminer-"+editingId);
    setEditingId(null);
    setPage(returnTo);
  }
  function chooseItemField(item, field, value) {
    if (item[field] === value) return;
    signal("option",item.id+":"+field);
    const update = { [field]: value };
    if (field === 'dish' && item.dish !== value) { if (!choices({...item,dish:value},'sauce').includes(item.sauce)) update.sauce = ''; update.removedIngredients = (item.removedIngredients || []).filter(x=>ingredientsFor({...item,dish:value}).includes(x)); }
    updateItem(item.id, update);
  }
  function chooseFinish(item, type, value) {
    if(item.finish === value && item.finishType === type) return;
    signal("option",item.id+":finish");
    updateItem(item.id, { finish: value, finishType: type });
  }
  function toggleIngredient(item, ingredient) {
    signal('ingredient', item.id+':remove:'+ingredient);
    const removed = item.removedIngredients || [];
    updateItem(item.id, {
      removedIngredients: removed.includes(ingredient)
        ? removed.filter(name => name !== ingredient) : [...removed, ingredient]
    });
  }
  function toggleExtra(item, value) {
    signal('ingredient', item.id+':extra:'+value);
    const extras = item.extras || [];
    updateItem(item.id, { extras: extras.includes(value) ? extras.filter(x=>x!==value) : [...extras,value] });
  }
  function openFix(id) {
    setFixingId(id);
    setPage('fix');
  }
  function closeFix() {
    setFixingId(null);
    setPage('check');
  }
  function applySuggestion() {
    if (!alternative) return;
    if(alternative.rows){setItems(alternative.rows);setShowSuggestion(false);return;}
    let changesLeft = alternative.count;
    setItems(previous => previous.map(item => {
      if (item.menuId !== 'burger' || isPlat(item) || changesLeft === 0) return item;
      changesLeft--;
      return { id: item.id, menuId: 'salade', meat: '', protein: '', dish: '', side: '', sauce: '', finish: '', finishType: '', removedIngredients: [] };
    }));
    setShowSuggestion(false);
    setPage('cart');
  }
  function startWithBudget() {
    const amount = Number(budgetInput);
    if (!Number.isFinite(amount) || amount <= 0) return;
    signal("budget","budget-valide");
    setBudget(roundEuros(amount));
    setPage('catalogue');
  }
  function reset() {
    setCompte(null); setExpress(false); setExpressVu(false); setExpressPropose(false); setRaisonHabitude(false); setAvecPoints(false); detecteur.current=nouveauDetecteur(); paiementVerrou.current=false; debut.current=Date.now();
    setPage('welcome'); setItems([]); setNextId(1); setEditingId(null);
    setReturnTo('catalogue'); setFamily(false); setOfferSeen(false); setOfferOpen(false);
    setFamilyChecklist({});setFamilySauce('');setFixingId(null); setFilter('all'); setBudget(null); setBudgetInput(30); setShowSuggestion(false);
  }
  function fieldsView(item, onlyMissing = false) {
    return fieldSet(item).filter(field => !onlyMissing || !item[field]).map(field => {
      if (field === 'finish') return <Section key={field} title="🥤 Boisson ou 🍨 dessert" note="Votre menu comprend une boisson ou un dessert au choix.">
        <div className="finish-options">
          <div><h3>🥤 Boisson</h3><PhotoChoice compact options={drinkChoices(item)} selected={item.finishType === 'drink' ? item.finish : ''} onSelect={value => chooseFinish(item, 'drink', value)}/></div>
          <div><h3>🍨 Dessert</h3><PhotoChoice compact options={dessertChoices(item)} selected={item.finishType === 'dessert' ? item.finish : ''} onSelect={value => chooseFinish(item, 'dessert', value)}/></div>
        </div></Section>;
      if (field === 'sauce' && item.menuId !== 'salade' && !(item.menuId === 'enfant' ? item.dish : item.side)) {
        return <Section key={field} title="🥣 Sauce">
          <p className="custom-info">Choisissez d'abord {item.menuId === 'enfant' ? 'le plat du menu enfant' : 'les frites ou les potatoes'}. « Rien oublier ! » vous rappellera la sauce si elle reste vide.</p>
        </Section>;
      }
      return <Section key={field} title={field === 'meat' ? '🥩 Choix de la viande' : field === 'protein' ? '🍗 Choix de la protéine' : field === 'dish' ? '🧒 Choix du plat' : field === 'side' ? '🍟 Choix de l’accompagnement' : item.menuId === 'salade' ? '🥗 Sauce de la salade' : '🥣 Choix de la sauce'}>
        <PhotoChoice options={choices(item, field)} selected={item[field]} onSelect={value => chooseItemField(item, field, value)}/>
      </Section>;
    });
  }
  function ingredientView(item) {
    const ingredients = ingredientsFor(item);
    if (!ingredients.length) return null;
    return <Section title="🥬 Ingrédients à retirer" note="Tout est inclus par défaut. Touchez une carte pour retirer ou remettre un ingrédient.">
      <div className="photo-choice-grid ingredient-grid">
        {ingredients.map(value => {
          const removed = item.removedIngredients.includes(value);
          return <button key={value} type="button" className={'photo-choice ingredient-choice' + (removed ? ' ingredient-off' : ' picked')} onClick={() => toggleIngredient(item, value)} aria-pressed={!removed}>
            <FoodPicture value={value}/>
            <span className="photo-choice-name">{value}</span>
            <span className="ingredient-choice-state">{removed ? 'Retiré ✕' : '✓ Inclus'}</span>
          </button>;
        })}
      </div>
    </Section>;
  }

  function renderKids(){return (filter==='all'||filter==='child'||['burger','tacos','wrap'].includes(filter)) && <section className={'composition-kids'+(familleActive?' priority':'')}><h2>{familleActive?'Plats pour vos enfants':'Petites portions · Enfant'}</h2><div className="menu-grid photo-menu-grid">{MENUS.filter(m=>['burger','tacos','wrap'].includes(m.id)&&(filter==='all'||filter==='child'||filter===m.category)).map(m=><article key={m.id} className="product-card photo-product"><FoodPicture value={m.image} className="menu-cover"/><div className="product-text"><span className="type-tag">🧒 Enfant · XS</span><h2>Mini {PLATS[m.id].name}</h2><p>Petite portion à personnaliser</p><strong>{MONEY(PLATS[m.id].price-2)}</strong></div><button className="primary mini" onClick={()=>newMenu(m.id,'XS')}>Choisir +</button></article>)}</div></section>;}

  return <div className="app"><div className="kiosk">
    <header className="header"><button className="brand" onClick={reset}>🍔 <span>FastFood</span></button>
      {page !== 'welcome' && page !== 'done' && page !== 'presse' && <div className="header-right">
        {express && <span className="family-label">⚡ Pressé</span>}
        {familleActive && <span className="family-label">👨‍👩‍👧 Mode Famille</span>}
        <button className="cart-icon" onClick={() => setPage('cart')} aria-label="Voir mon panier">🛒 <b>{items.length}</b></button>
      </div>}
    </header>

    {familleActive && ['catalogue','custom','cart','check','fix','payment'].includes(page) && <section className="composition-family" aria-label="Mode famille actif"><div><strong>👨‍👩‍👧 Mode Famille actif</strong><small>−15 % · {adults} adulte(s) · {children} enfant(s){compte?' · Fidélité conservée':''}{express?' · Parcours pressé':''}</small></div><b>−{MONEY(discount)}</b></section>}

    {page === 'welcome' && <main className="welcome">
      <div className="hero-icon">🍔</div><p className="eyebrow">BIENVENUE CHEZ FASTFOOD</p>
      <h1>Une petite faim ?</h1><p>Composez votre repas à votre goût.</p>
      <button className="primary big" onClick={() => {debut.current=Date.now();signal('start','accueil');setPage('budget');}}>Commencer ma commande →</button>
      <button className="presse-entree" onClick={() => setPage('presse')}>⭐ J'ai une carte fidélité</button>
    </main>}

    {page === 'budget' && <main className="content budget-setup">
      <div className="budget-setup-icon">💳</div>
      <h1>Mon budget</h1>
      <p>Quel est votre budget maximum pour cette commande ?</p>
      <div className="budget-slide-picker">
        <label htmlFor="budget-slider">Montant choisi <strong>{MONEY(budgetInput)}</strong></label>
        <input id="budget-slider" type="range" min="5" max="150" step="1" value={budgetInput}
          onChange={event => setBudgetInput(Number(event.target.value))} aria-label="Faire glisser pour définir le budget" />
        <div className="budget-range-labels"><span>5 €</span><span>150 €</span></div>
      </div>
      <button className="primary" onClick={startWithBudget} disabled={!Number.isFinite(Number(budgetInput)) || budgetInput <= 0}>Définir mon budget →</button>
      <button className="secondary" onClick={() => {signal('budget','sans-budget');setBudget(null);setPage('catalogue');}}>Continuer sans budget</button>
    </main>}

    {page === 'presse' && <BornePresse onQuitter={reset} onIdentifie={identifier} />}

    {page === 'catalogue' && <main className="content">
      <div className="page-title"><p className="eyebrow">ÉTAPE 1 · CHOIX DES PRODUITS</p>
        <h1>{express ? "Nos menus express" : "Nos plats"}</h1><p>{express ? "Commandez rapidement." : "Choisissez un plat seul, puis composez votre repas à votre goût."}</p></div>
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      {compte && <p className="notice success">Bonjour {compte.prenom} · ⭐ {compte.points} points</p>}
      {commandeFamille && !eligible && <section className="notice"><strong>Vous commandez parfois en famille</strong><p>Reprendre votre dernière commande familiale ? Votre compte seul ne déclenche pas la remise.</p><button className="secondary" onClick={()=>{setItems(old=>[...old,...commandeFamille.menus.map((m,i)=>({...structuredClone(m),id:nextId+i}))]);setNextId(n=>n+commandeFamille.menus.length);}}>Reprendre cette commande</button></section>}
      {express ? <ExpressMenu famille={familleActive} compte={compte} ajouter={ajouterExpress} quitter={()=>setExpress(false)} personnaliser={newMenu}/> : <>
      {favori && <div className="notice"><strong>Votre menu habituel</strong><p>{decrire(favori.menu)}</p><button className="secondary" onClick={()=>{signal("menu","favori");ajouterExpress(favori.menu);}}>Recommander mon favori</button></div>}
      <div className="tabs" role="group" aria-label="Catégories">
        {[['all','Tous'],['burger','Burger'],['salad','Salade'],['tacos','Tacos'],['wrap','Wrap'],['child','Menu Enfant']].map(([value,label]) =>
          <button key={value} className={filter === value ? 'active' : ''} onClick={() => {if(value!==filter) signal("category","cat-"+value);setFilter(value)}}>{label}</button>)}
      </div>
      {familleActive && renderKids()}
      <section className="menu-grid photo-menu-grid">{MENUS.filter(menu => filter === 'all' || menu.category === filter).map(menu =>
        <article className="product-card photo-product" key={menu.id}>
          <FoodPicture value={menu.image} className="menu-cover"/>
          <div className="product-text"><span className="type-tag">{menu.kind === 'child' ? 'Menu enfant' : 'Plat seul'}</span>
            <h2>{PLATS[menu.id]?.name || menu.name}</h2><p>{PLATS[menu.id] ? "À personnaliser · accompagnement, boisson et dessert en option" : menu.subtitle}</p><strong>{MONEY(PLATS[menu.id]?.price ?? menu.price)}</strong></div>
          <button className="primary mini" onClick={() => newMenu(menu.id)}>Choisir +</button>
        </article>)}</section>{!familleActive && renderKids()}</>}
    </main>}

    {page === 'custom' && active && <main className="content customization">
      <div className="page-title visual-custom-heading"><FoodPicture value={menuOf(active.menuId).image} className="heading-photo"/>
        <div><p className="eyebrow">PERSONNALISATION · ARTICLE N°{items.findIndex(row => row.id === active.id) + 1}</p>
          <h1>{itemName(active)}</h1>
          <p>{isPlat(active)?"Composez votre plat, les compléments sont facultatifs.":"Les choix du menu enfant sont à compléter."}</p></div></div>
      {isPlat(active) ? <PlatCustomize key={active.id} item={active} express={express} choose={chooseItemField} remove={toggleIngredient} extra={toggleExtra} done={finishEditing} quitter={()=>setExpress(false)} signal={signal}/> : express ? <ExpressCustomize item={active} choose={chooseItemField} finish={chooseFinish} remove={toggleIngredient} extra={toggleExtra} done={finishEditing} missing={missingFields(active)} quitter={()=>setExpress(false)}/> : <>
      {fieldsView(active).slice(0, 1)}
      {ingredientView(active)}
      {!!extrasFor(active).length && <Section title="Suppléments gratuits">{extrasFor(active).map(x=><label key={x} style={{display:'block',padding:10}}><input type="checkbox" checked={(active.extras||[]).includes(x)} onChange={()=>toggleExtra(active,x)}/> {x}</label>)}</Section>}
      {fieldsView(active).slice(1)}
      <div className="custom-actions"><button className="primary" onClick={finishEditing}>Terminer →</button></div></>}
    </main>}

    {page === 'family' && <main className="content family-showcase">
      <div className="family-center">
        <div className="family-emblem" aria-hidden="true">👨‍👩‍👧‍👦</div>
        <h1>Mode Famille</h1><p className="family-benefit">Profitez de</p>
        <div className="family-big-discount">−15 %</div><p className="family-on-menus">sur vos menus</p>
        <div className="family-food" aria-hidden="true">🍔 🥗 🍟</div>
        <p className="family-note">Vos menus et vos choix sont conservés.</p>
        {budget !== null && <div className="family-budget-result">
          <strong>Budget : {MONEY(budget)} · Total avec remise : {MONEY(total)}</strong>
          <span>{overBudget ? 'Dépassement restant : ' + MONEY(roundEuros(total-budget)) : 'Il vous reste ' + MONEY(roundEuros(budget-total))}</span>
        </div>}
      </div>
    </main>}

    {page === 'cart' && <main className="content">
      <div className="page-title"><p className="eyebrow">RÉCAPITULATIF</p><h1>Mon panier</h1>
        <p>Chaque plat ou menu conserve ses propres choix.</p></div>
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      {!items.length && <div className="empty"><span>🛒</span><h2>Panier vide</h2>
        <button className="secondary" onClick={() => setPage('catalogue')}>Choisir des plats</button></div>}
      {(familleActive?[['adultes',groupes.adultes],['enfants',groupes.enfants]]:[['',items]]).map(([g,rows])=><section key={g} className={familleActive?'composition-cart-group':''}>{g&&<h2>{g==='adultes'?'🍔 Repas adultes':'🧒 Repas enfants'}</h2>}{rows.map(item => {const index=items.findIndex(i=>i.id===item.id);const menu=menuOf(item.menuId);
        return <article className="cart-row" key={item.id}>
          <FoodPicture value={menu.image} className="cart-photo"/>
          <div className="cart-info"><strong>{itemName(item)} n°{index+1}</strong>
            <small>{decrire(item) || "À personnaliser"}</small>
            {missingFields(item).length>0 && <span className="cart-missing">{missingFields(item).length} choix à compléter</span>}
          </div><div className="cart-manage"><b>{MONEY(itemPrice(item))}</b>
            <button onClick={() => editMenu(item.id)}>Modifier</button>
            <button onClick={() => setItems(old => old.filter(row=>row.id!==item.id))}>Retirer</button>
          </div>
        </article>;})}</section>)}
      {family && !eligible && <div className="notice warning">La remise Famille exige au moins un repas adulte et un repas enfant.</div>}
      {family && eligible && <div className="notice success">✓ Mode Famille actif · −15 % appliqués.</div>}
      {!!items.length && <div className="summary">
        <div><span>Sous-total</span><b>{MONEY(subtotal)}</b></div>
        {family && eligible && <div className="saved"><span>Réduction Famille (15 %)</span><b>−{MONEY(discount)}</b></div>}
        <div className="total"><strong>Total</strong><strong>{MONEY(total)}</strong></div>
      </div>}
      {familleActive && !overBudget && alternative?.rows && !express && <section className="notice"><strong>Une commande plus économique ?</strong><p>Conservez tous les repas en retirant uniquement des compléments facultatifs adultes.</p><button className="secondary" onClick={()=>setShowSuggestion(true)}>Comparer une alternative moins chère</button></section>}
      {overBudget && <section className="budget-warning" role="status">
        <h2>⚠ Budget dépassé de {MONEY(roundEuros(total - budget))}</h2>
        <p>{family && eligible ? 'Même avec les −15 % Famille, votre budget est dépassé.' : 'Votre panier dépasse le budget que vous avez choisi.'}</p>
        <p>Estimation : {items.length} repas ({adults} adulte{adults>1?'s':''}, {children} enfant{children>1?'s':''}) d'après les menus sélectionnés.</p>
        {alternative && <button className="primary" onClick={() => setShowSuggestion(true)}>💡 Voir une proposition moins chère →</button>}
        {!alternative && <p>Aucune alternative automatique disponible pour ce panier. Vous pouvez modifier vos plats et compléments.</p>}
        {alternative && !alternative.fits && <p>La meilleure proposition coûte {MONEY(alternative.proposedTotal)} : elle économise {MONEY(alternative.savings)}, mais dépasse encore votre budget de {MONEY(roundEuros(alternative.proposedTotal - budget))}.</p>}
        <button className="secondary" onClick={() => setPage('catalogue')}>Modifier ma commande</button>
        <small>Vous pouvez aussi continuer votre commande malgré le dépassement.</small>
      </section>}
      <button className="back-link" onClick={() => setPage('catalogue')}>← Ajouter un autre plat</button>
    </main>}

    {showSuggestion && alternative && page === 'cart' && <div className="modal-backdrop">
      <div className="modal budget-suggestion" role="dialog" aria-modal="true" aria-labelledby="suggestion-title">
        <p className="eyebrow">💡 SUGGESTION BUDGET</p>
        <h2 id="suggestion-title">Une commande moins chère</h2>
        {alternative.rows?<><p>Retirer les compléments facultatifs suivants :</p><ul>{alternative.changements.map(c=><li key={c.id+':'+c.field}>{itemName(items.find(i=>i.id===c.id))} : {c.old}</li>)}</ul><p>Vos plats, ingrédients et repas enfants sont conservés.</p></>:<p>Remplacer {alternative.count} Menu Burger{alternative.count>1?'s':''} par {alternative.count} Menu Salade{alternative.count>1?'s':''}.</p>}
        <p>Le même nombre de repas : {items.length}, dont {children} menu{children>1?'s':''} enfant.</p>
        <div className="budget-suggestion-total"><span>Nouveau total {family && eligible ? 'avec −15 %' : ''}</span><strong>{MONEY(alternative.proposedTotal)}</strong></div>
        {budget!==null && (alternative.fits
          ? <p className="budget-positive">✓ Budget respecté : il restera {MONEY(roundEuros(budget - alternative.proposedTotal))}.</p>
          : <p className="budget-still-over">⚠ Cette option coûte moins cher, mais dépasse encore le budget de {MONEY(roundEuros(alternative.proposedTotal - budget))}. Aucun menu ne sera supprimé.</p>)}
        {!alternative.rows&&<p>Les menus remplacés devront être personnalisés à nouveau.</p>}
        <button className="primary" onClick={applySuggestion}>{alternative.fits ? 'Accepter la proposition' : 'Choisir quand même cette économie'}</button>
        <button className="secondary" onClick={() => setShowSuggestion(false)}>Garder ma commande</button>
      </div>
    </div>}

    {page === 'check' && <main className="content smart-check review-page">
      <div className="review-heading"><span className="review-heading-icon">📋</span>
        <div><h1>Rien oublier !</h1><p>On vérifie votre commande et on vous signale ce qu'il manque.</p></div>
      </div>
      <div className="review-progress-label"><strong>{issues.length ? issues.length + ' élément(s) à compléter' : 'Tout est prêt !'}</strong>
        <span>{completed}/{allCount} · {progress} %</span></div>
      <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progression">
        <div className="progress-fill" style={{width:progress+'%'}}/>
      </div>
      <div className="review-menus">{items.map((item,index) => {
        const menu=menuOf(item.menuId);const unfinished=missingFields(item);
        const done = fieldSet(item).filter(field=>Boolean(item[field]));
        return <article key={item.id} className={'review-menu-card'+(unfinished.length?' needs-attention':'')}>
          <div className="review-menu-title"><FoodPicture value={menu.image} className="review-menu-image"/>
            <div><h2>{itemName(item)} <span>({enfant(item)?'Enfant':'Adulte'})</span></h2>
              <p>Menu n°{index+1} {items.filter(row=>row.menuId===item.menuId).length>1 ? ' · exemplaire '+items.slice(0,index+1).filter(row=>row.menuId===item.menuId).length : ''}</p>
            </div></div>
          {unfinished.map(field=><button key={field} className="review-alert" onClick={()=>openFix(item.id)}>
            <span className="review-alert-icon">!</span><span>{alertLabel(field)}</span>
            <span className="review-chevron">›</span></button>)}
          {done.map(field=><div className="review-complete" key={field}>
            <span className="review-complete-icon">✓</span>
            <span>{field==='finish' ? (item.finishType==='dessert'?'Dessert':'Boisson') : LABEL[field]} : {item[field]}</span>
          </div>)}
          {!unfinished.length && <div className="review-menu-good">✓ Ce menu est complet</div>}
        </article>;
      })}</div>
      {familleActive && !express && <section className="composition-kids priority"><h2>Petits détails pour votre famille</h2><p>Pense-bête facultatif, sans effet sur le prix ni la commande en cuisine.</p>{['Serviettes supplémentaires','Pailles pour les boissons','Sauces supplémentaires'].map(v=><label key={v} className="composition-check"><input type="checkbox" checked={!!familyChecklist[v]} onChange={e=>setFamilyChecklist(old=>({...old,[v]:e.target.checked}))}/>{v}</label>)}{familyChecklist['Sauces supplémentaires']&&<label>Quelle sauce ? <select value={familySauce} onChange={e=>setFamilySauce(e.target.value)}><option value="">Choisir</option>{['Ketchup','Mayonnaise','Barbecue'].map(v=><option key={v}>{v}</option>)}</select></label>}</section>}
      {!issues.length && <div className="check-done"><span>🎉</span><h2>Tout est prêt !</h2>
        <p>Les choix de tous vos menus ont été vérifiés.</p></div>}
      <button className="back-link" onClick={()=>setPage('cart')}>← Retour au panier</button>
    </main>}

    {page === 'fix' && fixing && <main className="content fix-page">
      <button className="fix-back" onClick={closeFix} aria-label="Retour au panier intelligent">‹</button>
      <div className="fix-menu-title"><FoodPicture value={menuOf(fixing.menuId).image} className="fix-menu-image"/>
        <div><h1>{itemName(fixing)}</h1>
          <p>Menu n°{items.findIndex(row=>row.id===fixing.id)+1} · Vos choix manquants</p></div></div>
      {isPlat(fixing) ? <PlatCustomize key={fixing.id} item={fixing} express={express} choose={chooseItemField} remove={toggleIngredient} extra={toggleExtra} done={closeFix} quitter={()=>setExpress(false)} signal={signal}/> : express ? <ExpressCustomize item={fixing} choose={chooseItemField} finish={chooseFinish} remove={toggleIngredient} extra={toggleExtra} done={closeFix} missing={missingFields(fixing)} quitter={()=>setExpress(false)}/> : <>
      {missingFields(fixing).map(field=><div key={field} className="fix-item">
        <h2 className="fix-item-title">⚠ {alertLabel(field)}</h2>
        {field==='sauce' && fixing.menuId==='burger' && !fixing.side ?
          <p className="fix-hint">Choisissez d'abord les frites ou les potatoes pour afficher les sauces.</p> :
          field==='sauce' && fixing.menuId==='enfant' && !fixing.dish ?
          <p className="fix-hint">Choisissez d'abord le plat du menu enfant.</p> :
          field==='finish' ? <div className="finish-options">
            <div><h3>🥤 Boisson</h3><PhotoChoice compact options={drinkChoices(fixing)} selected={fixing.finishType==='drink'?fixing.finish:''} onSelect={value=>chooseFinish(fixing,'drink',value)}/></div>
            <div><h3>🍨 Dessert</h3><PhotoChoice compact options={dessertChoices(fixing)} selected={fixing.finishType==='dessert'?fixing.finish:''} onSelect={value=>chooseFinish(fixing,'dessert',value)}/></div>
          </div> : <PhotoChoice options={choices(fixing,field)} selected={fixing[field]} onSelect={value=>chooseItemField(fixing,field,value)}/>}
      </div>)}
      {!missingFields(fixing).length && <div className="check-done"><span>✅</span><h2>Ce menu est complet !</h2></div>}
      <div className="fix-bottom"><button className="primary" onClick={closeFix}>Terminer ✓</button></div></>}
    </main>}

    {page === 'payment' && <main className="content payment"><p className="eyebrow">PAIEMENT</p>
      <h1>Règlement</h1><button className="payment-choice" onClick={()=>setAvecPoints(false)} aria-pressed={!avecPoints}>💳 Carte bancaire ou sans contact {!avecPoints && '✓'}</button>
      {compte && <button className="payment-choice" onClick={()=>setAvecPoints(true)} aria-pressed={avecPoints}>⭐ Utiliser mes points ({compte.points}) {avecPoints && '✓'}</button>}
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      {overBudget && <div className="budget-payment-alert">
        <p>⚠ Votre budget est dépassé de {MONEY(roundEuros(total - budget))}.</p>
        <button className="primary" onClick={() => setPage('cart')}>💡 Voir les solutions pour payer moins →</button>
        <small>Vous pouvez aussi continuer au paiement.</small>
      </div>}
      <div className="summary">{pointsUtilises>0 && <div><span>Points utilisés</span><b>−{MONEY(pointsUtilises/POINTS_POUR_UN_EURO)}</b></div>}<div className="total"><strong>À régler</strong><strong>{MONEY(aPayer)}</strong></div></div>
    </main>}
    {page === 'done' && <main className="done"><div className="done-icon">✓</div><h1>Commande validée !</h1>
      <p>Merci, bon appétit !</p>{compte && <p>Nouveau solde : {compte.points} points</p>}<div className="confirmation">Commande n° F128<br/><strong>En préparation</strong></div>
      <button className="primary" onClick={reset}>Nouvelle commande</button></main>}

    {!['welcome','done','custom','fix','presse'].includes(page) && <footer className="footer">
      <div><span>Total de la commande</span><strong>{MONEY(page==='payment'?aPayer:total)}</strong></div>
      {page==='catalogue' && <button className="primary" disabled={!items.length} onClick={()=>setPage('cart')}>Mon panier →</button>}
      {page==='family' && <button className="primary" onClick={()=>setPage('check')}>Rien oublier ! →</button>}
      {page==='cart' && <button className="primary" disabled={!items.length} onClick={()=>setPage((familleActive&&!express)||issues.length?'check':'payment')}>{(familleActive&&!express)||issues.length?'Rien oublier ! →':'Passer au paiement →'}</button>}
      {page==='check' && <button className="primary" disabled={issues.length>0} onClick={()=>setPage('payment')}>{issues.length?'Compléter les menus':'Payer ma commande →'}</button>}
      {page==='payment' && <button className="primary" disabled={!items.length||issues.length>0} onClick={payer}>Confirmer et payer →</button>}
    </footer>}

    {expressPropose && !expressVu && !offerOpen && !showSuggestion && !(eligible && !family && !offerSeen && ['catalogue','cart'].includes(page)) && ['catalogue','custom','fix','cart'].includes(page) && <ExpressPopup compte={compte} habituel={raisonHabitude} onAccept={accepterExpress} onRefuse={refuserExpress}/>}
    {offerOpen && !family && <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="family-heading">
      <div className="modal-icon">👨‍👩‍👧</div><p className="eyebrow">UNE OFFRE POUR VOUS</p><h2 id="family-heading">Vous commandez en famille ?</h2>
      <p>Votre panier contient un repas adulte et un repas enfant. Profitez de −15 % sur vos repas.</p>
      <div className="modal-deals family-single-offer"><div><strong>−15 %</strong><span>sur votre panier éligible</span></div></div>
      <p className="modal-note">L'offre est facultative. Vos choix restent enregistrés.</p>
      <button className="primary" onClick={()=>{setFamily(true);setOfferOpen(false);setFilter('all');}}>Activer le mode Famille →</button>
      <button className="secondary" onClick={()=>setOfferOpen(false)}>Non merci, continuer normalement</button>
    </div></div>}
  </div></div>;
}
