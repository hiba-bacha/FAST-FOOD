import { useEffect, useMemo, useState } from 'react';
import './styles.css';

// Menus fictifs : trois catégories, et des choix propres à chacune.
const MENUS = [
  { id: 'burger', name: 'Menu Burger', kind: 'adult', category: 'burger', price: 9.90, subtitle: 'Burger personnalisé, accompagnement et boisson ou dessert', image: 'burger' },
  { id: 'salade', name: 'Menu Salade', kind: 'adult', category: 'salad', price: 9.50, subtitle: 'Salade fraîche, sauce et boisson ou dessert', image: 'salad' },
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
const MENU_DEFAULTS = { burger: ['Salade', 'Cornichons', 'Fromage'], salade: ['Salade', 'Tomates', 'Concombre', 'Maïs'] };
const MONEY = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const menuOf = id => MENUS.find(menu => menu.id === id);
const choices = (item, field) => {
  if (field === 'meat') return ['Bœuf', 'Poulet'];
  if (field === 'protein') return ['Poulet', 'Bœuf', 'Sans protéine'];
  if (field === 'dish') return ['Mini-burger', 'Nuggets'];
  if (field === 'side') return item.menuId === 'enfant' ? ['Petites frites', 'Potatoes rustiques'] : ['Frites classiques', 'Potatoes rustiques'];
  if (field === 'sauce') {
    if (item.menuId === 'salade') return ['Vinaigrette', 'César', 'Sans sauce'];
    return item.menuId === 'enfant' && item.dish === 'Nuggets' ? ['Barbecue', 'Ketchup', 'Sans sauce'] : ['Ketchup', 'Mayonnaise', 'Barbecue', 'Sans sauce'];
  }
  return [];
};
const drinkChoices = item => item.menuId === 'enfant' ? ['Eau', 'Jus de pomme', "Jus d'orange"] : ['Eau', 'Coca-Cola', 'Ice Tea'];
const dessertChoices = item => item.menuId === 'enfant' ? ['Mini glace', 'Compote', 'Yaourt'] : ['Cookie', 'Glace vanille', 'Fruit'];
const fieldSet = item => item.menuId === 'salade' ? ['protein', 'sauce', 'finish'] : item.menuId === 'enfant' ? ['dish', 'side', 'sauce', 'finish'] : ['meat', 'side', 'sauce', 'finish'];
const missingFields = item => fieldSet(item).filter(field => !item[field]);
const LABEL = {
  meat: 'Viande', protein: 'Protéine', dish: 'Plat du menu enfant',
  side: 'Accompagnement', sauce: 'Sauce', finish: 'Boisson ou dessert'
};
const alertLabel = field => field === 'finish' ? 'Boisson ou dessert manquant' : LABEL[field] + (field === 'protein' ? ' non choisie' : field === 'side' ? ' manquant' : field === 'meat' ? ' non choisie' : field === 'dish' ? ' non choisi' : ' manquante');
const roundEuros = value => Math.round(value * 100) / 100;
// Une alternative conserve le nombre de repas et les menus enfant.
function findBudgetAlternative(items, budget, familyActive) {
  // On conserve les repas : seuls les Burgers peuvent devenir des Salades.
  const burgers = items.filter(item => item.menuId === 'burger').length;
  if (!burgers) return null;
  const factor = familyActive ? 0.85 : 1;
  const subtotal = items.reduce((sum, item) => sum + menuOf(item.menuId).price, 0);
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
function menuCounts(items, replacements = 0) {
  let left = replacements;
  const counts = {};
  items.forEach(item => {
    const menuId = item.menuId === 'burger' && left > 0 ? (left--, 'salade') : item.menuId;
    counts[menuId] = (counts[menuId] || 0) + 1;
  });
  return MENUS.filter(menu => counts[menu.id]).map(menu => ({
    ...menu, quantity: counts[menu.id], lineTotal: roundEuros(menu.price * counts[menu.id])
  }));
}
function MiniCart({ title, rows, familyDiscount, finalTotal, editable = false, onChangeQty }) {
  return <section className="budget-mini-cart">
    <h3>{title}</h3>
    {rows.filter(menu => menu.quantity > 0).map(menu => <div className="budget-mini-row" key={menu.id}>
      <FoodPicture value={menu.image} className="budget-mini-photo"/>
      <div className="budget-mini-info"><strong>{menu.quantity} × {menu.name}</strong><small>{MONEY(menu.price)} / menu</small></div>
      {editable && <div className="budget-mini-qty" aria-label={'Quantité ' + menu.name}>
        <button type="button" aria-label={'Retirer un ' + menu.name} onClick={() => onChangeQty(menu.id, -1)}>−</button>
        <span>{menu.quantity}</span>
        <button type="button" aria-label={'Ajouter un ' + menu.name} onClick={() => onChangeQty(menu.id, 1)}>+</button>
      </div>}
      <b>{MONEY(menu.lineTotal)}</b>
    </div>)}
    {familyDiscount > 0 && <div className="budget-mini-discount"><span>Remise Famille (−15 %)</span><strong>−{MONEY(familyDiscount)}</strong></div>}
    <div className="budget-mini-total"><strong>Total</strong><strong>{MONEY(finalTotal)}</strong></div>
  </section>;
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

function FoodPicture({ value, className = '' }) {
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

function PhotoChoice({ options, selected, onSelect, compact = false }) {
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
  const [proposalQty, setProposalQty] = useState(null);

  const active = items.find(item => item.id === editingId);
  const fixing = items.find(item => item.id === fixingId);
  const adults = items.filter(item => menuOf(item.menuId).kind === 'adult').length;
  const children = items.filter(item => menuOf(item.menuId).kind === 'child').length;
  const eligible = adults >= 1 && children >= 1;
  const subtotal = items.reduce((sum, item) => sum + menuOf(item.menuId).price, 0);
  const discount = family && eligible ? Math.round(subtotal * 0.15 * 100) / 100 : 0;
  const total = Math.round((subtotal - discount) * 100) / 100;
  const issues = useMemo(() => items.flatMap(item => missingFields(item).map(field => ({ item, field }))), [items]);
  const allCount = items.reduce((sum, item) => sum + fieldSet(item).length, 0);
  const completed = allCount - issues.length;
  const progress = allCount ? Math.round(completed / allCount * 100) : 100;
  const overBudget = budget !== null && total > budget;
  const alternative = overBudget ? findBudgetAlternative(items, budget, family && eligible) : null;
  const proposalRows = proposalQty ? MENUS.map(menu => ({
    ...menu, quantity: proposalQty[menu.id] ?? 0, lineTotal: roundEuros((proposalQty[menu.id] ?? 0) * menu.price)
  })) : [];
  const proposalSubtotal = roundEuros(proposalRows.reduce((sum, menu) => sum + menu.lineTotal, 0));
  const proposalHasAdults = proposalRows.some(menu => menu.kind === 'adult' && menu.quantity > 0);
  const proposalHasChildren = proposalRows.some(menu => menu.kind === 'child' && menu.quantity > 0);
  const proposalDiscount = family && proposalHasAdults && proposalHasChildren ? roundEuros(proposalSubtotal * 0.15) : 0;
  const proposalTotal = roundEuros(proposalSubtotal - proposalDiscount);
  const proposalCount = proposalRows.reduce((sum, menu) => sum + menu.quantity, 0);

  useEffect(() => {
    // L'offre n'interrompt jamais la personnalisation ; elle n'apparaît qu'une fois.
    if (eligible && !family && !offerSeen && page === 'catalogue') {
      setOfferSeen(true);
      setOfferOpen(true);
    }
  }, [eligible, family, offerSeen, page]);

  function updateItem(id, change) {
    setItems(old => old.map(item => item.id === id ? { ...item, ...change } : item));
  }
  function newMenu(menuId) {
    const id = nextId;
    setNextId(n => n + 1);
    setItems(old => [...old, {
      id, menuId, meat: '', protein: '', dish: '', side: '', sauce: '',
      finish: '', finishType: '', removedIngredients: []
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
    setEditingId(null);
    setPage(returnTo);
  }
  function chooseItemField(item, field, value) {
    const update = { [field]: value };
    if (field === 'side' || field === 'dish') update.sauce = '';
    updateItem(item.id, update);
  }
  function chooseFinish(item, type, value) {
    updateItem(item.id, { finish: value, finishType: type });
  }
  function toggleIngredient(item, ingredient) {
    const removed = item.removedIngredients || [];
    updateItem(item.id, {
      removedIngredients: removed.includes(ingredient)
        ? removed.filter(name => name !== ingredient) : [...removed, ingredient]
    });
  }
  function openFix(id) {
    setFixingId(id);
    setPage('fix');
  }
  function closeFix() {
    setFixingId(null);
    setPage('check');
  }
  function blankMenu(id, menuId) {
    return { id, menuId, meat: '', protein: '', dish: '', side: '', sauce: '',
      finish: '', finishType: '', removedIngredients: [] };
  }
  function changeCartQty(menuId, delta, idToRemove) {
    if (delta < 0) {
      setItems(previous => previous.filter(item => item.id !== idToRemove));
    } else {
      const id = nextId;
      setNextId(id + 1);
      setItems(previous => [...previous, blankMenu(id, menuId)]);
    }
  }
  function openSuggestion() {
    if (!alternative) return;
    const counts = Object.fromEntries(MENUS.map(menu => [menu.id, menuCounts(items, alternative.count).find(row => row.id === menu.id)?.quantity ?? 0]));
    setProposalQty(counts);
    setShowSuggestion(true);
  }
  function changeProposalQty(menuId, delta) {
    setProposalQty(previous => ({
      ...previous, [menuId]: Math.max(0, (previous[menuId] || 0) + delta)
    }));
  }
  function applySuggestion() {
    if (!proposalQty || proposalCount === 0) return;
    // On remplace entièrement la commande par les quantités affichées dans la proposition.
    // Les menus inchangés récupèrent leur personnalisation ; les nouveaux sont vierges.
    const nextItems = [];
    let newId = nextId;
    for (const menu of MENUS) {
      const count = proposalQty[menu.id] || 0;
      const reusable = items.filter(item => item.menuId === menu.id);
      for (let i = 0; i < count; i++) {
        nextItems.push(i < reusable.length ? reusable[i] : blankMenu(newId++, menu.id));
      }
    }
    setNextId(newId);
    setItems(nextItems);
    setProposalQty(null);
    setShowSuggestion(false);
    setPage('cart');
  }
  function startWithBudget() {
    const amount = Number(budgetInput);
    if (!Number.isFinite(amount) || amount <= 0) return;
    setBudget(roundEuros(amount));
    setPage('catalogue');
  }
  function reset() {
    setPage('welcome'); setItems([]); setNextId(1); setEditingId(null);
    setReturnTo('catalogue'); setFamily(false); setOfferSeen(false); setOfferOpen(false);
    setFixingId(null); setFilter('all'); setBudget(null); setBudgetInput(30); setShowSuggestion(false); setProposalQty(null);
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
    const ingredients = MENU_DEFAULTS[item.menuId] || (item.menuId === 'enfant' && item.dish === 'Mini-burger' ? MENU_DEFAULTS.burger : []);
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

  return <div className="app"><div className="kiosk">
    <header className="header"><button className="brand" onClick={reset}>🍔 <span>FastFood</span></button>
      {page !== 'welcome' && page !== 'done' && <div className="header-right">
        {family && <span className="family-label">👨‍👩‍👧 Mode Famille</span>}
        <button className="cart-icon" onClick={() => setPage('cart')} aria-label="Voir mon panier">🛒 <b>{items.length}</b></button>
      </div>}
    </header>

    {page === 'welcome' && <main className="welcome">
      <div className="hero-icon">🍔</div><p className="eyebrow">BIENVENUE CHEZ FASTFOOD</p>
      <h1>Une petite faim ?</h1><p>Composez votre repas à votre goût.</p>
      <button className="primary big" onClick={() => setPage('budget')}>Commencer ma commande →</button>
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
      <button className="secondary" onClick={() => {setBudget(null);setPage('catalogue');}}>Continuer sans budget</button>
    </main>}

    {page === 'catalogue' && <main className="content">
      <div className="page-title"><p className="eyebrow">ÉTAPE 1 · CHOIX DES PRODUITS</p>
        <h1>Nos menus</h1><p>Choisissez Burger, Salade ou Menu Enfant.</p></div>
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      <div className="tabs" role="group" aria-label="Catégories">
        {[['all','Tous'],['burger','Burger'],['salad','Salade'],['child','Menu Enfant']].map(([value,label]) =>
          <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{label}</button>)}
      </div>
      <section className="menu-grid photo-menu-grid">{MENUS.filter(menu => filter === 'all' || menu.category === filter).map(menu => {
        const units = items.filter(item => item.menuId === menu.id);
        return <article className="product-card photo-product" key={menu.id}>
          <FoodPicture value={menu.image} className="menu-cover"/>
          <div className="product-text"><span className="type-tag">{menu.kind === 'child' ? 'Menu enfant' : 'Menu adulte'}</span>
            <h2>{menu.name}</h2><p>{menu.subtitle}</p><strong>{MONEY(menu.price)}</strong></div>
          <div className="catalogue-quantity">
            <button type="button" aria-label={'Retirer un ' + menu.name} disabled={!units.length}
              onClick={() => changeCartQty(menu.id, -1, units[units.length - 1]?.id)}>−</button>
            <span aria-live="polite">{units.length}</span>
            <button type="button" aria-label={'Ajouter un ' + menu.name} onClick={() => changeCartQty(menu.id, 1)}>+</button>
          </div>
          {units.length > 0 && <button className="secondary catalogue-personalize" onClick={() => {
            const toEdit = units.find(unit => missingFields(unit).length > 0) || units[0];
            setEditingId(toEdit.id); setReturnTo('catalogue'); setPage('custom');
          }}>Personnaliser →</button>}
        </article>;
      })}</section>
    </main>}

    {page === 'custom' && active && <main className="content customization">
      <div className="page-title visual-custom-heading"><FoodPicture value={menuOf(active.menuId).image} className="heading-photo"/>
        <div><p className="eyebrow">PERSONNALISATION · MENU N°{items.findIndex(row => row.id === active.id) + 1}</p>
          <h1>{menuOf(active.menuId).name}</h1>
          <p>Laissez un choix vide si vous le souhaitez : « Rien oublier ! » vous le rappellera.</p></div></div>
      {fieldsView(active).slice(0, active.menuId === 'salade' ? 1 : 1)}
      {ingredientView(active)}
      {fieldsView(active).slice(1)}
      <div className="custom-actions"><button className="primary" onClick={finishEditing}>Terminer →</button></div>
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
        <p>Chaque menu conserve ses propres choix.</p></div>
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      {!items.length && <div className="empty"><span>🛒</span><h2>Panier vide</h2>
        <button className="secondary" onClick={() => setPage('catalogue')}>Choisir des menus</button></div>}
      {MENUS.map(menu => {
        const units = items.filter(item => item.menuId === menu.id);
        if (!units.length) return null;
        return <article className="cart-row cart-group" key={menu.id}>
          <FoodPicture value={menu.image} className="cart-photo"/>
          <div className="cart-info">
            <strong>{menu.name}</strong>
            <small>{MONEY(menu.price)} / menu</small>
            <div className="cart-unit-list">{units.map((item,index) =>
              <div className="cart-unit" key={item.id}>
                <span>Menu n°{index+1} {missingFields(item).length ? '· ' + missingFields(item).length + ' choix à compléter' : '· complet'}</span>
                <button onClick={() => editMenu(item.id)}>Personnaliser</button>
              </div>)}</div>
          </div>
          <div className="cart-manage">
            <b>{MONEY(roundEuros(menu.price * units.length))}</b>
            <div className="cart-quantity">
              <button onClick={() => changeCartQty(menu.id,-1,units[units.length-1].id)} aria-label={'Retirer un ' + menu.name}>−</button>
              <span>{units.length}</span>
              <button onClick={() => changeCartQty(menu.id,1)} aria-label={'Ajouter un ' + menu.name}>+</button>
            </div>
          </div>
        </article>;
      })}
      {family && !eligible && <div className="notice warning">La remise Famille exige au moins un menu adulte et un menu enfant.</div>}
      {family && eligible && <div className="notice success">✓ Mode Famille actif · −15 % appliqués.</div>}
      {!!items.length && <div className="summary">
        <div><span>Sous-total</span><b>{MONEY(subtotal)}</b></div>
        {family && eligible && <div className="saved"><span>Réduction Famille (15 %)</span><b>−{MONEY(discount)}</b></div>}
        <div className="total"><strong>Total</strong><strong>{MONEY(total)}</strong></div>
      </div>}
      {overBudget && <section className="budget-warning" role="status">
        <h2>⚠ Budget dépassé de {MONEY(roundEuros(total - budget))}</h2>
        <p>{family && eligible ? 'Même avec les −15 % Famille, votre budget est dépassé.' : 'Votre panier dépasse le budget que vous avez choisi.'}</p>
        <p>Estimation : {items.length} repas ({adults} adulte{adults>1?'s':''}, {children} enfant{children>1?'s':''}) d'après les menus sélectionnés.</p>
        {alternative && <button className="primary" onClick={openSuggestion}>💡 Voir une proposition moins chère →</button>}
        {!alternative && <p>Les menus sélectionnés sont déjà les moins chers disponibles pour ces catégories.</p>}
        {alternative && !alternative.fits && <p>La meilleure proposition coûte {MONEY(alternative.proposedTotal)} : elle économise {MONEY(alternative.savings)}, mais dépasse encore votre budget de {MONEY(roundEuros(alternative.proposedTotal - budget))}.</p>}
        <button className="secondary" onClick={() => setPage('catalogue')}>Modifier ma commande</button>
        <small>Vous pouvez aussi continuer votre commande malgré le dépassement.</small>
      </section>}
      <button className="back-link" onClick={() => setPage('catalogue')}>← Ajouter un autre menu</button>
    </main>}

    {showSuggestion && proposalQty && page === 'cart' && <div className="modal-backdrop">
      <div className="modal budget-suggestion" role="dialog" aria-modal="true" aria-labelledby="suggestion-title">
        <p className="eyebrow">💡 SUGGESTION BUDGET</p>
        <h2 id="suggestion-title">Choisissez votre nouvelle commande</h2>
        <div className="budget-cart-comparison">
          <MiniCart title="Commande actuelle" rows={menuCounts(items)} familyDiscount={discount} finalTotal={total}/>
          <MiniCart title="Nouvelle commande" rows={proposalRows} familyDiscount={proposalDiscount}
            finalTotal={proposalTotal} editable onChangeQty={changeProposalQty}/>
        </div>
        <p className="budget-proposal-help">Utilisez + / − pour choisir la quantité de chaque menu.</p>
        {proposalCount === 0 ? <p className="budget-still-over">Choisissez au moins un menu.</p>
          : budget !== null && proposalTotal <= budget
            ? <p className="budget-positive">✓ Budget respecté : il reste {MONEY(roundEuros(budget - proposalTotal))}.</p>
            : <p className="budget-still-over">⚠ Dépassement restant : {MONEY(roundEuros(proposalTotal - budget))}.</p>}
        {proposalCount > 0 && proposalTotal < total && <p className="budget-positive">Économie : {MONEY(roundEuros(total - proposalTotal))}.</p>}
        <p className="budget-suggestion-note">Les nouveaux menus seront à personnaliser dans le panier.</p>
        <button className="primary" disabled={proposalCount === 0} onClick={applySuggestion}>Choisir cette commande</button>
        <button className="secondary" onClick={() => {setShowSuggestion(false);setProposalQty(null);}}>Garder ma commande</button>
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
            <div><h2>{menu.name} <span>({menu.kind==='child'?'Enfant':'Adulte'})</span></h2>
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
      {!issues.length && <div className="check-done"><span>🎉</span><h2>Tout est prêt !</h2>
        <p>Les choix de tous vos menus ont été vérifiés.</p></div>}
      {issues.length > 0 && <p className="check-optional-note">Vous pouvez compléter vos choix ou continuer au paiement.</p>}
      <button className="back-link" onClick={()=>setPage('cart')}>← Retour au panier</button>
    </main>}

    {page === 'fix' && fixing && <main className="content fix-page">
      <button className="fix-back" onClick={closeFix} aria-label="Retour au panier intelligent">‹</button>
      <div className="fix-menu-title"><FoodPicture value={menuOf(fixing.menuId).image} className="fix-menu-image"/>
        <div><h1>{menuOf(fixing.menuId).name}</h1>
          <p>Menu n°{items.findIndex(row=>row.id===fixing.id)+1} · Vos choix manquants</p></div></div>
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
      <div className="fix-bottom"><button className="primary" onClick={closeFix}>Terminer ✓</button></div>
    </main>}

    {page === 'payment' && <main className="content payment"><p className="eyebrow">PAIEMENT</p>
      <h1>Règlement</h1><div className="payment-choice">💳 <span>Carte bancaire ou sans contact</span><span className="check">✓</span></div>
      <BudgetBanner budget={budget} total={total} family={family && eligible} />
      {overBudget && <div className="budget-payment-alert">
        <p>⚠ Votre budget est dépassé de {MONEY(roundEuros(total - budget))}.</p>
        <button className="primary" onClick={() => setPage('cart')}>💡 Voir les solutions pour payer moins →</button>
        <small>Vous pouvez aussi continuer au paiement.</small>
      </div>}
      <div className="summary"><div className="total"><strong>À régler</strong><strong>{MONEY(total)}</strong></div></div>
      <p className="fineprint">Prototype étudiant : aucun paiement réel n'est effectué.</p>
    </main>}
    {page === 'done' && <main className="done"><div className="done-icon">✓</div><h1>Commande validée !</h1>
      <p>Merci, bon appétit !</p><div className="confirmation">Commande n° F128<br/><strong>En préparation</strong></div>
      <button className="primary" onClick={reset}>Nouvelle commande</button></main>}

    {!['welcome','done','custom','fix'].includes(page) && <footer className="footer">
      <div><span>Total de la commande</span><strong>{MONEY(total)}</strong></div>
      {page==='catalogue' && <button className="primary" disabled={!items.length} onClick={()=>setPage('cart')}>Mon panier →</button>}
      {page==='family' && <button className="primary" onClick={()=>setPage('check')}>Rien oublier ! →</button>}
      {page==='cart' && <button className="primary" disabled={!items.length} onClick={()=>setPage(family?'check':'payment')}>{family?'Rien oublier ! →':'Passer au paiement →'}</button>}
      {page==='check' && <button className="primary" onClick={()=>setPage('payment')}>Payer ma commande →</button>}
      {page==='payment' && <button className="primary" onClick={()=>setPage('done')}>Confirmer (simulation) →</button>}
    </footer>}

    {offerOpen && !family && <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="family-heading">
      <div className="modal-icon">👨‍👩‍👧</div><p className="eyebrow">UNE OFFRE POUR VOUS</p><h2 id="family-heading">Vous commandez en famille ?</h2>
      <p>Votre panier contient un menu adulte et un menu enfant. Profitez de −15 % sur vos menus.</p>
      <div className="modal-deals family-single-offer"><div><strong>−15 %</strong><span>sur vos menus éligibles</span></div></div>
      <p className="modal-note">L'offre est facultative. Vos choix restent enregistrés.</p>
      <button className="primary" onClick={()=>{setFamily(true);setOfferOpen(false);setPage('family');}}>Activer le mode Famille →</button>
      <button className="secondary" onClick={()=>setOfferOpen(false)}>Non merci, continuer normalement</button>
    </div></div>}
  </div></div>;
}
