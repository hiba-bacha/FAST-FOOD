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
const STEPS = ['Viande', 'Ingrédients', 'Accompagnement', 'Sauce', 'Boisson ou dessert'];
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
  const [step, setStep] = useState(0);
  const [filter, setFilter] = useState('all');
  const [family, setFamily] = useState(false);
  const [offerSeen, setOfferSeen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);

  const active = items.find(item => item.id === editingId);
  const activeMenu = active && menuOf(active.menuId);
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
    setStep(0);
    setPage('custom');
  }
  function editMenu(id, returnPage = 'cart') {
    setEditingId(id);
    setStep(0);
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
  function nextStep() {
    if (step === STEPS.length - 1) finishEditing();
    else setStep(n => n + 1);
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
    setPage('check');
  }
  function reset() {
    setItems([]);
    setNextId(1);
    setPage('welcome');
    setEditingId(null);
    setStep(0);
    setFamily(false);
    setOfferSeen(false);
    setOfferOpen(false);
    setReturnTo('catalogue');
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
            <p>Vous pouvez passer une étape. « Rien oublier ! » vous la rappellera ensuite.</p></div>
          <div className="custom-steps">{STEPS.map((title, index) =>
            <button key={title} aria-label={title} title={title} className={index === step ? 'current' : index < step ? 'past' : ''} onClick={() => setStep(index)}>{index + 1}</button>)}</div>
          <section className="custom-box">
            <div className="custom-title"><span>Étape {step + 1} sur {STEPS.length}</span><h2>{STEPS[step]}</h2></div>
            {step === 0 && (isNuggets(activeMenu)
              ? <div className="custom-info">🍗 Le menu contient déjà des nuggets. Pas de viande à sélectionner ici.</div>
              : <ChoiceButtons options={meatOptions(activeMenu)} selected={active.meat} onSelect={value => updateItem(active.id, { meat: value })}/>)}
            {step === 1 && (isNuggets(activeMenu) ? <div className="custom-info">🍗 Il n'y a pas de salade, de cornichons ou de fromage à retirer dans ce menu nuggets.</div> : <div className="ingredient-section">
              <p>Retirez les ingrédients qui ne vous plaisent pas. Par défaut, ils sont tous inclus.</p>
              {DEFAULT_INGREDIENTS.map(ingredient => {
                const removed = (active.removedIngredients || []).includes(ingredient);
                return <button key={ingredient} className={'ingredient ' + (removed ? 'removed' : '')} onClick={() => toggleIngredient(ingredient)}>
                  <span>{ingredient}</span><strong>{removed ? 'Retiré ✕' : '✓ Inclus'}</strong>
                </button>;
              })}
            </div>)}
            {step === 2 && <ChoiceButtons options={sides(activeMenu)} selected={active.side} onSelect={selectSide}/>}
            {step === 3 && (!active.side && !isNuggets(activeMenu)
              ? <div className="custom-info">Choisissez d'abord les frites ou les potatoes. Si vous passez, « Rien oublier ! » signalera l'accompagnement et sa sauce.</div>
              : <ChoiceButtons options={sauces(activeMenu, active.side)} selected={active.sauce} onSelect={value => updateItem(active.id, { sauce: value })}/>)}
            {step === 4 && <div>
              <p className="custom-hint">Votre menu comprend au choix une boisson <strong>ou</strong> un dessert.</p>
              <div className="finish-options">
                <div><h3>🥤 Boisson</h3><ChoiceButtons options={drinks(activeMenu)} selected={active.finishType === 'drink' ? active.finish : ''} onSelect={value => selectFinish('drink', value)}/></div>
                <div><h3>🍨 Dessert</h3><ChoiceButtons options={desserts(activeMenu)} selected={active.finishType === 'dessert' ? active.finish : ''} onSelect={value => selectFinish('dessert', value)}/></div>
              </div>
            </div>}
          </section>
          <div className="custom-actions">
            <button className="secondary" onClick={() => step === 0 ? finishEditing() : setStep(n => n - 1)}>{step === 0 ? 'Retour aux menus' : '← Précédent'}</button>
            <button className="secondary" onClick={nextStep}>Passer</button>
            <button className="primary" onClick={nextStep}>{step === STEPS.length - 1 ? 'Terminer →' : 'Suivant →'}</button>
          </div>
        </main>}

        {page === 'family' && <main className="content">
          <div className="family-hero"><span className="pill">✨ MODE FAMILLE</span><h1>Bienvenue dans votre Espace Famille</h1>
            <p>Votre commande et toutes vos personnalisations sont conservées.</p></div>
          <div className="discount-card"><div><p className="eyebrow">AVANTAGE ACTIVÉ</p><h2>−15 % sur vos menus</h2>
            <p>La réduction se calcule automatiquement sur les menus éligibles.</p></div><span className="discount-number">−15%</span></div>
          <div className="smart-preview"><div className="smart-preview-icon">🧠</div>
            <div className="smart-preview-content"><span>ÉTAPE SUIVANTE</span><h2>Panier intelligent · Rien oublier !</h2>
              <p>Vous avez passé une étape ? La borne retrouvera exactement le choix manquant dans le bon menu.</p>
              <button className="primary" onClick={goToCheck}>Vérifier mes menus →</button></div></div>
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

        {page === 'check' && <main className="content smart-check">
          <div className="check-hero"><span className="check-eyebrow">✨ MON ASSISTANT FAMILLE</span><h1>On n'oublie rien !</h1>
            <p>La borne retrouve les étapes que vous avez passées, menu par menu.</p></div>
          <div className="check-overview"><div className="check-count"><strong>{issues.length ? 'Encore ' + issues.length + ' choix à vérifier' : 'Tout est prêt !'}</strong>
            <span>{completed} choix vérifiés sur {allCount}</span></div><div className="check-percentage">{progress} %</div></div>
          <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progression de la vérification">
            <div className="progress-fill" style={{ width: progress + '%' }} /></div>
          <div className="check-step-indicator">🍔 Viande • 🍟 Frites/potatoes • 🥫 Sauce • 🥤 Boisson ou 🍨 dessert</div>
          {issues.length ? <section className="check-todo"><h2>À compléter ({issues.length})</h2>
            {issues.map(({ item, field }) => {
              const menu = menuOf(item.menuId);
              const label = FIELD[field];
              return <article className="check-card" key={item.id + '-' + field}>
                <div className="check-card-head"><span className="check-card-emoji">{label.emoji}</span>
                  <div><h3>{label.name}</h3><p>{menu.name} n°{items.findIndex(row => row.id === item.id) + 1}</p></div>
                  <span className="check-required">Inclus</span>
                </div>
                <p className="check-description">{label.detail}{field === 'sauce' && isNuggets(menu) ? ' Sauce pour les nuggets.' : ''}</p>
                {field === 'sauce' && !item.side && !isNuggets(menu) ? <div className="custom-info">Choisissez d'abord les frites ou les potatoes ci-dessus : la sauce correspondante pourra ensuite être choisie.</div> : field === 'finish' ? <div className="finish-options">
                  <div><h3>🥤 Boisson</h3><ChoiceButtons options={drinks(menu)} selected={item.finishType === 'drink' ? item.finish : ''} onSelect={value => updateItem(item.id, { finish: value, finishType: 'drink' })}/></div>
                  <div><h3>🍨 Dessert</h3><ChoiceButtons options={desserts(menu)} selected={item.finishType === 'dessert' ? item.finish : ''} onSelect={value => updateItem(item.id, { finish: value, finishType: 'dessert' })}/></div>
                </div> : <ChoiceButtons options={getOptions(item, field)} selected={item[field]} onSelect={value => updateItem(item.id, field === 'side' ? { side: value, sauce: '' } : { [field]: value })}/>}
              </article>;
            })}
          </section> : <div className="check-done"><span>🎉</span><h2>Mission accomplie !</h2>
            <p>Chaque menu a sa viande, son accompagnement, sa sauce et sa boisson ou son dessert.</p></div>}
          <button className="back-link" onClick={() => setPage('cart')}>← Retour au panier</button>
        </main>}

        {page === 'payment' && <main className="content payment"><p className="eyebrow">PAIEMENT</p><h1>Règlement</h1>
          <div className="payment-choice">💳 <span>Carte bancaire ou sans contact</span><span className="check">✓</span></div>
          <div className="summary"><div className="total"><strong>À régler</strong><strong>{MONEY(total)}</strong></div></div>
          <p className="fineprint">Prototype étudiant : aucun paiement réel n'est effectué.</p>
        </main>}

        {page === 'done' && <main className="done"><div className="done-icon">✓</div><h1>Commande validée !</h1>
          <p>Merci, et bon appétit !</p><div className="confirmation">Commande n° F128<br/><strong>En préparation</strong></div>
          <button className="primary" onClick={reset}>Nouvelle commande</button></main>}

        {!['welcome', 'done', 'custom'].includes(page) && <footer className="footer">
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
