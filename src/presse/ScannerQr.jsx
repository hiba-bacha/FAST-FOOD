// Lecture d'un QR code avec la caméra de la borne (webcam du Mac pour la démo).
// La caméra n'est autorisée que sur https ou http://localhost.
import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

export default function ScannerQr({ onLecture }) {
  const video = useRef(null);
  const canvas = useRef(null);
  const [etat, setEtat] = useState('demarrage'); // demarrage | actif | erreur
  const [message, setMessage] = useState('');

  useEffect(() => {
    let flux = null, boucle = 0, fini = false;
    async function demarrer() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setEtat('erreur');
        setMessage(window.isSecureContext ? "Aucune caméra disponible sur cet appareil." : "La caméra demande https ou http://localhost. Ouvrez la borne sur localhost.");
        return;
      }
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (fini) return flux.getTracks().forEach(t => t.stop());
        video.current.srcObject = flux;
        await video.current.play();
        setEtat('actif');
        lire();
      } catch (e) {
        setEtat('erreur');
        setMessage(e.name === 'NotAllowedError' ? "Accès à la caméra refusé. Autorisez-le dans le navigateur." : "Caméra indisponible (" + e.name + ").");
      }
    }
    function lire() {
      if (fini) return;
      const v = video.current, c = canvas.current;
      if (v && c && v.readyState === v.HAVE_ENOUGH_DATA) {
        c.width = v.videoWidth; c.height = v.videoHeight;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(v, 0, 0, c.width, c.height);
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
        if (code?.data && onLecture(code.data)) return; // lecture acceptée : on arrête
      }
      boucle = requestAnimationFrame(lire);
    }
    demarrer();
    return () => { fini = true; cancelAnimationFrame(boucle); flux?.getTracks().forEach(t => t.stop()); };
  }, [onLecture]);

  return <div className="scanner">
    <video ref={video} muted playsInline className={etat === 'actif' ? '' : 'cache'} />
    <canvas ref={canvas} hidden />
    {etat === 'actif' && <div className="scanner-viseur" aria-hidden="true" />}
    {etat === 'demarrage' && <p className="scanner-info">Ouverture de la caméra…</p>}
    {etat === 'erreur' && <p className="scanner-info">📷 {message}</p>}
  </div>;
}
