// Point d'entrée de l'appli téléphone (app.html).
// app.html?reset efface les données de démonstration de l'appli et de la borne sur ce navigateur.
import React from 'react';
import { createRoot } from 'react-dom/client';
import AppliFidelite from './AppliFidelite.jsx';
import './appli.css';

if (new URLSearchParams(window.location.search).has('reset')) {
  try {
    Object.keys(window.localStorage)
      .filter(cle => cle.startsWith('fastfood-') || cle.startsWith('snackup-'))
      .forEach(cle => window.localStorage.removeItem(cle));
  } catch { /* stockage bloqué */ }
  window.history.replaceState(null, '', window.location.pathname);
}

createRoot(document.getElementById('root')).render(<React.StrictMode><AppliFidelite /></React.StrictMode>);
