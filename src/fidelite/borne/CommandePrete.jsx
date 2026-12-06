// Borne, profil « commande anticipée » : la commande vient du QR de l'appli.
// Adaptation du DIALOGUE : aucune étape de choix, le client vérifie puis paie.
import { decrireMenu } from '../decrire.js';
import { recompense } from '../recompenses.js';

export default function CommandePrete({ lang, t, ui, code, items, extras, recompenses = [], famille = null, service, total, onPay, onEdit }) {
  const { FoodPicture, MONEY, menuOf, extraOf, optText, serviceLabel } = ui;
  return <main className="content fid-ready">
    <p className="eyebrow">⭐ {t.readyEyebrow}{code ? ' · ' + code : ''}</p>
    <h1>{t.readyTitle}</h1>
    <p className="fid-sub">{t.readySub}</p>
    <div className="fid-ready-list">
      {items.map(item => {
        const menu = menuOf(item.menuId);
        return <article key={item.id} className="fid-line">
          <FoodPicture value={menu.image} className="fid-line-photo" />
          <div className="fid-line-text">
            <strong>{(item.qty || 1) > 1 ? item.qty + ' × ' : ''}{menu.names[lang]}</strong>
            <small>{decrireMenu(item, lang, optText)}</small>
          </div>
          <b>{MONEY(menu.price * (item.qty || 1), lang)}</b>
        </article>;
      })}
      {Object.entries(extras).filter(([, q]) => q > 0).map(([id, q]) => {
        const ex = extraOf(id);
        return <article key={id} className="fid-line">
          <FoodPicture value={ex.image} className="fid-line-photo" />
          <div className="fid-line-text"><strong>{q > 1 ? q + ' × ' : ''}{ex.names[lang]}</strong></div>
          <b>{MONEY(ex.price * q, lang)}</b>
        </article>;
      })}
      {recompenses.map(id => {
        const r = recompense(id);
        const ex = extraOf(r.extraId);
        return <article key={id} className="fid-line fid-line-gift">
          <FoodPicture value={ex.image} className="fid-line-photo" />
          <div className="fid-line-text"><strong>🎁 {ex.names[lang]}</strong><small>{t.rewardFree} · −{t.rewardPts(r.points)}</small></div>
          <b>{MONEY(0, lang)}</b>
        </article>;
      })}
      {famille && <article className="fid-line fid-line-family">
        <span className="fid-line-photo fid-family-icon" aria-hidden="true">👨‍👩‍👧</span>
        <div className="fid-line-text"><strong>{famille.label}</strong></div>
        <b>−{MONEY(famille.montant, lang)}</b>
      </article>}
    </div>
    <div className="fid-ready-foot">
      <span>{serviceLabel(service)}</span>
      <strong>{t.total} {MONEY(total, lang)}</strong>
    </div>
    <button type="button" className="primary big fid-pay" onClick={onPay}>{t.pay} {MONEY(total, lang)} →</button>
    <button type="button" className="back-link" onClick={onEdit}>{t.readyEdit}</button>
  </main>;
}
