// Borne, écran de fin pour un client sans carte : transition du profil STANDARD vers CLIENT_CARTE.
// Le QR ouvre l'appli sur le téléphone avec les points de cette commande à récupérer.
import QrCode from '../../famille/QrCode.jsx';

/* global __ADRESSE_RESEAU__ */
function adresseAppli() {
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  // Sur localhost, le téléphone ne peut pas joindre l'ordinateur : on prend son adresse sur le Wi-Fi.
  const base = local && typeof __ADRESSE_RESEAU__ === 'string' && __ADRESSE_RESEAU__ ? __ADRESSE_RESEAU__ : window.location.origin;
  return base + '/app.html';
}

export default function Inscription({ t, points, ticket }) {
  if (!points) return null;
  const lien = `${adresseAppli()}?inscription=${points}-${ticket}`;
  const lienLocal = `${window.location.origin}/app.html?inscription=${points}-${ticket}`;
  return <section className="fid-signup" aria-label={t.signupTitle}>
    <div>
      <h2>⭐ {t.signupTitle}</h2>
      <p>{t.signupSub(points)}</p>
      <small>{t.signupScan}</small>
      <a href={lienLocal} target="_blank" rel="noreferrer">{t.signupOpen} →</a>
    </div>
    <QrCode texte={lien} taille={150} label={t.signupTitle} />
  </section>;
}
