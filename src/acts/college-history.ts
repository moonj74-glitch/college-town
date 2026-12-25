// College History: documented campus history — including Kent State, May 4, 1970 — each fact
// labeled with its source category, kept strictly apart from College Town’s own fictional
// 1926–2126 story. Follows the sourced-fact pattern of timemachine.ts (documented history
// labeled apart from fiction). Interactive labeling + quiz, with scoring.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, quizLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'college-history' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='college-history' as string as ActId;

export type FactKind='documented'|'fiction';
export interface HistoryFact {id:string;kind:FactKind;when:string;text:string;source:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// Documented facts carry real sources; College Town facts are the game’s own fiction and say so.
export const HISTORY_FACTS:HistoryFact[]=[
 {id:'gi-bill',kind:'documented',when:'1944',text:'The Servicemen’s Readjustment Act (the GI Bill) paid for veterans’ education. After World War II, millions of veterans enrolled, and many campuses added temporary housing.',source:'U.S. National Archives, Servicemen’s Readjustment Act (1944)'},
 {id:'kent-state',kind:'documented',when:'May 4, 1970',text:'At Kent State University in Ohio, members of the Ohio National Guard fired into a crowd of students protesting the Vietnam War, days after the U.S. invasion of Cambodia was announced. Four students were killed — Allison Krause, Jeffrey Miller, Sandra Scheuer and William Schroeder — and nine others were wounded. The shootings became a defining moment in the national debate over the war.',source:'Kent State University Libraries, May 4, 1970 historical collections; U.S. National Archives'},
 {id:'title-ix',kind:'documented',when:'June 23, 1972',text:'Title IX of the Education Amendments of 1972 was signed into law: no one may be excluded from a federally funded education program on the basis of sex.',source:'U.S. Department of Education, Title IX history'},
 {id:'ada',kind:'documented',when:'July 26, 1990',text:'The Americans with Disabilities Act was signed, prohibiting discrimination against people with disabilities, including in education.',source:'U.S. National Archives; ADA.gov, Americans with Disabilities Act (1990)'},
 {id:'ct-founding',kind:'fiction',when:'1926',text:'College Town opens its doors for the first time.',source:'College Town’s own story (fiction)'},
 {id:'ct-capsule',kind:'fiction',when:'1962',text:'Prof. Hollis seals a time capsule beneath the new sundial, with a small brass duck inside.',source:'College Town’s own story (fiction)'},
 {id:'ct-centennial',kind:'fiction',when:'2026',text:'College Town turns 100 (1926–2026) and seals a new capsule intended for 2126.',source:'College Town’s own story (fiction)'},
];

export interface QuizOption {id:string;label:string}
export interface QuizQ {id:string;ask:string;options:QuizOption[];correct:string;why:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const HISTORY_QUIZ:QuizQ[]=[
 {id:'kent-date',ask:'What happened at Kent State University on May 4, 1970?',options:[
  {id:'guard',label:'Ohio National Guard troops fired on students protesting the Vietnam War; four students were killed and nine were wounded'},
  {id:'fire',label:'A library fire destroyed the campus archive'},
  {id:'game',label:'The college team won a national championship'}],correct:'guard',why:'On May 4, 1970, National Guard troops fired into a crowd of anti-war protesters at Kent State; four students were killed and nine wounded.'},
 {id:'kent-context',ask:'What was the context of the Kent State protest?',options:[
  {id:'war',label:'Protest against the Vietnam War, days after the U.S. invasion of Cambodia was announced'},
  {id:'parking',label:'A protest about parking fees'},
  {id:'exam',label:'A protest about a cancelled exam'}],correct:'war',why:'The protest was part of the national anti-war movement; the Cambodia invasion (announced April 30, 1970) sparked protests on campuses across the country.'},
 {id:'titleix',ask:'What did Title IX (1972) change?',options:[
  {id:'sex',label:'It barred exclusion on the basis of sex from federally funded education programs'},
  {id:'drinking',label:'It set the legal drinking age'},
  {id:'bus',label:'It created campus bus systems'}],correct:'sex',why:'Title IX prohibits sex-based exclusion from federally funded education programs.'},
 {id:'gi',ask:'What did the GI Bill (1944) do?',options:[
  {id:'vets',label:'Paid for veterans’ education, bringing millions of veterans to campuses after World War II'},
  {id:'fries',label:'Funded campus cafeterias'},
  {id:'nothing',label:'Nothing — it was only a rumor'}],correct:'vets',why:'The Servicemen’s Readjustment Act of 1944 funded veterans’ education.'},
];

export interface FactCheck {ok:boolean;problems:string[]}
// Every fact must be labeled with its true kind: documented history (with a source) or College
// Town fiction. Missing, wrong and unknown labels are all problems.
export function validateHistoryFacts(labels:Record<string,string>):FactCheck{
 const problems:string[]=[];
 for(const f of HISTORY_FACTS){
  const l=labels[f.id];
  if(!l)problems.push(`Unlabeled fact: “${f.when}”.`);
  else if(l!==f.kind)problems.push(`“${f.when}” is ${f.kind==='documented'?'documented history with a source':'College Town fiction'}, not “${l}”.`);
 }
 for(const k of Object.keys(labels))if(!HISTORY_FACTS.some(f=>f.id===k))problems.push(`Unknown fact id: ${k}.`);
 return {ok:problems.length===0,problems};
}
// Quiz score 0–100: one hundred divided evenly across the questions.
export function scoreHistoryQuiz(answers:Record<string,string>):number{
 const correct=HISTORY_QUIZ.filter(q=>answers[q.id]===q.correct).length;
 return Math.round(correct/HISTORY_QUIZ.length*100);
}
// Labeling score 0–100: one hundred divided evenly across the facts.
export function scoreHistoryLabels(labels:Record<string,string>):number{
 const correct=HISTORY_FACTS.filter(f=>labels[f.id]===f.kind).length;
 return Math.round(correct/HISTORY_FACTS.length*100);
}
// Round score 0–100: the quiz is worth 60, the labeling task 40. Done at 60+, per finishAct.
export function scoreHistoryRound(answers:Record<string,string>,labels:Record<string,string>):number{
 return Math.round(scoreHistoryQuiz(answers)*0.6+scoreHistoryLabels(labels)*0.4);
}
export function historyFlags(answers:Record<string,string>,labels:Record<string,string>):string[]{
 const flags:string[]=[];
 const q=(id:string)=>{const x=HISTORY_QUIZ.find(y=>y.id===id);return !!x&&answers[id]===x.correct;};
 if(q('kent-date')&&q('kent-context'))flags.push('kent-state');
 if(validateHistoryFacts(labels).ok)flags.push('sourced');
 if(scoreHistoryRound(answers,labels)>=60)flags.push('history-passed');
 return flags;
}

type Stage='intro'|'label'|'quiz'|'end';
interface Round{stage:Stage;labels:Record<string,string>;check:FactCheck|null;qi:number;answers:Record<string,string>;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',labels:{},check:null,qi:0,answers:{},score:null});

export const collegeHistoryAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · COLLEGE HISTORY')+`<h1 id="panel-title">College History</h1><p class="disclaimer">Documented history is labeled with its sources and kept apart from College Town’s own fictional story (1926–2126). All wording is DRAFT, awaiting audio review.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">First, label each statement: is it <b>documented history</b> (with a real source) or <b>College Town fiction</b> (the game’s own story)? Then a short quiz. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='label';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='label'){
  h.panel.innerHTML=head+`<h2>Documented history or College Town fiction?</h2><p class="fine">Tap a label for each statement, then check your answers. Sources are revealed after you check.</p>
  <ul class="clues">${HISTORY_FACTS.map(f=>`<li><b>${esc(f.when)}</b> — ${esc(f.text)}<br><span class="chips"><button class="chip${G.labels[f.id]==='documented'?' on':''}" aria-pressed="${G.labels[f.id]==='documented'}" data-fact="${f.id}" data-kind="documented">Documented history</button><button class="chip${G.labels[f.id]==='fiction'?' on':''}" aria-pressed="${G.labels[f.id]==='fiction'}" data-fact="${f.id}" data-kind="fiction">College Town fiction</button></span>${G.check?`<br><span class="fine">${f.kind==='documented'?'Documented history':'College Town fiction'} · Source: ${esc(f.source)}</span>`:''}</li>`).join('')}</ul>
  ${G.check?`<ul class="clues">${G.check.ok?'<li>Every label is right: documented facts carry sources; College Town’s 1926–2126 story is fiction.</li>':G.check.problems.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
  <div class="buttons">${btn('Check my labels','check',true)}${btn('To the quiz','quiz')}${h.back(false)}</div>`;
  on(h,'fact',(id,el)=>{G.labels[id]=el.dataset.kind!;G.check=null;h.redraw();});
  bindId(h,'check',()=>{G.check=validateHistoryFacts(G.labels);h.redraw();});
  bindId(h,'quiz',()=>{G.stage='quiz';G.qi=0;h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='quiz'){const Q=HISTORY_QUIZ[G.qi];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">QUESTION ${G.qi+1} OF ${HISTORY_QUIZ.length}</p><h2>${esc(Q.ask)}</h2></div><div class="topics">${mixed(G,Q.id,Q.options).map(o=>`<button class="topic" data-pick="${o.id}">${esc(o.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[Q.id]=id;teach(G,quizLesson(Q,id));G.qi++;if(G.qi>=HISTORY_QUIZ.length){const sc=scoreHistoryRound(G.answers,G.labels);G.score=sc;h.finish(ACT_ID,sc,historyFlags(G.answers,G.labels));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0;
 h.panel.innerHTML=head+result('College history',sc,[
  'On May 4, 1970, at Kent State University in Ohio, Ohio National Guard troops fired on students protesting the Vietnam War. Four students were killed and nine wounded — a defining moment in the national debate over the war.',
  'Documented facts (the GI Bill 1944, Kent State 1970, Title IX 1972, the ADA 1990) carry real sources.',
  'College Town’s own story — founded 1926, the 1962 capsule, the 2026 centennial and the capsule for 2126 — is fiction, and is labeled as such.'],
  'History Keeper',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
