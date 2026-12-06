import { itemPrice, itemName, MENUS, FoodPicture, MONEY, menuOf } from '../App.jsx';
import { PLATS } from './plats.js';
import { preferences, suggestions, decrire, signature } from '../presse/suggestions.js';

function MenuCard({ menu, favori, raison, ajouter }) {
  const produit = menuOf(menu.menuId);
  return (
    <article className="product-card photo-product">
      <FoodPicture value={produit.image} className="menu-cover" />
      <div className="product-text">
        <span className="type-tag">{favori ? 'Votre favori' : 'Menu express'}</span>
        <h2>{itemName(menu)}{favori ? '' : ' Express'}</h2>
        <p>{decrire(menu)}</p>
        {raison && <p>{raison}</p>}
        <strong>{MONEY(itemPrice(menu))}</strong>
      </div>
      <button className="primary mini" onClick={() => ajouter(menu)}>
        {favori ? 'Recommander +' : 'Ajouter directement +'}
      </button>
    </article>
  );
}

export default function ExpressMenu({ compte, ajouter, quitter, personnaliser, famille }) {
  const reco = suggestions(compte?.historique || [], 2);
  const favoris = compte ? [reco.habituelle, ...reco.autres]
    .filter(s => s && menuOf(s.menu.menuId)).slice(0, 3) : [];
  const menusExpress = MENUS.map(m => preferences([], m.id));
  const minis = ['burger','tacos','wrap'].map(id=>({menuId:id,aLaCarte:true,size:'XS',meat:'Poulet',sauce:'Ketchup',side:'Aucun',drink:'Aucun',dessert:'Aucun',removedIngredients:[],extras:[]}));

  return (
    <section className="express-zone" style={{ display: 'grid', gap: 24 }}>
      <header>
        <h2>⚡ Mode pressé</h2>
        <p>Choisissez un menu déjà configuré pour commander rapidement.</p>
      </header>
      {favoris.length > 0 && (
        <section aria-labelledby="express-favoris" style={{ display: 'grid', gap: 12 }}>
          <div>
            <h2 id="express-favoris">Vos commandes habituelles</h2>
            <p>Retrouvez vos préférences sans reconfigurer vos menus.</p>
          </div>
          <div className="menu-grid photo-menu-grid">
            {favoris.map(s => <MenuCard key={signature(s.menu)} menu={s.menu} favori raison={s.raison} ajouter={ajouter} />)}
          </div>
        </section>
      )}
      {famille && <section><h2>🧒 Portions enfants express</h2><p>Petites portions déjà configurées.</p><div className="menu-grid photo-menu-grid">{minis.map(m=><MenuCard key={signature(m)} menu={m} ajouter={ajouter}/>)}</div></section>}
      <section aria-labelledby="express-generaux" style={{ display: 'grid', gap: 12, borderTop: favoris.length ? '1px solid #e8ded8' : undefined, paddingTop: favoris.length ? 20 : 0 }}>
        <div>
          <h2 id="express-generaux">Nos menus express</h2>
          <p>Des compositions prédéfinies par le restaurant, à ajouter en un clic.</p>
        </div>
        <div className="menu-grid photo-menu-grid">
          {menusExpress.map(menu => <MenuCard key={signature(menu)} menu={menu} ajouter={ajouter} />)}
        </div>
      </section>
      <section><h2>Composer rapidement un autre plat</h2><div className="express-options">{MENUS.map(m=><button key={m.id} className="secondary" onClick={()=>personnaliser(m.id)}>{PLATS[m.id]?.name || m.name}</button>)}</div></section>
      {!famille && <section><h2>Petites portions enfant</h2><div className="express-options">{minis.map(m=><button key={m.menuId} className="secondary" onClick={()=>personnaliser(m.menuId,'XS')}>Mini {PLATS[m.menuId].name}</button>)}</div></section>}
      <button className="secondary" onClick={quitter}>Revenir au mode normal</button>
    </section>
  );
}
