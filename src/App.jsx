import { useEffect, useMemo, useState } from 'react';
import './styles.css';

const MENUS = [
  { id: 'classic', name: 'Menu Classic', category: 'adult', price: 9.9, emoji: '🍔', description: 'Burger, accompagnement et boisson ou dessert', color: '#ffe6d2' },
  { id: 'chicken', name: 'Menu Chicken', category: 'adult', price: 10.9, emoji: '🍗', description: 'Burger ou poulet, accompagnement et boisson ou dessert', color: '#f9edc9' },
  { id: 'veggie', name: 'Menu Veggie', category: 'adult', price: 9.5, emoji: '🥬', description: 'Burger végétal, accompagnement et boisson ou dessert', color: '#e8f4dc' },
  { id: 'kid-burger', name: 'Menu Enfant Burger', category: 'child', price: 5.9, emoji: '🧒', description: 'Petit burger, accompagnement et boisson ou dessert', color: '#ffe1e6' },
  { id: 'kid-nuggets', name: 'Menu Enfant Nuggets', category: 'child', price: 5.9, emoji: '🍗', description: 'Nuggets, accompagnement et boisson ou dessert', color: '#f1e8fb' },
];

const DEFAULT_INGREDIENTS = ['Salade', 'Cornichons', 'Fromage'];
const MONEY = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const menuOf = id => MENUS.find(menu => menu.id === id);
const isNuggets = menu => menu.id === 'kid-nuggets';
const meatOptions = menu => menu.id === 'veggie' ? ['Steak végétal', 'Poulet', 'Bœuf'] : ['Bœuf', 'Poulet'];
const sides = menu => menu.category === 'child' ? ['Petites frites', 'Potatoes rustiques'] : ['Frites classiques', 'Potatoes rustiques'];
const drinks = menu => menu.category === 'child' ? ['Eau', 'Jus de pomme', "Jus d'orange"] : ['Eau', 'Coca-Cola', 'Ice Tea'];
const desserts = menu => menu.category === 'child' ? ['Mini glace', 'Compote', 'Yaourt'] : ['Cookie', 'Glace vanille', 'Glace chocolat'];
const sauces = (menu, side) => isNuggets(menu) ? ['Barbecue (nuggets)', 'Ketchup (nuggets)', 'Sans sauce'] : /rustiques/i.test(side || '') ? ['Sauce crémeuse (potatoes)', 'Barbecue (potatoes)', 'Sans sauce'] : ['Ketchup (frites)', 'Mayonnaise (frites)', 'Sans sauce'];
const missingFields = item => {
  const menu = menuOf(item.menuId);
  return [
    ...(!isNuggets(menu) && !item.meat ? ['meat'] : []),
    ...(!item.side ? ['side'] : []),
    ...(!item.sauce ? ['sauce'] : []),
    ...(!item.finish ? ['finish'] : []),
  ];
};
const FIELD = {
  meat: { emoji: '🍔', name: 'La viande du burger', detail: 'La viande de ce burger n’a pas été choisie.' },
  side: { emoji: '🍟', name: 'Les frites ou potatoes', detail: 'Vous avez passé le choix de l’accompagnement.' },
  sauce: { emoji: '🥫', name: 'La sauce', detail: 'Il manque le choix de la sauce adaptée à ce menu.' },
  finish: { emoji: '🥤', name: 'La boisson ou le dessert', detail: 'Vous avez passé le choix de la boisson ou du dessert.' }
};

function ChoiceButtons({ options, selected, onSelect }) {
  return <div className="custom-options">{options.map(option => (
    <button className={selected === option ? 'selected' : ''} key={option} onClick={() => onSelect(option)}>
      {option}{selected === option ? ' ✓' : ''}
    </button>
  ))}</div>;
}

