import { useMemo, useState } from 'react';
import './styles.css';

const COPY = {
  fr: {
    homeAria: "Retour à l'accueil",
    cartAria: 'Afficher le panier',
    welcomeEyebrow: 'BIENVENUE CHEZ FASTFOOD',
    welcomeTitle: 'Une petite faim ?',
    welcomeSub: 'Composez votre repas en quelques étapes.',
    welcomeCta: 'Commencer ma commande',
    welcomeNote: 'Une borne pour tous, simple et rapide pour passer commande.',
    diningEyebrow: 'MODE DE RETRAIT',
    diningTitle: 'Sur place ou à emporter ?',
    diningSub: 'Choisissez comment vous souhaitez profiter de votre repas.',
    dineIn: 'Sur place',
    dineInSub: 'Service sur plateau en salle',
    takeAway: 'À emporter',
    takeAwaySub: 'Préparé en sac prêt à emporter',
    backHome: "← Retour à l'accueil",
    step1Eyebrow: 'ÉTAPE 1 · CHOIX DES PRODUITS',
    step1Title: 'Nos menus & produits',
    step1Sub: 'Choisissez ce qui vous fait plaisir.',
    tabs: [
      ['all', 'Tous'],
      ['adult', 'Adultes'],
      ['child', 'Enfants'],
      ['burger', 'Burgers'],
      ['drink', 'Boissons'],
      ['dessert', 'Desserts'],
    ],
    tags: {
      adult: 'Menu adulte',
      child: 'Menu enfant',
      burger: 'Burger',
      drink: 'Boisson',
      dessert: 'Dessert',
    },
    unitLabel: 'article',
    step2Eyebrow: 'ÉTAPE 2 · RÉCAPITULATIF',
    step2Title: 'Mon panier',
    step2Sub: 'Vérifiez votre commande avant de payer.',
    emptyTitle: 'Votre panier est vide',
    emptyCta: 'Choisir mes menus',
    upsellEyebrow: 'UNE PETITE DOUCEUR ?',
    upsellTitle: 'Un dessert pour finir ?',
    upsellAdd: '+ Ajouter',
    diningSummary: 'Service',
    subtotal: 'Sous-total',
    total: 'Total',
    addMore: "← Ajouter d'autres produits",
    step3Eyebrow: 'ÉTAPE 3 · PAIEMENT',
    step3Title: 'Comment payez-vous ?',
    step3Sub: 'Choisissez votre moyen de paiement.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Carte bancaire sans contact' },
      { id: 'card', icon: '🔢', label: 'Carte bancaire avec code' },
      { id: 'cash', icon: '💶', label: 'Espèces au comptoir' },
    ],
    amountDue: 'À régler',
    backCart: '← Retour au panier',
    simNote: "Prototype étudiant : aucun paiement réel n'est effectué.",
    doneTitle: 'Commande validée !',
    doneSubCard: 'Merci pour votre commande. Bon appétit !',
    doneSubCash: 'Merci ! Veuillez régler votre commande au comptoir.',
    orderNumber: 'Commande n° F147',
    preparing: 'En préparation',
    readyEstimate: 'Prête dans environ 4 min',
    newOrder: 'Nouvelle commande',
    footerTotal: 'Total de la commande',
    viewCart: 'Voir mon panier',
    toPay: 'Passer au paiement',
    confirmPay: 'Confirmer (simulation)',
    removeAria: 'Retirer un',
    addAria: 'Ajouter un',
  },
  en: {
    homeAria: 'Back to home',
    cartAria: 'View cart',
    welcomeEyebrow: 'WELCOME TO FASTFOOD',
    welcomeTitle: 'Feeling hungry?',
    welcomeSub: 'Build your meal in just a few steps.',
    welcomeCta: 'Start my order',
    welcomeNote: 'A simple and fast self-service kiosk for everyone.',
    diningEyebrow: 'DINING OPTION',
    diningTitle: 'Eat in or take away?',
    diningSub: 'Choose how you would like to enjoy your meal.',
    dineIn: 'Eat in',
    dineInSub: 'Served on a tray in our dining area',
    takeAway: 'Take away',
    takeAwaySub: 'Packed in a bag to go',
    backHome: '← Back to home',
    step1Eyebrow: 'STEP 1 · CHOOSE YOUR ITEMS',
    step1Title: 'Our menus & items',
    step1Sub: 'Pick whatever makes you happy.',
    tabs: [
      ['all', 'All'],
      ['adult', 'Adults'],
      ['child', 'Kids'],
      ['burger', 'Burgers'],
      ['drink', 'Drinks'],
      ['dessert', 'Desserts'],
    ],
    tags: {
      adult: 'Adult meal',
      child: 'Kids meal',
      burger: 'Burger',
      drink: 'Drink',
      dessert: 'Dessert',
    },
    unitLabel: 'item',
    step2Eyebrow: 'STEP 2 · ORDER SUMMARY',
    step2Title: 'My cart',
    step2Sub: 'Review your order before paying.',
    emptyTitle: 'Your cart is empty',
    emptyCta: 'Browse menus',
    upsellEyebrow: 'SWEET TREAT?',
    upsellTitle: 'Add a dessert?',
    upsellAdd: '+ Add',
    diningSummary: 'Service',
    subtotal: 'Subtotal',
    total: 'Total',
    addMore: '← Add more items',
    step3Eyebrow: 'STEP 3 · PAYMENT',
    step3Title: 'How would you like to pay?',
    step3Sub: 'Choose your payment method.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Contactless card' },
      { id: 'card', icon: '🔢', label: 'Card with PIN' },
      { id: 'cash', icon: '💶', label: 'Cash at counter' },
    ],
    amountDue: 'Amount due',
    backCart: '← Back to cart',
    simNote: 'Student prototype: no real payment is processed.',
    doneTitle: 'Order confirmed!',
    doneSubCard: 'Thank you for your order. Enjoy your meal!',
    doneSubCash: 'Thank you! Please pay for your order at the counter.',
    orderNumber: 'Order #F147',
    preparing: 'Preparing',
    readyEstimate: 'Ready in about 4 min',
    newOrder: 'New order',
    footerTotal: 'Order total',
    viewCart: 'View my cart',
    toPay: 'Proceed to payment',
    confirmPay: 'Confirm (simulation)',
    removeAria: 'Remove one',
    addAria: 'Add one',
  },
  es: {
    homeAria: 'Volver al inicio',
    cartAria: 'Ver carrito',
    welcomeEyebrow: 'BIENVENIDO A FASTFOOD',
    welcomeTitle: '¿Tienes hambre?',
    welcomeSub: 'Prepara tu comida en pocos pasos.',
    welcomeCta: 'Empezar mi pedido',
    welcomeNote: 'Un quiosco sencillo y rápido para hacer tu pedido.',
    diningEyebrow: 'TIPO DE SERVICIO',
    diningTitle: '¿Para comer aquí o para llevar?',
    diningSub: 'Elige cómo prefieres disfrutar tu comida.',
    dineIn: 'Comer aquí',
    dineInSub: 'Servido en bandeja en el salón',
    takeAway: 'Para llevar',
    takeAwaySub: 'En bolsa listo para llevar',
    backHome: '← Volver al inicio',
    step1Eyebrow: 'PASO 1 · ELEGIR PRODUCTOS',
    step1Title: 'Menús y productos',
    step1Sub: 'Elige lo que más te apetezca.',
    tabs: [
      ['all', 'Todos'],
      ['adult', 'Adultos'],
      ['child', 'Infantil'],
      ['burger', 'Burgers'],
      ['drink', 'Bebidas'],
      ['dessert', 'Postres'],
    ],
    tags: {
      adult: 'Menú adulto',
      child: 'Menú infantil',
      burger: 'Burger',
      drink: 'Bebida',
      dessert: 'Postre',
    },
    unitLabel: 'artículo',
    step2Eyebrow: 'PASO 2 · RESUMEN',
    step2Title: 'Mi carrito',
    step2Sub: 'Revisa tu pedido antes de pagar.',
    emptyTitle: 'Tu carrito está vacío',
    emptyCta: 'Elegir mis menús',
    upsellEyebrow: '¿UN CAPRICHO DULCE?',
    upsellTitle: '¿Un postre para terminar?',
    upsellAdd: '+ Añadir',
    diningSummary: 'Servicio',
    subtotal: 'Subtotal',
    total: 'Total',
    addMore: '← Añadir más productos',
    step3Eyebrow: 'PASO 3 · PAGO',
    step3Title: '¿Cómo quieres pagar?',
    step3Sub: 'Elige tu método de pago.',
    paymentMethods: [
      { id: 'contactless', icon: '💳', label: 'Tarjeta sin contacto' },
      { id: 'card', icon: '🔢', label: 'Tarjeta con PIN' },
      { id: 'cash', icon: '💶', label: 'Efectivo en mostrador' },
    ],
    amountDue: 'A pagar',
    backCart: '← Volver al carrito',
    simNote: 'Prototipo estudiantil: no se realiza ningún pago real.',
    doneTitle: '¡Pedido confirmado!',
    doneSubCard: 'Gracias por tu pedido. ¡Buen provecho!',
    doneSubCash: '¡Gracias! Paga tu pedido directamente en el mostrador.',
    orderNumber: 'Pedido n.º F147',
    preparing: 'En preparación',
    readyEstimate: 'Listo en unos 4 min',
    newOrder: 'Nuevo pedido',
    footerTotal: 'Total del pedido',
    viewCart: 'Ver mi carrito',
    toPay: 'Ir al pago',
    confirmPay: 'Confirmar (simulación)',
    removeAria: 'Quitar uno',
    addAria: 'Añadir uno',
  },
};

