// Borne : récompenses du client dans le panier.
// Adaptation au niveau : au niveau Or, le bloc est ouvert et placé en haut du panier
// (dialogue proactif) ; aux autres niveaux, il reste replié en bas pour ne pas gêner.
import { etatRecompenses, recompense } from '../recompenses.js';

export default function Recompenses({ lang, t, ui, niveau, solde, prises, onToggle, enAvant }) {
  const { FoodPicture, extraOf } = ui;
  const liste = etatRecompenses(niveau.id, solde, prises);
  const possibles = liste.filter(r => r.etat === 'ok' && !prises.includes(r.id));
  // Une seule « presque atteinte » pour donner un objectif, sans encombrer.
  const prochaine = liste.filter(r => r.etat === 'points' && !prises.includes(r.id)).sort((a, b) => a.manque - b.manque)[0];
  const nom = r => extraOf(r.extraId)?.names[lang] || r.id;

  const contenu = <>
    {prises.map(id => {
      const r = recompense(id);
      return <div key={id} className="fid-reward fid-reward-taken">
        <FoodPicture value={extraOf(r.extraId)?.image} className="fid-reward-photo" />
        <span><strong>🎁 {nom(r)}</strong><small>{t.rewardFree} · −{t.rewardPts(r.points)}</small></span>
        <button type="button" className="fid-reward-btn ghost" onClick={() => onToggle(id)}>{t.rewardRemove}</button>
      </div>;
    })}
    {possibles.map(r => <div key={r.id} className="fid-reward">
      <FoodPicture value={extraOf(r.extraId)?.image} className="fid-reward-photo" />
      <span><strong>{nom(r)}</strong><small>{t.rewardPts(r.points)}</small></span>
      <button type="button" className="fid-reward-btn" onClick={() => onToggle(r.id)}>{t.rewardUse}</button>
    </div>)}
    {!possibles.length && !prises.length && <p className="fid-reward-none">{t.rewardsNone}</p>}
    {prochaine && <p className="fid-reward-next">🎯 {nom(prochaine)} : {t.rewardMissing(prochaine.manque)}</p>}
  </>;

  if (enAvant) {
    return <section className="fid-rewards fid-rewards-top" aria-label={t.rewardsTitle}>
      <h2>🎁 {t.rewardsTitle} <span className={'fid-level fid-level-' + niveau.id}>{niveau.icone} {t.levels[niveau.id]}</span></h2>
      {contenu}
    </section>;
  }
  return <details className="fid-rewards" open={prises.length > 0}>
    <summary>🎁 {t.rewardsMore} {possibles.length > 0 && <b>{possibles.length}</b>}</summary>
    {contenu}
  </details>;
}
