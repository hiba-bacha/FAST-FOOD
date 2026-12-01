// Carte de démonstration à afficher sur un téléphone, puis à scanner sur la borne.
import React from 'react';
import { createRoot } from 'react-dom/client';
import QrCode from './QrCode.jsx';
import { DEMO_ACCOUNT } from './famille.js';
import './carte.css';

function CarteFamille() {
  const contenu = 'SNACKUP1:' + JSON.stringify({ c: 'FAM-0001' });
  return <main className="card-demo">
    <div className="card-demo-logo">🍔 FastFood</div>
    <section className="card-demo-panel">
      <p className="card-demo-eyebrow">⭐ CARTE FIDÉLITÉ · DÉMO</p>
      <h1>Bonjour {DEMO_ACCOUNT.prenom} !</h1>
      <div className="card-demo-points">⭐ <strong>{DEMO_ACCOUNT.points}</strong> points de fidélité</div>
      <p>Présentez cette carte devant la caméra de la borne.</p>
      <div className="card-demo-qr"><QrCode texte={contenu} taille={260} label="Carte fidélité Camille, démonstration" /></div>
      <strong>{DEMO_ACCOUNT.id}</strong>
    </section>
    <p className="card-demo-note">La carte identifie uniquement le compte. Le Mode Famille sera proposé après la sélection d'un menu adulte et d'un menu enfant.</p>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><CarteFamille /></React.StrictMode>);
