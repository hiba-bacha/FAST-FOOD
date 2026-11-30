// Appli smartphone du compte fidélité (persona Mathis) :
// commander AVANT de venir, puis scanner sa carte à la borne et juste payer.
import { useMemo, useState } from 'react';
import { FoodPicture, MENUS, MONEY, menuOf } from '../App.jsx';
import { COMPTE_DEMO, nouveauMenu } from '../data/comptes.js';
import { chargerCompte, envoyerCommandeAnticipee, lireCommandeAnticipee, effacerCommandeAnticipee, reinitialiserDemo, encoderQR } from '../presse/fidelite.js';
import QrCode from '../presse/QrCode.jsx';
import { suggestions, decrire } from '../presse/suggestions.js';
import './app.css';

// Composition par défaut quand on ajoute depuis la carte.
// TODO mode-presse : écran de personnalisation (réutiliser PhotoChoice de App.jsx).
const PAR_DEFAUT = {
  burger: { meat: 'Bœuf', side: 'Frites classiques', sauce: 'Ketchup', finish: 'Coca-Cola', finishType: 'drink' },
  salade: { protein: 'Poulet', sauce: 'Vinaigrette', finish: 'Eau', finishType: 'drink' },
  enfant: { dish: 'Nuggets', side: 'Petites frites', sauce: 'Ketchup', finish: 'Jus de pomme', finishType: 'drink' }
};
const dateFr = iso => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

// Remise à zéro des données de test : ouvrir /app.html?reset
if (new URLSearchParams(location.search).has('reset')) reinitialiserDemo(COMPTE_DEMO);

export default function AppMobile() {
  const [compte, setCompte] = useState(null);
  const [onglet, setOnglet] = useState('accueil'); // accueil | carte | historique | panier | qr
  const [panier, setPanier] = useState([]);
  const [envoyee, setEnvoyee] = useState(() => lireCommandeAnticipee(COMPTE_DEMO));
  const reco = useMemo(() => compte && suggestions(compte.historique), [compte]);
  const total = panier.reduce((s, m) => s + menuOf(m.menuId).price, 0);
  const ajouter = m => setPanier(p => [...p, { ...m }]);

  if (!compte) return <div className="mobile"><main className="m-connexion">
    <div className="m-logo">🍔 Snack'Up</div>
    <h1>Mon compte fidélité</h1>
    <p>Commandez avant de venir, payez en un geste à la borne.</p>
    <button className="primary" onClick={() => setCompte(chargerCompte(COMPTE_DEMO))}>Se connecter (Mathis)</button>
  </main></div>;

  const Ligne = ({ m, action }) => <div className="m-ligne">
    <FoodPicture value={menuOf(m.menuId).image} className="m-photo" />
    <div className="m-ligne-texte"><strong>{menuOf(m.menuId).name}</strong><small>{decrire(m)}</small></div>
    {action}
  </div>;

  function envoyer() {
    setEnvoyee(envoyerCommandeAnticipee(compte.id, panier));
    setPanier([]);
    setOnglet('qr');
  }

  return <div className="mobile">
    <header className="m-entete"><span>Bonjour <b>{compte.prenom}</b></span><span className="m-points">⭐ {compte.points.toLocaleString('fr-FR')} pts</span></header>

    <main className="m-contenu">
      {onglet === 'accueil' && reco && <>
        {envoyee && <button className="m-alerte" onClick={() => setOnglet('qr')}>✅ Commande {envoyee.code} envoyée · afficher mon QR</button>}
        {reco.habituelle && <section className="m-carte-habituelle">
          <p className="eyebrow">VOTRE HABITUELLE</p>
          <Ligne m={reco.habituelle.menu} />
          <small>{reco.habituelle.raison}</small>
          <button className="primary" onClick={() => { ajouter(reco.habituelle.menu); setOnglet('panier'); }}>Commander en 1 clic · {MONEY(menuOf(reco.habituelle.menu.menuId).price)}</button>
        </section>}
        <h2>Suggestions pour vous</h2>
        {reco.autres.map((s, i) => <div key={i}><Ligne m={s.menu} action={<button className="m-plus" onClick={() => ajouter(s.menu)}>+</button>} /><p className="m-raison">{s.raison}</p></div>)}
        <button className="secondary m-large" onClick={() => setOnglet('carte')}>Voir toute la carte</button>
      </>}

      {onglet === 'carte' && <>
        <h2>La carte</h2>
        {MENUS.map(menu => <Ligne key={menu.id} m={nouveauMenu(menu.id, PAR_DEFAUT[menu.id])}
          action={<button className="m-plus" onClick={() => ajouter(nouveauMenu(menu.id, PAR_DEFAUT[menu.id]))}>+</button>} />)}
      </>}

      {onglet === 'historique' && <>
        <h2>Mes commandes</h2>
        {compte.historique.map((cmd, i) => <section key={i} className="m-commande">
          <div className="m-commande-tete"><b>{dateFr(cmd.date)}</b>
            <button className="m-lien" onClick={() => { cmd.menus.forEach(ajouter); setOnglet('panier'); }}>Recommander</button></div>
          {cmd.menus.map((m, j) => <Ligne key={j} m={m} />)}
        </section>)}
      </>}

      {onglet === 'panier' && <>
        <h2>Mon panier</h2>
        {!panier.length && <p className="m-vide">Panier vide.</p>}
        {panier.map((m, i) => <Ligne key={i} m={m} action={<button className="m-lien" onClick={() => setPanier(p => p.filter((_, j) => j !== i))}>Retirer</button>} />)}
        {panier.length > 0 && <>
          <div className="m-total"><span>Total</span><b>{MONEY(total)}</b></div>
          <p className="m-raison">Vous paierez à la borne, en carte ou avec vos points.</p>
          <button className="primary m-large" onClick={envoyer}>Envoyer à la borne →</button>
        </>}
      </>}

      {onglet === 'qr' && <section className="m-qr-page">
        <h2>Ma carte fidélité</h2>
        <QrCode texte={encoderQR(compte.id, envoyee)} taille={240} label={'QR code du compte ' + compte.id} />
        <p className="m-code">{compte.id}</p>
        {envoyee ? <p>Commande <b>{envoyee.code}</b> en attente : scannez ce code à la borne, il ne restera qu'à payer.</p>
          : <p>Scannez ce code à la borne pour retrouver votre habituelle et vos points.</p>}
        {envoyee && <>
          {envoyee.menus.map((m, i) => <Ligne key={i} m={m} />)}
          <button className="m-lien" onClick={() => { effacerCommandeAnticipee(compte.id); setEnvoyee(null); }}>Commande payée / annuler</button>
        </>}
      </section>}
    </main>

    <nav className="m-onglets">
      {[['accueil', '🏠', 'Accueil'], ['historique', '🧾', 'Historique'], ['panier', '🛒', `Panier${panier.length ? ' (' + panier.length + ')' : ''}`], ['qr', '⭐', 'Ma carte']].map(([id, icone, nom]) =>
        <button key={id} className={onglet === id ? 'actif' : ''} onClick={() => setOnglet(id)}><span>{icone}</span>{nom}</button>)}
    </nav>
  </div>;
}