const MENUS = [
  {
    id: 'classic',
    type: 'adult',
    price: 9.9,
    emoji: '🍔',
    color: '#ffe4c7',
    names: { fr: 'Menu Classic', en: 'Classic Meal', es: 'Menú Classic' },
    subtitles: { fr: 'Burger, frites et boisson', en: 'Burger, fries and drink', es: 'Burger, patatas y bebida' },
  },
  {
    id: 'double-cheese',
    type: 'adult',
    price: 11.5,
    emoji: '🍔',
    color: '#ffd9b3',
    names: { fr: 'Menu Double Cheese', en: 'Double Cheese Meal', es: 'Menú Doble Queso' },
    subtitles: { fr: 'Double steak, cheddar, frites et boisson', en: 'Double beef, cheddar, fries and drink', es: 'Doble carne, cheddar, patatas y bebida' },
  },
  {
    id: 'chicken',
    type: 'adult',
    price: 10.9,
    emoji: '🍗',
    color: '#fff0c6',
    names: { fr: 'Menu Chicken', en: 'Chicken Meal', es: 'Menú Pollo' },
    subtitles: { fr: 'Poulet croustillant, frites et boisson', en: 'Crispy chicken, fries and drink', es: 'Pollo crujiente, patatas y bebida' },
  },
  {
    id: 'veggie',
    type: 'adult',
    price: 9.5,
    emoji: '🥬',
    color: '#e6f3d9',
    names: { fr: 'Menu Veggie', en: 'Veggie Meal', es: 'Menú Veggie' },
    subtitles: { fr: 'Burger veggie, frites et boisson', en: 'Veggie burger, fries and drink', es: 'Burger vegetal, patatas y bebida' },
  },
  {
    id: 'kid-burger',
    type: 'child',
    price: 5.9,
    emoji: '🧒',
    color: '#fce4e7',
    names: { fr: 'Menu Enfant Burger', en: 'Kids Burger Meal', es: 'Menú Infantil Burger' },
    subtitles: { fr: 'Mini burger, frites, jus et jouet', en: 'Mini burger, fries, juice and toy', es: 'Mini burger, patatas, zumo y juguete' },
  },
  {
    id: 'kid-nuggets',
    type: 'child',
    price: 5.9,
    emoji: '🍗',
    color: '#f6e6ff',
    names: { fr: 'Menu Enfant Nuggets', en: 'Kids Nuggets Meal', es: 'Menú Infantil Nuggets' },
    subtitles: { fr: 'Nuggets, frites, jus et jouet', en: 'Nuggets, fries, juice and toy', es: 'Nuggets, patatas, zumo y juguete' },
  },
  {
    id: 'burger-double',
    type: 'burger',
    price: 7.5,
    emoji: '🍔',
    color: '#ffe8d1',
    names: { fr: 'Double Cheese', en: 'Double Cheeseburger', es: 'Doble Queso' },
    subtitles: { fr: 'Deux steaks hachés et cheddar fondant', en: 'Two beef patties and melted cheddar', es: 'Dos carnes y cheddar fundido' },
  },
  {
    id: 'burger-classic',
    type: 'burger',
    price: 6.2,
    emoji: '🍔',
    color: '#ffeedc',
    names: { fr: 'Burger Classic', en: 'Classic Burger', es: 'Burger Clásica' },
    subtitles: { fr: 'Steak haché, salade, tomate et sauce', en: 'Beef patty, lettuce, tomato and sauce', es: 'Carne, lechuga, tomate y salsa' },
  },
  {
    id: 'cola',
    type: 'drink',
    price: 2.8,
    emoji: '🥤',
    color: '#fde6e8',
    names: { fr: 'Coca-Cola (50 cl)', en: 'Coca-Cola (500 ml)', es: 'Coca-Cola (500 ml)' },
    subtitles: { fr: 'Boisson fraîche gazeuse', en: 'Chilled sparkling drink', es: 'Refresco bien frío' },
  },
  {
    id: 'water',
    type: 'drink',
    price: 2.0,
    emoji: '💧',
    color: '#e3f2fd',
    names: { fr: 'Eau minérale (50 cl)', en: 'Mineral Water (500 ml)', es: 'Agua mineral (500 ml)' },
    subtitles: { fr: 'Eau de source plate fraîche', en: 'Chilled still spring water', es: 'Agua mineral natural fría' },
  },
  {
    id: 'sundae',
    type: 'dessert',
    price: 2.9,
    emoji: '🍨',
    color: '#fff4da',
    names: { fr: 'Sundae caramel', en: 'Caramel Sundae', es: 'Sundae caramelo' },
    subtitles: { fr: 'Glace vanille nappage caramel fondant', en: 'Vanilla ice cream with caramel sauce', es: 'Helado de vainilla con sirope de caramelo' },
  },
  {
    id: 'cookie',
    type: 'dessert',
    price: 2.5,
    emoji: '🍪',
    color: '#f8e6dc',
    names: { fr: 'Cookie géant', en: 'Giant Cookie', es: 'Cookie gigante' },
    subtitles: { fr: 'Aux pépites de chocolat', en: 'With chocolate chips', es: 'Con pepitas de chocolate' },
  },
];

