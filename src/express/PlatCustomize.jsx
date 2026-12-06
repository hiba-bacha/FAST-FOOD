import {useState} from 'react';
import {choices, ingredientsFor, extrasFor, drinkChoices, dessertChoices, LABEL, MONEY, FoodPicture, itemPrice} from '../App.jsx';
import {platSteps, platFields, TARIFS, sizeExtra} from './plats.js';
import './express.css';
export default function PlatCustomize({item,express,choose,remove,extra,done,quitter,signal}) {
  const [step,setStep]=useState(0);
  const steps=platSteps(item);
  const field=steps[step] || steps[0];
  const required=platFields(item);
  const titles={...LABEL,size:'Taille du tacos',removedIngredients:'Des ingrédients à retirer ?',extras:'Des suppléments à ajouter ?',side:'Ajouter un accompagnement ?',drink:'Ajouter une boisson ?',dessert:'Ajouter un dessert ?'};
  const checks=(values,selected,action)=><div className="express-options">{values.map(v=><label key={v} className="express-check"><input type="checkbox" checked={selected.includes(v)} onChange={()=>action(item,v)}/>{v}</label>)}</div>;
  const section=f=>{
    const optional=['side','drink','dessert'].includes(f);
    const values=f==='drink'?drinkChoices(item):f==='dessert'?dessertChoices(item):choices(item,f);
    return <fieldset key={f}><legend>{titles[f]}</legend>
      {f==='removedIngredients'?<><p>Les ingrédients cochés seront retirés.</p>{checks(ingredientsFor(item),item.removedIngredients||[],remove)}</>:f==='extras'?<><p>Suppléments gratuits dans cette démo.</p>{checks(extrasFor(item),item.extras||[],extra)}</>:<div className="express-options">{(optional?['Aucun',...values]:values).map(v=><button type="button" key={v} className={'express-option'+((item[f]|| (optional?'Aucun':''))===v?' selected':'')} aria-pressed={(item[f]||(optional?'Aucun':''))===v} onClick={()=>choose(item,f,v)}>{v}{f==='size'&&v==='XS'?' · Enfant':''}{optional&&v!=='Aucun'?' · +'+MONEY(TARIFS[f]):f==='size'&&sizeExtra(v)?' · '+(sizeExtra(v)>0?'+':'')+MONEY(sizeExtra(v)):''}</button>)}</div>}
    </fieldset>;
  };
  const complete=required.every(f=>item[f]);
  function next(){signal('step',item.id+':step:'+field);setStep(s=>Math.min(s+1,steps.length-1));}
  return <section className="express-custom" key={item.id}>
    <h2>{express?'⚡ Personnalisation rapide':`Étape ${step+1} / ${steps.length}`}</h2>
    {express?<p className="notice success">Vos choix précédents sont conservés. Toutes les options sont accessibles ici.</p>:<progress style={{width:'100%'}} value={step+1} max={steps.length}/>}
    {express?steps.map(section):section(field)}
    <p aria-live="polite"><strong>Total du plat : {MONEY(itemPrice(item))}</strong></p>
    {express||step===steps.length-1?<button className="primary" disabled={!complete} onClick={done}>Valider et ajouter au panier →</button>:<button className="primary" disabled={required.includes(field)&&!item[field]} onClick={next}>Continuer →</button>}
    {!express&&step>0&&<button className="secondary" onClick={()=>setStep(s=>s-1)}>← Étape précédente</button>}
    {express&&<button className="secondary" onClick={quitter}>Revenir à la personnalisation normale</button>}
  </section>;
}
