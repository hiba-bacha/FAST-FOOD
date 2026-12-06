// Interface du mode pressé à la borne. Réutilise les composants et le style de la borne
// (FoodPicture, tuiles de la carte, fenêtres .modal) reçus par la prop `ui`.

// Fenêtre « Vous êtes pressé ? » : rien ne change tant que le client n'a pas accepté.
export function PropositionPresse({ t, variante, prenom, onOui, onNon }) {
  const titre = variante === 'habituel' ? t.titreHabituel(prenom)
    : variante === 'aujourdhui' ? t.titreAujourdhui(prenom) : t.titre;
  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal presse-modal" role="dialog" aria-modal="true" aria-labelledby="presse-heading">
        <div className="modal-icon" aria-hidden="true">⚡</div>
        <h2 id="presse-heading">{titre}</h2>
        <p>{variante === 'habituel' ? t.texteHabituel : t.texte}</p>
        <button type="button" className="primary" onClick={onOui}>{t.oui}</button>
        <button type="button" className="secondary" onClick={onNon}>{t.non}</button>
      </div>
    </div>
  );
}

// Bandeau discret, présent tant que le mode est actif : on peut revenir au parcours normal à tout moment.
export function BandeauPresse({ t, onRevenir }) {
  return (
    <div className="presse-bandeau presse-ignore" role="status">
      <span>⚡ <strong>{t.bandeau}</strong></span>
      <button type="button" onClick={onRevenir}>{t.retour}</button>
    </div>
  );
}

// Rayon « ⚡ Express » de la carte : commandes habituelles (compte) puis menus express du restaurant.
export function RayonExpress({ t, lang, ui, habituelles, express, renderTile, onHabituelle, onExpress }) {
  const { FoodPicture, menuOf, optText, MONEY } = ui;
  const details = m => [m.side, m.sauce, m.finish].filter(Boolean).map(v => optText(v, lang)).join(' · ');
  return (
    <>
      {habituelles.length > 0 && (
        <section className="presse-section">
          <h2 className="carte-sous-titre">{t.habituelles}</h2>
          <div className="presse-habituelles">
            {habituelles.map((commande, index) => {
              const prix = commande.items.reduce((s, m) => s + (menuOf(m.menuId)?.price || 0) * (m.qty || 1), 0);
              return (
                <article className="presse-habituelle" key={index}>
                  <ul>
                    {commande.items.map((m, i) => {
                      const menu = menuOf(m.menuId);
                      if (!menu) return null;
                      return <li key={i}>
                        <FoodPicture value={menu.image} className="presse-habituelle-photo" />
                        <span><strong>{menu.names[lang]}{(m.qty || 1) > 1 ? ' ×' + m.qty : ''}</strong><small>{details(m)}</small></span>
                      </li>;
                    })}
                  </ul>
                  <div className="presse-habituelle-pied">
                    <small>{t.fois(commande.fois)} · {MONEY(prix, lang)}</small>
                    <button type="button" className="primary" data-presse={'habituelle-' + index} onClick={() => onHabituelle(commande)}>{t.commander}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
      <section className="presse-section">
        <h2 className="carte-sous-titre">{t.express}</h2>
        <p className="presse-note">{t.expressNote}</p>
        <div className="carte-grid">
          {express.map(e => {
            const menu = menuOf(e.menuId);
            if (!menu) return null;
            return renderTile({ ...menu, entryType: 'menu' }, {
              key: e.id, sous: details(e), ajouter: () => onExpress(e), label: t.ajouter + ' : ' + menu.names[lang],
            });
          })}
        </div>
      </section>
    </>
  );
}

// Personnalisation compacte du plat en cours : toutes les options sur un seul écran,
// avec les choix déjà faits présélectionnés. Aucun supplément payant n'est coché d'office.
export function PersonnalisationCompacte({ t, lang, ui, item, groupes, manquants, extras, onChoix, onFin, onRetirer, onSupplement, onValider, onAnnuler }) {
  const { FoodPicture, menuOf, optText, MONEY } = ui;
  const menu = menuOf(item.menuId);
  const titres = { protein: t.viande, retirer: t.retirer, supplements: t.supplements, sauce: t.sauce, side: t.side, drink: t.boisson, dessert: t.dessert };
  const manque = g => (g.type === 'choix' && manquants.includes(g.champ)) || (g.type === 'fin' && manquants.includes('finish'));
  const puce = (cle, actif, contenu, onClick, extra = '') => (
    <button key={cle} type="button" className={'presse-chip' + (actif ? ' on' : '') + extra} aria-pressed={actif} onClick={onClick}>{contenu}</button>
  );
  return (
    <main className="content presse-compact">
      <div className="presse-compact-tete">
        <FoodPicture value={menu.image} className="presse-compact-photo" />
        <div>
          <p className="eyebrow">⚡ {t.bandeau}</p>
          <h1>{menu.names[lang]}</h1>
          <p>{t.compactNote}</p>
        </div>
      </div>
      {groupes.map(g => (
        <section key={g.id} className={'presse-groupe' + (manque(g) ? ' manque' : '')}>
          <h2>{titres[g.id]}{manque(g) && <span className="presse-a-choisir">{t.obligatoire}</span>}</h2>
          <div className="presse-chips">
            {g.type === 'choix' && g.options.map(v => puce(v, g.choisi === v,
              <><FoodPicture value={v} className="presse-chip-photo" />{optText(v, lang)}</>, () => onChoix(g.champ, v)))}
            {g.type === 'fin' && g.options.map(v => puce(v, g.choisi === v,
              <><FoodPicture value={v} className="presse-chip-photo" />{optText(v, lang)}</>, () => onFin(g.finishType, v)))}
            {g.type === 'retirer' && g.options.map(v => puce(v, g.coches.includes(v),
              <>{g.coches.includes(v) ? '✕ ' : ''}{optText(v, lang)}</>, () => onRetirer(v), ' retirer'))}
            {g.type === 'supplements' && g.options.map(s => puce(s.id, (extras[s.id] || 0) > 0,
              <>{(extras[s.id] || 0) > 0 ? '✓ ' : '+ '}{s.names[lang]} <small>{MONEY(s.price, lang)}</small></>, () => onSupplement(s.id)))}
          </div>
        </section>
      ))}
      <div className="custom-actions presse-compact-actions">
        <button type="button" className="secondary" onClick={onAnnuler}>{t.annuler}</button>
        <button type="button" className="primary" disabled={manquants.length > 0} onClick={onValider}>{t.valider}</button>
      </div>
    </main>
  );
}