const euros = (value, lang = 'fr') =>
  value.toLocaleString(lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
  });

function calcMenuTotal(cart) {
  return MENUS.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
}

export default function App() {
  const [lang, setLang] = useState('fr');
  const [page, setPage] = useState('welcome');
  const [orderType, setOrderType] = useState('dine-in');
  const [paymentMethod, setPaymentMethod] = useState('contactless');
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState('all');

  const t = COPY[lang];
  const totalQty = Object.values(cart).reduce((a, b) => a + b, 0);
  const menuTotal = calcMenuTotal(cart);
  const total = Math.round(menuTotal * 100) / 100;

  const visibleMenus = useMemo(
    () => MENUS.filter(item => category === 'all' || item.type === category),
    [category]
  );

  function chooseDining(type) {
    setOrderType(type);
    setPage('catalogue');
  }

  function changeQty(id, delta) {
    setCart(previous => {
      const next = { ...previous, [id]: Math.max(0, (previous[id] || 0) + delta) };
      return next;
    });
  }

  function reset() {
    setPage('welcome');
    setOrderType('dine-in');
    setPaymentMethod('contactless');
    setCart({});
    setCategory('all');
  }

  const menuEntries = MENUS.filter(item => cart[item.id] > 0);
  const suggestedDessert = !cart.sundae
    ? MENUS.find(item => item.id === 'sundae')
    : !cart.cookie
      ? MENUS.find(item => item.id === 'cookie')
      : null;

  const diningLabel = orderType === 'dine-in' ? `🍽️ ${t.dineIn}` : `🛍️ ${t.takeAway}`;
  const selectedPayment = t.paymentMethods.find(m => m.id === paymentMethod) || t.paymentMethods[0];

  return (
    <div className="app">
      <div className="kiosk">
        <header className="header">
          <button className="brand" onClick={() => setPage('welcome')} aria-label={t.homeAria}>🍔 <span>FastFood</span></button>
          <div className="header-right">
            <div className="lang-switch" role="group" aria-label="Language">
              {['fr', 'en', 'es'].map(code => (
                <button
                  key={code}
                  type="button"
                  className={lang === code ? 'active' : ''}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            {(page === 'catalogue' || page === 'cart' || page === 'payment') && (
              <>
                <span className="family-label">{diningLabel}</span>
                <button className="cart-icon" onClick={() => setPage('cart')} aria-label={t.cartAria}>🛒 <b>{totalQty}</b></button>
              </>
            )}
          </div>
        </header>

        {page === 'welcome' && (
          <main className="welcome">
            <div className="hero-icon">🍟</div>
            <p className="eyebrow">{t.welcomeEyebrow}</p>
            <h1>{t.welcomeTitle}</h1>
            <p>{t.welcomeSub}</p>
            <button className="primary big" onClick={() => setPage('dining')}>{t.welcomeCta} <span>→</span></button>
            <p className="fineprint">{t.welcomeNote}</p>
          </main>
        )}

        {page === 'dining' && (
          <main className="content">
            <div className="page-title">
              <p className="eyebrow">{t.diningEyebrow}</p>
              <h1>{t.diningTitle}</h1>
              <p>{t.diningSub}</p>
            </div>
            <div className="dining-grid">
              <button type="button" className="dining-card" onClick={() => chooseDining('dine-in')}>
                <div className="pack-emoji">🍽️</div>
                <h2>{t.dineIn}</h2>
                <p>{t.dineInSub}</p>
              </button>
              <button type="button" className="dining-card" onClick={() => chooseDining('take-away')}>
                <div className="pack-emoji">🛍️</div>
                <h2>{t.takeAway}</h2>
                <p>{t.takeAwaySub}</p>
              </button>
            </div>
            <button className="back-link" onClick={() => setPage('welcome')}>{t.backHome}</button>
          </main>
        )}

        {page === 'catalogue' && (
          <main className="content">
            <div className="page-title"><p className="eyebrow">{t.step1Eyebrow}</p><h1>{t.step1Title}</h1><p>{t.step1Sub}</p></div>
            <div className="tabs" role="group" aria-label="Filtrer les produits">
              {t.tabs.map(([value, label]) => (
                <button key={value} className={category === value ? 'active' : ''} onClick={() => setCategory(value)}>{label}</button>
              ))}
            </div>
            <section className="menu-grid">
              {visibleMenus.map(item => {
                const name = item.names[lang];
                const subtitle = item.subtitles[lang];
                return (
                  <article key={item.id} className="product-card">
                    <div className="food-visual" style={{ background: item.color }}>{item.emoji}</div>
                    <div className="product-text"><span className="type-tag">{t.tags[item.type]}</span><h2>{name}</h2><p>{subtitle}</p><strong>{euros(item.price, lang)}</strong></div>
                    <div className="qty">
                      {(cart[item.id] || 0) > 0 && <><button aria-label={`${t.removeAria} ${name}`} onClick={() => changeQty(item.id, -1)}>−</button><span>{cart[item.id]}</span></>}
                      <button aria-label={`${t.addAria} ${name}`} className="add" onClick={() => changeQty(item.id, 1)}>+</button>
                    </div>
                  </article>
                );
              })}
            </section>
          </main>
        )}

        {page === 'cart' && (
          <main className="content">
            <div className="page-title"><p className="eyebrow">{t.step2Eyebrow}</p><h1>{t.step2Title}</h1><p>{t.step2Sub}</p></div>
            {!totalQty && <div className="empty"><span>🛒</span><h2>{t.emptyTitle}</h2><button className="secondary" onClick={() => setPage('catalogue')}>{t.emptyCta}</button></div>}
            {menuEntries.map(item => (
              <article key={item.id} className="cart-row"><span className="cart-emoji">{item.emoji}</span><div className="cart-info"><strong>{item.names[lang]}</strong><small>{euros(item.price, lang)} / {t.unitLabel}</small></div><div className="cart-controls"><button onClick={() => changeQty(item.id, -1)}>−</button><span>{cart[item.id]}</span><button onClick={() => changeQty(item.id, 1)}>+</button></div><b>{euros(item.price * cart[item.id], lang)}</b></article>
            ))}
            {totalQty > 0 && suggestedDessert && (
              <div className="upsell-row">
                <span className="cart-emoji">{suggestedDessert.emoji}</span>
                <div className="cart-info">
                  <span className="eyebrow">{t.upsellEyebrow}</span>
                  <strong>{t.upsellTitle} · {suggestedDessert.names[lang]}</strong>
                  <small>{suggestedDessert.subtitles[lang]} · {euros(suggestedDessert.price, lang)}</small>
                </div>
                <button className="primary" onClick={() => changeQty(suggestedDessert.id, 1)}>
                  {t.upsellAdd} · {euros(suggestedDessert.price, lang)}
                </button>
              </div>
            )}
            {totalQty > 0 && <div className="summary">
              <div><span>{t.diningSummary}</span><b>{diningLabel}</b></div>
              <div><span>{t.subtotal}</span><b>{euros(menuTotal, lang)}</b></div>
              <div className="total"><strong>{t.total}</strong><strong>{euros(total, lang)}</strong></div>
            </div>}
            <button className="back-link" onClick={() => setPage('catalogue')}>{t.addMore}</button>
          </main>
        )}

        {page === 'payment' && (
          <main className="content payment">
            <p className="eyebrow">{t.step3Eyebrow}</p><h1>{t.step3Title}</h1><p>{t.step3Sub}</p>
            <div className="payment-list" role="radiogroup" aria-label={t.step3Title}>
              {t.paymentMethods.map(method => (
                <button
                  key={method.id}
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === method.id}
                  className={`payment-choice ${paymentMethod === method.id ? '' : 'inactive'}`}
                  onClick={() => setPaymentMethod(method.id)}
                >
                  <span>{method.icon}</span>
                  <span>{method.label}</span>
                  {paymentMethod === method.id && <span className="check">✓</span>}
                </button>
              ))}
            </div>
            <div className="summary"><div className="total"><strong>{t.amountDue}</strong><strong>{euros(total, lang)}</strong></div></div>
            <button className="back-link" onClick={() => setPage('cart')}>{t.backCart}</button>
            <p className="fineprint">{t.simNote}</p>
          </main>
        )}

        {page === 'done' && (
          <main className="done">
            <div className="done-icon">✓</div>
            <h1>{t.doneTitle}</h1>
            <p>{paymentMethod === 'cash' ? t.doneSubCash : t.doneSubCard}</p>
            <div className="confirmation">
              {t.orderNumber}<br />
              <span>{diningLabel} · {selectedPayment.icon} {selectedPayment.label}</span><br />
              <strong>{t.preparing} · {t.readyEstimate}</strong>
            </div>
            <button className="primary" onClick={reset}>{t.newOrder}</button>
          </main>
        )}

        {(page === 'catalogue' || page === 'cart' || page === 'payment') && <footer className="footer">
          <div><span>{t.footerTotal}</span><strong>{euros(total, lang)}</strong></div>
          {page === 'catalogue' && <button className="primary" onClick={() => setPage('cart')} disabled={totalQty === 0}>{t.viewCart} →</button>}
          {page === 'cart' && <button className="primary" onClick={() => setPage('payment')} disabled={totalQty === 0}>{t.toPay} →</button>}
          {page === 'payment' && <button className="primary" onClick={() => setPage('done')}>{t.confirmPay} →</button>}
        </footer>}
      </div>
    </div>
  );
}
