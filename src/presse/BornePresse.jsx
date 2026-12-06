// Borne : parcours « client avec compte, pressé » (persona Mathis).
// Reconnaissance EXPLICITE du profil : scan de la carte fidélité (QR).
//  - commande anticipée sur l'appli → elle est chargée, il ne reste qu'à payer ;
//  - sinon → écran express : tout est fait pour commander en un minimum de touches.
//
// Adaptations (pour la matrice) :
//  CONTENU      habituelle, « comme la dernière fois », suggestions, carte triée par ses favoris
//  PRÉSENTATION carte compacte sur une page, onglets fixes, panier toujours visible
//  DIALOGUE     choix pré-remplis (1 touche par menu), pas de pop-up ni de proposition de dessert,
//               paiement habituel présélectionné
import { useCallback, useMemo, useState } from 'react';
import { itemPrice, itemName, FoodPicture, MONEY, menuOf, MENUS, PhotoChoice, choices, drinkChoices, dessertChoices, fieldSet, LABEL } from '../App.jsx';
import { COMPTE_DEMO } from '../data/comptes.js';
import { chargerCompte, enregistrerCommande, lireCommandeAnticipee, effacerCommandeAnticipee, decoderQR, POINTS_POUR_UN_EURO } from './fidelite.js';
import { suggestions, decrire, preferences, popularite, signature } from './suggestions.js';
import ScannerQr from './ScannerQr.jsx';
import './presse.css';

const prixMenus = menus => menus.reduce((s, m) => s + itemPrice(m), 0);
const ONGLETS = [['tous', 'Tous'], ['burger', '🍔 Burger'], ['salade', '🥗 Salade'], ['enfant', '🧒 Enfant'], ['tacos','🌯 Tacos'], ['wrap','🥙 Wrap']];

