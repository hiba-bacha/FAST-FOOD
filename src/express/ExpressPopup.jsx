export default function ExpressPopup({ compte, habituel, onAccept, onRefuse }) {
  return <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="express-heading">
    <div className="modal-icon">⚡</div><h2 id="express-heading">{compte ? (habituel ? `Comme d'habitude, ${compte.prenom} ?` : `Pressé aujourd'hui, ${compte.prenom} ?`) : 'Vous êtes pressé ?'}</h2>
    <p>Commandez plus rapidement. Votre menu en cours, vos choix et votre panier sont conservés.</p>
    <button className="primary" autoFocus onClick={onAccept}>Continuer en mode pressé</button>
    <button className="secondary" onClick={onRefuse}>Continuer normalement</button>
  </div></div>;
}
