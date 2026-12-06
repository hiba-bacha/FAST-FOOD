# FAST-FOOD — Commande téléphone & Mode Famille (`telephone-mode-famille`)

Branche partie d'`integration-ihm-famille` qui ajoute la **commande préparée sur téléphone avec transfert par QR code** vers la borne, tout en gardant la détection du Mode Famille d'origine.

## Ce que ça fait

- **Précommande sur téléphone (`/telephone.html`)** : on choisit un compte démo (`Camille` ou `Mathis`), on compose toute sa commande (menus adultes, menus enfants, personnalisations, à la carte, Sur place / À emporter) et on génère un QR code contenant le panier complet (`SNACKUP1`).
- **Détection automatique au scan sur la borne** :
  - **Au moins 1 menu adulte + 1 menu enfant** → la borne importe toute la commande dans le panier et propose le **Mode Famille (−15 %)** (tri adultes/enfants, suggestions, « Rien oublier ! », points fidélité).
  - **Sinon** (ex. menus adultes seuls ou à la carte) → la commande s'ouvre normalement en **IHM standard** sans activer le Mode Famille.
- **Code isolé** : tout le module téléphone est séparé dans `src/telephone/` et `telephone.html`, sans modifier `src/famille/`.

---

## Comment tester en local

```bash
npm install
npm run dev
```

### 1. Sur deux appareils (PC + vrai téléphone sur le même Wi-Fi)

1. Connecte le PC et le téléphone sur le **même réseau Wi-Fi**.
2. Sur le **PC (la borne)**, ouvre `http://localhost:5173/` (il faut rester sur `localhost` pour que le navigateur autorise la webcam) puis clique sur **« ⭐ Scanner ma carte fidélité »**.
3. Dans le terminal où tourne `npm run dev`, repère la ligne **`Network: http://192.168.x.x:5173/`**.
4. Sur ton **téléphone**, ouvre `http://192.168.x.x:5173/telephone.html` (en remplaçant `192.168.x.x` par l'IP affichée dans ton terminal).
5. Compose ta commande sur le téléphone (ex. 1 menu adulte + 1 menu enfant pour tester le Mode Famille, ou 1 menu adulte seul pour rester en standard), clique sur **« Préparer mon QR code → »**, puis présente l'écran devant la webcam du PC : toute la commande bascule instantanément sur la borne.

### 2. Sur un seul PC (sans caméra)

1. Ouvre `http://localhost:5173/` → clique sur **« ⭐ Scanner ma carte fidélité »** → clique sur **« 📱 Ouvrir l'appli téléphone »** (ouvre `/telephone.html` dans un autre onglet).
2. Choisis un compte (`Camille` ou `Mathis`), prépare la commande puis clique sur **« Préparer mon QR code → »**.
3. Reviens sur l'onglet de la borne et clique sur **« Simuler le scan (Camille) »** (ou Mathis selon le compte choisi) : la commande est importée directement.

---

## Tests et build

```bash
npm test
npm run build
```
