// Appli téléphone du client fidélité.
// Le client prépare sa commande avant de venir (sans payer), puis montre son QR à la borne :
// la borne affiche la commande et il ne reste qu'à payer (profil ANTICIPEE, voir profil.js).
// Même carte que la borne (MENUS, ALACARTE), mêmes choix, même historique et mêmes points.
import { useEffect, useMemo, useState } from 'react';
import {
  MENUS, ALACARTE, MENU_DEFAULTS, COPY, MONEY, menuOf, optText,
  choices, drinkChoices, dessertChoices, FoodPicture, PhotoChoice, QR_IDS,
} from '../../App.jsx';
import { DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR, requiredMenuFields, missingMenuFields, rounded } from '../../famille/famille.js';
import { readLoyaltyHistory } from '../../famille/fideliteHistorique.js';
import { loadPoints, pointsGagnes } from '../../famille/fidelitePoints.js';
import { recommandationsAmir, preferencesAmir } from '../../famille/amirBridge.js';
import QrCode from '../../famille/QrCode.jsx';
import { encoderCarte } from '../qr.js';
import { lireCommandeAppli, enregistrerCommandeAppli, effacerCommandeAppli } from '../commandeAppli.js';
import { lireService } from '../profil.js';
import { decrireMenu } from '../decrire.js';
import { rayons } from '../rayons.js';
import { TEXTES } from '../textes.js';

const COMPTES = [DEMO_ACCOUNT_AMIR, DEMO_ACCOUNT];
const CLE_COMPTE = 'fastfood-appli-compte';
const CLE_LANGUE = 'fastfood-appli-langue';
const IDS = QR_IDS;

function stockage() {
  try { return window.localStorage; } catch { return null; }
}

// Même nettoyage qu'à la borne : on ne garde que des choix qui existent pour ce menu.
export function nettoyerMenu(item) {
  if (!item || !menuOf(item.menuId)) return null;
  const base = {
    menuId: item.menuId, qty: Number.isInteger(item.qty) ? Math.min(20, Math.max(1, item.qty)) : 1,
    protein: '', side: '', sauce: '', finish: '', finishType: '',
    removedIngredients: (item.removedIngredients || []).filter(i => (MENU_DEFAULTS[item.menuId] || []).includes(i)),
  };
  for (const field of requiredMenuFields(base)) {
    if (field !== 'finish' && choices(base, field).includes(item[field])) base[field] = item[field];
  }
  if (drinkChoices(base).includes(item.finish)) { base.finish = item.finish; base.finishType = 'drink'; }
  else if (dessertChoices(base).includes(item.finish)) { base.finish = item.finish; base.finishType = 'dessert'; }
  return base;
}

