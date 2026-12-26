// Common Kitchen: shop on a budget, put the prep steps in a safe order, cook to a safe temperature
// without burning dinner, and store the leftovers. Food-safety numbers follow USDA and CDC guidance.
import { type Activity, type Host, esc, btn, money, meter, on, bindId, rng, shuffle, result } from './host';

export type Group='veg'|'fruit'|'grain'|'protein'|'dairy'|'extra';
export interface Item {id:string;name:string;price:number;group:Group}
export const SHELF:Item[]=[
 {id:'chicken',name:'Chicken thighs',price:4.5,group:'protein'},{id:'eggs',name:'Half-dozen eggs',price:2.2,group:'protein'},{id:'beans',name:'Can of black beans',price:1.1,group:'protein'},
 {id:'rice',name:'Bag of rice',price:1.8,group:'grain'},{id:'tortilla',name:'Whole-wheat tortillas',price:2.4,group:'grain'},
 {id:'broccoli',name:'Broccoli',price:1.9,group:'veg'},{id:'pepper',name:'Bell pepper',price:1.2,group:'veg'},{id:'onion',name:'Onion',price:.7,group:'veg'},{id:'spinach',name:'Spinach',price:2.5,group:'veg'},
 {id:'apple',name:'Apples',price:1.6,group:'fruit'},{id:'cheese',name:'Cheddar',price:2.9,group:'dairy'},{id:'soy',name:'Soy sauce',price:1.5,group:'extra'},{id:'chips',name:'Party-size chips',price:4.2,group:'extra'},
];
export interface Step {id:string;text:string;critical?:string}
export interface Recipe {id:'stirfry'|'omelet'|'beans';name:string;needs:string[];target:number;targetWhy:string;steps:Step[]}
const HANDS:Step={id:'hands',text:'Wash your hands with soap for 20 seconds',critical:'Start with clean hands: soap and 20 seconds of scrubbing.'};
export const RECIPES:Recipe[]=[
 {id:'stirfry',name:'Chicken and vegetable stir-fry',needs:['chicken','rice','broccoli'],target:165,targetWhy:'Poultry is safe at an internal temperature of 165°F.',steps:[HANDS,
  {id:'rinse',text:'Rinse the vegetables under running water'},
  {id:'veg',text:'Cut the vegetables on a clean board'},
  {id:'board',text:'Cut the raw chicken on a separate board',critical:'Raw chicken gets its own board, after the vegetables, so its juices never touch food you won’t cook.'},
  {id:'wash',text:'Wash your hands and the knife after the raw chicken',critical:'Hands and knife get washed after touching raw meat.'},
  {id:'cook',text:'Cook the chicken, then add the vegetables'}]},
 {id:'omelet',name:'Spinach and cheese omelet',needs:['eggs','spinach','cheese'],target:160,targetWhy:'Egg dishes are safe at 160°F, when the eggs are set with no runny parts.',steps:[HANDS,
  {id:'rinse',text:'Rinse the spinach'},
  {id:'crack',text:'Crack the eggs into a bowl and whisk',critical:'Crack eggs into a separate bowl, then wash your hands; shells can carry bacteria.'},
  {id:'wash',text:'Wash your hands after the raw eggs'},
  {id:'cook',text:'Cook the eggs, add spinach and cheese, fold'}]},
 {id:'beans',name:'Rice and bean bowl with peppers',needs:['rice','beans','pepper'],target:165,targetWhy:'Leftovers and reheated dishes should reach 165°F.',steps:[HANDS,
  {id:'rinse',text:'Rinse the pepper and the canned beans'},
  {id:'veg',text:'Chop the pepper'},
  {id:'rice',text:'Cook the rice'},
  {id:'cook',text:'Heat the beans and peppers until steaming, then serve over rice'}]},
];
export const BUDGET=12;
// MyPlate: about half the plate fruits and vegetables, a quarter grains, a quarter protein.
export function plate(items:Item[]){const n=(g:Group)=>items.filter(i=>i.group===g).length;const produce=n('veg')+n('fruit'),grain=n('grain'),protein=n('protein');let s=0;if(produce>=2)s+=50;else if(produce===1)s+=25;if(grain)s+=25;if(protein)s+=25;return s;}
export const spend=(items:Item[])=>Math.round(items.reduce((a,i)=>a+i.price,0)*100)/100; // whole cents: $12.00 is not over $12
// The order must keep hands washed first, raw meat or eggs handled after produce, and a wash after raw food.
export function orderProblems(r:Recipe,order:string[]){const p:string[]=[];const at=(id:string)=>order.indexOf(id);
 if(at('hands')!==0)p.push(HANDS.critical!);
 if(at('board')>=0&&at('veg')>at('board'))p.push(r.steps.find(s=>s.id==='board')!.critical!);
 if(at('wash')>=0&&(at('board')>at('wash')||at('crack')>at('wash')))p.push('Wash your hands after handling raw meat or eggs, not before.');
 if(at('rinse')>=0&&at('veg')>=0&&at('rinse')>at('veg'))p.push('Rinse produce before you cut it, so dirt on the outside isn’t carried inside by the knife.');
 if(at('crack')>=0&&at('rinse')>at('crack'))p.push('Rinse the vegetables before you crack the eggs, so raw egg on your hands never reaches them.');
 if(at('cook')!==order.length-1)p.push('Cooking comes after all the prep.');
 return p;}
