// Interface téléphone dédiée à la commande anticipée + transfert QR vers la borne Famille.
// Aucun paiement sur téléphone : tout est chargé dans le panier de la borne au scan,
// où la détection Mode Famille de Hiba (au moins 1 menu adulte + 1 menu enfant) s'applique.
import { useEffect, useMemo, useState } from 'react';
import {
  MENUS, ALACARTE, MENU_DEFAULTS, COPY, MONEY, menuOf, optText,
  choices, drinkChoices, dessertChoices, FoodPicture, PhotoChoice, QR_IDS,
} from '../App.jsx';
import {
  DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR, eligibleFamily,
  requiredMenuFields, missingMenuFields, rounded,
} from '../famille/famille.js';
import { readLoyaltyHistory } from '../famille/fideliteHistorique.js';
import { loadPoints, pointsGagnes } from '../famille/fidelitePoints.js';
import { recommandationsAmir, preferencesAmir } from '../famille/amirBridge.js';
import QrCode from '../famille/QrCode.jsx';
import { encoderCarteTelephone } from './qrCommande.js';
import {
  lireCommandeTelephone, enregistrerCommandeTelephone, effacerCommandeTelephone,
  lireServiceTelephone, memoriserServiceTelephone,
} from './stockageTelephone.js';
import { resumerCommande } from './adaptationScan.js';
import { TEXTES_TELEPHONE } from './textesTelephone.js';

const COMPTES = [DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR];
const CLE_COMPTE = 'fastfood-telephone-compte';
const CLE_LANGUE = 'fastfood-telephone-langue';

const GROUPES_ALACARTE = [
  { id: 'alacarte-burgers', kinds: ['burger', 'snack'], key: 'groupBurgers' },
  { id: 'alacarte-sides', kinds: ['side'], key: 'groupSides' },
  { id: 'alacarte-drinks', kinds: ['drink'], key: 'groupDrinks' },
  { id: 'alacarte-desserts', kinds: ['dessert'], key: 'groupDesserts' },
];

function obtenirStockage() {
  try { return window.localStorage; } catch { return null; }
}

function nettoyerMenuMobile(item) {
  if (!item || !menuOf(item.menuId)) return null;
  const base = {
    menuId: item.menuId,
    qty: Number.isInteger(item.qty) ? Math.min(20, Math.max(1, item.qty)) : 1,
    protein: '',
    side: '',
    sauce: '',
    finish: '',
    finishType: '',
    removedIngredients: (item.removedIngredients || []).filter(ing =>
      (MENU_DEFAULTS[item.menuId] || []).includes(ing)
    ),
  };
  for (const field of requiredMenuFields(base)) {
    if (field !== 'finish' && choices(base, field).includes(item[field])) {
      base[field] = item[field];
    }
  }
  if (drinkChoices(base).includes(item.finish)) {
    base.finish = item.finish;
    base.finishType = 'drink';
  } else if (dessertChoices(base).includes(item.finish)) {
    base.finish = item.finish;
    base.finishType = 'dessert';
  }
  return base;
}

