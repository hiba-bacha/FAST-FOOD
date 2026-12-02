// Carte de démonstration à afficher sur un téléphone, puis à scanner sur la borne.
import React from 'react';
import { createRoot } from 'react-dom/client';
import QrCode from './QrCode.jsx';
import { DEMO_ACCOUNT, DEMO_ACCOUNT_AMIR } from './famille.js';
import './carte.css';

function CarteFamille() {
  const isMathis = new URLSearchParams(window.location.search).get('compte') === 'mathis';
  const account = isMathis ? DEMO_ACCOUNT_AMIR : DEMO_ACCOUNT;
  const contenu = 'SNACKUP1:' + JSON.stringify({ c: account.id });
  return <main className="card-demo">
    <div className="card-demo-logo">🍔 FastFood</div>
    <nav className="card-demo-switch" aria-label="Choisir le compte de démonstration">
      <a className={!isMathis ? 'active' : ''} href="carte-famille.html">Camille · Famille</a>
      <a className={isMathis ? 'active' : ''} href="carte-famille.html?compte=mathis">Mathis · Top 3</a>
    </nav>
    <section className="card-demo-panel">
      <p className="card-demo-eyebrow">⭐ CARTE FIDÉLITÉ · DÉMO</p>
      <h1>Bonjour {account.prenom} !</h1>
      <div className="card-demo-points">⭐ <strong>{account.points}</strong> points de fidélité</div>
      <p>Présentez cette carte devant la caméra de la borne.</p>
      <div className="card-demo-qr"><QrCode texte={contenu} taille={260} label={'Carte fidélité ' + account.prenom + ', démonstration'} /></div>
      <strong>{account.id}</strong>
    </section>
    <p className="card-demo-note">{isMathis
      ? 'Mathis : ses 10 dernières commandes débloquent le Top 3 personnalisé après le scan.'
      : 'Le Mode Famille est proposé après le choix d’un menu adulte et d’un menu enfant.'}</p>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><CarteFamille /></React.StrictMode>);
