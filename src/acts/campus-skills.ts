// Campus Skills: practical campus life — finding your classroom from a campus map (building and
// room numbers, arriving early), reading a syllabus (grading breakdown, policies, office hours,
// required materials, weekly schedule), using office hours in the first week, and dorm/roommate
// life (communication, chore agreements, quiet hours, conflict scripts, when to involve an RA).
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, quizLesson, choiceLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'campus-skills' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='campus-skills' as string as ActId;

export interface Building {id:string;name:string;code:string;rooms:string;where:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const BUILDINGS:Building[]=[
 {id:'halvard',name:'Halvard Hall',code:'HAL',rooms:'Rooms 101–304; the first digit is the floor (204 = second floor)',where:'On the quad; Room 2B is your dorm room'},
 {id:'hollis',name:'Hollis Library',code:'HOL',rooms:'Reading rooms A–D; the archive corner is in the basement',where:'At the north end of Library Hill'},
 {id:'make',name:'The Make Lab',code:'MAKE',rooms:'Bench rooms 1–6',where:'Behind the quad; the door faces the quad'},
 {id:'commons',name:'Student Commons',code:'SC',rooms:'Counseling desk, bursar’s window, common kitchen',where:'Through the gate behind the statue'},
];

export interface QuizOption {id:string;label:string}
export interface QuizQ {id:string;ask:string;options:QuizOption[];correct:string;why:string}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const MAP_QUIZ:QuizQ[]=[
 {id:'code',ask:'Your schedule says “HAL 204, 9:00 AM.” What does HAL 204 tell you?',options:[
  {id:'building',label:'Halvard Hall, room 204 — and the first digit means the second floor'},
  {id:'hall',label:'A hallway called HAL, room 204'},
  {id:'time',label:'Room 204 in any building — the code doesn’t matter'}],correct:'building',why:'Building codes name the building; in Halvard the first room digit is the floor, so HAL 204 is on the second floor.'},
 {id:'early',ask:'Class starts at 9:00 in HOL A. When should you aim to arrive in the first week?',options:[
  {id:'ten',label:'Around 8:50, so you can find the building, the room and a seat before 9:00'},
  {id:'sharp',label:'At exactly 9:00 — walking in as it starts'},
  {id:'late',label:'At 9:15 — the first minutes are never important'}],correct:'ten',why:'Arriving early the first week lets you find the room, settle in and not miss anything.'},
 {id:'moved',ask:'Your class moved from HAL 101 to HAL 201. What changed?',options:[
  {id:'floor',label:'Same building, different floor — 201 is on the second floor, 101 on the first'},
  {id:'building',label:'A different building entirely'},
  {id:'nothing',label:'Nothing — the numbers are random'}],correct:'floor',why:'The building code (HAL) stayed the same; the first digit changed, so the floor changed.'},
 {id:'commons',ask:'The map says the Student Commons is “through the gate behind the statue.” Where do you go?',options:[
  {id:'gate',label:'Walk to the statue on the quad, find the gate behind it, and go through'},
  {id:'bus',label:'Take the Night Bus — it is on another level'},
  {id:'map',label:'It is inside Halvard Hall'}],correct:'gate',why:'Reading a map means following its landmarks: the statue, then the gate behind it.'},
];

export interface SyllabusPart {id:string;name:string;means:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SYLLABUS_PARTS:SyllabusPart[]=[
 {id:'grading',name:'Grading breakdown',means:'The weights: how much each part (exams, projects, homework, participation) counts toward your final grade. The weights should add up to 100%.'},
 {id:'policies',name:'Policies',means:'The rules for late work, attendance and make-ups. Read them in week one, before you ever need them.'},
 {id:'office-hours',name:'Office hours',means:'Times the instructor or TA is available for questions — worth using in the first weeks, not just before exams.'},
 {id:'materials',name:'Required materials',means:'The textbook, supplies or software you must buy, borrow or access, and where the reading list lives.'},
 {id:'schedule',name:'Weekly schedule',means:'What happens each week: topics, readings due and assignment due dates.'},
];

// A sample grading breakdown for the weighted-grade calculation.
export const SAMPLE_WEIGHTS:Record<string,number>={exams:40,projects:30,homework:20,participation:10};
export const SAMPLE_SCORES:Record<string,number>={exams:80,projects:90,homework:100,participation:100};

// Weighted grade 0–100: each weight multiplies its score, the parts add up, and the result is
// normalized by the total weight (so weights that don’t sum to 100 still work). Rounded to a
// whole number. 0.40×80 + 0.30×90 + 0.20×100 + 0.10×100 = 89.
export function weightedGrade(weights:Record<string,number>,scores:Record<string,number>):number{
 const total=Object.values(weights).reduce((a,b)=>a+b,0);
 if(total<=0)return 0;
 let sum=0;
 for(const k of Object.keys(weights))sum+=(weights[k]??0)*(scores[k]??0);
 return Math.round(sum/total);
}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SYLLABUS_QUIZ:QuizQ[]=[
 {id:'weights',ask:'A syllabus weights exams 40%, projects 30%, homework 20%, participation 10%. You scored 80 on exams, 90 on projects, 100 on homework and 100 on participation. What is your weighted grade?',options:[
  {id:'89',label:'89'},{id:'92',label:'92'},{id:'85',label:'85'},{id:'95',label:'95'}],correct:'89',why:'0.40×80 + 0.30×90 + 0.20×100 + 0.10×100 = 32 + 27 + 20 + 10 = 89. Each weight multiplies its score, then the parts add up.'},
 {id:'office',ask:'What are office hours for?',options:[
  {id:'questions',label:'Asking the instructor or TA questions one-on-one — best used early in the term'},
  {id:'cancelled',label:'A time when class is cancelled'},
  {id:'demand',label:'A time to demand grade changes'}],correct:'questions',why:'Office hours are scheduled help from the people teaching the class — use them early and with specific questions.'},
 {id:'policy',ask:'Where do you find the late-work policy?',options:[
  {id:'policies',label:'In the syllabus policies section — read it in week one'},
  {id:'rumor',label:'Ask a classmate in week ten'},
  {id:'assume',label:'Assume every instructor has the same policy'}],correct:'policies',why:'Policies live in the syllabus; every instructor’s are different, so read yours in week one.'},
 {id:'schedule',ask:'What does the weekly schedule in a syllabus tell you?',options:[
  {id:'due',label:'Topics, readings and due dates for each week'},
  {id:'weather',label:'The weather forecast for exam week'},
  {id:'vending',label:'Which rooms have the best vending machines'}],correct:'due',why:'The weekly schedule maps topics, readings and due dates so nothing surprises you.'},
];

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const OFFICE_WHY:string[]=[
 'Office hours are free, scheduled help from the person who writes the exams.',
 'Going in the first week clears up confusion before it costs you points.',
 'Instructors remember students who show up prepared — it can matter for borderline grades and recommendation letters.',
 'Bring specific questions (the assignment you don’t understand, the reading you’re stuck on) and follow up afterward.',
];

export interface Scenario {id:string;title:string;text:string;choices:{id:string;label:string;points:number;say:string}[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const OFFICE_SCENARIOS:Scenario[]=[
 {id:'prepare',title:'Before you go',text:'You want to use office hours in the first week. How do you prepare?',choices:[
  {id:'specific',label:'Bring specific questions — the assignment you don’t understand, the reading you’re stuck on — and your syllabus',points:10,say:'Specific questions get specific answers. Office hours work best when you arrive prepared.'},
  {id:'nothing',label:'Show up with no questions and hope something comes up',points:0,say:'Office hours are for your questions — bring at least one.'},
  {id:'grade',label:'Ask only “what do I need to get an A?” and nothing else',points:5,say:'Aiming high is fine, but concrete questions about the work help more.'}]},
 {id:'first-week',title:'Why the first week',text:'Why does going in the first week matter?',choices:[
  {id:'early',label:'It starts the relationship early, clears up confusion before it grows, and shows you’re engaged',points:10,say:'Early visits make later asks easier — instructors remember students who show up prepared.'},
  {id:'failing',label:'Office hours are only for students who are failing',points:0,say:'Office hours are for everyone — especially in the first weeks.'},
  {id:'last',label:'Wait until right before the final exam',points:0,say:'Waiting until the end leaves no time to act on the answers.'}]},
 {id:'follow',title:'After the visit',text:'You got help in office hours. What next?',choices:[
  {id:'followup',label:'Do the work you discussed, and follow up by email or at the next office hours if you’re still stuck',points:10,say:'Following up shows the advice landed — and keeps the door open.'},
  {id:'ignore',label:'Never mention it again',points:0,say:'A quick thank-you or follow-up question builds the relationship.'},
  {id:'brag',label:'Tell everyone the instructor is your personal tutor now',points:0,say:'Keep it professional — a simple follow-up is enough.'}]},
];

export interface RoommateTopic {id:string;name:string;text:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const ROOMMATE_TOPICS:RoommateTopic[]=[
 {id:'communication',name:'Communication',text:'Say things early and kindly: “Hey, could we agree on…?” Small issues grow when nobody mentions them.'},
 {id:'chores',name:'Chore agreements',text:'Agree who does what and when — trash, dishes, cleaning — and write it down so nobody has to rely on memory.'},
 {id:'quiet',name:'Quiet hours',text:'Know your building’s quiet hours and stick to them; use headphones for music and calls.'},
 {id:'conflict',name:'Conflict scripts',text:'Use “I” statements: “I can’t sleep when the light is on at midnight. Could we agree on lights out?”'},
 {id:'ra',name:'When to involve an RA',text:'If a direct conversation doesn’t work, or anything feels unsafe, your RA (resident assistant) mediates roommate agreements and knows the housing rules.'},
];

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const ROOMMATE_SCENARIOS:Scenario[]=[
 {id:'dishes',title:'The dishes pile up',text:'Your roommate leaves dishes in the sink for days. What do you do?',choices:[
  {id:'talk',label:'Talk early and specifically: “Could we agree to do dishes within a day? I’ll do mine if you do yours.”',points:10,say:'Early, specific, kind conversation prevents most roommate conflicts.'},
  {id:'silent',label:'Say nothing and let it bother you for weeks',points:0,say:'Silence lets small issues grow into big ones.'},
  {id:'dump',label:'Throw their dishes away',points:0,say:'Never destroy a roommate’s things — talk instead.'}]},
 {id:'quiet',title:'Midnight music',text:'Your roommate plays music at midnight before your big exam. What do you do?',choices:[
  {id:'script',label:'Use an “I” statement: “I have an 8 AM exam — could we use headphones after 11?”',points:10,say:'“I” statements describe the problem without blame, and a concrete request is easy to say yes to.'},
  {id:'yell',label:'Bang on the wall and yell',points:0,say:'Escalation makes cooperation harder. Ask calmly first.'},
  {id:'ra-first',label:'Go straight to the RA without saying anything to your roommate',points:5,say:'RAs can help, but a calm direct conversation first usually resolves it faster — involve the RA if that fails or things feel unsafe.'}]},
 {id:'ra',title:'When talks fail',text:'You’ve talked twice about guests staying over, and nothing changes. What now?',choices:[
  {id:'ra',label:'Involve your RA — they mediate roommate agreements and know the housing rules',points:10,say:'When direct talks fail, the RA is exactly who to involve. That is what they are for.'},
  {id:'giveup',label:'Give up and accept it forever',points:0,say:'You have options — the RA exists for exactly this.'},
  {id:'retaliate',label:'Retaliate by inviting loud guests every night',points:0,say:'Retaliation escalates conflict. Involve the RA instead.'}]},
];

// Quiz score 0–100: one hundred divided evenly across the questions.
export function quizScore(quiz:QuizQ[],answers:Record<string,string>):number{
 const correct=quiz.filter(q=>answers[q.id]===q.correct).length;
 return Math.round(correct/quiz.length*100);
}
export const scoreMapQuiz=(answers:Record<string,string>)=>quizScore(MAP_QUIZ,answers);
export const scoreSyllabusQuiz=(answers:Record<string,string>)=>quizScore(SYLLABUS_QUIZ,answers);

export function scenarioPoints(s:Scenario,choiceId:string):number{const c=s.choices.find(x=>x.id===choiceId);return c?c.points:0;}
export function bestPoints(s:Scenario):number{return Math.max(...s.choices.map(c=>c.points));}
// Scenario-group score 0–100, proportional to the best available choices.
export function scenariosScore(list:Scenario[],answers:Record<string,string>):number{
 const earned=list.reduce((n,s)=>n+scenarioPoints(s,answers[s.id]??''),0);
 const max=list.reduce((n,s)=>n+bestPoints(s),0);
 return max?Math.round(earned/max*100):0;
}
export const scoreOfficeHours=(answers:Record<string,string>)=>scenariosScore(OFFICE_SCENARIOS,answers);
export const scoreRoommate=(answers:Record<string,string>)=>scenariosScore(ROOMMATE_SCENARIOS,answers);

// Round score 0–100: the four sections (map, syllabus, office hours, roommate) are worth 25 each.
export function campusSkillsScore(map:Record<string,string>,syllabus:Record<string,string>,office:Record<string,string>,roommate:Record<string,string>):number{
 return Math.round((scoreMapQuiz(map)+scoreSyllabusQuiz(syllabus)+scoreOfficeHours(office)+scoreRoommate(roommate))/4);
}
export function campusSkillsFlags(map:Record<string,string>,syllabus:Record<string,string>,office:Record<string,string>,roommate:Record<string,string>):string[]{
 const flags:string[]=[];
 if(scoreMapQuiz(map)===100)flags.push('map-reader');
 if(scoreSyllabusQuiz(syllabus)===100)flags.push('syllabus-savvy');
 if(scoreOfficeHours(office)===100)flags.push('office-hours');
 if(scoreRoommate(roommate)===100)flags.push('roommate-ready');
 return flags;
}

const QUIZ_STEPS=[...MAP_QUIZ.map(q=>({section:'map' as const,q})),...SYLLABUS_QUIZ.map(q=>({section:'syllabus' as const,q}))];
const SCEN_STEPS=[...OFFICE_SCENARIOS.map(s=>({section:'office' as const,s})),...ROOMMATE_SCENARIOS.map(s=>({section:'roommate' as const,s}))];

type Stage='intro'|'learn'|'quiz'|'scenarios'|'end';
interface Round{stage:Stage;page:number;qi:number;si:number;answers:{map:Record<string,string>;syllabus:Record<string,string>;office:Record<string,string>;roommate:Record<string,string>};score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',page:0,qi:0,si:0,answers:{map:{},syllabus:{},office:{},roommate:{}},score:null});

export const campusSkillsAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · CAMPUS SKILLS')+`<h1 id="panel-title">Campus Skills</h1><p class="disclaimer">Practical campus life: finding your classroom, reading a syllabus, using office hours in the first week, and dorm/roommate life. All wording is DRAFT, awaiting audio review.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Four short sections — reading the campus map, reading a syllabus (with a grading-weight calculation), office hours, and roommate life — then questions and scenarios. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='learn';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='learn'){
  const pages=[
   `<p class="group-label">Campus buildings and room numbers</p><ul class="clues">${BUILDINGS.map(b=>`<li><b>${esc(b.code)} · ${esc(b.name)}</b> — ${esc(b.rooms)}. ${esc(b.where)}.</li>`).join('')}</ul><p class="fine">Room numbers usually encode the floor: HAL 204 is Halvard Hall, second floor. Arrive about 10 minutes early in the first week.</p>`,
   `<p class="group-label">The parts of a syllabus</p><ul class="clues">${SYLLABUS_PARTS.map(p=>`<li><b>${esc(p.name)}:</b> ${esc(p.means)}</li>`).join('')}</ul><div class="paper"><p class="eyebrow">EXAMPLE <span>GRADING MATH</span></p><p>Exams 40%, projects 30%, homework 20%, participation 10%. Scores of 80, 90, 100 and 100 give a weighted grade of <b>${weightedGrade(SAMPLE_WEIGHTS,SAMPLE_SCORES)}</b>: each weight multiplies its score, then the parts add up.</p></div>`,
   `<p class="group-label">Office hours, and why the first week matters</p><ul class="clues">${OFFICE_WHY.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,
   `<p class="group-label">Dorm and roommate life</p><ul class="clues">${ROOMMATE_TOPICS.map(t=>`<li><b>${esc(t.name)}:</b> ${esc(t.text)}</li>`).join('')}</ul>`,
  ];
  h.panel.innerHTML=head+`<p class="eyebrow">BRIEFING ${G.page+1} OF ${pages.length}</p>${pages[G.page]}<div class="buttons">${btn(G.page<pages.length-1?'Next briefing':'To the questions','next',true)}${h.back(false)}</div>`;
  bindId(h,'next',()=>{if(G.page<pages.length-1)G.page++;else{G.stage='quiz';G.qi=0;}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='quiz'){const step=QUIZ_STEPS[G.qi],Q=step.q;
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">QUESTION ${G.qi+1} OF ${QUIZ_STEPS.length} <span>${step.section==='map'?'CAMPUS MAP':'SYLLABUS'}</span></p><h2>${esc(Q.ask)}</h2></div><div class="topics">${mixed(G,step.section+Q.id,Q.options).map(o=>`<button class="topic" data-pick="${o.id}">${esc(o.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[step.section][Q.id]=id;teach(G,quizLesson(Q,id));G.qi++;if(G.qi>=QUIZ_STEPS.length){G.stage='scenarios';G.si=0;}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenarios'){const step=SCEN_STEPS[G.si],S=step.s;
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">SCENARIO ${G.si+1} OF ${SCEN_STEPS.length} <span>${step.section==='office'?'OFFICE HOURS':'ROOMMATE'}</span></p><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p></div><div class="topics">${mixed(G,step.section+S.id,S.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[step.section][S.id]=id;teach(G,choiceLesson(S,id));G.si++;if(G.si>=SCEN_STEPS.length){const sc=campusSkillsScore(G.answers.map,G.answers.syllabus,G.answers.office,G.answers.roommate);G.score=sc;h.finish(ACT_ID,sc,campusSkillsFlags(G.answers.map,G.answers.syllabus,G.answers.office,G.answers.roommate));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,A=G.answers;
 h.panel.innerHTML=head+result('Campus skills',sc,[
  scoreMapQuiz(A.map)===100?'You can read building codes and room numbers, and you arrive early.':'Map reading: building codes name the building, room numbers often encode the floor — arrive about 10 minutes early in the first week.',
  scoreSyllabusQuiz(A.syllabus)===100?'You read a syllabus like a pro, grading weights included.':'Syllabus parts: grading breakdown (weights multiply scores, then add), policies, office hours, required materials, weekly schedule.',
  scoreOfficeHours(A.office)===100?'You know how to use office hours in the first week.':'Office hours: go in the first week, bring specific questions, follow up afterward.',
  scoreRoommate(A.roommate)===100?'You handled every roommate moment well.':'Roommate life: communicate early and kindly, agree chores in writing, respect quiet hours, use “I” statements, involve the RA when talks fail.'],
  'Campus Smart',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
