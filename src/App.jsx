import { useMemo, useState } from 'react';
import './styles.css';

const MENUS = [
  { id: 'classic', name: 'Menu Classic', type: 'adult', price: 9.9, emoji: '🍔', subtitle: 'Burger, frites et boisson', color: '#ffe4c7' },
  { id: 'chicken', name: 'Menu Chicken', type: 'adult', price: 10.9, emoji: '🍗', subtitle: 'Poulet, frites et boisson', color: '#fff0c6' },
  { id: 'veggie', name: 'Menu Veggie', type: 'adult', price: 9.5, emoji: '🥬', subtitle: 'Burger veggie, frites et boisson', color: '#e6f3d9' },
  { id: 'kid-burger', name: 'Menu Enfant Burger', type: 'child', price: 5.9, emoji: '🧒', subtitle: 'Mini burger, frites et jus', color: '#fce4e7' },
  { id: 'kid-nuggets', name: 'Menu Enfant Nuggets', type: 'child', price: 5.9, emoji: '🍗', subtitle: 'Nuggets, frites et jus', color: '#f6e6ff' },
];

const euros = (value) => value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

function calcMenuTotal(cart) {
  return MENUS.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
}

export default function App() {
  const [page, setPage] = useState('welcome');
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState('all');

  const totalQty = Object.values(cart).reduce((a, b) => a + b, 0);
  const menuTotal = calcMenuTotal(cart);
  const total = Math.round(menuTotal * 100) / 100;

  const visibleMenus = useMemo(
    () => MENUS.filter(item => category === 'all' || item.type === category),
    [category]
  );

  function changeQty(id, delta) {
    setCart(previous => {
      const next = { ...previous, [id]: Math.max(0, (previous[id] || 0) + delta) };
      return next;
    });
  }

  function reset() {
    setPage('welcome');
    setCart({});
    setCategory('all');
  }

  const menuEntries = MENUS.filter(item => cart[item.id] > 0);

  return (
    <div className="app">
      <div className="kiosk">
        <header className="header">
          <button className="brand" onClick={() => setPage('welcome')} aria-label="Retour à l'accueil">🍔 <span>FastFood</span></button>
          {page !== 'welcome' && page !== 'done' && (
            <div className="header-right">
              <button className="cart-icon" onClick={() => setPage('cart')} aria-label="Afficher le panier">🛒 <b>{totalQty}</b></button>
            </div>
          )}
        </header>

        {page === 'welcome' && (
          <main className="welcome">
            <div className="hero-icon">🍟</div>
            <p className="eyebrow">BIENVENUE CHEZ FASTFOOD</p>
            <h1>Une petite faim ?</h1>
            <p>Composez votre repas en quelques étapes.</p>
            <button className="primary big" onClick={() => setPage('catalogue')}>Commencer ma commande <span>→</span></button>
            <p className="fineprint">Une borne pour tous, simple et rapide pour passer commande.</p>
          </main>
        )}

        {page === 'catalogue' && (
          <main className="content">
            <div className="page-title"><p className="eyebrow">ÉTAPE 1 · CHOIX DES PRODUITS</p><h1>Nos menus</h1><p>Choisissez ce qui vous fait plaisir.</p></div>
            <div className="tabs" role="group" aria-label="Filtrer les menus">
              {[['all', 'Tous'], ['adult', 'Adultes'], ['child', 'Enfants']].map(([value, label]) => (
                <button key={value} className={category === value ? 'active' : ''} onClick={() => setCategory(value)}>{label}</button>
              ))}
            </div>
            <section className="menu-grid">
              {visibleMenus.map(item => (
                <article key={item.id} className="product-card">
                  <div className="food-visual" style={{ background: item.color }}>{item.emoji}</div>
                  <div className="product-text"><span className="type-tag">{item.type === 'child' ? 'Menu enfant' : 'Menu adulte'}</span><h2>{item.name}</h2><p>{item.subtitle}</p><strong>{euros(item.price)}</strong></div>
                  <div className="qty">
                    {(cart[item.id] || 0) > 0 && <><button aria-label={`Retirer un ${item.name}`} onClick={() => changeQty(item.id, -1)}>−</button><span>{cart[item.id]}</span></>}
                    <button aria-label={`Ajouter un ${item.name}`} className="add" onClick={() => changeQty(item.id, 1)}>+</button>
                  </div>
                </article>
              ))}
            </section>
          </main>
        )}

        {page === 'cart' && (
          <main className="content">
            <div className="page-title"><p className="eyebrow">ÉTAPE 2 · RÉCAPITULATIF</p><h1>Mon panier</h1><p>Vérifiez votre commande avant de payer.</p></div>
            {!totalQty && <div className="empty"><span>🛒</span><h2>Votre panier est vide</h2><button className="secondary" onClick={() => setPage('catalogue')}>Choisir mes menus</button></div>}
            {menuEntries.map(item => (
              <article key={item.id} className="cart-row"><span className="cart-emoji">{item.emoji}</span><div className="cart-info"><strong>{item.name}</strong><small>{euros(item.price)} / menu</small></div><div className="cart-controls"><button onClick={() => changeQty(item.id, -1)}>−</button><span>{cart[item.id]}</span><button onClick={() => changeQty(item.id, 1)}>+</button></div><b>{euros(item.price * cart[item.id])}</b></article>
            ))}
            {totalQty > 0 && <div className="summary">
              <div><span>Sous-total des menus</span><b>{euros(menuTotal)}</b></div>
              <div className="total"><strong>Total</strong><strong>{euros(total)}</strong></div>
            </div>}
            <button className="back-link" onClick={() => setPage('catalogue')}>← Ajouter d'autres produits</button>
          </main>
        )}

        {page === 'payment' && (
          <main className="content payment">
            <p className="eyebrow">ÉTAPE 3 · PAIEMENT</p><h1>Paiement</h1><p>Choisissez votre moyen de paiement.</p>
            <div className="payment-choice">💳 <span>Carte bancaire ou sans contact</span><span className="check">✓</span></div>
            <div className="summary"><div className="total"><strong>À régler</strong><strong>{euros(total)}</strong></div></div>
            <p className="fineprint">Prototype étudiant : aucun paiement réel n'est effectué.</p>
          </main>
        )}

        {page === 'done' && (
          <main className="done"><div className="done-icon">✓</div><h1>Commande validée !</h1><p>Merci pour votre commande. Bon appétit !</p><div className="confirmation">Commande n° F128<br /><strong>En préparation</strong></div><button className="primary" onClick={reset}>Nouvelle commande</button></main>
        )}

        {page !== 'welcome' && page !== 'done' && <footer className="footer">
          <div><span>Total de la commande</span><strong>{euros(total)}</strong></div>
          {page === 'catalogue' && <button className="primary" onClick={() => setPage('cart')} disabled={totalQty === 0}>Voir mon panier →</button>}
          {page === 'cart' && <button className="primary" onClick={() => setPage('payment')} disabled={totalQty === 0}>Passer au paiement →</button>}
          {page === 'payment' && <button className="primary" onClick={() => setPage('done')}>Confirmer (simulation) →</button>}
        </footer>}
      </div>
    </div>
  );
}
