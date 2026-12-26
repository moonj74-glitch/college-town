// Drinking Law & Harm-Reduction Safety: taught strictly as SAFETY, never endorsed. Legal drinking
// age (US 21), standard-drink awareness, pacing (one drink an hour max framing), blood-alcohol
// limits (0.08 for drivers), NEVER driving after drinking, and knowing when to call emergency
// services for alcohol poisoning (signs, good-Samaritan framing). Wrong answers explain the risk.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, choiceLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'drinking-law' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='drinking-law' as string as ActId;

export interface LawFact {id:string;fact:string;source:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const LAW_FACTS:LawFact[]=[
 {id:'age',fact:'The legal drinking age in the United States is 21. Under 21 it is illegal to buy alcohol or have it in public. Some states have narrow exceptions at home, such as with a parent, so check your state’s law.',source:'National Minimum Drinking Age Act of 1984 (U.S. federal law); state laws'},
 {id:'standard',fact:'A “standard drink” in the U.S. contains about 14 grams of pure alcohol: one 12-oz beer at 5%, one 5-oz glass of wine at 12%, or one 1.5-oz shot of spirits at 40%. Many pours and party cups hold more than one standard drink.',source:'U.S. Dietary Guidelines / NIAAA standard-drink definition'},
 {id:'pacing',fact:'Pacing means no more than one standard drink per hour, with food and water. For anyone under 21, the safe amount is zero.',source:'NIAAA harm-reduction guidance (educational framing)'},
 {id:'limit',fact:'For drivers 21 and over, the legal blood-alcohol limit is 0.08% in most U.S. states and 0.05% in Utah. You can be impaired below either one. For drivers under 21, zero-tolerance laws set the limit far lower (often 0.00–0.02%).',source:'NHTSA; state traffic laws'},
 {id:'drive',fact:'Never drive after drinking — at any amount. Use a designated driver, a ride service, public transit, or call someone for help.',source:'NHTSA impaired-driving guidance'},
 {id:'poisoning',fact:'Alcohol poisoning is a medical emergency. Signs include confusion, vomiting, slow or irregular breathing, pale or bluish skin, seizures, or unconsciousness. Call emergency services (911) immediately and stay with the person.',source:'NIAAA / CDC alcohol-poisoning guidance'},
 {id:'samaritan',fact:'Many campuses and states have Good Samaritan / medical-amnesty policies that protect someone who calls for help in an alcohol emergency from disciplinary consequences. Policies vary — verify your own campus.',source:'Campus and state medical-amnesty policies (vary by school)'},
];

// Standard drinks per serving, at a simple educational level.
export const STANDARD_DRINKS:Record<string,{label:string;drinks:number}>={
 beer:{label:'12-oz beer at 5%',drinks:1},
 wine:{label:'5-oz glass of wine at 12%',drinks:1},
 shot:{label:'1.5-oz shot of spirits at 40%',drinks:1},
 cocktail:{label:'a mixed cocktail (often 2 or more shots)',drinks:2},
 bigcup:{label:'a large party cup (often 3 or more standard drinks)',drinks:3},
};
export interface Serving {kind:string;count:number}
// Total standard drinks in a set of servings; unknown kinds count as 0.
export function standardDrinks(servings:Serving[]):number{
 return servings.reduce((n,s)=>n+((STANDARD_DRINKS[s.kind]?.drinks??0)*s.count),0);
}
// Pacing rule of thumb: no more than one standard drink per hour (and zero under 21).
export function paceOk(drinks:number,hours:number):boolean{return hours>0&&drinks>=0&&drinks<=hours;}
// The legal blood-alcohol limit for drivers 21+ is 0.08% in every state but Utah, where it is 0.05%.
export function overLegalLimit(bac:number):boolean{return bac>=0.08;}
// Never drive after drinking: any drinks at all means do not drive, whatever the BAC number.
export function safeToDrive(drinks:number):boolean{return drinks<=0;}

export interface Choice {id:string;label:string;points:number;say:string}
export interface Scenario {id:string;title:string;text:string;choices:Choice[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const DRINK_SCENARIOS:Scenario[]=[
 {id:'age',title:'The ID check',text:'At a campus event, someone under 21 is offered a drink. What is the safe, legal answer?',choices:[
  {id:'no',label:'Decline — the legal drinking age in the U.S. is 21, and a drink here would be illegal',points:10,say:'The legal drinking age is 21. Nothing about a party changes that.'},
  {id:'yes',label:'Accept — everyone else is doing it',points:0,say:'It is illegal at a campus event, and riskier under 21: young bodies are still developing, and campuses discipline it.'},
  {id:'sip',label:'Just a sip — that must be fine',points:0,say:'At a campus event a sip counts like a full drink. The safe and legal choice under 21 is none.'}]},
 {id:'standard',title:'What counts as one drink?',text:'Someone hands you a large party cup filled with a mixed cocktail. How many standard drinks is that likely to be?',choices:[
  {id:'three',label:'Often 3 or more — party cups and cocktails frequently hold several standard drinks',points:10,say:'A standard drink is about 14 g of alcohol: one 12-oz beer, one 5-oz wine, one 1.5-oz shot. Big cups often hold several.'},
  {id:'one',label:'Exactly one — it’s one cup',points:0,say:'Cup size is not drink size. Large cups and cocktails often contain multiple standard drinks.'},
  {id:'zero',label:'Zero — alcohol doesn’t count in cups',points:0,say:'Alcohol counts however it is served. Know what a standard drink looks like.'}]},
 {id:'pacing',title:'Pacing',text:'Over three hours at an event, for someone of legal age who chooses to drink, what does pacing mean?',choices:[
  {id:'one',label:'No more than one standard drink per hour — about 3 over 3 hours, with food and water',points:10,say:'One drink an hour maximum is the common pacing rule; food and water slow absorption. Under 21, the safe amount is zero.'},
  {id:'save',label:'Save them all and drink them at the end of the night',points:0,say:'“Saving” drinks and chugging later spikes blood alcohol fast — that is how emergencies happen.'},
  {id:'games',label:'Drinking games are fine because they’re fun',points:0,say:'Drinking games remove pacing entirely — they are a classic route to alcohol poisoning.'}]},
 {id:'drive',title:'The ride home',text:'You have had two drinks over two hours. You need to get home. What do you do?',choices:[
  {id:'ride',label:'Never drive after drinking — call a ride, use a designated driver, take transit, or call someone for help',points:10,say:'Never drive after drinking, at any amount. Rides, designated drivers and calling for help are the safe options.'},
  {id:'under',label:'Drive — two drinks over two hours must be under 0.08',points:0,say:'Even below 0.08 you can be impaired, and zero-tolerance laws apply to under-21 drivers. Never drive after drinking.'},
  {id:'coffee',label:'Drink coffee first — coffee sobers you up, then drive',points:0,say:'Coffee does not sober you up; only time does. Never drive after drinking.'}]},
 {id:'poisoning',title:'Someone is in trouble',text:'At a party, someone is hard to wake, vomiting, and breathing slowly and irregularly. What do you do?',choices:[
  {id:'call',label:'Call emergency services (911) immediately, stay with them, and tell the dispatcher what you know',points:10,say:'Those are signs of alcohol poisoning — a medical emergency. Call 911, stay with the person, and don’t leave them alone.'},
  {id:'sleep',label:'Put them to bed and let them sleep it off',points:0,say:'“Sleeping it off” can be fatal — slow breathing and unconsciousness mean call emergency services now.'},
  {id:'shower',label:'Give them coffee and a cold shower to wake them up',points:0,say:'Coffee and cold showers do not reverse alcohol poisoning. Call emergency services.'}]},
 {id:'samaritan',title:'Worried about getting in trouble',text:'You hesitate to call for help because you have been drinking too (or you are under 21). What should you know?',choices:[
  {id:'good',label:'Many campuses and states have Good Samaritan / medical-amnesty policies that protect people who call for help — calling is always the right move',points:10,say:'Good-Samaritan policies exist to make sure help gets called. A life matters more than a disciplinary case; verify your campus’s policy.'},
  {id:'dont',label:'Don’t call — you could get in trouble',points:0,say:'Fear of trouble costs lives. Many places protect the caller; calling for help is always right.'},
  {id:'drive-them',label:'Drive them to the hospital yourself',points:0,say:'Never drive after drinking — call emergency services instead.'}]},
];

export function choicePoints(s:Scenario,choiceId:string):number{const c=s.choices.find(x=>x.id===choiceId);return c?c.points:0;}
export function bestPoints(s:Scenario):number{return Math.max(...s.choices.map(c=>c.points));}
// Round score 0–100, proportional to the best available choices. Done at 60+, per finishAct.
export function scoreDrinkingSafetyChoices(answers:Record<string,string>):number{
 const earned=DRINK_SCENARIOS.reduce((n,s)=>n+choicePoints(s,answers[s.id]??''),0);
 const max=DRINK_SCENARIOS.reduce((n,s)=>n+bestPoints(s),0);
 return max?Math.round(earned/max*100):0;
}
export function drinkingLawFlags(answers:Record<string,string>):string[]{
 const flags:string[]=[];
 const ok=(id:string)=>{const s=DRINK_SCENARIOS.find(x=>x.id===id);return !!s&&choicePoints(s,answers[id]??'')===bestPoints(s);};
 if(ok('age'))flags.push('legal-age');
 if(ok('drive'))flags.push('never-drive');
 if(ok('poisoning'))flags.push('emergency-ready');
 if(scoreDrinkingSafetyChoices(answers)>=60)flags.push('safety-passed');
 return flags;
}

type Stage='intro'|'scenario'|'end';
interface Round{stage:Stage;i:number;answers:Record<string,string>;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',i:0,answers:{},score:null});

export const drinkingLawAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · DRINKING LAW & SAFETY')+`<h1 id="panel-title">Drinking Law & Safety</h1><p class="disclaimer">Safety information only — nothing here endorses drinking. The legal drinking age in the U.S. is 21; for anyone under 21 the safe amount is zero. If someone may have alcohol poisoning, call emergency services (911) first.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">The facts below are safety information with sources, then six scenarios. Wrong answers explain the risk. Score 60 or more to earn the badge.</p>
  <ul class="clues">${LAW_FACTS.map(f=>`<li><b>${esc(f.fact)}</b><br><span class="fine">Source: ${esc(f.source)}</span></li>`).join('')}</ul>
  <div class="buttons">${btn('Start the scenarios','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='scenario';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenario'){const S=DRINK_SCENARIOS[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">SCENARIO ${G.i+1} OF ${DRINK_SCENARIOS.length}</p><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p></div><div class="topics">${mixed(G,S.id,S.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[S.id]=id;teach(G,choiceLesson(S,id));G.i++;if(G.i>=DRINK_SCENARIOS.length){const sc=scoreDrinkingSafetyChoices(G.answers);G.score=sc;h.finish(ACT_ID,sc,drinkingLawFlags(G.answers));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0;
 h.panel.innerHTML=head+result('Drinking law & safety',sc,[
  'The legal drinking age in the U.S. is 21 — under 21, the safe and legal amount is zero.',
  'A standard drink is about 14 g of alcohol (one 12-oz beer, one 5-oz wine, one 1.5-oz shot); party cups often hold several. Pace at one drink an hour maximum, with food and water.',
  'Never drive after drinking, at any amount — rides, designated drivers, transit, or call for help. The legal limit for drivers 21+ (0.08% in most states, 0.05% in Utah) is a ceiling, not a target.',
  'Alcohol poisoning (confusion, vomiting, slow or irregular breathing, unconsciousness) is a medical emergency: call 911 and stay with the person. Good-Samaritan policies protect callers in many places — verify your campus.'],
  'Safety First',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
