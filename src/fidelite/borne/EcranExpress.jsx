// Borne, profil « habitué pressé » : tout pour commander en un minimum de touches.
//  CONTENU      habituelle, « comme la dernière fois », favoris, carte triée par ses habitudes
//  PRÉSENTATION une seule page courte, cartes compactes, panier toujours visible à droite
//  DIALOGUE     une touche = un menu avec ses choix habituels, pas de vente additionnelle,
//               service mémorisé, retour possible à l'affichage classique
import { useState } from 'react';
import { decrireMenu } from '../decrire.js';
import { rayons } from '../rayons.js';

const memeCommande = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export default function EcranExpress({
  lang, t, tabs, ordre, ui, menus, alacarte, top3, lastOrder, popularite,
  items, extras, total, service,
  onAddMenus, onAddMenu, onExtra, onQty, onEdit, onToggleService, onPay, onClassic,
}) {
  const { FoodPicture, MONEY, menuOf, extraOf, optText, serviceLabel } = ui;
  const [onglet, setOnglet] = useState('all');
  const [habituelle, ...autres] = top3;
  const nom = id => menuOf(id).names[lang];
  // « Comme la dernière fois » seulement si ce n'est pas déjà l'habituelle seule.
  const derniereUtile = lastOrder.length > 0 && !(lastOrder.length === 1 && habituelle && memeCommande(
    { ...lastOrder[0], qty: 1 }, { ...habituelle.menu, qty: 1 }));
  const sections = rayons({ ordre, menus, alacarte, popularite, textes: t, filtre: onglet });
  const extrasListe = Object.entries(extras).filter(([, q]) => q > 0);
  const vide = items.length === 0 && extrasListe.length === 0;

  return <main className="content fid-express">
    <div className="fid-col">
      <h1 className="fid-title">{t.expressHello}</h1>

      {habituelle && <button type="button" className="fid-shortcut fid-main" onClick={() => onAddMenus([habituelle.menu])}>
        <FoodPicture value={menuOf(habituelle.menu.menuId).image} className="fid-line-photo" />
        <span className="fid-shortcut-text">
          <small>{t.habitual} · {t.oneTouch}</small>
          <strong>{nom(habituelle.menu.menuId)}</strong>
          <em>{decrireMenu(habituelle.menu, lang, optText)}</em>
          <em>{t.takenTimes(habituelle.fois, habituelle.total)}</em>
        </span>
        <b>{MONEY(menuOf(habituelle.menu.menuId).price, lang)} +</b>
      </button>}

      {derniereUtile && <button type="button" className="fid-shortcut" onClick={() => onAddMenus(lastOrder)}>
        <span className="fid-shortcut-icon" aria-hidden="true">↺</span>
        <span className="fid-shortcut-text">
          <small>{t.lastTime}</small>
          <strong>{lastOrder.map(m => nom(m.menuId)).join(' + ')}</strong>
        </span>
        <b>{MONEY(lastOrder.reduce((s, m) => s + menuOf(m.menuId).price * (m.qty || 1), 0), lang)} +</b>
      </button>}

      {autres.length > 0 && <>
        <h2 className="fid-h2">{t.alsoLike}</h2>
        <div className="fid-suggestions">
          {autres.map((row, i) => <button key={i} type="button" className="fid-suggestion" onClick={() => onAddMenus([row.menu])}>
            <strong>{nom(row.menu.menuId)} +</strong>
            <span>{decrireMenu(row.menu, lang, optText)}</span>
            <small>{t.takenTimes(row.fois, row.total)}</small>
          </button>)}
        </div>
      </>}

      <h2 className="fid-h2 fid-carte-title">{t.fullMenu}</h2>
      <div className="fid-tabs" role="group" aria-label={t.fullMenu}>
        {tabs.map(([id, label]) => <button key={id} type="button" className={onglet === id ? 'active' : ''} onClick={() => setOnglet(id)}>{label}</button>)}
      </div>
      {sections.map(sec => <section key={sec.id} className="fid-section" aria-label={sec.titre}>
        <h3 className="fid-section-title">{sec.titre}</h3>
        <div className={'fid-grid' + (sec.type === 'extra' ? ' fid-grid-small' : '')}>
          {sec.type === 'menu' && sec.produits.map(menu => <button key={menu.id} type="button" className="fid-tile" onClick={() => onAddMenu(menu.id)}>
            {popularite[menu.id] > 0 && <span className="fid-badge">{t.takenBadge(popularite[menu.id])}</span>}
            <FoodPicture value={menu.image} className="fid-tile-photo" />
            <strong>{menu.names[lang]}</strong>
            <span className="fid-tile-price">{MONEY(menu.price, lang)} <b>+</b></span>
          </button>)}
          {sec.type === 'extra' && sec.produits.map(ex => <button key={ex.id} type="button" className="fid-tile fid-tile-small" onClick={() => onExtra(ex.id, 1)}>
            {extras[ex.id] > 0 && <span className="fid-badge fid-badge-in">× {extras[ex.id]}</span>}
            <FoodPicture value={ex.image} className="fid-tile-photo" />
            <strong>{ex.names[lang]}</strong>
            <span className="fid-tile-price">{MONEY(ex.price, lang)} <b>+</b></span>
          </button>)}
        </div>
      </section>)}
      <button type="button" className="back-link" onClick={onClassic}>{t.classic} →</button>
    </div>

    <aside className="fid-cart" aria-label={t.myOrder}>
      <div className="fid-cart-head">
        <h2>{t.myOrder}</h2>
        <button type="button" className="fid-service" onClick={onToggleService}>
          <strong>{serviceLabel(service)}</strong> <span>({t.change})</span>
        </button>
      </div>
      {vide && <p className="fid-empty">{t.emptyOrder}</p>}
      <div className="fid-cart-lines">
      {items.map(item => <div key={item.id} className="fid-cart-line">
        <div><strong>{nom(item.menuId)}</strong><small>{decrireMenu(item, lang, optText)}</small></div>
        <div className="fid-cart-actions">
          <button type="button" onClick={() => onQty(item.id, -1)} aria-label={t.remove}>−</button>
          <span>{item.qty || 1}</span>
          <button type="button" onClick={() => onQty(item.id, 1)} aria-label="+">+</button>
          <button type="button" className="fid-edit" onClick={() => onEdit(item.id)}>{t.edit}</button>
        </div>
      </div>)}
      {extrasListe.map(([id, q]) => <div key={id} className="fid-cart-line">
        <div><strong>{extraOf(id).names[lang]}</strong></div>
        <div className="fid-cart-actions">
          <button type="button" onClick={() => onExtra(id, -1)} aria-label={t.remove}>−</button>
          <span>{q}</span>
          <button type="button" onClick={() => onExtra(id, 1)} aria-label="+">+</button>
        </div>
      </div>)}
      </div>
      <div className="fid-cart-foot">
        <div className="fid-cart-total"><span>{t.total}</span><strong>{MONEY(total, lang)}</strong></div>
        <button type="button" className="primary fid-pay" disabled={vide} onClick={onPay}>{t.pay} →</button>
      </div>
    </aside>
  </main>;
}
