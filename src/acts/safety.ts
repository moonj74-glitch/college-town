// Safety Scenarios: six practice scenarios in two groups — drink safety (recognize risk, keep a
// drink covered and watched, what to do if a drink may have been tampered with, get help) and
// bystander moments (safe intervention, real reporting paths, escalation when the first person is
// unhelpful) — then the player builds an example reporting path. Safety framing only; nothing here
// endorses drinking. Reporting paths are EXAMPLES: real schools differ, so players must verify
// their own campus. Educational and age-appropriate for 14–15-year-olds; never graphic.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, choiceLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'safety' in content.ts (ACT_IDS + ACTS). Widened through string so
// this file typechecks both before and after that registration lands.
const ACT_ID='safety' as string as ActId;

export type SafetyGroup='drink'|'bystander';
export interface SafetyChoice {id:string;label:string;points:number;say:string}
export interface SafetyScenario {id:string;group:SafetyGroup;title:string;text:string;choices:SafetyChoice[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SCENARIOS:SafetyScenario[]=[
 {id:'d-unattended',group:'drink',title:'The unattended cup',text:'At a school event, your friend leaves their cup on a table while they head to the dance floor. You notice it sitting there alone.',choices:[
  {id:'tell',label:'Catch your friend and tell them their cup was left alone — it’s not safe to drink now, so help them get a fresh one',points:10,say:'Friends watch out for each other’s drinks, no judgment involved.'},
  {id:'watch',label:'Keep an eye on the cup from across the room and mention it later',points:5,say:'Watching helps, but telling your friend right away is better — they can decide what to do.'},
  {id:'ignore',label:'Say nothing. It’s probably fine.',points:0,say:'Drinks left alone can be tampered with. A quick word could prevent a bad night.'},
  {id:'dump',label:'Quietly pour it out when nobody is looking',points:0,say:'Never tamper with someone else’s drink — tell them instead, so they can choose.'}]},
 {id:'d-own',group:'drink',title:'Your own drink',text:'You’re at a crowded event with a drink in your hand. What is the safest habit?',choices:[
  {id:'keep',label:'Keep it with you, covered, and never leave it unattended; if you do leave it, don’t drink it — get a new one',points:10,say:'If a drink leaves your sight, treat it as done. When in doubt, throw it out.'},
  {id:'table',label:'Leave it on a table while you dance — it’ll be fine',points:0,say:'Unattended drinks are the classic risk. Keep it with you and keep it covered.'},
  {id:'finish',label:'If you left it alone for a while, drink it anyway so it doesn’t go to waste',points:0,say:'Never finish a drink that was out of your sight. Get a fresh one instead.'}]},
 {id:'d-tampered',group:'drink',title:'Something seems wrong',text:'Your drink tastes strange, and you think something may have been added to it. What do you do?',choices:[
  {id:'help',label:'Stop drinking it, tell a trusted friend or staff member right away, and get help — seek medical help if you feel unwell',points:10,say:'Trust your instincts. Tell someone and get help quickly; if you feel sick, seek medical help immediately.'},
  {id:'flush',label:'Drink more of it, or chug water, to “flush it out”',points:0,say:'That myth is dangerous — it can make things worse. Stop drinking and get help.'},
  {id:'quiet',label:'Say nothing and hope it passes',points:0,say:'Saying something early is always safer than waiting.'},
  {id:'confront',label:'Find the person you suspect and confront them alone',points:0,say:'Don’t confront anyone alone. Get staff, security, or friends with you — safety first.'}]},
 {id:'b-distract',group:'bystander',title:'Step in safely',text:'At an event you notice one person won’t take “no” for an answer from another. You want to help without putting yourself at risk. What is a safe move?',choices:[
  {id:'distract',label:'Distract: walk over and ask the person being pressured a casual question — “Hey, have you seen the snack table?” — to interrupt the moment',points:10,say:'Distracting interrupts the moment without confrontation. Safe and simple.'},
  {id:'film',label:'Stop and film it for evidence',points:0,say:'Filming instead of helping leaves the person alone in the moment. Help first; evidence goes through proper channels later.'},
  {id:'laugh',label:'Laugh along with the group',points:0,say:'That adds to the pressure. A bystander can change the moment instead.'},
  {id:'leave',label:'Leave — it’s not your business',points:0,say:'It becomes everyone’s business when someone is being pressured. Small, safe actions help.'}]},
 {id:'b-delegate',group:'bystander',title:'Get backup',text:'The situation looks tense and you don’t feel safe stepping in yourself. What now?',choices:[
  {id:'delegate',label:'Delegate: get a staff member, RA, or security — you don’t have to handle it alone',points:10,say:'Delegating to adults or staff on duty is a smart, safe bystander move.'},
  {id:'solo',label:'Step in alone and physically separate them',points:0,say:'Physical intervention can escalate things and put you at risk. Get help instead.'},
  {id:'ignore',label:'Pretend you didn’t see anything',points:0,say:'Someone could get hurt. Delegating takes seconds.'},
  {id:'post',label:'Post about it on social media right away',points:0,say:'Public posts can identify people and make things worse. Report through proper channels.'}]},
 {id:'b-escalate',group:'bystander',title:'When the first person doesn’t help',text:'You tell the first adult you find what you saw, and they brush it off: “Oh, kids will be kids.” What do you do?',choices:[
  {id:'escalate',label:'Escalate: go to the next contact — residence director, Title IX coordinator, or campus security — and write down what happened and when',points:10,say:'If the first person is unhelpful, keep going up the chain. Persistence is the point.'},
  {id:'drop',label:'Accept it and drop the matter',points:0,say:'One unhelpful response doesn’t end your options. Escalate.'},
  {id:'retaliate',label:'Handle it yourself by confronting the person involved',points:0,say:'Retaliation puts you at risk and can compromise a report. Escalate through official channels.'},
  {id:'public',label:'Post the whole story publicly to pressure the school',points:0,say:'Public pressure can harm everyone involved, including the person you’re trying to protect. Use reporting paths.'}]},
];

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const BYSTANDER_MOVES={distract:{name:'Distract',text:'Interrupt the moment with a casual question or diversion so the pressure breaks.'},delegate:{name:'Delegate',text:'Bring in someone with authority or backup: staff, an RA, security, a friend.'},delay:{name:'Delay',text:'Check in with the person afterward: “Are you okay? Want company?” Support matters after, too.'},direct:{name:'Direct',text:'If it is safe, say something simple: “That’s not okay. Leave them alone.”'}} as const;
export type BystanderMove=keyof typeof BYSTANDER_MOVES;

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// EXAMPLE campus contacts only — real schools differ. Players must verify their own campus.
export const CONTACTS={
 friend:{name:'A trusted friend or classmate',when:'First support — someone to stay with you'},
 ra:{name:'RA or residence-life staff',when:'Reports in housing; can escalate to a residence director'},
 security:{name:'Campus security / campus police',when:'Safety threats and incidents on campus'},
 titleix:{name:'Title IX coordinator',when:'Reports of harassment or assault; explains your options'},
 counseling:{name:'Counseling center',when:'Confidential support and referrals'},
 emergency:{name:'Emergency services (911 or local equivalent)',when:'Immediate danger — always first'},
} as const;
export type ContactId=keyof typeof CONTACTS;
export const REPORT_CONTACTS:ContactId[]=['ra','security','titleix'];
export const SOFT_CONTACTS:ContactId[]=['friend','ra','counseling'];
export const ESCALATION_CONTACTS:ContactId[]=['ra','security','titleix','emergency'];

export interface PathCheck {ok:boolean;problems:string[]}
// A reporting path is valid when it names real contacts in a workable order: no empty, unknown or
// duplicated steps; at least one reporting contact (RA, security, Title IX); a planned escalation
// after any softer first contact; and emergency services first when danger is immediate.
export function validateReportingPath(steps:string[],immediate=false):PathCheck{
 const problems:string[]=[];
 if(steps.length===0)problems.push('Empty path: choose at least one contact.');
 for(const s of steps)if(!(s in CONTACTS))problems.push(`Unknown contact: ${s}.`);
 const seen=new Set<string>();
 for(const s of steps){if(seen.has(s))problems.push(`Contact listed twice: ${s}.`);seen.add(s);}
 if(immediate){if(steps[0]!=='emergency')problems.push('Immediate danger: emergency services come first.');}
 else{
  if(!steps.some(s=>(REPORT_CONTACTS as string[]).includes(s)))problems.push('Include at least one reporting contact: RA, campus security, or Title IX coordinator.');
  const first=steps[0];
  if((SOFT_CONTACTS as string[]).includes(first)&&!steps.slice(1).some(s=>(ESCALATION_CONTACTS as string[]).includes(s)))problems.push('Plan an escalation: if the first contact is unhelpful, name the next contact after them.');
 }
 return {ok:problems.length===0,problems};
}

export function choicePoints(s:SafetyScenario,choiceId:string):number{const ch=s.choices.find(c=>c.id===choiceId);return ch?ch.points:0;}
export function bestPoints(s:SafetyScenario):number{return Math.max(...s.choices.map(c=>c.points));}
// The safe answer for a step is its highest-point choice; anything else (or unknown) is not correct.
export function isSafetyStepCorrect(s:SafetyScenario,choiceId:string):boolean{const p=choicePoints(s,choiceId);return p>0&&p===bestPoints(s);}

// Round score 0–100: the scenarios are worth 50 points (proportional to best choices) and a valid
// example reporting path is worth 50. Done at 60+, per finishAct semantics.
export function scoreSafetyRound(answers:Record<string,string>,path:string[],immediate=false):number{
 const earned=SCENARIOS.reduce((n,s)=>n+choicePoints(s,answers[s.id]??''),0);
 const max=SCENARIOS.reduce((n,s)=>n+bestPoints(s),0);
 const pathOk=validateReportingPath(path,immediate).ok;
 const score=Math.round((max?earned/max*50:0)+(pathOk?50:0));
 return Math.max(0,Math.min(100,score));
}
export function safetyFlags(answers:Record<string,string>,path:string[],immediate=false):string[]{
 const flags:string[]=[];
 const best=(s:SafetyScenario)=>isSafetyStepCorrect(s,answers[s.id]??'');
 if(SCENARIOS.filter(s=>s.group==='drink').every(best))flags.push('drink-smart');
 if(SCENARIOS.filter(s=>s.group==='bystander').every(best))flags.push('bystander');
 const esc=SCENARIOS.find(s=>s.id==='b-escalate');
 if(esc&&best(esc))flags.push('escalated');
 if(validateReportingPath(path,immediate).ok)flags.push('reported');
 return flags;
}

type Stage='intro'|'scenario'|'path'|'end';
interface Round{stage:Stage;i:number;answers:Record<string,string>;path:string[];immediate:boolean;check:PathCheck|null;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',i:0,answers:{},path:[],immediate:false,check:null,score:null});

export const safetyAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · SAFETY')+`<h1 id="panel-title">Safety Scenarios</h1><p class="disclaimer">Practice for looking out for yourself and each other. Nothing here endorses drinking — these habits matter whether or not anyone drinks. Reporting paths are EXAMPLES: real schools differ, so verify your own campus. If anyone is in immediate danger, call emergency services first.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Six short scenarios in two groups — drink safety and bystander moments — then you build an example reporting path. Score 60 or more to earn the badge.</p>
  <p class="group-label">Safe bystander moves (the four Ds)</p><ul class="clues">${(Object.keys(BYSTANDER_MOVES) as BystanderMove[]).map(k=>`<li><b>${esc(BYSTANDER_MOVES[k].name)}:</b> ${esc(BYSTANDER_MOVES[k].text)}</li>`).join('')}</ul>
  <div class="buttons">${btn('Start the scenarios','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='scenario';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenario'){const S=SCENARIOS[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">SCENARIO ${G.i+1} OF ${SCENARIOS.length} <span>${S.group==='drink'?'DRINK SAFETY':'BYSTANDER'}</span></p><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p></div><div class="topics">${mixed(G,S.id,S.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[S.id]=id;teach(G,choiceLesson(S,id));G.i++;if(G.i>=SCENARIOS.length)G.stage='path';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='path'){const ids=Object.keys(CONTACTS) as ContactId[];
  h.panel.innerHTML=head+`<h2>Build an example reporting path</h2><p class="fine">Click contacts in the order you would try them, then check your path. These are EXAMPLE campus contacts — verify your own school’s real ones.</p>
  <p class="group-label">Contacts</p><div class="chips">${ids.map(k=>`<button class="chip${G.path.includes(k)?' on':''}" aria-pressed="${G.path.includes(k)}" data-contact="${k}">${esc(CONTACTS[k].name)}</button>`).join('')}</div>
  <p class="group-label">Your path, in order</p><div class="chips">${G.path.length?G.path.map((k,i)=>`<button class="chip on" data-remove="${i}">${i+1}. ${esc(CONTACTS[k as ContactId].name)}</button>`).join(''):'<span class="fine">Nothing yet — click a contact above.</span>'}</div>
  <div class="chips"><button class="chip${G.immediate?' on':''}" aria-pressed="${G.immediate}" data-immediate="toggle">This is about immediate danger right now</button></div>
  ${G.check?`<ul class="clues">${G.check.ok?'<li>That works as an example path. Real campuses differ — verify yours, and remember: if the first person is unhelpful, escalate to the next contact.</li>':G.check.problems.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
  <div class="buttons">${btn('Check my path','check',true)}${btn('See my results','done')}${h.back(false)}</div>`;
  on(h,'contact',k=>{if(!G.path.includes(k))G.path.push(k);G.check=null;h.redraw();});
  on(h,'remove',i=>{G.path.splice(Number(i),1);G.check=null;h.redraw();});
  on(h,'immediate',()=>{G.immediate=!G.immediate;G.check=null;h.redraw();});
  bindId(h,'check',()=>{G.check=validateReportingPath(G.path,G.immediate);h.redraw();});
  bindId(h,'done',()=>{const sc=scoreSafetyRound(G.answers,G.path,G.immediate);G.score=sc;h.finish(ACT_ID,sc,safetyFlags(G.answers,G.path,G.immediate));G.stage='end';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=safetyFlags(G.answers,G.path,G.immediate);
 const drinkOK=SCENARIOS.filter(s=>s.group==='drink').every(s=>isSafetyStepCorrect(s,G.answers[s.id]??''));
 h.panel.innerHTML=head+result('Safety scenarios',sc,[
  drinkOK?'You spotted every drink-safety risk: keep drinks with you and covered, and get help fast if one seems tampered with.':'Drink safety to remember: keep your drink with you and covered, never finish one that was out of your sight, and tell someone and get help if it seems tampered with.',
  flags.includes('escalated')?'You knew to escalate when the first person is unhelpful.':'If the first person you tell is unhelpful, keep going: residence director, Title IX coordinator, campus security.',
  flags.includes('reported')?'Your example reporting path checked out.':'Your example path had gaps — a real report needs a reporting contact (RA, security, or Title IX) and a planned escalation.',
  'EXAMPLE paths only: verify your own campus’s contacts. Immediate danger: emergency services first, always.'],
  'Safe Keeper',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
