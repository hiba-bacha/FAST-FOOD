import { choices, fieldSet, LABEL, ingredientsFor, extrasFor, drinkChoices, dessertChoices } from '../App.jsx';
import './express.css';
export default function ExpressCustomize({item,choose,finish,remove,extra,done,missing,quitter}) {
  const options = (field, values, current, action) => <div className="express-options" role="group" aria-label={LABEL[field] || field}>{values.map(v=><button type="button" key={v} className={'express-option'+(current===v?' selected':'')} aria-pressed={current===v} onClick={()=>action(v)}>{current===v?'✓ ':''}{v}</button>)}</div>;
  const checks = (values, selected, action) => <div className="express-options">{values.map(v=><label key={v} className="express-check"><input type="checkbox" checked={selected.includes(v)} onChange={()=>action(item,v)}/>{v}</label>)}</div>;
  const fields = fieldSet(item);
  return <section className="express-custom">
    <h2>⚡ Personnalisation rapide</h2><p className="notice success">Vos choix précédents sont conservés. Complétez uniquement ce qui manque, ou modifiez vos choix.</p>
    {fields.slice(0,1).map(f=><fieldset key={f}><legend>{LABEL[f]}</legend>{options(f,choices(item,f),item[f],v=>choose(item,f,v))}</fieldset>)}
    {!!ingredientsFor(item).length && <fieldset><legend>Des ingrédients à retirer ?</legend>{checks(ingredientsFor(item),item.removedIngredients||[],remove)}</fieldset>}
    {!!extrasFor(item).length && <fieldset><legend>Des suppléments à ajouter ? (gratuits)</legend>{checks(extrasFor(item),item.extras||[],extra)}</fieldset>}
    {fields.slice(1).map(f=><fieldset key={f}><legend>{LABEL[f]}</legend>{f==='finish'?<><p>Une boisson OU un dessert inclus</p>{options('Boisson',drinkChoices(item),item.finishType==='drink'?item.finish:'',v=>finish(item,'drink',v))}{options('Dessert',dessertChoices(item),item.finishType==='dessert'?item.finish:'',v=>finish(item,'dessert',v))}</>:options(f,choices(item,f),item[f],v=>choose(item,f,v))}</fieldset>)}
    <p aria-live="polite">{missing.length?`${missing.length} choix à compléter`:'Tous les choix sont complets'}</p>
    <button className="primary" disabled={missing.length>0} onClick={done}>Valider le menu →</button>
    <button className="secondary" onClick={quitter}>Revenir à la personnalisation normale</button>
  </section>;
}