export default function BornePresse({ onQuitter, onVoirCarte, onIdentifie }) {
  const [etape, setEtape] = useState('scan'); // scan | prete | express | paiement | fin
  const [compte, setCompte] = useState(null);
  const [anticipee, setAnticipee] = useState(null);
  const [panier, setPanier] = useState([]);
  const [avecPoints, setAvecPoints] = useState(false);
  const [resultat, setResultat] = useState(null);
  const [erreurScan, setErreurScan] = useState('');
  const [onglet, setOnglet] = useState('tous');
  const [edition, setEdition] = useState(null); // index du menu du panier en cours de modification

  const total = prixMenus(panier);
  const pointsMax = compte ? Math.min(compte.points, Math.round(total * POINTS_POUR_UN_EURO)) : 0;
  const pointsUtilises = avecPoints ? pointsMax : 0;
  const aPayer = Math.max(0, total - pointsUtilises / POINTS_POUR_UN_EURO);

  const reco = useMemo(() => compte && suggestions(compte.historique), [compte]);
  const derniere = compte?.historique[0]?.menus || [];
  // « Comme la dernière fois » n'a d'intérêt que si ce n'est pas déjà l'habituelle seule.
  const derniereUtile = derniere.length && !(derniere.length === 1 && reco?.habituelle && signature(derniere[0]) === signature(reco.habituelle.menu));
  const pop = useMemo(() => compte ? popularite(compte.historique) : {}, [compte]);
  const carte = useMemo(() => [...MENUS].sort((a, b) => (pop[b.id] || 0) - (pop[a.id] || 0)), [pop]);

  function ouvrir(compteId, cmd) {
    const c = chargerCompte(compteId);
    if (onIdentifie) { onIdentifie(c, cmd); return; }
    setCompte(c);
    if (cmd) { setAnticipee(cmd); setPanier(cmd.menus); setEtape('prete'); }
    else setEtape('express');
  }

  // Lecture réelle du QR par la caméra. Renvoie true pour arrêter le scanner.
  const lecture = useCallback(texte => {
    const r = decoderQR(texte);
    if (!r) { setErreurScan("Ce QR code n'est pas une carte Snack'Up."); return false; }
    ouvrir(r.compteId, r.commande);
    return true;
  }, []);
  // Repli sans caméra (bouton discret) : ouvre le compte de démo, la commande anticipée vient du navigateur.
  const simuler = () => ouvrir(COMPTE_DEMO, lireCommandeAnticipee(COMPTE_DEMO));

  const ajouter = (...menus) => { setPanier(p => [...p, ...menus.map(m => ({ ...m, removedIngredients: [...(m.removedIngredients || [])] }))]); };
  const ajouterDepuisCarte = menuId => ajouter(preferences(compte.historique, menuId));
  const retirer = i => { setPanier(p => p.filter((_, j) => j !== i)); };
  const modifier = (i, change) => { setPanier(p => p.map((m, j) => j === i ? { ...m, ...change } : m)); };

  function versPaiement() {
    // Paiement habituel présélectionné : ses points s'ils couvrent toute la commande.
    setAvecPoints(compte.points >= Math.round(total * POINTS_POUR_UN_EURO));
    setEtape('paiement');
  }
  function payer() {
    const r = enregistrerCommande(compte, panier, total, pointsUtilises);
    effacerCommandeAnticipee(compte.id); // la commande anticipée est consommée
    setCompte(r.compte);
    setResultat({ ...r, aPayer });
    setEtape('fin');
  }

  const Bandeau = () => compte && <div className="presse-bandeau">
    <span>👋 Bonjour <b>{compte.prenom}</b></span>
    <span className="presse-points">⭐ {compte.points.toLocaleString('fr-FR')} pts</span>
  </div>;

  const LigneMenu = ({ m, action }) => <article className="presse-ligne">
    <FoodPicture value={menuOf(m.menuId).image} className="presse-photo" />
    <div className="presse-ligne-texte"><strong>{itemName(m)}</strong><small>{decrire(m)}</small></div>
    <b>{MONEY(itemPrice(m))}</b>{action}
  </article>;

  // Panier permanent (colonne de droite) : on voit toujours ce qu'on a et on peut payer.
  const Panier = () => <aside className="presse-panier">
    <h3>Ma commande</h3>
    {!panier.length && <p className="presse-panier-vide">Touchez un menu pour l'ajouter avec vos choix habituels.</p>}
    {panier.map((m, i) => <div key={i} className="presse-panier-ligne">
      <div><strong>{itemName(m)}</strong><small>{decrire(m)}</small></div>
      <div className="presse-panier-actions">
        <button onClick={() => { setEdition(i); }}>Modifier</button>
        <button onClick={() => retirer(i)} aria-label="Retirer">✕</button>
      </div>
    </div>)}
    <div className="presse-panier-total"><span>Total</span><b>{MONEY(total)}</b></div>
    <button className="primary" disabled={!panier.length} onClick={versPaiement}>Payer →</button>
  </aside>;

  return <>
    {etape === 'scan' && <main className="content presse-scan">
      <p className="eyebrow">CARTE FIDÉLITÉ</p>
      <h1>Scannez votre carte</h1>
      <p>Présentez le QR code de votre appli devant la caméra.</p>
      <ScannerQr onLecture={lecture} />
      {erreurScan && <p className="presse-erreur">{erreurScan}</p>}
      <button className="secondary" onClick={simuler}>Je n'arrive pas à scanner</button>
      <button className="secondary" onClick={()=>ouvrir("SNK-0043",lireCommandeAnticipee("SNK-0043"))}>Démo : client habituellement pressé</button>
      <button className="secondary" onClick={()=>ouvrir("FAM-0001",lireCommandeAnticipee("FAM-0001"))}>Démo : Camille, commandes familiales et individuelles</button>
      <button className="back-link" onClick={onQuitter}>← Commander sans carte</button>
    </main>}

    {etape === 'prete' && <main className="content">
      <Bandeau />
      <div className="page-title"><p className="eyebrow">COMMANDE ANTICIPÉE · {anticipee.code}</p>
        <h1>Votre commande est prête à payer</h1><p>Préparée sur l'appli. Il ne reste qu'à régler.</p></div>
      {panier.map((m, i) => <LigneMenu key={i} m={m} />)}
      <button className="back-link" onClick={() => { setAnticipee(null); setEtape('express'); }}>Modifier ma commande</button>
    </main>}

    {etape === 'express' && reco && <main className="content presse-express">
      <div className="presse-colonne">
        <Bandeau />
        <div className="presse-raccourcis">
          {reco.habituelle && <button className="presse-raccourci principal" onClick={() => ajouter(reco.habituelle.menu)}>
            <FoodPicture value={menuOf(reco.habituelle.menu.menuId).image} className="presse-photo" />
            <span><small>VOTRE HABITUELLE · 1 touche</small><strong>{itemName(reco.habituelle.menu)}</strong>
              <em>{decrire(reco.habituelle.menu)}</em></span>
            <b>{MONEY(itemPrice(reco.habituelle.menu))}</b>
          </button>}
          {derniereUtile && <button className="presse-raccourci" onClick={() => ajouter(...derniere)}>
            <span className="presse-raccourci-icone">↺</span>
            <span><small>COMME LA DERNIÈRE FOIS</small><strong>{derniere.map(m => itemName(m)).join(' + ')}</strong>
              <em>{derniere.map(decrire).join(' / ')}</em></span>
            <b>{MONEY(prixMenus(derniere))}</b>
          </button>}
        </div>

        {reco.autres.length > 0 && <div className="presse-suggestions">
          {reco.autres.map((s, i) => <button key={i} className="presse-suggestion" onClick={() => ajouter(s.menu)}>
            <strong>{itemName(s.menu)} +</strong><span>{decrire(s.menu)}</span><small>{s.raison}</small>
          </button>)}
        </div>}

        <div className="presse-onglets" role="group" aria-label="Catégories">
          {ONGLETS.map(([id, nom]) => <button key={id} className={onglet === id ? 'actif' : ''} onClick={() => { setOnglet(id); }}>{nom}</button>)}
        </div>
        <section className="presse-carte">
          {carte.filter(m => onglet === 'tous' || m.id === onglet).map(menu => {
            const prefs = preferences(compte.historique, menu.id);
            return <button key={menu.id} className="presse-carte-item" onClick={() => ajouterDepuisCarte(menu.id)}>
              <FoodPicture value={menu.image} className="presse-carte-photo" />
              {pop[menu.id] > 0 && <span className="presse-badge">Pris {pop[menu.id]} fois</span>}
              <strong>{menu.name}</strong>
              <small>{decrire(prefs)}</small>
              <span className="presse-carte-prix">{MONEY(itemPrice(prefs))} <b>+</b></span>
            </button>;
          })}
        </section>
        <button className="back-link" onClick={() => onVoirCarte(panier)}>Carte complète et personnalisation détaillée →</button>
      </div>
      <Panier />
    </main>}

    {etape === 'paiement' && <main className="content payment">
      <Bandeau />
      <p className="eyebrow">PAIEMENT</p><h1>Règlement</h1>
      <button type="button" className={'payment-choice presse-points-choix' + (avecPoints ? ' inactive' : '')} onClick={() => { setAvecPoints(false); }} aria-pressed={!avecPoints}>
        💳 <span>Carte bancaire ou sans contact</span>{!avecPoints && <span className="check">✓</span>}
      </button>
      <button type="button" className={'payment-choice presse-points-choix' + (avecPoints ? '' : ' inactive')} onClick={() => { setAvecPoints(true); }} aria-pressed={avecPoints}>
        ⭐ <span>Mes points : {pointsMax.toLocaleString('fr-FR')} pts = −{MONEY(pointsMax / POINTS_POUR_UN_EURO)}</span>
        {avecPoints && <span className="check">✓</span>}
      </button>
      <div className="summary">
        <div><span>Total</span><b>{MONEY(total)}</b></div>
        {avecPoints && <div className="saved"><span>Points fidélité</span><b>−{MONEY(pointsUtilises / POINTS_POUR_UN_EURO)}</b></div>}
        <div className="total"><strong>À régler</strong><strong>{MONEY(aPayer)}</strong></div>
      </div>
    </main>}

    {etape === 'fin' && <main className="done"><div className="done-icon">✓</div>
      <h1>Merci {compte.prenom} !</h1>
      <p>{resultat.gagnes > 0 ? `+ ${resultat.gagnes} points · ` : ''}nouveau solde : {compte.points.toLocaleString('fr-FR')} pts</p>
      <div className="confirmation">Commande n° F{100 + compte.historique.length}<br /><strong>En préparation</strong></div>
      <button className="primary" onClick={onQuitter}>Terminer</button></main>}

    {['prete', 'paiement'].includes(etape) && <footer className="footer">
      <div><span>{panier.length} menu(s)</span><strong>{MONEY(etape === 'paiement' ? aPayer : total)}</strong></div>
      {etape === 'prete'
        ? <button className="primary" onClick={versPaiement}>Payer →</button>
        : <><button className="secondary" onClick={() => setEtape(anticipee ? 'prete' : 'express')}>← Retour</button>
          <button className="primary" onClick={payer}>Confirmer et payer →</button></>}
    </footer>}

    {edition !== null && panier[edition] && <Edition menu={panier[edition]}
      onChange={change => modifier(edition, change)} onFermer={() => setEdition(null)} />}
  </>;
}

// Modification d'un menu : tout est déjà coché avec ses habitudes, il ne change que ce qu'il veut.
function Edition({ menu, onChange, onFermer }) {
  const changer = (champ, valeur) => onChange(champ === 'side' || champ === 'dish' ? { [champ]: valeur, sauce: '' } : { [champ]: valeur });
  const incomplet = fieldSet(menu).some(f => !menu[f]);
  return <div className="modal-backdrop"><div className="modal presse-edition" role="dialog" aria-modal="true" aria-labelledby="edition-titre">
    <h2 id="edition-titre">{itemName(menu)}</h2>
    <p className="presse-raison">Vos choix habituels sont déjà sélectionnés.</p>
    {fieldSet(menu).map(champ => <section key={champ} className="presse-edition-champ">
      <h3>{LABEL[champ]}</h3>
      {champ === 'finish'
        ? <div className="finish-options">
          <PhotoChoice compact options={drinkChoices(menu)} selected={menu.finishType === 'drink' ? menu.finish : ''} onSelect={v => onChange({ finish: v, finishType: 'drink' })} />
          <PhotoChoice compact options={dessertChoices(menu)} selected={menu.finishType === 'dessert' ? menu.finish : ''} onSelect={v => onChange({ finish: v, finishType: 'dessert' })} />
        </div>
        : <PhotoChoice compact options={choices(menu, champ)} selected={menu[champ]} onSelect={v => changer(champ, v)} />}
    </section>)}
    <button className="primary" disabled={incomplet} onClick={onFermer}>{incomplet ? 'Choisissez la sauce' : 'Valider ✓'}</button>
  </div></div>;
}
