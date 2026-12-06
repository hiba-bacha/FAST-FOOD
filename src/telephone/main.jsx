// Point d'entrée de l'appli téléphone (/telephone.html).
import React from 'react';
import { createRoot } from 'react-dom/client';
import TelephoneApp from './TelephoneApp.jsx';
import './telephone.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TelephoneApp />
  </React.StrictMode>
);