export default function TelephoneApp() {
  const [lang, setLang] = useState(() => {
    const saved = obtenirStockage()?.getItem(CLE_LANGUE);
    return ['fr', 'en', 'es'].includes(saved) ? saved : 'fr';
  });
  const [compteId, setCompteId] = useState(() => obtenirStockage()?.getItem(CLE_COMPTE) || '');
  const [onglet, setOnglet] = useState('home');
  const [rayon, setRayon] = useState('all');
  const [items, setItems] = useState([]);
  const [extras, setExtras] = useState({});
  const [nextId, setNextId] = useState(1);
  const [service, setService] = useState('dine-in');
  const [edition, setEdition] = useState(null);
  const [enAttente, setEnAttente] = useState(null);
  const [toast, setToast] = useState('');

  const t = TEXTES_TELEPHONE[lang];
  const c = COPY[lang];
  const compte = COMPTES.find(a => a.id === compteId) || null;

  const historique = useMemo(
    () => (compte ? readLoyaltyHistory(compte.id, QR_IDS.menus, obtenirStockage()) : []),
    [compte]
  );
  const points = compte ? loadPoints(compte, obtenirStockage()) : 0;
  const recos = useMemo(() => recommandationsAmir(historique), [historique]);
  const [habituelle, ...autresFavs] = recos.top3;

  useEffect(() => {
    if (!compte) return;
    const storage = obtenirStockage();
    setEnAttente(lireCommandeTelephone(compte.id, storage));
    setService(lireServiceTelephone(compte.id, storage));
  }, [compte]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { window.scrollTo(0, 0); }, [onglet]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const nbArticles = items.reduce((s, i) => s + i.qty, 0) + Object.values(extras).reduce((s, q) => s + q, 0);
  const total = rounded(
    items.reduce((s, i) => s + menuOf(i.menuId).price * i.qty, 0)
    + ALACARTE.reduce((s, e) => s + e.price * (extras[e.id] || 0), 0)
  );
  const estEligibleFamille = eligibleFamily(items, MENUS);
  const attenteEligibleFamille = enAttente ? eligibleFamily(enAttente.menus || [], MENUS) : false;

  function changerLangue(l) {
    setLang(l);
    try { obtenirStockage()?.setItem(CLE_LANGUE, l); } catch { /* stockage bloqué */ }
  }

  function connecter(id) {
    try { obtenirStockage()?.setItem(CLE_COMPTE, id); } catch { /* stockage bloqué */ }
    setCompteId(id);
    setOnglet('home');
  }

  function deconnecter() {
    try { obtenirStockage()?.removeItem(CLE_COMPTE); } catch { /* stockage bloqué */ }
    setCompteId('');
    setItems([]);
    setExtras({});
    setEdition(null);
  }

  function ajouterMenus(menus) {
    const propres = menus.map(nettoyerMenuMobile).filter(Boolean);
    if (!propres.length) return;
    setItems(old => [...old, ...propres.map((m, i) => ({ ...m, id: nextId + i }))]);
    setNextId(n => n + propres.length);
    setToast(propres.map(m => menuOf(m.menuId).names[lang]).join(' + '));
  }

  function ouvrirMenu(menuId) {
    const pref = preferencesAmir(historique, menuId);
    setEdition({ id: null, item: nettoyerMenuMobile({ menuId, qty: 1, ...(pref || {}) }) });
  }

  function validerEdition() {
    const { id, item } = edition;
    if (id === null) {
      setItems(old => [...old, { ...item, id: nextId }]);
      setNextId(n => n + 1);
      setToast(menuOf(item.menuId).names[lang]);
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
    if (delta > 0) setToast(ALACARTE.find(e => e.id === id).names[lang]);
  }

  function genererQr() {
    const storage = obtenirStockage();
    const commande = enregistrerCommandeTelephone(
      compte.id,
      { menus: items.map(({ id, ...reste }) => reste), extras, service },
      storage
    );
    memoriserServiceTelephone(compte.id, service, storage);
    setEnAttente(commande);
    setItems([]);
    setExtras({});
    setOnglet('qr');
  }

  function annulerEnAttente() {
    effacerCommandeTelephone(compte.id, obtenirStockage());
    setEnAttente(null);
  }

  const qrTexte = compte ? encoderCarteTelephone(compte.id, enAttente, QR_IDS) : '';

  const selecteurLangue = (
    <div className="tel-lang" role="group" aria-label="Langue">
      {['fr', 'en', 'es'].map(l => (
        <button key={l} type="button" className={lang === l ? 'active' : ''} onClick={() => changerLangue(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  if (!compte) {
    return (
      <div className="tel">
        <header className="tel-top">
          <span className="tel-logo">🍔 FastFood</span>
          {selecteurLangue}
        </header>
        <main className="tel-login">
          <h1>{t.appTitle}</h1>
          <p>{t.appSub}</p>
          {COMPTES.map(a => (
            <button key={a.id} type="button" className="tel-account" onClick={() => connecter(a.id)}>
              <span className="tel-avatar" aria-hidden="true">{a.prenom[0]}</span>
              <span>
                <strong>{t.loginAs(a.prenom)}</strong>
                <small>{a.id} · ⭐ {loadPoints(a, obtenirStockage())} {t.points}</small>
              </span>
              <b aria-hidden="true">→</b>
            </button>
          ))}
        </main>
      </div>
    );
  }

  const fiche = edition && (() => {
    const { item } = edition;
    const menu = menuOf(item.menuId);
    const manquants = missingMenuFields(item);
    const changer = patch => setEdition(e => ({ ...e, item: { ...e.item, ...patch } }));
    const titreChamp = field => (
      field === 'protein' ? c.sections.protein
        : field === 'side' ? c.sections.side
          : field === 'sauce' ? (item.menuId === 'salade' ? c.sections.saladSauce : c.sections.sauce) : ''
    );
    const badge = field => (
      <span className={'tel-req' + (item[field] ? ' ok' : '')}>{item[field] ? '✓' : t.required}</span>
    );

    return (
      <div className="tel-sheet-back" role="dialog" aria-modal="true" aria-label={menu.names[lang]}>
        <section className="tel-sheet">
          <div className="tel-sheet-head">
            <FoodPicture value={menu.image} className="tel-sheet-photo" />
            <div>
              <h2>{menu.names[lang]}</h2>
              <p>{menu.subtitles?.[lang]}</p>
              <strong>{MONEY(menu.price, lang)}</strong>
            </div>
            <button type="button" className="tel-close" aria-label="×" onClick={() => setEdition(null)}>×</button>
          </div>

          {(MENU_DEFAULTS[item.menuId] || []).length > 0 && (
            <div className="tel-field">
              <h3>{t.removeIngredient}</h3>
              <div className="tel-chips">
                {MENU_DEFAULTS[item.menuId].map(ing => {
                  const retire = item.removedIngredients.includes(ing);
                  return (
                    <button
                      key={ing}
                      type="button"
                      className={retire ? 'off' : ''}
                      aria-pressed={!retire}
                      onClick={() => changer({
                        removedIngredients: retire
                          ? item.removedIngredients.filter(i => i !== ing)
                          : [...item.removedIngredients, ing],
                      })}
                    >
                      {retire ? '✕ ' : '✓ '}{optText(ing, lang)}{retire ? ' · ' + t.removed : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {requiredMenuFields(item).filter(f => f !== 'finish').map(field => (
            <div key={field} className="tel-field">
              <h3>{titreChamp(field)} {badge(field)}</h3>
              <PhotoChoice
                compact
                lang={lang}
                options={choices(item, field)}
                selected={item[field]}
                onSelect={val => changer({ [field]: val })}
              />
            </div>
          ))}

          <div className="tel-field">
            <h3>{c.sections.finishTitle} {badge('finish')}</h3>
            <h4>{c.sections.drinkTitle}</h4>
            <PhotoChoice
              compact
              lang={lang}
              options={drinkChoices(item)}
              selected={item.finishType === 'drink' ? item.finish : ''}
              onSelect={val => changer({ finish: val, finishType: 'drink' })}
            />
            <h4>{c.sections.dessertTitle}</h4>
            <PhotoChoice
              compact
              lang={lang}
              options={dessertChoices(item)}
              selected={item.finishType === 'dessert' ? item.finish : ''}
              onSelect={val => changer({ finish: val, finishType: 'dessert' })}
            />
          </div>

          <div className="tel-sheet-foot">
            {manquants.length > 0 && (
              <small>{c.missingHintPrefix}{manquants.map(f => c.fieldNames[f]).join(', ')}</small>
            )}
            <button type="button" className="tel-primary" disabled={manquants.length > 0} onClick={validerEdition}>
              {edition.id === null ? t.addToCart : '✓'} · {MONEY(menu.price * item.qty, lang)}
            </button>
          </div>
        </section>
      </div>
    );
  })();

  const sections = c.sectionsOrder
    .filter(sec => rayon === 'all' || sec.id === rayon)
    .flatMap(sec => {
      if (sec.id === 'alacarte') {
        return GROUPES_ALACARTE.map(g => ({
          id: g.id,
          titre: t[g.key],
          type: 'extra',
          produits: ALACARTE.filter(p => g.kinds.includes(p.kind)),
        })).filter(s => s.produits.length > 0);
      }
      const menus = MENUS
        .filter(m => m.category === sec.id)
        .sort((a, b) => (recos.popularite[b.id] || 0) - (recos.popularite[a.id] || 0));
      return menus.length ? [{ id: sec.id, titre: sec.title, type: 'menu', produits: menus }] : [];
    });

  const vueAccueil = (
    <>
      {enAttente && (
        <button type="button" className="tel-pending" onClick={() => setOnglet('qr')}>
          <span aria-hidden="true">📲</span>
          {t.pendingBanner(enAttente.code)}
          <b aria-hidden="true">→</b>
        </button>
      )}

      {habituelle && (
        <section className="tel-hero">
          <small>{t.habitualEyebrow}</small>
          <div className="tel-hero-row">
            <FoodPicture value={menuOf(habituelle.menu.menuId).image} className="tel-hero-photo" />
            <div>
              <strong>{menuOf(habituelle.menu.menuId).names[lang]}</strong>
              <span className="tel-desc">{resumerCommande(habituelle.menu, lang, optText)}</span>
              <em>{t.takenTimes(habituelle.fois, habituelle.total)}</em>
            </div>
          </div>
          <button
            type="button"
            className="tel-hero-btn"
            onClick={() => { ajouterMenus([habituelle.menu]); setOnglet('cart'); }}
          >
            {t.addToCart} · {MONEY(menuOf(habituelle.menu.menuId).price, lang)}
          </button>
        </section>
      )}

      {recos.lastOrder.length > 0 && (
        <button
          type="button"
          className="tel-row-btn"
          onClick={() => { ajouterMenus(recos.lastOrder); setOnglet('cart'); }}
        >
          <span aria-hidden="true">↺</span>
          <span>
            <strong>{t.habitualCta}</strong>
            <small>{recos.lastOrder.map(m => menuOf(m.menuId)?.names[lang]).filter(Boolean).join(' + ')}</small>
          </span>
          <b>{MONEY(recos.lastOrder.reduce((s, m) => s + (menuOf(m.menuId)?.price || 0) * (m.qty || 1), 0), lang)}</b>
        </button>
      )}

      {autresFavs.length > 0 && (
        <>
          <h2 className="tel-h2">{t.favorites}</h2>
          <div className="tel-favs">
            {autresFavs.map(row => {
              const m = menuOf(row.menu.menuId);
              return (
                <article key={m.id} className="tel-fav">
                  <FoodPicture value={m.image} className="tel-fav-photo" />
                  <strong>{m.names[lang]}</strong>
                  <span className="tel-desc">{resumerCommande(row.menu, lang, optText)}</span>
                  <button type="button" onClick={() => ajouterMenus([row.menu])}>+ {MONEY(m.price, lang)}</button>
                </article>
              );
            })}
          </div>
        </>
      )}

      <button type="button" className="tel-secondary" onClick={() => setOnglet('menu')}>
        🍔 {t.browseMenu} →
      </button>
    </>
  );

  const vueCarte = (
    <>
      <div className="tel-tabs" role="tablist">
        {c.tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={rayon === id}
            className={rayon === id ? 'active' : ''}
            onClick={() => setRayon(id)}
          >
            {id === 'all' ? t.allMenus : label}
          </button>
        ))}
      </div>

      <div className="tel-list">
        {sections.map(sec => (
          <section key={sec.id}>
            <h2 className="tel-section">{sec.titre}</h2>
            <div className="tel-list">
              {sec.produits.map(prod => {
                if (sec.type === 'menu') {
                  const nb = recos.popularite[prod.id];
                  return (
                    <button key={prod.id} type="button" className="tel-item" onClick={() => ouvrirMenu(prod.id)}>
                      <FoodPicture value={prod.image} className="tel-item-photo" />
                      <span className="tel-item-text">
                        {nb > 0 && <em>⭐ ×{nb}</em>}
                        <strong>{prod.names[lang]}</strong>
                        <small>{prod.subtitles?.[lang]}</small>
                        <b>{MONEY(prod.price, lang)}</b>
                      </span>
                      <span className="tel-plus" aria-hidden="true">+</span>
                    </button>
                  );
                }
                const qty = extras[prod.id] || 0;
                return (
                  <div key={prod.id} className="tel-item tel-item-small">
                    <FoodPicture value={prod.image} className="tel-item-photo" />
                    <span className="tel-item-text">
                      <strong>{prod.names[lang]}</strong>
                      <small>{prod.subtitles?.[lang]}</small>
                      <b>{MONEY(prod.price, lang)}</b>
                    </span>
                    <span className="tel-qty">
                      {qty > 0 && (
                        <>
                          <button type="button" onClick={() => changerExtra(prod.id, -1)}>−</button>
                          <span>{qty}</span>
                        </>
                      )}
                      <button type="button" className="add" onClick={() => changerExtra(prod.id, 1)}>+</button>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );

  const vuePanier = nbArticles === 0 ? (
    <div className="tel-empty">
      <span aria-hidden="true">🛒</span>
      <p>{t.cartEmpty}</p>
      <button type="button" className="tel-primary" onClick={() => setOnglet('menu')}>{t.browseMenu}</button>
    </div>
  ) : (
    <>
      {items.map(i => (
        <div key={i.id} className="tel-line">
          <FoodPicture value={menuOf(i.menuId).image} className="tel-line-photo" />
          <div className="tel-line-text">
            <strong>{menuOf(i.menuId).names[lang]}</strong>
            <small>{resumerCommande(i, lang, optText)}</small>
            <button type="button" className="tel-link" onClick={() => setEdition({ id: i.id, item: { ...i } })}>
              {t.customise}
            </button>
          </div>
          <span className="tel-qty">
            <button type="button" onClick={() => changerQte(i.id, -1)}>−</button>
            <span>{i.qty}</span>
            <button type="button" className="add" onClick={() => changerQte(i.id, 1)}>+</button>
          </span>
        </div>
      ))}

      {Object.entries(extras).map(([id, q]) => {
        const ex = ALACARTE.find(x => x.id === id);
        return (
          <div key={id} className="tel-line">
            <FoodPicture value={ex.image} className="tel-line-photo" />
            <div className="tel-line-text">
              <strong>{ex.names[lang]}</strong>
              <small>{MONEY(ex.price, lang)}</small>
            </div>
            <span className="tel-qty">
              <button type="button" onClick={() => changerExtra(id, -1)}>−</button>
              <span>{q}</span>
              <button type="button" className="add" onClick={() => changerExtra(id, 1)}>+</button>
            </span>
          </div>
        );
      })}

      <h2 className="tel-h2">{t.service}</h2>
      <div className="tel-service">
        <button type="button" className={service === 'dine-in' ? 'active' : ''} onClick={() => setService('dine-in')}>
          🍽️ {t.dineIn}
        </button>
        <button type="button" className={service === 'take-away' ? 'active' : ''} onClick={() => setService('take-away')}>
          🛍️ {t.takeAway}
        </button>
      </div>

      <div className={'tel-family-pill' + (estEligibleFamille ? ' ok' : '')} role="status">
        {estEligibleFamille ? t.familyEligibleNote : t.familyHintNote}
      </div>

      <div className="tel-total">
        <span>{t.total}</span>
        <strong>{MONEY(total, lang)}</strong>
      </div>
      <p className="tel-points">⭐ {t.estimatedPoints(pointsGagnes(total))}</p>
      <p className="tel-note">{t.payAtKiosk}</p>
      <button type="button" className="tel-primary" onClick={genererQr}>{t.generateQr}</button>
    </>
  );

  const vueQr = (
    <section className="tel-card">
      <h2>{t.qrTitle}</h2>
      <p>{enAttente ? t.qrWithOrder(enAttente.code) : t.qrAlone}</p>
      <div className="tel-qr">
        <QrCode texte={qrTexte} taille={250} label={t.qrTitle + ' ' + compte.prenom} />
      </div>
      <strong className="tel-card-id">{compte.id} · ⭐ {points} {t.points}</strong>
      {enAttente && (
        <div className="tel-card-order">
          <div className={'tel-family-pill' + (attenteEligibleFamille ? ' ok' : '')}>
            {attenteEligibleFamille ? t.familyEligibleNote : t.familyHintNote}
          </div>
          {enAttente.menus.map((m, idx) => (
            <div key={idx}>
              <span>{(m.qty || 1) > 1 ? `${m.qty} × ` : ''}{menuOf(m.menuId)?.names[lang]}</span>
              <small>{resumerCommande(m, lang, optText)}</small>
            </div>
          ))}
          {Object.entries(enAttente.extras || {}).map(([id, q]) => (
            <div key={id}>
              <span>{q > 1 ? `${q} × ` : ''}{ALACARTE.find(e => e.id === id)?.names[lang]}</span>
            </div>
          ))}
          <p>{enAttente.service === 'take-away' ? '🛍️ ' + t.takeAway : '🍽️ ' + t.dineIn}</p>
          <button type="button" className="tel-link danger" onClick={annulerEnAttente}>
            {t.cancelPending}
          </button>
        </div>
      )}
    </section>
  );

  const vueHistorique = historique.length === 0 ? (
    <p className="tel-empty">{t.historyEmpty}</p>
  ) : (
    <div className="tel-history">
      {historique.slice(0, 10).map((cmd, idx) => (
        <article key={idx}>
          <header>
            <span>{cmd.date ? new Date(cmd.date).toLocaleDateString(lang) : ''}</span>
            <b>{MONEY(cmd.items.reduce((s, m) => s + (menuOf(m.menuId)?.price || 0) * (m.qty || 1), 0), lang)}</b>
          </header>
          {cmd.items.map((m, j) => (
            <p key={j}>
              <strong>{(m.qty || 1) > 1 ? `${m.qty} × ` : ''}{menuOf(m.menuId)?.names[lang]}</strong>{' '}
              <small>{resumerCommande(m, lang, optText)}</small>
            </p>
          ))}
          <button type="button" className="tel-link" onClick={() => { ajouterMenus(cmd.items); setOnglet('cart'); }}>
            ↺ {t.reorder}
          </button>
        </article>
      ))}
    </div>
  );

  const vues = { home: vueAccueil, menu: vueCarte, cart: vuePanier, qr: vueQr, history: vueHistorique };
  const onglets = [
    ['home', '🏠', t.tabHome],
    ['menu', '🍔', t.tabMenu],
    ['cart', '🛒', t.tabCart],
    ['qr', '📲', t.tabQr],
    ['history', '🕘', t.tabHistory],
  ];

  return (
    <div className="tel">
      <header className="tel-top">
        <span className="tel-logo">🍔 FastFood</span>
        {selecteurLangue}
      </header>
      <div className="tel-hello">
        <span>👋 <strong>{compte.prenom}</strong></span>
        <span className="tel-badge">⭐ {points} {t.points}</span>
        <button type="button" className="tel-link" onClick={deconnecter}>{t.logout}</button>
      </div>
      <main className="tel-main">{vues[onglet]}</main>
      {toast && <div className="tel-toast" role="status">✓ {toast}</div>}
      <nav className="tel-nav" aria-label="Navigation">
        {onglets.map(([id, icone, label]) => (
          <button key={id} type="button" className={onglet === id ? 'active' : ''} onClick={() => setOnglet(id)}>
            <span aria-hidden="true">{icone}</span>
            {label}
            {id === 'cart' && nbArticles > 0 && <b>{nbArticles}</b>}
            {id === 'qr' && enAttente && <b>1</b>}
          </button>
        ))}
      </nav>
      {fiche}
    </div>
  );
}
