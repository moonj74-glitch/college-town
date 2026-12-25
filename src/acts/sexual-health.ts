// Sexual Health Basics: a SEPARATE, separable add-on act. A platform build can omit this one file
// and its registration without breaking anything else — it imports nothing from other acts and
// nothing else imports it. Age-appropriate, metaphor-based (the banana demonstration), never
// graphic: anatomy basics, sperm and egg, consent and boundaries, contraception/STI prevention at
// a high level, and where to get accurate information and health services.
//
// ALL WORDING IN THIS FILE IS DRAFT — awaiting Jason's audio review (2026-12-18). Every content
// table below carries that marker. Do not treat any wording here as final-reviewed.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, quizLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'sexual-health' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='sexual-health' as string as ActId;

export interface Lesson {id:string;title:string;text:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const LESSONS:Lesson[]=[
 {id:'anatomy',title:'Anatomy basics, with a banana',text:'Health classes often use a banana to demonstrate how a condom rolls on — a familiar object used as a teaching aid, nothing graphic. Bodies have parts with real names and functions, and learning the correct words helps you talk to doctors and ask questions clearly.'},
 {id:'sperm-egg',title:'Sperm and egg',text:'A sperm cell and an egg cell can join to start a pregnancy. This usually happens through sexual intercourse, and pregnancy can also happen with medical help. Understanding the basics helps you make informed choices later.'},
 {id:'consent',title:'Consent and boundaries',text:'Consent means a clear, freely given “yes” — and anyone can change their mind at any time, for any reason. Silence, pressure, or uncertainty is not a yes. Boundaries are personal limits, and everyone’s boundaries deserve respect. No one owes anyone anything.'},
 {id:'protection',title:'Contraception and STI prevention, at a high level',text:'Condoms help prevent pregnancy and reduce the risk of sexually transmitted infections (STIs); other methods exist, and a doctor or nurse can help someone choose. Many STIs have no symptoms, so testing matters. Not having sex is also a valid choice that fully prevents pregnancy and STIs.'},
 {id:'help',title:'Where to get accurate information and care',text:'Ask a doctor, school nurse, or campus health center. Reputable health organizations and government health websites are reliable; rumors and anonymous posts are not. A trusted adult — a parent, teacher, or counselor — can help you find care. Many services are confidential; ask what the rules are where you live.'},
];

export interface QuizOption {id:string;label:string}
export interface QuizQuestion {id:string;ask:string;options:QuizOption[];correct:string;why:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const QUIZ:QuizQuestion[]=[
 {id:'consent',ask:'What does consent mean?',options:[
  {id:'clear',label:'A clear, freely given yes — and anyone can change their mind at any time'},
  {id:'silence',label:'Silence or freezing means yes'},
  {id:'once',label:'Once someone said yes, they cannot change their mind'}],correct:'clear',why:'Consent is a clear, freely given yes, and it can be withdrawn at any time.'},
 {id:'banana',ask:'Why do health classes use a banana in demonstrations?',options:[
  {id:'aid',label:'As a familiar object to show how a condom is rolled on — a teaching aid, nothing graphic'},
  {id:'fruit',label:'Because bananas are a form of contraception'},
  {id:'joke',label:'As a joke with no teaching purpose'}],correct:'aid',why:'It is a demonstration aid that keeps the lesson comfortable and clear.'},
 {id:'sti',ask:'Which statement about STIs is true?',options:[
  {id:'symptoms',label:'Many STIs have no symptoms, so testing matters'},
  {id:'look',label:'You can always tell whether someone has an STI by looking at them'},
  {id:'kind',label:'Only certain kinds of people get STIs'}],correct:'symptoms',why:'Many STIs are silent; testing and protection are how you stay safe.'},
 {id:'info',ask:'Where can you get accurate sexual-health information?',options:[
  {id:'doctor',label:'A doctor, school nurse, campus health center, or a reputable health website'},
  {id:'rumor',label:'Rumors from friends at school'},
  {id:'forum',label:'Anonymous forum posts'}],correct:'doctor',why:'Qualified professionals and reputable sources give accurate information.'},
 {id:'preg',ask:'How can a pregnancy start?',options:[
  {id:'join',label:'When a sperm cell and an egg cell join'},
  {id:'kiss',label:'Through kissing or hugging'},
  {id:'seat',label:'Through sharing a toilet seat'}],correct:'join',why:'Pregnancy begins when a sperm cell fertilizes an egg cell.'},
];

export function isQuizCorrect(q:QuizQuestion,choiceId:string):boolean{return q.correct===choiceId;}
// Quiz score 0–100: one hundred divided evenly across the questions. Done at 60+, per finishAct.
export function sexualHealthQuizScore(answers:Record<string,string>):number{
 const correct=QUIZ.filter(q=>answers[q.id]===q.correct).length;
 return Math.round(correct/QUIZ.length*100);
}
export function sexualHealthFlags(answers:Record<string,string>):string[]{
 const flags:string[]=[];
 const ok=(id:string)=>{const q=QUIZ.find(x=>x.id===id);return !!q&&answers[id]===q.correct;};
 if(ok('consent'))flags.push('consent');
 if(ok('info'))flags.push('health-info');
 if(sexualHealthQuizScore(answers)>=60)flags.push('quiz-passed');
 return flags;
}

type Stage='intro'|'lesson'|'quiz'|'end';
interface Round{stage:Stage;i:number;answers:Record<string,string>;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',i:0,answers:{},score:null});

export const sexualHealthAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · SEXUAL HEALTH')+`<h1 id="panel-title">Sexual Health Basics</h1><p class="disclaimer">A metaphor-based, age-appropriate lesson — never graphic. All wording is DRAFT, awaiting audio review. For real questions, talk to a doctor, school nurse, campus health center, or a trusted adult.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Five short lessons — anatomy basics, sperm and egg, consent and boundaries, protection at a high level, and where to get accurate information — then a five-question quiz. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start the lessons','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='lesson';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='lesson'){const L=LESSONS[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">LESSON ${G.i+1} OF ${LESSONS.length}</p><h2>${esc(L.title)}</h2><p>${esc(L.text)}</p></div><div class="buttons">${btn(G.i<LESSONS.length-1?'Next lesson':'To the quiz','next',true)}${h.back(false)}</div>`;
  bindId(h,'next',()=>{if(G.i<LESSONS.length-1)G.i++;else{G.stage='quiz';G.i=0;}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='quiz'){const Q=QUIZ[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">QUESTION ${G.i+1} OF ${QUIZ.length}</p><h2>${esc(Q.ask)}</h2></div><div class="topics">${mixed(G,Q.id,Q.options).map(o=>`<button class="topic" data-pick="${o.id}">${esc(o.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[Q.id]=id;teach(G,quizLesson(Q,id));G.i++;if(G.i>=QUIZ.length){const sc=sexualHealthQuizScore(G.answers);G.score=sc;h.finish(ACT_ID,sc,sexualHealthFlags(G.answers));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0;
 h.panel.innerHTML=head+result('Sexual health basics',sc,[
  'Consent is a clear, freely given yes — and anyone can change their mind at any time.',
  'Many STIs have no symptoms, so testing and protection matter.',
  'Accurate information comes from doctors, nurses, campus health centers and reputable sources — not rumors or anonymous posts.',
  'All wording here is DRAFT awaiting audio review; for real questions, talk to a professional or a trusted adult.'],
  'Health Smart',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