export default function AppliFidelite() {
  const [lang, setLang] = useState(() => {
    const l = stockage()?.getItem(CLE_LANGUE);
    return ['fr', 'en', 'es'].includes(l) ? l : 'fr';
  });
  const [compteId, setCompteId] = useState(() => stockage()?.getItem(CLE_COMPTE) || '');
  const [onglet, setOnglet] = useState('home');
  const [rayon, setRayon] = useState('all');
  const [items, setItems] = useState([]);
  const [extras, setExtras] = useState({});
  const [nextId, setNextId] = useState(1);
  const [service, setService] = useState('dine-in');
  const [edition, setEdition] = useState(null); // { item, id | null }
  const [enAttente, setEnAttente] = useState(null);
  const [ajoute, setAjoute] = useState('');

  const t = TEXTES[lang];
  const c = COPY[lang];
  const compte = COMPTES.find(a => a.id === compteId) || null;

  // Historique, points et commande en attente : relus à chaque connexion.
  const historique = useMemo(() => (compte ? readLoyaltyHistory(compte.id, IDS.menus, stockage()) : []), [compte]);
  const points = compte ? loadPoints(compte, stockage()) : 0;
  const recos = useMemo(() => recommandationsAmir(historique), [historique]);
  const [habituelle, ...autres] = recos.top3;

  useEffect(() => {
    if (!compte) return;
    setEnAttente(lireCommandeAppli(compte.id, stockage()));
    setService(lireService(compte.id, stockage()));
  }, [compte]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { window.scrollTo(0, 0); }, [onglet]);
  useEffect(() => {
    if (!ajoute) return undefined;
    const timer = setTimeout(() => setAjoute(''), 1800);
    return () => clearTimeout(timer);
  }, [ajoute]);

  const nbArticles = items.reduce((s, i) => s + i.qty, 0) + Object.values(extras).reduce((s, q) => s + q, 0);
  const total = rounded(items.reduce((s, i) => s + menuOf(i.menuId).price * i.qty, 0)
    + ALACARTE.reduce((s, e) => s + e.price * (extras[e.id] || 0), 0));
  const nom = id => menuOf(id).names[lang];
  const prixLot = menus => menus.reduce((s, m) => s + menuOf(m.menuId).price * (m.qty || 1), 0);

  function changerLangue(l) {
    setLang(l);
    try { stockage()?.setItem(CLE_LANGUE, l); } catch { /* stockage bloqué */ }
  }

  function connecter(id) {
    try { stockage()?.setItem(CLE_COMPTE, id); } catch { /* stockage bloqué */ }
    setCompteId(id);
    setOnglet('home');
  }

  function deconnecter() {
    try { stockage()?.removeItem(CLE_COMPTE); } catch { /* stockage bloqué */ }
    setCompteId('');
    setItems([]); setExtras({}); setEdition(null);
  }

  function ajouterMenus(menus) {
    const propres = menus.map(nettoyerMenu).filter(Boolean);
    if (!propres.length) return;
    setItems(old => [...old, ...propres.map((m, i) => ({ ...m, id: nextId + i }))]);
    setNextId(n => n + propres.length);
    setAjoute(propres.map(m => nom(m.menuId)).join(' + '));
  }

  // Ouvre la fiche d'un menu, pré-remplie avec les choix habituels du client.
  function ouvrirMenu(menuId) {
    const pref = preferencesAmir(historique, menuId);
    setEdition({ id: null, item: nettoyerMenu({ menuId, qty: 1, ...(pref || {}) }) });
  }

  function validerEdition() {
    const { id, item } = edition;
    if (id === null) {
      setItems(old => [...old, { ...item, id: nextId }]);
      setNextId(n => n + 1);
      setAjoute(nom(item.menuId));
    } else {
      setItems(old => old.map(i => (i.id === id ? { ...item, id } : i)));
    }
    setEdition(null);
  }

  function changerQte(id, delta) {
    setItems(old => old.map(i => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter(i => i.qty > 0));
  }

  function changerExtra(id, delta) {
    setExtras(old => {
      const q = Math.max(0, (old[id] || 0) + delta);
      const next = { ...old, [id]: q };
      if (!q) delete next[id];
      return next;
    });
    if (delta > 0) setAjoute(ALACARTE.find(e => e.id === id).names[lang]);
  }

  function envoyer() {
    const commande = enregistrerCommandeAppli(compte.id, {
      menus: items.map(({ id, ...reste }) => reste), extras, service,
    }, stockage());
    setEnAttente(commande);
    setItems([]); setExtras({});
    setOnglet('card');
  }

  function annulerCommande() {
    effacerCommandeAppli(compte.id, stockage());
    setEnAttente(null);
  }

  const qr = compte ? encoderCarte(compte.id, enAttente, IDS) : '';

  const langues = <div className="ap-lang" role="group" aria-label="Langue">
    {['fr', 'en', 'es'].map(l => <button key={l} type="button" className={lang === l ? 'active' : ''} onClick={() => changerLangue(l)}>{l.toUpperCase()}</button>)}
  </div>;

  // ---------- Connexion ----------
  if (!compte) {
    return <div className="ap">
      <header className="ap-top"><span className="ap-logo">🍔 FastFood</span>{langues}</header>
      <main className="ap-login">
        <h1>{t.appTitle}</h1>
        <p>{t.appSub}</p>
        {COMPTES.map(a => <button key={a.id} type="button" className="ap-account" onClick={() => connecter(a.id)}>
          <span className="ap-avatar" aria-hidden="true">{a.prenom[0]}</span>
          <span><strong>{t.loginAs(a.prenom)}</strong><small>{a.id} · ⭐ {loadPoints(a, stockage())} {t.points}</small></span>
          <b aria-hidden="true">→</b>
        </button>)}
      </main>
    </div>;
  }

  // ---------- Fiche de personnalisation ----------
  const fiche = edition && (() => {
    const { item } = edition;
    const menu = menuOf(item.menuId);
    const manquants = missingMenuFields(item);
    const changer = patch => setEdition(e => ({ ...e, item: { ...e.item, ...patch } }));
    const titreChamp = field => (field === 'protein' ? c.sections.protein
      : field === 'side' ? c.sections.side
        : field === 'sauce' ? (item.menuId === 'salade' ? c.sections.saladSauce : c.sections.sauce) : '');
    const badge = field => <span className={'ap-req' + (item[field] ? ' ok' : '')}>{item[field] ? '✓' : t.required}</span>;
    return <div className="ap-sheet-back" role="dialog" aria-modal="true" aria-label={menu.names[lang]}>
      <section className="ap-sheet">
        <div className="ap-sheet-head">
          <FoodPicture value={menu.image} className="ap-sheet-photo" />
          <div><h2>{menu.names[lang]}</h2><p>{menu.subtitles?.[lang]}</p><strong>{MONEY(menu.price, lang)}</strong></div>
          <button type="button" className="ap-close" aria-label="×" onClick={() => setEdition(null)}>×</button>
        </div>
        {(MENU_DEFAULTS[item.menuId] || []).length > 0 && <div className="ap-field">
          <h3>{t.removeIngredient}</h3>
          <div className="ap-chips">
            {MENU_DEFAULTS[item.menuId].map(ing => {
              const retire = item.removedIngredients.includes(ing);
              return <button key={ing} type="button" className={retire ? 'off' : ''} aria-pressed={!retire}
                onClick={() => changer({ removedIngredients: retire ? item.removedIngredients.filter(i => i !== ing) : [...item.removedIngredients, ing] })}>
                {retire ? '✕ ' : '✓ '}{optText(ing, lang)}{retire ? ' · ' + t.removed : ''}
              </button>;
            })}
          </div>
        </div>}
        {requiredMenuFields(item).filter(f => f !== 'finish').map(field => <div key={field} className="ap-field">
          <h3>{titreChamp(field)} {badge(field)}</h3>
          <PhotoChoice compact lang={lang} options={choices(item, field)} selected={item[field]} onSelect={v => changer({ [field]: v })} />
        </div>)}
        <div className="ap-field">
          <h3>{c.sections.finishTitle} {badge('finish')}</h3>
          <h4>{c.sections.drinkTitle}</h4>
          <PhotoChoice compact lang={lang} options={drinkChoices(item)} selected={item.finishType === 'drink' ? item.finish : ''}
            onSelect={v => changer({ finish: v, finishType: 'drink' })} />
          <h4>{c.sections.dessertTitle}</h4>
          <PhotoChoice compact lang={lang} options={dessertChoices(item)} selected={item.finishType === 'dessert' ? item.finish : ''}
            onSelect={v => changer({ finish: v, finishType: 'dessert' })} />
        </div>
        <div className="ap-sheet-foot">
          {manquants.length > 0 && <small>{c.missingHintPrefix}{manquants.map(f => c.fieldNames[f]).join(', ')}</small>}
          <button type="button" className="ap-primary" disabled={manquants.length > 0} onClick={validerEdition}>
            {edition.id === null ? t.addToCart : '✓'} · {MONEY(menu.price * item.qty, lang)}
          </button>
        </div>
      </section>
    </div>;
  })();

  // « Reprendre ma dernière commande » seulement si ce n'est pas déjà l'habituelle seule.
  const derniereUtile = recos.lastOrder.length > 1 || (recos.lastOrder.length === 1 && habituelle
    && decrireMenu(recos.lastOrder[0], 'fr', optText) + recos.lastOrder[0].menuId !== decrireMenu(habituelle.menu, 'fr', optText) + habituelle.menu.menuId);

  // ---------- Écrans ----------
  const accueil = <>
    {enAttente && <button type="button" className="ap-pending" onClick={() => setOnglet('card')}>
      <span aria-hidden="true">📲</span>{t.pending(enAttente.code)}<b aria-hidden="true">→</b>
    </button>}
    {habituelle && <section className="ap-hero">
      <small>{t.orderHabitual}</small>
      <div className="ap-hero-row">
        <FoodPicture value={menuOf(habituelle.menu.menuId).image} className="ap-hero-photo" />
        <div>
          <strong>{nom(habituelle.menu.menuId)}</strong>
          <span className="ap-desc">{decrireMenu(habituelle.menu, lang, optText)}</span>
          <em>{t.takenTimes(habituelle.fois, habituelle.total)}</em>
        </div>
      </div>
      <button type="button" className="ap-hero-btn" onClick={() => { ajouterMenus([habituelle.menu]); setOnglet('cart'); }}>
        {t.addToCart} · {MONEY(menuOf(habituelle.menu.menuId).price, lang)}
      </button>
    </section>}
    {derniereUtile && <button type="button" className="ap-row-btn" onClick={() => { ajouterMenus(recos.lastOrder); setOnglet('cart'); }}>
      <span aria-hidden="true">↺</span>
      <span><strong>{t.addLast}</strong><small>{recos.lastOrder.map(m => nom(m.menuId)).join(' + ')}</small></span>
      <b>{MONEY(prixLot(recos.lastOrder), lang)}</b>
    </button>}
    {autres.length > 0 && <>
      <h2 className="ap-h2">{t.favourites}</h2>
      <div className="ap-favs">
        {autres.map((row, i) => <article key={i} className="ap-fav">
          <FoodPicture value={menuOf(row.menu.menuId).image} className="ap-fav-photo" />
          <strong>{nom(row.menu.menuId)}</strong>
          <span className="ap-desc">{decrireMenu(row.menu, lang, optText)}</span>
          <button type="button" onClick={() => ajouterMenus([row.menu])}>+ {MONEY(menuOf(row.menu.menuId).price, lang)}</button>
        </article>)}
      </div>
    </>}
    <button type="button" className="ap-secondary" onClick={() => setOnglet('menu')}>{t.tabMenu} →</button>
  </>;

  const pop = recos.popularite;
  const carte = <>
    <div className="ap-tabs" role="group" aria-label={t.tabMenu}>
      {c.tabs.map(([id, label]) => <button key={id} type="button" className={rayon === id ? 'active' : ''} onClick={() => setRayon(id)}>{label}</button>)}
    </div>
    {rayons({ ordre: c.sectionsOrder, menus: MENUS, alacarte: ALACARTE, popularite: pop, textes: t, filtre: rayon }).map(sec => <section key={sec.id} className="ap-list">
      <h3 className="ap-section">{sec.titre}</h3>
      {sec.type === 'menu' && sec.produits.map(m => <button key={m.id} type="button" className="ap-item" onClick={() => ouvrirMenu(m.id)}>
        <FoodPicture value={m.image} className="ap-item-photo" />
        <span className="ap-item-text">
          {pop[m.id] > 0 && <em>{t.takenBadge(pop[m.id])}</em>}
          <strong>{m.names[lang]}</strong>
          <small>{m.subtitles?.[lang]}</small>
          <b>{MONEY(m.price, lang)}</b>
        </span>
        <span className="ap-plus" aria-hidden="true">+</span>
      </button>)}
      {sec.type === 'extra' && sec.produits.map(e => <div key={e.id} className="ap-item ap-item-small">
        <FoodPicture value={e.image} className="ap-item-photo" />
        <span className="ap-item-text"><strong>{e.names[lang]}</strong><b>{MONEY(e.price, lang)}</b></span>
        <span className="ap-qty">
          {extras[e.id] > 0 && <><button type="button" onClick={() => changerExtra(e.id, -1)} aria-label={t.remove}>−</button><span>{extras[e.id]}</span></>}
          <button type="button" className="add" onClick={() => changerExtra(e.id, 1)} aria-label={t.addToCart}>+</button>
        </span>
      </div>)}
    </section>)}
  </>;

  const panier = nbArticles === 0
    ? <div className="ap-empty"><span aria-hidden="true">🛒</span><p>{t.cartEmpty}</p>
      <button type="button" className="ap-secondary" onClick={() => setOnglet(habituelle ? 'home' : 'menu')}>{habituelle ? t.orderHabitual : t.tabMenu} →</button></div>
    : <>
      {items.map(i => <div key={i.id} className="ap-line">
        <FoodPicture value={menuOf(i.menuId).image} className="ap-line-photo" />
        <div className="ap-line-text">
          <strong>{nom(i.menuId)}</strong>
          <small>{decrireMenu(i, lang, optText)}</small>
          <button type="button" className="ap-link" onClick={() => setEdition({ id: i.id, item: { ...i } })}>{t.customise}</button>
        </div>
        <span className="ap-qty">
          <button type="button" onClick={() => changerQte(i.id, -1)} aria-label={t.remove}>−</button><span>{i.qty}</span>
          <button type="button" className="add" onClick={() => changerQte(i.id, 1)} aria-label="+">+</button>
        </span>
      </div>)}
      {Object.entries(extras).map(([id, q]) => {
        const e = ALACARTE.find(x => x.id === id);
        return <div key={id} className="ap-line">
          <FoodPicture value={e.image} className="ap-line-photo" />
          <div className="ap-line-text"><strong>{e.names[lang]}</strong><small>{MONEY(e.price, lang)}</small></div>
          <span className="ap-qty">
            <button type="button" onClick={() => changerExtra(id, -1)} aria-label={t.remove}>−</button><span>{q}</span>
            <button type="button" className="add" onClick={() => changerExtra(id, 1)} aria-label="+">+</button>
          </span>
        </div>;
      })}
      <h2 className="ap-h2">{t.service}</h2>
      <div className="ap-service">
        <button type="button" className={service === 'dine-in' ? 'active' : ''} onClick={() => setService('dine-in')}>🍽️ {t.dineIn}</button>
        <button type="button" className={service === 'take-away' ? 'active' : ''} onClick={() => setService('take-away')}>🛍️ {t.takeAway}</button>
      </div>
      <div className="ap-total"><span>{t.total}</span><strong>{MONEY(total, lang)}</strong></div>
      <p className="ap-points">⭐ {t.estimatedPoints(pointsGagnes(total))}</p>
      <p className="ap-note">{t.payAtKiosk}</p>
      <button type="button" className="ap-primary" onClick={envoyer}>{t.send} →</button>
    </>;

  const maCarte = <section className="ap-card">
    <h2>{t.cardTitle}</h2>
    <p>{enAttente ? t.cardWithOrder(enAttente.code) : t.cardAlone}</p>
    <div className="ap-qr"><QrCode texte={qr} taille={250} label={t.cardTitle + ' ' + compte.prenom} /></div>
    <strong className="ap-card-id">{compte.id} · ⭐ {points} {t.points}</strong>
    {enAttente && <div className="ap-card-order">
      {enAttente.menus.map((m, i) => <div key={i}><span>{(m.qty || 1) > 1 ? m.qty + ' × ' : ''}{nom(m.menuId)}</span><small>{decrireMenu(m, lang, optText)}</small></div>)}
      {Object.entries(enAttente.extras || {}).map(([id, q]) => <div key={id}><span>{q > 1 ? q + ' × ' : ''}{ALACARTE.find(e => e.id === id)?.names[lang]}</span></div>)}
      <p>{enAttente.service === 'take-away' ? '🛍️ ' + t.takeAway : '🍽️ ' + t.dineIn}</p>
      <button type="button" className="ap-link danger" onClick={annulerCommande}>{t.cancelOrder}</button>
    </div>}
  </section>;

  const histo = historique.length === 0 ? <p className="ap-empty">{t.historyEmpty}</p>
    : <div className="ap-history">{historique.slice(0, 10).map((cmd, i) => <article key={i}>
      <header><span>{cmd.date ? new Date(cmd.date).toLocaleDateString(lang) : ''}</span><b>{MONEY(prixLot(cmd.items), lang)}</b></header>
      {cmd.items.map((m, j) => <p key={j}><strong>{(m.qty || 1) > 1 ? m.qty + ' × ' : ''}{nom(m.menuId)}</strong> <small>{decrireMenu(m, lang, optText)}</small></p>)}
      <button type="button" className="ap-link" onClick={() => { ajouterMenus(cmd.items); setOnglet('cart'); }}>↺ {t.reorder}</button>
    </article>)}</div>;

  const ecrans = { home: accueil, menu: carte, cart: panier, card: maCarte, history: histo };
  const onglets = [['home', '🏠', t.tabHome], ['menu', '🍔', t.tabMenu], ['cart', '🛒', t.tabCart], ['card', '📲', t.tabCard], ['history', '🕘', t.tabHistory]];

  return <div className="ap">
    <header className="ap-top">
      <span className="ap-logo">🍔 FastFood</span>
      {langues}
    </header>
    <div className="ap-hello">
      <span>👋 <strong>{compte.prenom}</strong></span>
      <span className="ap-badge">⭐ {points} {t.points}</span>
      <button type="button" className="ap-link" onClick={deconnecter}>{t.logout}</button>
    </div>
    <main className="ap-main">{ecrans[onglet]}</main>
    {ajoute && <div className="ap-toast" role="status">✓ {ajoute}</div>}
    <nav className="ap-nav" aria-label="Navigation">
      {onglets.map(([id, icone, label]) => <button key={id} type="button" className={onglet === id ? 'active' : ''} onClick={() => setOnglet(id)}>
        <span aria-hidden="true">{icone}</span>{label}
        {id === 'cart' && nbArticles > 0 && <b>{nbArticles}</b>}
        {id === 'card' && enAttente && <b>1</b>}
      </button>)}
    </nav>
    {fiche}
  </div>;
}
