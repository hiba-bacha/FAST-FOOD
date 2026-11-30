// Affiche un vrai QR code (bibliothèque « qrcode »), lisible par n'importe quel lecteur.
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCode({ texte, taille = 240, label }) {
  const [image, setImage] = useState('');
  useEffect(() => {
    let actif = true;
    QRCode.toDataURL(texte, { width: taille * 2, margin: 1, errorCorrectionLevel: 'L', color: { dark: '#282228', light: '#ffffff' } })
      .then(url => actif && setImage(url))
      .catch(() => actif && setImage(''));
    return () => { actif = false; };
  }, [texte, taille]);
  return image
    ? <img className="qr-code" src={image} width={taille} height={taille} alt={label || 'QR code'} />
    : <div className="qr-code" style={{ width: taille, height: taille }} aria-label="Génération du QR code…" />;
}
