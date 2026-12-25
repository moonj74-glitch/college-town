// Test Prep: SAT/GRE/LSAT-style test prep and study at a high level — test formats, study
// planning, spaced practice vs cramming, practice-test review, test-day logistics, and managing
// anxiety. The interactive centerpiece is a 7-day study-plan builder with real spacing math.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, quizLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'test-prep' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='test-prep' as string as ActId;

export interface TestFormat {id:string;name:string;about:string;sections:string[]}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// High level only: formats change over time, so players should check the current official test.
export const TEST_FORMATS:TestFormat[]=[
 {id:'sat',name:'SAT',about:'A college-admissions test used in the U.S., usually taken in high school.',sections:['Reading and Writing','Math (with and without a calculator)']},
 {id:'gre',name:'GRE',about:'A graduate-school admissions test.',sections:['Verbal Reasoning','Quantitative Reasoning','Analytical Writing']},
 {id:'lsat',name:'LSAT',about:'The law-school admissions test.',sections:['Logical Reasoning','Reading Comprehension','Analytical Reasoning (the format has changed over time — check the current test)']},
];

export interface StudyTip {id:string;name:string;text:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const STUDY_TIPS:StudyTip[]=[
 {id:'spaced',name:'Spaced practice beats cramming',text:'Studying a little across many days beats one marathon session. Review across days builds memory; sleep between sessions helps it stick.'},
 {id:'practice',name:'Practice tests + review',text:'Take practice tests under real conditions, then review every wrong answer — the review is where the learning happens.'},
 {id:'logistics',name:'Test-day logistics',text:'Know the route, bring the required ID and materials, eat and sleep normally, and arrive early.'},
 {id:'anxiety',name:'Managing anxiety',text:'Slow breathing, solid preparation and arriving early help. Anxiety is normal; a plan makes it smaller.'},
 {id:'plan',name:'Make a plan',text:'Count backward from test day: choose your total study time, spread it over at least 3–4 days, keep any single day at two hours or less, and go light the day before.'},
];

// The plan builder covers the 7 days before the test; minutes[6] is the day before the test.
export const PLAN_DAYS=7;
export const DAY_MINUTES=[0,30,60,90,120] as const;

export interface PlanCheck {ok:boolean;problems:string[]}
// A plan is valid when it covers all 7 days, totals at least 3.5 hours, spreads study over at
// least 3 different days (spaced practice, not cramming), keeps any single day at 2 hours or
// less, and keeps the day before the test light (60 minutes or less).
export function evaluateStudyPlan(minutes:number[]):PlanCheck{
 const problems:string[]=[];
 if(minutes.length!==PLAN_DAYS)problems.push(`Plan all ${PLAN_DAYS} days before the test (one number per day).`);
 const total=minutes.reduce((a,b)=>a+b,0);
 const active=minutes.filter(m=>m>0).length;
 const max=Math.max(0,...minutes);
 const last=minutes[minutes.length-1]??0;
 if(total<=0)problems.push('Empty plan: add some study time.');
 else if(total<210)problems.push('That is under 3.5 hours total — plan more study time across the week.');
 if(total>0&&active<3)problems.push('Spread study across at least 3 different days — spaced practice beats cramming.');
 if(max>120)problems.push('No single day over 2 hours — marathon sessions don’t stick.');
 if(last>60)problems.push('Keep the day before the test light (60 minutes or less) — rest matters.');
 return {ok:problems.length===0,problems};
}
// Plan score 0–100: 40% total time (full credit at 7 hours), 30% spread (full credit at 4+
// active days), 30% gentleness (no day over 2 hours; day before the test at 60 minutes or less).
export function scoreStudyPlan(minutes:number[]):number{
 const total=minutes.reduce((a,b)=>a+b,0);
 const active=minutes.filter(m=>m>0).length;
 const max=Math.max(0,...minutes);
 const last=minutes[minutes.length-1]??0;
 const time=Math.min(1,total/420);
 const spread=Math.min(1,active/4);
 // Gentleness only counts when there is study time to be gentle with.
 const gentle=total>0?(max<=120?0.5:0)+(last<=60?0.5:0):0;
 return Math.round(100*(0.4*time+0.3*spread+0.3*gentle));
}

export interface QuizOption {id:string;label:string}
export interface QuizQ {id:string;ask:string;options:QuizOption[];correct:string;why:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const TEST_QUIZ:QuizQ[]=[
 {id:'format',ask:'At a high level, what is the SAT?',options:[
  {id:'admissions',label:'A U.S. college-admissions test with Reading/Writing and Math sections'},
  {id:'driving',label:'A driving exam'},
  {id:'dorm',label:'A dorm-room inspection'}],correct:'admissions',why:'The SAT is a college-admissions test; the GRE serves graduate schools and the LSAT serves law schools.'},
 {id:'spaced',ask:'Which study approach works best?',options:[
  {id:'spaced',label:'Short sessions spread across many days, with review'},
  {id:'cram',label:'One all-night session the day before'},
  {id:'wing',label:'No studying — wing it'}],correct:'spaced',why:'Spaced practice beats cramming: review across days builds memory that lasts.'},
 {id:'review',ask:'After a practice test, what matters most?',options:[
  {id:'review',label:'Reviewing every wrong answer to understand why it was wrong'},
  {id:'score',label:'Only looking at the total score'},
  {id:'throw',label:'Throwing it away'}],correct:'review',why:'The review is where the learning happens — know why each wrong answer was wrong.'},
 {id:'day',ask:'What should test-day logistics include?',options:[
  {id:'early',label:'Knowing the route, bringing the required ID and materials, and arriving early'},
  {id:'late',label:'Arriving late so the room is quieter'},
  {id:'sleep',label:'Skipping sleep to study more'}],correct:'early',why:'Plan the route, bring what is required, sleep normally, and arrive early.'},
 {id:'anxiety',ask:'A good way to manage test anxiety?',options:[
  {id:'breathe',label:'Slow breathing, solid preparation and arriving early — anxiety is normal and a plan shrinks it'},
  {id:'fail',label:'Assuming you will fail no matter what'},
  {id:'energy',label:'Energy drinks and no sleep'}],correct:'breathe',why:'Preparation plus slow breathing and early arrival are the reliable helpers.'},
];

// Quiz score 0–100: one hundred divided evenly across the questions.
export function scoreTestPrepQuiz(answers:Record<string,string>):number{
 const correct=TEST_QUIZ.filter(q=>answers[q.id]===q.correct).length;
 return Math.round(correct/TEST_QUIZ.length*100);
}
// Round score 0–100: the study plan is worth 50, the quiz 50. Done at 60+, per finishAct.
export function scoreTestPrepRound(minutes:number[],answers:Record<string,string>):number{
 return Math.round(scoreStudyPlan(minutes)*0.5+scoreTestPrepQuiz(answers)*0.5);
}
export function testPrepFlags(minutes:number[],answers:Record<string,string>):string[]{
 const flags:string[]=[];
 if(evaluateStudyPlan(minutes).ok)flags.push('plan-spaced');
 if(scoreTestPrepQuiz(answers)>=60)flags.push('quiz-passed');
 const q=TEST_QUIZ.find(x=>x.id==='format');
 if(q&&answers['format']===q.correct)flags.push('formats-known');
 return flags;
}

type Stage='intro'|'learn'|'plan'|'quiz'|'end';
interface Round{stage:Stage;page:number;minutes:number[];check:PlanCheck|null;qi:number;answers:Record<string,string>;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',page:0,minutes:Array(PLAN_DAYS).fill(0),check:null,qi:0,answers:{},score:null});

export const testPrepAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · TEST PREP')+`<h1 id="panel-title">Test Prep</h1><p class="disclaimer">Test formats at a high level (formats change — check the current official test), study planning, and test-day skills. All wording is DRAFT, awaiting audio review.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Learn the formats and study skills, build a 7-day study plan, then take a short quiz. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='learn';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='learn'){
  const pages=[
   `<p class="group-label">Test formats, at a high level</p><ul class="clues">${TEST_FORMATS.map(f=>`<li><b>${esc(f.name)}</b> — ${esc(f.about)}<br><span class="fine">Sections: ${esc(f.sections.join(' · '))}</span></li>`).join('')}</ul><p class="fine">Formats change over time — always check the current official test.</p>`,
   `<p class="group-label">Study skills</p><ul class="clues">${STUDY_TIPS.map(t=>`<li><b>${esc(t.name)}:</b> ${esc(t.text)}</li>`).join('')}</ul>`,
  ];
  h.panel.innerHTML=head+`<p class="eyebrow">BRIEFING ${G.page+1} OF ${pages.length}</p>${pages[G.page]}<div class="buttons">${btn(G.page<pages.length-1?'Next briefing':'Build my study plan','next',true)}${h.back(false)}</div>`;
  bindId(h,'next',()=>{if(G.page<pages.length-1)G.page++;else{G.stage='plan';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='plan'){
  const total=G.minutes.reduce((a,b)=>a+b,0);
  h.panel.innerHTML=head+`<h2>Build a 7-day study plan</h2><p class="fine">Click a day to cycle its minutes (0 → 30 → 60 → 90 → 120). Day 7 is the day before the test. Spaced practice beats cramming: spread study over at least 3–4 days, keep any day at 2 hours or less, and go light the day before.</p>
  <div class="chips">${G.minutes.map((m,i)=>`<button class="chip${m>0?' on':''}" aria-pressed="${m>0}" data-day="${i}">Day ${i+1}: ${m} min</button>`).join('')}</div>
  <p class="fine">Total: ${total} minutes across ${G.minutes.filter(m=>m>0).length} day(s).</p>
  ${G.check?`<ul class="clues">${G.check.ok?'<li>That plan is spaced, bounded and light the day before — a solid plan.</li>':G.check.problems.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
  <div class="buttons">${btn('Check my plan','check',true)}${btn('To the quiz','quiz')}${h.back(false)}</div>`;
  on(h,'day',i=>{const d=Number(i);const idx=DAY_MINUTES.indexOf(G.minutes[d] as typeof DAY_MINUTES[number]);G.minutes[d]=DAY_MINUTES[(idx+1)%DAY_MINUTES.length];G.check=null;h.redraw();});
  bindId(h,'check',()=>{G.check=evaluateStudyPlan(G.minutes);h.redraw();});
  bindId(h,'quiz',()=>{G.stage='quiz';G.qi=0;h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='quiz'){const Q=TEST_QUIZ[G.qi];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">QUESTION ${G.qi+1} OF ${TEST_QUIZ.length}</p><h2>${esc(Q.ask)}</h2></div><div class="topics">${mixed(G,Q.id,Q.options).map(o=>`<button class="topic" data-pick="${o.id}">${esc(o.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[Q.id]=id;teach(G,quizLesson(Q,id));G.qi++;if(G.qi>=TEST_QUIZ.length){const sc=scoreTestPrepRound(G.minutes,G.answers);G.score=sc;h.finish(ACT_ID,sc,testPrepFlags(G.minutes,G.answers));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0;
 h.panel.innerHTML=head+result('Test prep',sc,[
  evaluateStudyPlan(G.minutes).ok?'Your study plan is spaced, bounded and light the day before the test.':'A good plan spreads study over at least 3–4 days, keeps any day at 2 hours or less, and goes light the day before the test.',
  'Spaced practice beats cramming, and reviewing wrong answers on practice tests is where the learning happens.',
  'Test day: know the route, bring the required ID and materials, sleep normally, arrive early — and breathe slowly. Anxiety is normal; a plan shrinks it.'],
  'Prepared Mind',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
