// État du mode pressé pour la borne : relie la détection (detection.js), la décision (decision.js)
// et l'interface. Tout est remis à zéro à chaque nouvelle session (nouvelle commande).
import { useCallback, useRef, useState } from 'react';
import { nouvelleDetection, observer } from '../detection.js';
import { decider } from '../decision.js';

// Éléments qui ne disent rien de l'empressement du client (langue, annulation, fenêtres, contrôles du mode pressé).
const IGNORES = '.lang-switch, .header-cancel, .modal-backdrop, .presse-ignore, .brand';

// Traduit un clic en action observable : une clé stable pour l'élément, et le type d'indice.
export function actionDepuisElement(el, page) {
  const type = el.closest('.carte-rail') ? 'navigation'
    : el.closest('.tile, .carte-derniere') ? 'produit'
      : el.closest('.photo-choice, .presse-chip') ? 'option'
        : el.matches('.primary, .secondary, .back-link, .cart-icon, .dining-card') ? 'etape' : 'autre';
  const libelle = el.dataset?.presse || el.getAttribute('aria-label') || (el.textContent || '').trim().slice(0, 50);
  return { cle: page + ':' + libelle, type };
}

export function useModePresse() {
  const [actif, setActif] = useState(false);
  const [refuse, setRefuse] = useState(false);
  const [proposition, setProposition] = useState(null); // null | 'standard' | 'aujourdhui' | 'habituel'
  const detection = useRef(nouvelleDetection());

  const etat = { actif, refuse, propose: proposition !== null };

  // Appelé sur chaque clic dans la borne (phase de capture : le clic fait ensuite son effet normal).
  const observerClic = useCallback((event, contexte) => {
    if (actif || refuse || proposition) return;
    const el = event.target?.closest?.('button, [role="button"]');
    if (!el || el.disabled || el.closest(IGNORES)) return;
    detection.current = observer(detection.current, { ...actionDepuisElement(el, contexte.page), t: performance.now() });
    const variante = decider({ actif, refuse, propose: false }, { ...contexte, detecte: detection.current.detecte });
    if (variante) setProposition(variante);
  }, [actif, refuse, proposition]);

  // Juste après l'identification : client habituellement pressé.
  const apresIdentification = useCallback(contexte => {
    const variante = decider({ actif, refuse, propose: proposition !== null }, { ...contexte, apresIdentification: true });
    if (variante) setProposition(variante);
  }, [actif, refuse, proposition]);

  const accepter = () => { setActif(true); setProposition(null); };
  // Refus : on ne repropose plus pendant cette session.
  const refuser = () => { setRefuse(true); setProposition(null); };
  // Retour au parcours normal : les choix sont gardés, et on ne repropose plus.
  const revenir = () => { setActif(false); setRefuse(true); setProposition(null); };
  const reinitialiser = () => {
    setActif(false); setRefuse(false); setProposition(null);
    detection.current = nouvelleDetection();
  };

  return { ...etat, proposition, observerClic, apresIdentification, accepter, refuser, revenir, reinitialiser, detection };
}
