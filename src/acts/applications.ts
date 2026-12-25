// Applications & Involvement: eleven practice scenarios in three groups — college applications and
// application letters (what admissions readers look for, the structure of a strong letter,
// deadlines, common mistakes), letters of recommendation (who to ask, how to ask, why a generic
// letter hurts, and why family members — explicitly not your mom — are not objective
// recommenders), and volunteering (finding opportunities, what counts, recording hours, how it
// strengthens applications) — then the player picks a valid set of recommenders. Interactive
// scenarios with choices and scoring, not walls of text. Educational and age-appropriate for
// 14–15-year-olds up to college-bound; US-context.
//
// ALL WORDING IN THIS FILE IS DRAFT — awaiting Jason's audio review (2026-12-18). Every content
// table below carries that marker. Do not treat any wording here as final-reviewed.
import { type Activity, type Host, esc, btn, on, bindId, result, mixed, teach, showLesson, choiceLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'applications' in content.ts (ACT_IDS + ACTS). Widened through
// string so this file typechecks both before and after that registration lands.
const ACT_ID='applications' as string as ActId;

export type AppGroup='application'|'recommendation'|'volunteering';
export interface AppChoice {id:string;label:string;points:number;say:string}
export interface AppScenario {id:string;group:AppGroup;title:string;text:string;choices:AppChoice[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SCENARIOS:AppScenario[]=[
 {id:'a-readers',group:'application',title:'What readers look for',text:'An admissions reader opens your application. They have read hundreds of applications today. What tends to stand out?',choices:[
  {id:'specific',label:'Specific, honest stories about what you did and what you learned from it',points:10,say:'Readers remember real, specific moments — they show who you actually are.'},
  {id:'gpa',label:'Nothing but a perfect GPA — grades are all that matters',points:0,say:'Grades matter, but readers also look for character, context and fit. One number is not the whole person.'},
  {id:'fancy',label:'Expensive activities and impressive-sounding titles',points:0,say:'Readers can tell bought resume-padding from real commitment. Depth beats prestige.'},
  {id:'list',label:'A long list of every award you have ever won',points:5,say:'Awards help, but a list alone does not show the person behind them — pair them with a story.'}]},
 {id:'a-structure',group:'application',title:'Structure of a strong letter',text:'You are writing the personal essay that goes with your application. Which structure works best?',choices:[
  {id:'story',label:'Open with one specific moment, show what you did, then say what it taught you and why this school fits',points:10,say:'Moment → action → lesson → fit. That arc gives readers something true to remember.'},
  {id:'resume',label:'Repeat your resume in paragraph form',points:0,say:'Readers already have your resume. The essay should add something a list cannot.'},
  {id:'flatter',label:'Spend most of the essay praising the school',points:0,say:'Flattery reads as generic. Show fit with specifics instead.'},
  {id:'vague',label:'Write generally about “helping people” without any real example',points:5,say:'A noble topic with no real example is forgettable — ground it in something that actually happened.'}]},
 {id:'a-deadlines',group:'application',title:'Deadlines',text:'One school has an early deadline in November; another is regular decision in January. What is the smart plan?',choices:[
  {id:'calendar',label:'Put every deadline on a calendar, ask for recommendations weeks early, and submit a few days before each date',points:10,say:'Early asks and early submissions beat last-minute panic every time.'},
  {id:'lastmin',label:'Work on it the night before each deadline — pressure helps',points:0,say:'Last-minute work causes typos, wrong school names and missed supplements — the classic mistakes.'},
  {id:'flexible',label:'Assume deadlines are flexible and email if you miss one',points:0,say:'Deadlines are usually firm. Missing one can mean missing the school.'},
  {id:'earlyonly',label:'Only apply to the early-deadline school so you have fewer dates to track',points:5,say:'Fewer dates is simpler, but you also shrink your options — track all of them instead.'}]},
 {id:'r-who',group:'recommendation',title:'Who to ask',text:'You need two letters of recommendation. Who do you ask?',choices:[
  {id:'teacher',label:'A teacher who has seen your work and can write specific examples',points:10,say:'Someone who has watched your work can write the specific, credible letter readers trust.'},
  {id:'mom',label:'Your mom — she knows you best',points:0,say:'Family members are not objective recommenders. More on why in the next scenarios.'},
  {id:'famous',label:'A well-known alum you have never met',points:0,say:'Someone who does not know you can only write generic praise — which hurts more than helps.'},
  {id:'anyteacher',label:'Any teacher at all, even one who barely knows you',points:5,say:'A familiar name helps only if they actually know your work — ask someone who can be specific.'}]},
 {id:'r-how',group:'recommendation',title:'How to ask',text:'You have chosen a teacher. How do you ask for the letter?',choices:[
  {id:'early',label:'Ask in person, several weeks early, and bring a summary of your activities, the deadlines and why you chose them',points:10,say:'Early, in person, with materials — that is how you get a strong, specific letter.'},
  {id:'text',label:'Send a quick text the night before the deadline',points:0,say:'Last-minute asks get rushed, generic letters. Give your recommender real time.'},
  {id:'demand',label:'Tell them they have to write it',points:0,say:'A recommendation is a favor. Ask respectfully, and accept a no gracefully.'},
  {id:'many',label:'Ask five teachers and use whichever letter arrives first',points:5,say:'Options are fine, but each asker deserves honesty — and a rushed first arrival may be the weakest letter.'}]},
 {id:'r-generic',group:'recommendation',title:'Why a generic letter hurts',text:'One letter says only: “Sam is a great student and a wonderful person.” Why is that weak?',choices:[
  {id:'anyone',label:'It could describe anyone — readers learn nothing that distinguishes you, so it adds little',points:10,say:'Specific examples are what make a letter count. Generic praise is nearly invisible.'},
  {id:'short',label:'It is too short — longer letters are always better',points:0,say:'Length is not the issue; specificity is. One real example beats a page of adjectives.'},
  {id:'praise',label:'Nothing — all praise helps',points:0,say:'Readers see generic letters constantly. They do not help you stand out.'},
  {id:'awards',label:'It is weak only because it mentions no awards',points:5,say:'Awards are nice, but the real problem is that the letter says nothing only YOU would have earned.'}]},
 {id:'r-mom',group:'recommendation',title:'Why not your mom',text:'Your mom offers to write your recommendation letter. She knows you better than anyone. Why do colleges still say no to family members?',choices:[
  {id:'objective',label:'Family members care too much to be objective — readers want an outside observer who can judge your work and character against other students',points:10,say:'Exactly. Love is not objectivity. Admissions readers want someone who can compare you with other applicants — a teacher, counselor, coach or employer.'},
  {id:'busy',label:'Because parents are too busy',points:0,say:'It is not about time — it is about objectivity. Family members cannot judge your work the way an outside observer can.'},
  {id:'rule',label:'Because it is simply a rule with no reason behind it',points:0,say:'There is a real reason: family letters cannot be objective, and readers need an outside comparison.'},
  {id:'better',label:'They should accept it — who knows you better?',points:0,say:'Knowing you well is not the same as judging you fairly. That is why family letters are not accepted.'}]},
 {id:'v-find',group:'volunteering',title:'Finding opportunities',text:'You want to volunteer but do not know where to start. What is a good first step?',choices:[
  {id:'ask',label:'Ask your school’s club office, the community center, the library or local nonprofits what help they actually need',points:10,say:'Organizations with real needs will tell you what helps — and real need is what counts.'},
  {id:'wait',label:'Wait for an opportunity to appear on social media',points:0,say:'Good opportunities rarely find you. Ask directly.'},
  {id:'own',label:'Start your own national charity immediately',points:0,say:'Ambition is good, but joining an existing effort first teaches you what actually helps.'},
  {id:'friend',label:'Only volunteer if a friend invites you',points:5,say:'A friend’s invitation can be a fine start — but you can also find opportunities yourself by asking.'}]},
 {id:'v-counts',group:'volunteering',title:'What counts',text:'Which volunteering record looks strongest on an application?',choices:[
  {id:'sustained',label:'Two hours every week for a year at one place, doing real needed work',points:10,say:'Sustained commitment to real needs shows character that one-day events cannot.'},
  {id:'oneday',label:'One eight-hour event day freshman year',points:5,say:'It counts, but a single day shows less commitment than steady weekly work.'},
  {id:'trip',label:'A trip abroad paid for by your family, counted as volunteering',points:0,say:'Paid trips are not volunteering. Readers can tell the difference.'},
  {id:'roundup',label:'Hours you did not actually do, rounded up on the form',points:0,say:'Never inflate hours — it is dishonest and organizations verify them.'}]},
 {id:'v-record',group:'volunteering',title:'Recording hours',text:'How do you keep track of your volunteering?',choices:[
  {id:'log',label:'Keep a simple log — date, hours, what you did, and a supervisor’s signature — updated after each visit',points:10,say:'A running log with signatures is easy to verify and easy to report when applications ask.'},
  {id:'memory',label:'Rely on memory and estimate at application time',points:0,say:'Memory drifts. Estimates look careless next to a real log.'},
  {id:'later',label:'Reconstruct it all in senior year',points:0,say:'Reconstructing a year of hours from scratch invites mistakes — log as you go.'},
  {id:'org',label:'Ask the organization at the end of the year to total it from their records',points:5,say:'Their records help, but your own log is the habit that never fails you.'}]},
 {id:'v-strength',group:'volunteering',title:'How it strengthens applications',text:'Why does sustained volunteering strengthen a college application?',choices:[
  {id:'character',label:'It shows commitment, initiative and character over time — things grades alone cannot show',points:10,say:'Applications are about the whole person. Sustained service is evidence of character.'},
  {id:'hours',label:'Only because of the total number of hours',points:5,say:'Hours matter, but what matters more is steady commitment and what you actually did.'},
  {id:'lookup',label:'It guarantees admission',points:0,say:'Nothing guarantees admission — volunteering strengthens an application; it is not a ticket.'},
  {id:'resume',label:'It is just another line for the resume',points:0,say:'Treated as a checkbox it fools no one. Real, sustained service is what readers respond to.'}]},
];

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// Example recommenders only. “knows” records the relationship; family, peers and strangers are
// NOT objective recommenders — that is the lesson of this act.
export const RECOMMENDERS={
 teacher:{name:'Your junior-year English teacher',knows:'academic',why:'Has read your writing and can give specific examples of your work.'},
 counselor:{name:'Your school counselor',knows:'academic',why:'Knows your courses, goals and growth over time.'},
 coach:{name:'Your coach or club advisor',knows:'activity',why:'Has watched your commitment and teamwork in an activity.'},
 employer:{name:'Your supervisor at your part-time job',knows:'work',why:'Can speak to your reliability and responsibility at work.'},
 mom:{name:'Your mom',knows:'family',why:'Family members love you, but they are not objective — readers want an outside observer who can compare you with other students.'},
 friend:{name:'Your best friend',knows:'peer',why:'A friend is a peer, not an objective adult observer of your work.'},
 alum:{name:'A famous alum you have never met',knows:'stranger',why:'Someone who does not know you can only write generic praise, which hurts more than helps.'},
} as const;
export type RecommenderId=keyof typeof RECOMMENDERS;
export const MAX_PICKS=3;
const rec=(p:string):typeof RECOMMENDERS[RecommenderId]|undefined=>Object.prototype.hasOwnProperty.call(RECOMMENDERS,p)?RECOMMENDERS[p as RecommenderId]:undefined;

export interface PickCheck {ok:boolean;problems:string[]}
// A recommender set is valid when it names 1–3 real recommenders with no duplicates, includes at
// least one academic voice (teacher or counselor), and contains no family members, peers or
// strangers — those cannot write objective letters.
export function validateRecommenders(picks:string[]):PickCheck{
 const problems:string[]=[];
 if(picks.length===0)problems.push('Choose at least one recommender.');
 if(picks.length>MAX_PICKS)problems.push(`Choose at most ${MAX_PICKS} recommenders — quality over quantity.`);
 for(const p of picks)if(!rec(p))problems.push(`Unknown recommender: ${p}.`);
 const seen=new Set<string>();
 for(const p of picks){if(seen.has(p))problems.push('Recommender listed twice.');seen.add(p);}
 for(const p of picks){const r=rec(p);if(!r)continue;
  if(r.knows==='family')problems.push('Family members are not objective recommenders: they care too much to judge your work fairly against other students. Ask a teacher, counselor, coach or employer instead.');
  if(r.knows==='peer')problems.push('Friends are not objective recommenders either — readers want an adult who has watched your work.');
  if(r.knows==='stranger')problems.push('Someone who does not know you cannot write a specific letter — generic praise hurts your application.');
 }
 if(picks.length>0&&!picks.some(p=>{const r=rec(p);return !!r&&(r.knows==='academic'||r.knows==='activity'||r.knows==='work');}))problems.push('Include at least one recommender who has watched your work: a teacher, counselor, coach or employer.');
 if(!picks.some(p=>{const r=rec(p);return !!r&&r.knows==='academic';}))problems.push('Include at least one academic recommender — a teacher or your school counselor.');
 return {ok:problems.length===0,problems};
}

export function choicePoints(s:AppScenario,choiceId:string):number{const ch=s.choices.find(c=>c.id===choiceId);return ch?ch.points:0;}
export function bestPoints(s:AppScenario):number{return Math.max(...s.choices.map(c=>c.points));}
// The best answer for a scenario is its highest-point choice; anything else (or unknown) is not correct.
export function isAppStepCorrect(s:AppScenario,choiceId:string):boolean{const p=choicePoints(s,choiceId);return p>0&&p===bestPoints(s);}

// Round score 0–100: the scenarios are worth 50 points (proportional to best choices) and a valid
// recommender set is worth 50. Done at 60+, per finishAct semantics.
export function scoreApplicationRound(answers:Record<string,string>,picks:string[]):number{
 const earned=SCENARIOS.reduce((n,s)=>n+choicePoints(s,answers[s.id]??''),0);
 const max=SCENARIOS.reduce((n,s)=>n+bestPoints(s),0);
 const picksOk=validateRecommenders(picks).ok;
 const score=Math.round((max?earned/max*50:0)+(picksOk?50:0));
 return Math.max(0,Math.min(100,score));
}
export function applicationFlags(answers:Record<string,string>,picks:string[]):string[]{
 const flags:string[]=[];
 const best=(s:AppScenario)=>isAppStepCorrect(s,answers[s.id]??'');
 if(SCENARIOS.filter(s=>s.group==='application').every(best))flags.push('apps-smart');
 if(SCENARIOS.filter(s=>s.group==='recommendation').every(best))flags.push('rec-smart');
 if(SCENARIOS.filter(s=>s.group==='volunteering').every(best))flags.push('volunteer');
 if(validateRecommenders(picks).ok)flags.push('recommender-ok');
 return flags;
}

type Stage='intro'|'scenario'|'pick'|'end';
interface Round{stage:Stage;i:number;answers:Record<string,string>;picks:string[];check:PickCheck|null;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',i:0,answers:{},picks:[],check:null,score:null});

const GROUP_LABEL:Record<AppGroup,string>={application:'APPLICATIONS',recommendation:'RECOMMENDATIONS',volunteering:'VOLUNTEERING'};

export const applicationsAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · APPLICATIONS')+`<h1 id="panel-title">Applications & Involvement</h1><p class="disclaimer">Practice for college applications, recommendation letters and volunteering. All wording is DRAFT, awaiting audio review. Real schools differ — verify each school’s own requirements and deadlines.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Eleven short scenarios in three groups — applications and letters, recommendations, and volunteering — then you pick a valid set of recommenders. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start the scenarios','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='scenario';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenario'){const S=SCENARIOS[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">SCENARIO ${G.i+1} OF ${SCENARIOS.length} <span>${GROUP_LABEL[S.group]}</span></p><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p></div><div class="topics">${mixed(G,S.id,S.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[S.id]=id;teach(G,choiceLesson(S,id));G.i++;if(G.i>=SCENARIOS.length)G.stage='pick';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='pick'){const ids=Object.keys(RECOMMENDERS) as RecommenderId[];
  h.panel.innerHTML=head+`<h2>Pick your recommenders</h2><p class="fine">Choose 1–3 people you would ask for a letter of recommendation, then check your set. Remember: recommenders must be objective observers of your work.</p>
  <p class="group-label">Who would you ask? (${G.picks.length} of ${MAX_PICKS} chosen)</p><div class="chips">${ids.map(k=>`<button class="chip${G.picks.includes(k)?' on':''}" aria-pressed="${G.picks.includes(k)}" data-rec="${k}">${esc(RECOMMENDERS[k].name)}</button>`).join('')}</div>
  ${G.picks.length?`<ul class="clues">${G.picks.map(k=>`<li><b>${esc(RECOMMENDERS[k as RecommenderId].name)}:</b> ${esc(RECOMMENDERS[k as RecommenderId].why)}</li>`).join('')}</ul>`:''}
  ${G.check?`<ul class="clues">${G.check.ok?'<li>That is a valid set: objective adults who know your work, including an academic voice.</li>':G.check.problems.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
  <div class="buttons">${btn('Check my set','check',true)}${btn('See my results','done')}${h.back(false)}</div>`;
  on(h,'rec',k=>{if(G.picks.includes(k))G.picks=G.picks.filter(x=>x!==k);else if(G.picks.length<MAX_PICKS)G.picks.push(k);G.check=null;h.redraw();});
  bindId(h,'check',()=>{G.check=validateRecommenders(G.picks);h.redraw();});
  bindId(h,'done',()=>{const sc=scoreApplicationRound(G.answers,G.picks);G.score=sc;h.finish(ACT_ID,sc,applicationFlags(G.answers,G.picks));G.stage='end';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=applicationFlags(G.answers,G.picks);
 h.panel.innerHTML=head+result('Applications & involvement',sc,[
  flags.includes('apps-smart')?'You know what admissions readers look for: specific stories, a clear structure, and deadlines tracked early.':'Readers look for specific, honest stories; a strong letter goes moment → action → lesson → fit; track every deadline and submit early.',
  flags.includes('rec-smart')?'You know who to ask and how: objective adults who know your work, asked early and in person.':'Ask teachers, counselors, coaches or employers — early, in person, with your activities and deadlines. Family members and friends are not objective recommenders.',
  flags.includes('volunteer')?'You know what counts in volunteering: sustained, real work, logged with dates and signatures.':'Sustained volunteering at real needs beats one-day events; keep a log with dates, hours and a supervisor’s signature.',
  flags.includes('recommender-ok')?'Your recommender set checked out.':'Your recommender set had gaps — include an academic voice and never family members.',
  'All wording is DRAFT awaiting audio review; verify each school’s real requirements.'],
  'Strong Candidate',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