export default function App() {
  const [page, setPage] = useState('welcome');
  const [items, setItems] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [family, setFamily] = useState(false);
  const [offerSeen, setOfferSeen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [fixingId, setFixingId] = useState(null);
  const [fixingFocus, setFixingFocus] = useState(null);

  const active = items.find(item => item.id === editingId);
  const activeMenu = active && menuOf(active.menuId);
  const fixing = items.find(item => item.id === fixingId);
  const fixingMenu = fixing && menuOf(fixing.menuId);
  const adults = items.filter(item => menuOf(item.menuId).category === 'adult').length;
  const kids = items.filter(item => menuOf(item.menuId).category === 'child').length;
  const eligible = adults > 0 && kids > 0;
  const subtotal = items.reduce((sum, item) => sum + menuOf(item.menuId).price, 0);
  const discount = family && eligible ? Math.round(subtotal * 15) / 100 : 0;
  const total = Math.round((subtotal - discount) * 100) / 100;

  const issues = useMemo(() => items.flatMap(item => missingFields(item).map(field => ({ item, field }))), [items]);
  const allCount = items.reduce((total, item) => total + (isNuggets(menuOf(item.menuId)) ? 3 : 4), 0);
  const completed = allCount - issues.length;
  const progress = allCount ? Math.round(completed / allCount * 100) : 100;

  // Pas d'interruption au milieu de la personnalisation : l'offre apparaît à la fin.
  useEffect(() => {
    if (eligible && !family && !offerSeen && page === 'catalogue') {
      setOfferSeen(true);
      setOfferOpen(true);
    }
  }, [eligible, family, offerSeen, page]);

  function updateItem(id, change) {
    setItems(previous => previous.map(item => item.id === id ? { ...item, ...change } : item));
  }
  function addMenu(menuId) {
    const id = nextId;
    setNextId(n => n + 1);
    setItems(previous => [...previous, {
      id, menuId, meat: '', removedIngredients: [], side: '', sauce: '', finish: '', finishType: ''
    }]);
    setEditingId(id);
    setPage('custom');
  }
  function editMenu(id, returnPage = 'cart') {
    setEditingId(id);
    setPage('custom');
    setReturnTo(returnPage);
  }
  const [returnTo, setReturnTo] = useState('catalogue');
  function openMenu(menuId) {
    setReturnTo('catalogue');
    addMenu(menuId);
  }
  function finishEditing() {
    setEditingId(null);
    setPage(returnTo);
  }
  function selectSide(value) {
    updateItem(active.id, { side: value, sauce: '' });
  }
  function selectFinish(type, value) {
    updateItem(active.id, { finish: value, finishType: type });
  }
  function toggleIngredient(name) {
    const removed = active.removedIngredients || [];
    updateItem(active.id, { removedIngredients: removed.includes(name)
      ? removed.filter(ingredient => ingredient !== name)
      : [...removed, name] });
  }
  function removeMenu(id) {
    setItems(previous => previous.filter(item => item.id !== id));
  }
  function goToCheck() {
    setFixingId(null);
    setPage('check');
  }
  function openFix(itemId, field) {
    setFixingId(itemId);
    setFixingFocus(field);
    setPage('fix');
  }
  function closeFix() {
    setFixingId(null);
    setFixingFocus(null);
    setPage('check');
  }
  function reset() {
    setItems([]);
    setNextId(1);
    setPage('welcome');
    setEditingId(null);
    setFamily(false);
    setOfferSeen(false);
    setOfferOpen(false);
    setReturnTo('catalogue');
    setFixingId(null);
    setFixingFocus(null);
  }
  function getOptions(item, field) {
    const menu = menuOf(item.menuId);
    if (field === 'meat') return meatOptions(menu);
    if (field === 'side') return sides(menu);
    if (field === 'sauce') return sauces(menu, item.side);
    return [];
  }
  const filtered = MENUS.filter(menu => filter === 'all' || menu.category === filter);

  return (
    <div className="app">
      <div className="kiosk">
        <header className="header">
          <button className="brand" onClick={reset}>🍔 <span>FastFood</span></button>
          {page !== 'welcome' && page !== 'done' && <div className="header-right">
            {family && <span className="family-label">👨‍👩‍👧 Mode Famille</span>}
            <button className="cart-icon" onClick={() => setPage('cart')}>🛒 <b>{items.length}</b></button>
          </div>}
        </header>

        {page === 'welcome' && <main className="welcome">
          <div className="hero-icon">🍟</div>
          <p className="eyebrow">BIENVENUE CHEZ FASTFOOD</p>
          <h1>Une petite faim ?</h1>
          <p>Composez votre repas à votre goût.</p>
          <button className="primary big" onClick={() => setPage('catalogue')}>Commencer ma commande →</button>
        </main>}

        {page === 'catalogue' && <main className="content">
          <div className="page-title"><p className="eyebrow">ÉTAPE 1 · CHOIX DES PRODUITS</p><h1>Nos menus</h1>
            <p>Choisissez votre menu, puis personnalisez-le.</p></div>
          <div className="tabs">{[['all', 'Tous'], ['adult', 'Adultes'], ['child', 'Enfants']].map(([value, name]) =>
            <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{name}</button>)}</div>
          <section className="menu-grid">{filtered.map(menu => <article className="product-card" key={menu.id}>
            <div className="food-visual" style={{ background: menu.color }}>{menu.emoji}</div>
            <div className="product-text"><span className="type-tag">{menu.category === 'child' ? 'Menu enfant' : 'Menu adulte'}</span>
              <h2>{menu.name}</h2><p>{menu.description}</p><strong>{MONEY(menu.price)}</strong></div>
            <button className="primary mini" onClick={() => openMenu(menu.id)}>Choisir +</button>
          </article>)}</section>
        </main>}

        {page === 'custom' && active && activeMenu && <main className="content customization">
          <div className="page-title"><p className="eyebrow">PERSONNALISATION · MENU N°{items.findIndex(item => item.id === active.id) + 1}</p>
            <h1>{activeMenu.emoji} {activeMenu.name}</h1>
            <p>Choisissez librement les options. Les choix laissés vides seront retrouvés dans « Rien oublier ! ».</p></div>
          <section className="custom-box">
            <div className="custom-title"><h2>🍔 Viande</h2></div>
            {isNuggets(activeMenu)
              ? <div className="custom-info">🍗 Le menu contient déjà des nuggets.</div>
              : <ChoiceButtons options={meatOptions(activeMenu)} selected={active.meat} onSelect={value => updateItem(active.id, { meat: value })}/>}
          </section>
          {!isNuggets(activeMenu) && <section className="custom-box">
            <div className="custom-title"><h2>🥬 Ingrédients</h2></div>
            <div className="ingredient-section">
              <p>Retirez les ingrédients qui ne vous plaisent pas. Ils sont inclus par défaut.</p>
              {DEFAULT_INGREDIENTS.map(ingredient => {
                const removed = (active.removedIngredients || []).includes(ingredient);
                return <button key={ingredient} className={'ingredient ' + (removed ? 'removed' : '')} onClick={() => toggleIngredient(ingredient)}>
                  <span>{ingredient}</span><strong>{removed ? 'Retiré ✕' : '✓ Inclus'}</strong>
                </button>;
              })}
            </div>
          </section>}
          <section className="custom-box">
            <div className="custom-title"><h2>🍟 Frites ou potatoes</h2></div>
            <ChoiceButtons options={sides(activeMenu)} selected={active.side} onSelect={selectSide}/>
          </section>
          <section className="custom-box">
            <div className="custom-title"><h2>🥫 Sauce</h2></div>
            {!active.side && !isNuggets(activeMenu)
              ? <div className="custom-info">Choisissez d'abord les frites ou les potatoes. Sinon, « Rien oublier ! » vous rappellera les deux choix.</div>
              : <ChoiceButtons options={sauces(activeMenu, active.side)} selected={active.sauce} onSelect={value => updateItem(active.id, { sauce: value })}/>}
          </section>
          <section className="custom-box">
            <div className="custom-title"><h2>🥤 Boisson ou 🍨 dessert</h2></div>
            <p className="custom-hint">Choisissez une boisson <strong>ou</strong> un dessert inclus dans votre menu.</p>
            <div className="finish-options">
              <div><h3>🥤 Boisson</h3><ChoiceButtons options={drinks(activeMenu)} selected={active.finishType === 'drink' ? active.finish : ''} onSelect={value => selectFinish('drink', value)}/></div>
              <div><h3>🍨 Dessert</h3><ChoiceButtons options={desserts(activeMenu)} selected={active.finishType === 'dessert' ? active.finish : ''} onSelect={value => selectFinish('dessert', value)}/></div>
            </div>
          </section>
          <div className="custom-actions">
            <button className="primary" onClick={finishEditing}>Terminer →</button>
          </div>
        </main>}

        {page === 'family' && <main className="content family-showcase">
          <div className="family-center">
            <div className="family-emblem" aria-hidden="true">👨‍👩‍👧‍👦</div>
            <h1>Mode Famille</h1>
            <p className="family-benefit">Profitez de</p>
            <div className="family-big-discount">−15 %</div>
            <p className="family-on-menus">sur vos menus</p>
            <div className="family-food" aria-hidden="true">🍔 🍟 🥤</div>
            <p className="family-note">Votre panier et vos choix restent inchangés.</p>
          </div>
          <button className="back-link" onClick={() => setPage('cart')}>Voir mon panier</button>
        </main>}

        {page === 'cart' && <main className="content">
          <div className="page-title"><p className="eyebrow">RÉCAPITULATIF</p><h1>Mon panier</h1><p>Chaque menu garde ses propres choix.</p></div>
          {!items.length && <div className="empty"><span>🛒</span><h2>Votre panier est vide</h2><button className="secondary" onClick={() => setPage('catalogue')}>Choisir des menus</button></div>}
          {items.map((item, index) => {
            const menu = menuOf(item.menuId);
            const missing = missingFields(item).length;
            return <article className="cart-row" key={item.id}>
              <span className="cart-emoji">{menu.emoji}</span>
              <div className="cart-info"><strong>{menu.name} n°{index + 1}</strong>
                <small>{item.meat || (isNuggets(menu) ? 'Nuggets' : 'Viande à choisir')} · {item.side || 'Accompagnement à choisir'}</small>
                <small>{item.finish || 'Boisson ou dessert à choisir'}</small>
                {missing > 0 && <span className="cart-missing">{missing} choix à vérifier</span>}
              </div>
              <div className="cart-manage"><b>{MONEY(menu.price)}</b>
                <button onClick={() => editMenu(item.id)}>Modifier</button>
                <button onClick={() => removeMenu(item.id)}>Retirer</button>
              </div>
            </article>;
          })}
          {family && <div className="notice success">✓ Mode Famille actif · −15 % appliqués aux menus éligibles.</div>}
          {!!items.length && <div className="summary">
            <div><span>Sous-total</span><b>{MONEY(subtotal)}</b></div>
            {family && eligible && <div className="saved"><span>Remise Famille (15 %)</span><b>−{MONEY(discount)}</b></div>}
            <div className="total"><strong>Total</strong><strong>{MONEY(total)}</strong></div>
          </div>}
          <button className="back-link" onClick={() => setPage('catalogue')}>← Ajouter un autre menu</button>
        </main>}

        {page === 'check' && <main className="content smart-check review-page">
          <div className="review-heading">
            <span className="review-heading-icon" aria-hidden="true">📋</span>
            <div><h1>Rien oublier !</h1><p>On vérifie votre commande et on vous signale ce qu'il manque.</p></div>
          </div>
          <div className="review-progress-label">
            <strong>{issues.length ? `${issues.length} élément${issues.length > 1 ? 's' : ''} à compléter` : 'Tout est prêt !'}</strong>
            <span>{completed}/{allCount} · {progress} %</span>
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progression de la vérification">
            <div className="progress-fill" style={{ width: progress + '%' }} />
          </div>
          <div className="review-menus">
            {items.map((item, index) => {
              const menu = menuOf(item.menuId);
              const unfinished = missingFields(item);
              const completeRows = [
                ...(!isNuggets(menu) && item.meat ? [{ emoji: '🍔', name: 'Viande', value: item.meat }] : []),
                ...(item.side ? [{ emoji: '🍟', name: 'Accompagnement', value: item.side }] : []),
                ...(item.sauce ? [{ emoji: '🥫', name: 'Sauce', value: item.sauce }] : []),
                ...(item.finish ? [{ emoji: item.finishType === 'dessert' ? '🍨' : '🥤', name: item.finishType === 'dessert' ? 'Dessert' : 'Boisson', value: item.finish }] : [])
              ];
              return <article className={'review-menu-card' + (unfinished.length ? ' needs-attention' : '')} key={item.id}>
                <div className="review-menu-title">
                  <div className="review-menu-image" style={{ background: menu.color }} aria-hidden="true">{menu.emoji}</div>
                  <div><h2>{menu.name} <span>({menu.category === 'child' ? 'Enfant' : 'Adulte'})</span></h2>
                    <p>Menu n°{index + 1}{items.filter(row => row.menuId === item.menuId).length > 1 ? ' · exemplaire ' + (items.slice(0, index + 1).filter(row => row.menuId === item.menuId).length) : ''}</p>
                  </div>
                </div>
                {unfinished.map(field => <button key={field} className="review-alert" onClick={() => openFix(item.id, field)}>
                  <span className="review-alert-icon" aria-hidden="true">!</span>
                  <span>{field === 'side' ? 'Accompagnement manquant' : field === 'sauce' ? 'Sauce manquante' : field === 'meat' ? 'Viande manquante' : 'Boisson ou dessert manquant'}</span>
                  <span className="review-chevron" aria-hidden="true">›</span>
                </button>)}
                {completeRows.map((row, i) => <div className="review-complete" key={i}>
                  <span className="review-complete-icon" aria-hidden="true">✓</span>
                  <span>{row.name} : {row.value}</span>
                </div>)}
                {!unfinished.length && <div className="review-menu-good">✓ Ce menu est complet</div>}
              </article>;
            })}
          </div>
          {!issues.length && <div className="check-done">
            <span>🎉</span><h2>Tout est prêt !</h2><p>Vous avez complété les choix de tous vos menus.</p>
          </div>}
          <button className="back-link" onClick={() => setPage('cart')}>← Retour au panier</button>
        </main>}

        {page === 'fix' && fixing && fixingMenu && <main className="content fix-page">
          <button className="fix-back" onClick={closeFix} aria-label="Retour à Rien oublier !">‹</button>
          <div className="fix-menu-title">
            <div className="fix-menu-image" style={{ background: fixingMenu.color }} aria-hidden="true">{fixingMenu.emoji}</div>
            <div><h1>{fixingMenu.name} ({fixingMenu.category === 'child' ? 'Enfant' : 'Adulte'})</h1>
              <p>Menu n°{items.findIndex(row => row.id === fixing.id) + 1}</p></div>
          </div>
          {missingFields(fixing).includes('meat') && <section className={'fix-section' + (fixingFocus === 'meat' ? ' fix-highlight' : '')}>
            <h2>⚠ Choisissez la viande</h2>
            <ChoiceButtons options={meatOptions(fixingMenu)} selected={fixing.meat} onSelect={value => updateItem(fixing.id, { meat: value })}/>
          </section>}
          {missingFields(fixing).includes('side') && <section className={'fix-section' + (fixingFocus === 'side' ? ' fix-highlight' : '')}>
            <h2>⚠ Choisissez un accompagnement</h2>
            <div className="fix-food-options">
              {sides(fixingMenu).map(option => <button key={option} className={fixing.side === option ? 'selected' : ''} onClick={() => updateItem(fixing.id, { side: option, sauce: '' })}>
                <span aria-hidden="true">{/rustiques/i.test(option) ? '🥔' : '🍟'}</span>
                <strong>{option}</strong><span className="fix-radio">{fixing.side === option ? '✓' : ''}</span>
              </button>)}
            </div>
          </section>}
          {missingFields(fixing).includes('sauce') && <section className={'fix-section' + (fixingFocus === 'sauce' ? ' fix-highlight' : '')}>
            <h2>⚠ Choisissez une sauce</h2>
            {!fixing.side && !isNuggets(fixingMenu)
              ? <p className="fix-hint">Choisissez d'abord les frites ou les potatoes ci-dessus pour afficher les sauces adaptées.</p>
              : <div className="fix-food-options sauce-tiles">{sauces(fixingMenu, fixing.side).map(option =>
                <button key={option} className={fixing.sauce === option ? 'selected' : ''} onClick={() => updateItem(fixing.id, { sauce: option })}>
                  <span aria-hidden="true">🥫</span><strong>{option}</strong><span className="fix-radio">{fixing.sauce === option ? '✓' : ''}</span>
                </button>)}</div>}
          </section>}
          {missingFields(fixing).includes('finish') && <section className={'fix-section' + (fixingFocus === 'finish' ? ' fix-highlight' : '')}>
            <h2>⚠ Choisissez une boisson ou un dessert</h2>
            <div className="finish-options">
              <div><h3>🥤 Boisson</h3><ChoiceButtons options={drinks(fixingMenu)} selected={fixing.finishType === 'drink' ? fixing.finish : ''} onSelect={value => updateItem(fixing.id, { finish: value, finishType: 'drink' })}/></div>
              <div><h3>🍨 Dessert</h3><ChoiceButtons options={desserts(fixingMenu)} selected={fixing.finishType === 'dessert' ? fixing.finish : ''} onSelect={value => updateItem(fixing.id, { finish: value, finishType: 'dessert' })}/></div>
            </div>
          </section>}
          {!missingFields(fixing).length && <div className="check-done"><span>✅</span><h2>Ce menu est complet !</h2><p>Vous pouvez retourner au récapitulatif.</p></div>}
          <div className="fix-bottom"><button className="primary" onClick={closeFix}>Terminer ✓</button></div>
        </main>}

        {page === 'payment' && <main className="content payment"><p className="eyebrow">PAIEMENT</p><h1>Règlement</h1>
          <div className="payment-choice">💳 <span>Carte bancaire ou sans contact</span><span className="check">✓</span></div>
          <div className="summary"><div className="total"><strong>À régler</strong><strong>{MONEY(total)}</strong></div></div>
          <p className="fineprint">Prototype étudiant : aucun paiement réel n'est effectué.</p>
        </main>}

        {page === 'done' && <main className="done"><div className="done-icon">✓</div><h1>Commande validée !</h1>
          <p>Merci, et bon appétit !</p><div className="confirmation">Commande n° F128<br/><strong>En préparation</strong></div>
          <button className="primary" onClick={reset}>Nouvelle commande</button></main>}

        {!['welcome', 'done', 'custom', 'fix'].includes(page) && <footer className="footer">
          <div><span>Total de la commande</span><strong>{MONEY(total)}</strong></div>
          {page === 'catalogue' && <button className="primary" disabled={!items.length} onClick={() => setPage('cart')}>Mon panier →</button>}
          {page === 'family' && <button className="primary" onClick={goToCheck}>Rien oublier ! →</button>}
          {page === 'cart' && <button className="primary" disabled={!items.length} onClick={() => setPage(family ? 'check' : 'payment')}>
            {family ? 'Vérifier mes menus →' : 'Passer au paiement →'}</button>}
          {page === 'check' && <button className="primary" disabled={issues.length > 0} onClick={() => setPage('payment')}>
            {issues.length ? issues.length + ' choix à compléter' : 'Payer ma commande →'}</button>}
          {page === 'payment' && <button className="primary" onClick={() => setPage('done')}>Confirmer (simulation) →</button>}
        </footer>}

        {offerOpen && !family && <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="family-heading">
          <div className="modal-icon">👨‍👩‍👧</div><p className="eyebrow">UNE OFFRE POUR VOUS</p>
          <h2 id="family-heading">Vous commandez en famille ?</h2>
          <p>Votre panier contient au moins un menu adulte et un menu enfant. Profitez de 15 % de remise sur les menus éligibles.</p>
          <div className="modal-deals"><div><strong>−15 %</strong><span>sur vos menus éligibles</span></div>
            <div><strong>✓</strong><span>Vos personnalisations sont conservées</span></div></div>
          <p className="modal-note">Cette offre est entièrement facultative.</p>
          <button className="primary" onClick={() => { setFamily(true); setOfferOpen(false); setPage('family'); }}>Activer le mode Famille →</button>
          <button className="secondary" onClick={() => setOfferOpen(false)}>Non merci, continuer normalement</button>
        </div></div>}
      </div>
    </div>
  );
}