// One minute of cooking. Heat setting raises the temperature; forgetting to stir scorches the pan.
export interface Pan {minute:number;temp:number;scorch:number;sinceStir:number}
export const HEAT={low:7,medium:14,high:24} as const;
export function cookMinute(p:Pan,heat:keyof typeof HEAT,stir:boolean):Pan{const scorch=p.scorch+(heat==='high'&&p.sinceStir>=1&&!stir?18:!stir&&p.sinceStir>=2?10:0);return {minute:p.minute+1,temp:Math.min(240,p.temp+HEAT[heat]),scorch:Math.min(100,scorch),sinceStir:stir?0:p.sinceStir+1};}
export function doneness(r:Recipe,p:Pan){if(p.temp<r.target)return 'under';if(p.temp>r.target+35||p.scorch>=40)return 'burnt';return 'good';}

type Stage='pick'|'shop'|'prep'|'cook'|'store'|'end';
let g:{stage:Stage;recipe:Recipe;cart:string[];order:string[];problems:string[];prepTries:number;pan:Pan;heat:keyof typeof HEAT;checked:number|null;store?:string;score:number;deck:Step[]}|null=null;
const fresh=(r:Recipe)=>({stage:'shop' as Stage,recipe:r,cart:[] as string[],order:[] as string[],problems:[] as string[],prepTries:0,pan:{minute:0,temp:70,scorch:0,sinceStir:0},heat:'medium' as keyof typeof HEAT,checked:null,score:0,deck:shuffle(r.steps,rng(Date.now()%9973))});
export const kitchen:Activity={id:'kitchen',render(h:Host){
 const head=h.top('COMMON KITCHEN')+`<h1 id="panel-title">Common Kitchen</h1>`;
 if(!g){const tried=h.state().acts.kitchen.flags;h.panel.innerHTML=head+`<p class="intro">Dev is on the next counter making noodles for the Night Owl. “Pick something. I’ll watch your knife hands.”</p><div class="cards">${RECIPES.map(r=>`<button class="card" data-recipe="${r.id}"><b>${esc(r.name)}</b><span>Needs ${r.needs.map(id=>SHELF.find(i=>i.id===id)!.name.toLowerCase()).join(', ')}</span>${tried.includes('r-'+r.id)?'<small>Cooked before</small>':''}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'recipe',id=>{g=fresh(RECIPES.find(r=>r.id===id)!);h.redraw();});bindId(h,'resume',h.resume);return;}
 const G=g,R=G.recipe,cart=G.cart.map(id=>SHELF.find(i=>i.id===id)!),cost=spend(cart);
 if(G.stage==='shop'){const missing=R.needs.filter(n=>!G.cart.includes(n));
  h.panel.innerHTML=head+`<h2>Shopping for ${esc(R.name.toLowerCase())}</h2><p>Budget for two servings: <b>${money(BUDGET)}</b>. You have spent <b class="${cost>BUDGET?'neg':''}">$${cost.toFixed(2)}</b>.</p>
  <div class="meters">${meter('Balanced plate',plate(cart),plate(cart)<75?'warn':'ok')}</div><p class="fine">A balanced plate is about half fruits and vegetables, a quarter grains and a quarter protein. This simple guide is MyPlate, which the USDA used from 2011 until its new food pyramid of 2026.</p>
  <div class="shelf">${SHELF.map(i=>`<button class="chip${G.cart.includes(i.id)?' on':''}" aria-pressed="${G.cart.includes(i.id)}" data-item="${i.id}">${esc(i.name)} <small>$${i.price.toFixed(2)}${R.needs.includes(i.id)?' · needed':''}</small></button>`).join('')}</div>
  ${missing.length?`<p class="warn-line">Still need: ${missing.map(id=>SHELF.find(i=>i.id===id)!.name.toLowerCase()).join(', ')}.</p>`:''}${cost>BUDGET?'<p class="warn-line">Over budget. Put something back.</p>':''}
  <div class="buttons">${btn('Check out','checkout',true,missing.length||cost>BUDGET?'disabled':'')}${btn('Pick another recipe','other')}</div>`;
  on(h,'item',id=>{G.cart=G.cart.includes(id)?G.cart.filter(x=>x!==id):[...G.cart,id];h.redraw();});
  bindId(h,'checkout',()=>{G.stage='prep';h.redraw();});bindId(h,'other',()=>{g=null;h.redraw();});return;}
 if(G.stage==='prep'){const left=G.deck.filter(s=>!G.order.includes(s.id));
  h.panel.innerHTML=head+`<h2>Put the steps in order</h2><p>Tap the steps in the order you’d do them. Tap a placed step to take it back.</p>
  <ol class="sequence">${G.order.map(id=>`<li><button class="chip on" data-undo="${id}">${esc(R.steps.find(s=>s.id===id)!.text)}</button></li>`).join('')}</ol>
  <div class="chips stack">${left.map(s=>`<button class="chip" data-step="${s.id}">${esc(s.text)}</button>`).join('')}</div>
  ${G.problems.length?`<ul class="clues warn">${G.problems.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
  <div class="buttons">${left.length?'':btn('Start cooking','prepped',true)}${btn('Pick another recipe','other')}</div>`;
  on(h,'step',id=>{G.order.push(id);G.problems=[];h.redraw();});on(h,'undo',id=>{G.order=G.order.filter(x=>x!==id);G.problems=[];h.redraw();});
  bindId(h,'prepped',()=>{G.prepTries++;G.problems=orderProblems(R,G.order);if(!G.problems.length)G.stage='cook';h.redraw();});bindId(h,'other',()=>{g=null;h.redraw();});return;}
 if(G.stage==='cook'){const P=G.pan;
  h.panel.innerHTML=head+`<h2>Cook it</h2><p>Each tap is one minute on the stove. Stir often, especially on high heat. Check the thermometer before you plate it: ${esc(R.targetWhy)}</p>
  <div class="pan" aria-hidden="true"><i style="width:${Math.min(100,(P.temp-70)/(R.target+35-70)*100)}%"></i><b style="left:${(R.target-70)/(R.target+35-70)*100}%"></b></div>
  <div class="meters">${meter('Scorch',P.scorch,P.scorch>25?'warn':'ok')}</div><p class="money-line">Minute ${P.minute} · Thermometer: <b>${G.checked===null?'not checked':G.checked+'°F'}</b></p>
  <p class="group-label">Heat</p><div class="chips">${(Object.keys(HEAT) as (keyof typeof HEAT)[]).map(k=>`<button class="chip${G.heat===k?' on':''}" aria-pressed="${G.heat===k}" data-heat="${k}">${k}</button>`).join('')}</div>
  <div class="buttons">${btn('Cook a minute and stir','stir',true)}${btn('Cook a minute','wait')}${btn('Check the thermometer','temp')}${btn('Plate it','plate')}</div>`;
  on(h,'heat',k=>{G.heat=k as keyof typeof HEAT;h.redraw();});
  bindId(h,'stir',()=>{G.pan=cookMinute(P,G.heat,true);G.checked=null;h.redraw();});bindId(h,'wait',()=>{G.pan=cookMinute(P,G.heat,false);G.checked=null;h.redraw();});
  bindId(h,'temp',()=>{G.checked=Math.round(P.temp);h.redraw();});
  bindId(h,'plate',()=>{const d=doneness(R,P);if(d==='under'){h.note(`Not yet: it needs to reach ${R.target}°F. ${G.checked===null?'Check the thermometer.':''}`,5000);return;}G.stage='store';h.redraw();});return;}
 if(G.stage==='store'){h.panel.innerHTML=head+`<h2>Dinner’s done. There are leftovers.</h2><div class="topics">${[['fridge','Into a shallow container in the fridge within 2 hours'],['counter','Leave the pan on the stove and deal with it tomorrow'],['freezer','Freeze a portion for next week, within 2 hours']].map(([id,l])=>`<button class="topic" data-store="${id}">${esc(l)}</button>`).join('')}</div>`;
  on(h,'store',id=>{G.store=id;const d=doneness(R,G.pan);const sc=Math.round((cost<=BUDGET?15:0)+plate(cart)*.2+Math.max(0,30-(G.prepTries-1)*10)+(d==='good'?25-Math.round(G.pan.scorch/4):5)+(id==='counter'?0:10));G.score=Math.max(0,Math.min(100,sc));G.stage='end';h.finish('kitchen',G.score,['r-'+R.id]);h.redraw();});return;}
 const d=doneness(R,G.pan);
 h.panel.innerHTML=head+result(R.name,G.score,[`Spent $${cost.toFixed(2)} of ${money(BUDGET)}; plate balance ${plate(cart)}/100.`,G.prepTries>1?`The prep order took ${G.prepTries} tries. The safe order: clean hands, produce before raw meat or eggs, wash after raw food.`:'Prep order safe on the first try.',d==='good'?`Cooked to ${Math.round(G.pan.temp)}°F${G.pan.scorch>15?', a little scorched':''}. ${esc(R.targetWhy)}`:'A bit overdone. Lower heat and more stirring next time.',G.store==='counter'?'Leftovers left out overnight aren’t safe: bacteria grow fast between 40°F and 140°F. Refrigerate within 2 hours.':'Leftovers put away within 2 hours. Dev approves.'],'Safe & Tasty',h.state().acts.kitchen.done)+`<div class="buttons">${btn('Cook something else','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=null;h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
