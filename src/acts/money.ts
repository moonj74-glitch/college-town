// Money & GPA Lab: nine practice scenarios in two groups — FAFSA and student loans (what FAFSA
// is, grants vs loans, interest, subsidized vs unsubsidized at a high level, borrowing only what
// you need, reading an aid offer) and GPA recovery (how GPA is computed with credit hours,
// retaking a course, realistic recovery planning, when to talk to an advisor) — then the player
// reads a made-up aid offer (sorting lines and choosing how much to borrow) and works a small
// GPA lab. Interactive with choices and scoring, not walls of text. US-context, educational,
// age-appropriate for 14–15-year-olds up to college-bound. Made-up numbers; not financial advice.
//
// ALL WORDING IN THIS FILE IS DRAFT — awaiting Jason's audio review (2026-12-18). Every content
// table below carries that marker. Do not treat any wording here as final-reviewed.
import { type Activity, type Host, esc, btn, money, on, bindId, result, mixed, teach, showLesson, choiceLesson, quizLesson } from './host';
import type { ActId } from '../content';

// The parent session registers 'money' in content.ts (ACT_IDS + ACTS). Widened through string so
// this file typechecks both before and after that registration lands.
const ACT_ID='money' as string as ActId;

export type MoneyGroup='fafsa'|'gpa';
export interface MoneyChoice {id:string;label:string;points:number;say:string}
export interface MoneyScenario {id:string;group:MoneyGroup;title:string;text:string;choices:MoneyChoice[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SCENARIOS:MoneyScenario[]=[
 {id:'m-fafsa',group:'fafsa',title:'What is the FAFSA',text:'Your counselor mentions the FAFSA. What is it?',choices:[
  {id:'free',label:'The free application for federal student aid — it determines eligibility for grants, work-study and federal loans, and you file it every year',points:10,say:'The FAFSA is free, filed every year, and it is the gateway to federal grants, work-study and loans.'},
  {id:'pay',label:'A paid service that finds scholarships for a fee',points:0,say:'The FAFSA is free — never pay to file it. Free help exists through school counselors and the studentaid.gov site.'},
  {id:'bank',label:'A loan application from your bank',points:0,say:'It is not a bank loan — it is the federal application that decides what aid you qualify for.'},
  {id:'once',label:'A one-time form you file only in your senior year of high school',points:5,say:'You file it senior year, but then every year you are in college — aid is re-evaluated annually.'}]},
 {id:'m-grants',group:'fafsa',title:'Grants vs loans',text:'Your aid offer lists a Pell Grant and a Direct Loan. What is the difference?',choices:[
  {id:'grant',label:'A grant is free money you do not repay; a loan must be repaid with interest',points:10,say:'Grants and scholarships are gift aid. Loans are debt — always repaid, with interest.'},
  {id:'same',label:'They are the same — both are free money',points:0,say:'They are opposites: one is a gift, the other is debt with interest.'},
  {id:'grad',label:'The loan is free if you graduate',points:0,say:'Graduating does not erase a loan. It must be repaid.'},
  {id:'after',label:'The grant is free money; the loan must be repaid, but only after you leave school',points:5,say:'Right that repayment starts after school — but interest can accrue the whole time on unsubsidized loans.'}]},
 {id:'m-subsidized',group:'fafsa',title:'Subsidized vs unsubsidized',text:'Two federal loans are offered. What is the key difference?',choices:[
  {id:'sub',label:'On a subsidized loan the government pays the interest while you are enrolled at least half-time; on an unsubsidized loan interest starts adding up right away',points:10,say:'Subsidized = interest paused while you study at least half-time. Unsubsidized = interest accrues from day one.'},
  {id:'none',label:'There is no difference',points:0,say:'The difference is who pays the interest while you are in school — and it costs real money.'},
  {id:'unsub',label:'The unsubsidized loan has no interest; the subsidized one does',points:0,say:'Backwards — it is the subsidized loan whose interest is paid while you are enrolled.'},
  {id:'smaller',label:'The subsidized loan is simply smaller, and that is the only difference',points:5,say:'Amounts can differ, but the key difference is interest: subsidized interest is paid for you while you study.'}]},
 {id:'m-borrow',group:'fafsa',title:'Borrow only what you need',text:'Your offer includes more loan money than your remaining costs. What do you do?',choices:[
  {id:'need',label:'Accept only what you need — loans accrue interest, so extra borrowed money costs extra later',points:10,say:'Every extra dollar borrowed is a dollar plus interest repaid later. Accept only the gap.'},
  {id:'all',label:'Accept all of it — you might want it later',points:0,say:'“Might want it” is expensive: interest runs on money you did not need.'},
  {id:'invest',label:'Accept all of it and invest the leftover',points:0,say:'Loan interest is guaranteed; investment returns are not. Never borrow to invest.'},
  {id:'unsubfirst',label:'Accept only the unsubsidized loan and skip the subsidized one',points:5,say:'Backwards — take the subsidized loan first, because its interest is paid while you study.'}]},
 {id:'m-offer',group:'fafsa',title:'Reading an aid offer',text:'An offer shows a $30,000 cost of attendance, $12,000 in grants and $10,000 in loans. What is the net price?',choices:[
  {id:'net',label:'$18,000 — cost minus grants and scholarships; loans are not discounts, they are debt',points:10,say:'Net price = cost minus gift aid. Loans do not lower the price; they just move the payment into your future.'},
  {id:'zero',label:'$0 — the loans cover the rest',points:0,say:'Loans are not discounts. The $18,000 gap is real money someone must pay.'},
  {id:'both',label:'$8,000 — subtract the grants and the loans',points:0,say:'Subtracting loans understates the price — you still owe that $10,000 plus interest.'},
  {id:'rightwrong',label:'$18,000, and the loans reduce it further',points:5,say:'Right number, wrong idea — loans never reduce net price; they are borrowed money.'}]},
 {id:'g-how',group:'gpa',title:'How GPA is computed',text:'How does a school usually compute your GPA?',choices:[
  {id:'weighted',label:'Each course’s grade points are multiplied by its credit hours, then divided by total credit hours — so an A in a 4-credit course counts more than an A in a 1-credit course',points:10,say:'GPA is credit-weighted: grade points × credit hours, divided by total credit hours.'},
  {id:'simple',label:'It is a simple average of your letter grades',points:0,say:'Credit hours matter — a 4-credit course moves your GPA four times as much as a 1-credit course.'},
  {id:'best',label:'Only your best grades count',points:0,say:'All graded credits count, not just the best ones.'},
  {id:'credits',label:'Credit hours do not matter — only the letter grades',points:5,say:'Half right: the letter grades matter, but so do the credit hours behind them.'}]},
 {id:'g-retake',group:'gpa',title:'Retaking a course',text:'You earned a D in a 4-credit course. Many schools let you retake it. What should you know?',choices:[
  {id:'policy',label:'Many schools replace the old grade with the new one in the GPA — check your school’s policy and talk to an advisor before counting on it',points:10,say:'Grade-replacement policies vary by school. Verify yours with an advisor before planning around a retake.'},
  {id:'auto',label:'The old grade is automatically erased everywhere',points:0,say:'Not everywhere — policies differ. Some schools average both attempts; some replace.'},
  {id:'both',label:'Both grades always count, so retaking never helps',points:0,say:'Many schools do replace the old grade — retaking can help a lot, if your school allows it.'},
  {id:'always',label:'Retaking always replaces the grade at every school',points:5,say:'Often true, but not universal — always check your own school’s policy first.'}]},
 {id:'g-plan',group:'gpa',title:'Realistic recovery',text:'Your GPA is 2.1 and you want a 3.0. What is a realistic approach?',choices:[
  {id:'plan',label:'Make a semester-by-semester plan with an advisor: retake key courses, aim for steady A/B work, and watch credit hours — small steady gains add up',points:10,say:'Recovery is arithmetic: steady strong semesters, weighted by credit hours, move the average — plan it with an advisor.'},
  {id:'miracle',label:'Take one easy 1-credit class and expect an A to fix everything',points:0,say:'One 1-credit A barely moves a credit-weighted GPA. Recovery takes sustained work.'},
  {id:'giveup',label:'Give up — a 2.1 can never recover',points:0,say:'GPAs recover more often than people think, with a real plan and steady semesters.'},
  {id:'crash',label:'Load up on 24 credits at once to dilute the old grades fast',points:5,say:'More credits can help the math, but 24 at once risks burnout and worse grades — steady is smarter.'}]},
 {id:'g-advisor',group:'gpa',title:'When to talk to an advisor',text:'When should you talk to an academic advisor about your GPA?',choices:[
  {id:'early',label:'Early and often — before choosing courses, when a plan feels out of reach, and before retaking anything',points:10,say:'Advisors exist exactly for this: course planning, retake policies and realistic targets. Ask early.'},
  {id:'never',label:'Only after you have already failed everything',points:0,say:'By then options have narrowed. Earlier conversations keep more doors open.'},
  {id:'final',label:'Only in your final semester',points:0,say:'Final-semester advice is too late for planning. Go early.'},
  {id:'probation',label:'Only when you are on academic probation',points:5,say:'Probation is a trigger, but waiting that long wastes options — advisors help before crises.'}]},
];

export function choicePoints(s:MoneyScenario,choiceId:string):number{const ch=s.choices.find(c=>c.id===choiceId);return ch?ch.points:0;}
export function bestPoints(s:MoneyScenario):number{return Math.max(...s.choices.map(c=>c.points));}
export function isMoneyStepCorrect(s:MoneyScenario,choiceId:string):boolean{const p=choicePoints(s,choiceId);return p>0&&p===bestPoints(s);}

// ---- Aid offer (made-up numbers; educational only) ----
export type AidKind='gift'|'loan'|'work';
export interface AidLine {id:string;name:string;amount:number;kind:AidKind}
export interface AidOffer {id:string;school:string;cost:number;lines:AidLine[]}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const OFFER:AidOffer={id:'ct',school:'College Town',cost:24000,lines:[
 {id:'pell',name:'Federal Pell Grant',amount:5200,kind:'gift'},
 {id:'founders',name:'Founders Scholarship',amount:8000,kind:'gift'},
 {id:'sub',name:'Direct Subsidized Loan',amount:3500,kind:'loan'},
 {id:'unsub',name:'Direct Unsubsidized Loan',amount:6000,kind:'loan'},
 {id:'work',name:'Federal Work-Study',amount:2400,kind:'work'}]};

export const sumKind=(o:AidOffer,k:AidKind)=>o.lines.filter(l=>l.kind===k).reduce((n,l)=>n+l.amount,0);
export const offerGifts=(o:AidOffer)=>sumKind(o,'gift');
export const offerWork=(o:AidOffer)=>sumKind(o,'work');
// The real gap: what grants and work-study earnings do not cover. Loans offered above this gap
// are overborrowing.
export const offerNeed=(o:AidOffer)=>Math.max(0,o.cost-offerGifts(o)-offerWork(o));

export interface BorrowChoice {id:string;amount:number;label:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const BORROW_CHOICES:BorrowChoice[]=[
 {id:'none',amount:0,label:'Accept no loans at all'},
 {id:'sub',amount:3500,label:'Accept only the subsidized loan ($3,500)'},
 {id:'need',amount:8400,label:'Accept only what the gap requires ($8,400)'},
 {id:'all',amount:9500,label:'Accept every loan offered ($9,500)'},
 {id:'full',amount:24000,label:'Borrow the full cost of attendance ($24,000)'},
];
// 100 = borrow exactly the gap; partial credit for under-borrowing (bill left unpaid) and a
// shrinking score for overborrowing (interest on money not needed).
export function borrowPoints(o:AidOffer,borrowId:string):number{
 const need=offerNeed(o);
 const ch=BORROW_CHOICES.find(b=>b.id===borrowId);
 if(!ch)return 0;
 if(need<=0)return ch.amount===0?100:0;
 if(ch.amount===need)return 100;
 if(ch.amount===0)return 0;
 if(ch.amount<need)return 50;
 return Math.max(0,Math.round(25*(1-(ch.amount-need)/need)));
}
// Aid-offer subscore 0–100: sorting the lines is worth 60, the borrow choice 40.
export function scoreAidOffer(o:AidOffer,sorts:Record<string,string>,borrowId:string):number{
 const correct=o.lines.filter(l=>sorts[l.id]===l.kind).length;
 const sortScore=o.lines.length?correct/o.lines.length*60:0;
 return Math.max(0,Math.min(100,Math.round(sortScore+borrowPoints(o,borrowId)*0.4)));
}
// Interest that accrues while in school: zero on subsidized loans (government pays it while
// enrolled at least half-time); simple annual interest on unsubsidized loans.
export function interestWhileInSchool(principal:number,annualRate:number,years:number,subsidized:boolean):number{
 if(subsidized||principal<=0||annualRate<=0||years<=0)return 0;
 return principal*annualRate*years;
}

// ---- GPA lab ----
export interface Course {id:string;name:string;credits:number;grade:number}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// grade = grade points (A=4, B=3, C=2, D=1, F=0).
export const TRANSCRIPT:Course[]=[
 {id:'eng',name:'English 101',credits:3,grade:2.0},
 {id:'math',name:'Math 101',credits:4,grade:1.0},
 {id:'hist',name:'History 110',credits:3,grade:3.0},
 {id:'sem',name:'First-Year Seminar',credits:1,grade:4.0},
];
// Credit-weighted GPA: sum(grade points × credits) / sum(credits). 0 when there are no credits.
export function gpa(courses:Course[]):number{
 const credits=courses.reduce((n,c)=>n+c.credits,0);
 if(credits<=0)return 0;
 return courses.reduce((n,c)=>n+c.grade*c.credits,0)/credits;
}
// GPA after retaking one course. replace=true models schools that swap the old grade for the new
// one; replace=false models schools where both attempts count.
export function retakeGpa(courses:Course[],courseId:string,newGrade:number,replace=true):number{
 const orig=courses.find(c=>c.id===courseId);
 if(!orig)return gpa(courses);
 const next=courses.map(c=>c.id===courseId?{...c,grade:replace?newGrade:c.grade}:c);
 if(!replace)next.push({...orig,id:orig.id+'-retake',grade:newGrade});
 return gpa(next);
}
export interface RecoveryPlan {semesters:number;finalGpa:number;reachable:boolean;advise:boolean}
// Project a GPA forward semester by semester. reachable = target hit within maxSemesters;
// advise = true when the target is out of reach or needs more than 4 semesters — the moment to
// talk to an advisor.
export function gpaRecoveryPlan(points:number,credits:number,target:number,perSemester:{grade:number;credits:number},maxSemesters=8):RecoveryPlan{
 let p=points,c=credits,sem=0;
 const current=credits>0?points/credits:0;
 if(current>=target)return {semesters:0,finalGpa:current,reachable:true,advise:false};
 while(sem<maxSemesters){
  p+=perSemester.grade*perSemester.credits;c+=perSemester.credits;sem++;
  if(c>0&&p/c>=target)return {semesters:sem,finalGpa:p/c,reachable:true,advise:sem>4};
 }
 return {semesters:sem,finalGpa:c>0?p/c:0,reachable:false,advise:true};
}

export interface GpaQuestion {id:string;ask:string;options:{id:string;label:string}[];correct:string;why:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const GPA_QUIZ:GpaQuestion[]=[
 {id:'current',ask:'What is this student’s current GPA?',options:[
  {id:'2.09',label:'About 2.09 — grade points times credit hours, divided by total credit hours'},
  {id:'2.50',label:'2.50 — a simple average of the four grades'},
  {id:'2.75',label:'2.75'},
  {id:'1.83',label:'About 1.83'}],correct:'2.09',why:'(2.0×3 + 1.0×4 + 3.0×3 + 4.0×1) ÷ 11 credits = 23 ÷ 11 ≈ 2.09. Credit hours matter.'},
 {id:'retake',ask:'The student retakes Math 101 (4 credits) and earns an A (4.0). The school replaces the old grade. What is the new GPA?',options:[
  {id:'3.18',label:'About 3.18'},
  {id:'2.09',label:'Still 2.09 — the old grade stays'},
  {id:'2.50',label:'2.50'},
  {id:'3.55',label:'About 3.55'}],correct:'3.18',why:'(2.0×3 + 4.0×4 + 3.0×3 + 4.0×1) ÷ 11 = 35 ÷ 11 ≈ 3.18. Check your school’s replacement policy with an advisor.'},
 {id:'plan',ask:'From 23 grade points over 11 credits, the student takes 15 credits per semester at a 3.5 average. How many semesters to reach a 3.0?',options:[
  {id:'2',label:'2 semesters'},
  {id:'1',label:'1 semester'},
  {id:'5',label:'5 semesters'},
  {id:'never',label:'It cannot be reached'}],correct:'2',why:'After one semester: 75.5 ÷ 26 ≈ 2.90. After two: 128 ÷ 41 ≈ 3.12. Steady work adds up — plan it with an advisor.'},
];
export function isGpaCorrect(q:GpaQuestion,choiceId:string):boolean{return q.correct===choiceId;}
// GPA-lab subscore 0–100: one hundred divided evenly across the questions.
export function scoreGpaLab(answers:Record<string,string>):number{
 const correct=GPA_QUIZ.filter(q=>answers[q.id]===q.correct).length;
 return Math.round(correct/GPA_QUIZ.length*100);
}

// Round score 0–100: scenarios 40 (proportional to best choices), aid offer 30, GPA lab 30.
// Done at 60+, per finishAct semantics.
export function scoreMoneyRound(answers:Record<string,string>,sorts:Record<string,string>,borrowId:string,gpaAnswers:Record<string,string>):number{
 const earned=SCENARIOS.reduce((n,s)=>n+choicePoints(s,answers[s.id]??''),0);
 const max=SCENARIOS.reduce((n,s)=>n+bestPoints(s),0);
 const score=(max?earned/max*40:0)+scoreAidOffer(OFFER,sorts,borrowId)*0.3+scoreGpaLab(gpaAnswers)*0.3;
 return Math.max(0,Math.min(100,Math.round(score)));
}
export function moneyFlags(answers:Record<string,string>,sorts:Record<string,string>,borrowId:string,gpaAnswers:Record<string,string>):string[]{
 const flags:string[]=[];
 const best=(s:MoneyScenario)=>isMoneyStepCorrect(s,answers[s.id]??'');
 if(SCENARIOS.filter(s=>s.group==='fafsa').every(best))flags.push('fafsa-smart');
 if(SCENARIOS.filter(s=>s.group==='gpa').every(best))flags.push('gpa-smart');
 if(OFFER.lines.every(l=>sorts[l.id]===l.kind))flags.push('aid-read');
 if(borrowPoints(OFFER,borrowId)===100)flags.push('borrow-smart');
 if(scoreGpaLab(gpaAnswers)===100)flags.push('gpa-planner');
 return flags;
}

type Stage='intro'|'scenario'|'offer'|'gpa'|'end';
interface Round{stage:Stage;i:number;answers:Record<string,string>;sorts:Record<string,string>;borrowId:string;offerChecked:boolean;gpaI:number;gpaAnswers:Record<string,string>;score:number|null}
let g:Round|null=null;
const fresh=():Round=>({stage:'intro',i:0,answers:{},sorts:{},borrowId:'',offerChecked:false,gpaI:0,gpaAnswers:{},score:null});

const GROUP_LABEL:Record<MoneyGroup,string>={fafsa:'FAFSA & LOANS',gpa:'GPA RECOVERY'};
const KIND_LABEL:Record<AidKind,string>={gift:'Free money',loan:'Loan · pay back',work:'Work-study · earn it'};

export const moneyAct:Activity={id:ACT_ID,render(h:Host){g??=fresh();const G=g;
 const head=h.top('CAMPUS LIFE · MONEY & GPA')+`<h1 id="panel-title">Money & GPA Lab</h1><p class="disclaimer">Educational simulation with made-up schools and numbers. Not financial advice: real aid and GPA policies depend on your school, and a real financial aid office or advisor can explain your own situation.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Nine short scenarios — FAFSA and loans, then GPA recovery — then you read a made-up aid offer and work a small GPA lab. Score 60 or more to earn the badge.</p>
  <div class="buttons">${btn('Start the scenarios','go',true)}${h.back(false)}</div>`;
  bindId(h,'go',()=>{G.stage='scenario';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenario'){const S=SCENARIOS[G.i];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">SCENARIO ${G.i+1} OF ${SCENARIOS.length} <span>${GROUP_LABEL[S.group]}</span></p><h2>${esc(S.title)}</h2><p>${esc(S.text)}</p></div><div class="topics">${mixed(G,S.id,S.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.answers[S.id]=id;teach(G,choiceLesson(S,id));G.i++;if(G.i>=SCENARIOS.length)G.stage='offer';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='offer'){const O=OFFER,allSorted=O.lines.every(l=>G.sorts[l.id]===l.kind);
  h.panel.innerHTML=head+`<div class="letter-doc"><p class="eyebrow">${esc(O.school.toUpperCase())} <span>AID OFFER</span></p><h2>Your aid offer</h2><p class="fine">Cost of attendance for one year: <b>${money(O.cost)}</b>. Sort every line, then choose how much to borrow.</p>
  <ul class="aid-lines">${O.lines.map(l=>{const k=G.sorts[l.id],ok=k===l.kind;return `<li class="${k?(ok?'ok':'bad'):''}"><div><b>${esc(l.name)}</b> <span>${money(l.amount)}</span>${k?`<em class="mark">${ok?'✓ Correct':'✗ Not quite'}</em>`:''}</div><div class="chips">${(['gift','loan','work'] as AidKind[]).map(kk=>`<button class="chip${k===kk?' on':''}" aria-pressed="${k===kk}" data-sort="${l.id}:${kk}">${KIND_LABEL[kk]}</button>`).join('')}</div></li>`;}).join('')}</ul></div>
  <p class="group-label">How much will you borrow?</p><div class="chips">${BORROW_CHOICES.map(b=>`<button class="chip${G.borrowId===b.id?' on':''}" aria-pressed="${G.borrowId===b.id}" data-borrow="${b.id}">${esc(b.label)}</button>`).join('')}</div>
  ${G.offerChecked?`<ul class="clues"><li>Free money (grants and scholarships): <b>${money(offerGifts(O))}</b>. Work-study is earned as you work: <b>${money(offerWork(O))}</b>.</li><li>The real gap — what grants and work-study do not cover: <b>${money(offerNeed(O))}</b>. Borrowing more than the gap means paying interest on money you did not need.</li><li>${borrowPoints(O,G.borrowId)===100?'You borrowed exactly what the gap requires.':borrowPoints(O,G.borrowId)>=50?'You left part of the bill unpaid — or check the gap again.':'You borrowed more than the gap (or nothing at all). Every extra dollar borrowed is repaid with interest.'}</li></ul>`:''}
  <div class="buttons">${btn('Check my offer','check',true)}${allSorted&&G.borrowId?btn('To the GPA lab','next',true):''}${h.back(false)}</div>`;
  on(h,'sort',v=>{const [id,k]=v.split(':');G.sorts[id]=k;G.offerChecked=false;h.redraw();});
  on(h,'borrow',id=>{G.borrowId=id;G.offerChecked=false;h.redraw();});
  bindId(h,'check',()=>{G.offerChecked=true;const wrong=O.lines.filter(l=>G.sorts[l.id]&&G.sorts[l.id]!==l.kind).length,open=O.lines.filter(l=>!G.sorts[l.id]).length;h.note(wrong?`${wrong} line(s) sorted wrong — grants and scholarships are free money; loans are repaid with interest; work-study is earned.`:open?`${open===O.lines.length?'Nothing is':`${open} line${open===1?' is':'s are'} not`} sorted yet. Say what each line is: free money, a loan or work.`:'Every line sorted correctly.',5000);h.redraw();});
  bindId(h,'next',()=>{G.stage='gpa';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='gpa'){const Q=GPA_QUIZ[G.gpaI];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">GPA LAB · QUESTION ${G.gpaI+1} OF ${GPA_QUIZ.length}</p><h2>${esc(Q.ask)}</h2><ul class="clues">${TRANSCRIPT.map(c=>`<li><b>${esc(c.name)}</b> — ${c.credits} credit${c.credits===1?'':'s'}, ${c.grade.toFixed(1)} grade points</li>`).join('')}</ul></div><div class="topics">${mixed(G,Q.id,Q.options).map(o=>`<button class="topic" data-answer="${o.id}">${esc(o.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'answer',id=>{G.gpaAnswers[Q.id]=id;teach(G,quizLesson(Q,id));G.gpaI++;if(G.gpaI>=GPA_QUIZ.length){const sc=scoreMoneyRound(G.answers,G.sorts,G.borrowId,G.gpaAnswers);G.score=sc;h.finish(ACT_ID,sc,moneyFlags(G.answers,G.sorts,G.borrowId,G.gpaAnswers));G.stage='end';}h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=moneyFlags(G.answers,G.sorts,G.borrowId,G.gpaAnswers);
 h.panel.innerHTML=head+result('Money & GPA lab',sc,[
  flags.includes('fafsa-smart')?'You know the FAFSA is free and filed every year, grants are gifts, loans are debt, and subsidized interest is paid while you study.':'The FAFSA is free and filed every year. Grants do not need repayment; loans do, with interest. Subsidized loans pause interest while you study at least half-time.',
  flags.includes('aid-read')&&flags.includes('borrow-smart')?'You read the offer correctly and borrowed only what the gap required.':'Net price = cost minus grants and scholarships. Loans are not discounts. Borrow only what the gap requires — extra borrowing costs extra interest.',
  flags.includes('gpa-planner')?'You can compute a credit-weighted GPA, project a retake and plan a realistic recovery.':'GPA = grade points × credit hours ÷ total credits. Retake policies vary — check with an advisor. Recovery is steady semesters, planned with an advisor.',
  'Made-up numbers for learning only; real aid and GPA rules depend on your school.'],
  'Money Smart',h.state().acts[ACT_ID].done)+`<div class="buttons">${btn('Play again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
