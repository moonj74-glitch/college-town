import {describe,it,expect} from 'vitest';
import * as apps from '../src/acts/applications';
import * as money from '../src/acts/money';

const bestAppAnswers=()=>Object.fromEntries(apps.SCENARIOS.map(s=>[s.id,s.choices.find(c=>c.points===apps.bestPoints(s))!.id]));
const bestMoneyAnswers=()=>Object.fromEntries(money.SCENARIOS.map(s=>[s.id,s.choices.find(c=>c.points===money.bestPoints(s))!.id]));
const bestSorts=()=>Object.fromEntries(money.OFFER.lines.map(l=>[l.id,l.kind]));
const bestGpaAnswers=()=>Object.fromEntries(money.GPA_QUIZ.map(q=>[q.id,q.correct]));

describe('applications act: scenario content',()=>{
 it('covers all three groups, with exactly one best choice and at least one poor choice per scenario',()=>{
  expect(new Set(apps.SCENARIOS.map(s=>s.group))).toEqual(new Set(['application','recommendation','volunteering']));
  for(const s of apps.SCENARIOS){
   expect(apps.bestPoints(s)).toBe(10);
   expect(s.choices.filter(c=>c.points===apps.bestPoints(s))).toHaveLength(1);
   expect(s.choices.some(c=>c.points===0)).toBe(true);
   for(const c of s.choices)expect(c.say).toBeTruthy();
  }
 });
 it('teaches why family members are not objective recommenders, explicitly including mom',()=>{
  const mom=apps.SCENARIOS.find(s=>s.id==='r-mom')!;
  expect(mom.group).toBe('recommendation');
  const best=mom.choices.find(c=>c.points===apps.bestPoints(mom))!;
  expect(best.label).toMatch(/objective/i);
  expect(apps.RECOMMENDERS.mom.knows).toBe('family');
  expect(apps.RECOMMENDERS.mom.why).toMatch(/not objective/i);
 });
 it('covers deadlines, letter structure, generic letters, volunteering records and hours',()=>{
  const ids=apps.SCENARIOS.map(s=>s.id);
  for(const id of ['a-deadlines','a-structure','r-generic','v-find','v-counts','v-record','v-strength'])expect(ids).toContain(id);
 });
});

describe('applications act: pure rules',()=>{
 it('isAppStepCorrect marks only the best choice',()=>{
  for(const s of apps.SCENARIOS){
   const best=s.choices.find(c=>c.points===apps.bestPoints(s))!;
   expect(apps.isAppStepCorrect(s,best.id)).toBe(true);
   for(const c of s.choices)if(c.id!==best.id)expect(apps.isAppStepCorrect(s,c.id)).toBe(false);
   expect(apps.isAppStepCorrect(s,'nope')).toBe(false);
  }
 });
 it('validateRecommenders accepts objective sets with an academic voice',()=>{
  expect(apps.validateRecommenders(['teacher']).ok).toBe(true);
  expect(apps.validateRecommenders(['teacher','counselor']).ok).toBe(true);
  expect(apps.validateRecommenders(['counselor','coach','employer']).ok).toBe(true);
 });
 it('validateRecommenders rejects family, peers, strangers, duplicates, empty and oversized sets',()=>{
  expect(apps.validateRecommenders([]).ok).toBe(false);
  const mom=apps.validateRecommenders(['mom','teacher']);
  expect(mom.ok).toBe(false);
  expect(mom.problems.join(' ')).toMatch(/objective/i);
  expect(apps.validateRecommenders(['mom']).ok).toBe(false);
  expect(apps.validateRecommenders(['friend','teacher']).ok).toBe(false);
  expect(apps.validateRecommenders(['alum','teacher']).ok).toBe(false);
  expect(apps.validateRecommenders(['teacher','teacher']).ok).toBe(false);
  expect(apps.validateRecommenders(['teacher','coach','employer','counselor']).ok).toBe(false);
  expect(apps.validateRecommenders(['dean']).ok).toBe(false);
  expect(apps.validateRecommenders(['coach']).ok).toBe(false); // no academic voice
  expect(apps.validateRecommenders(['coach']).problems.join(' ')).toMatch(/academic/i);
 });
 it('scoreApplicationRound: best answers plus a valid set score 100; halves stand alone at 50',()=>{
  expect(apps.scoreApplicationRound(bestAppAnswers(),['teacher','counselor'])).toBe(100);
  expect(apps.scoreApplicationRound({},[])).toBe(0);
  expect(apps.scoreApplicationRound(bestAppAnswers(),[])).toBe(50); // no valid set: below the 60 pass mark
  expect(apps.scoreApplicationRound({},['teacher'])).toBe(50); // valid set, no scenarios
  expect(apps.scoreApplicationRound({[apps.SCENARIOS[0].id]:'hacked'},['teacher'])).toBe(50); // unknown answers score 0
 });
 it('partial answers scale the scenario half deterministically and stay in 0–100',()=>{
  const s=apps.SCENARIOS[0];
  const best=s.choices.find(c=>c.points===10)!.id,mid=s.choices.find(c=>c.points===5)!.id;
  const full=apps.scoreApplicationRound({[s.id]:best},['teacher']);
  const half=apps.scoreApplicationRound({[s.id]:mid},['teacher']);
  expect(full).toBeGreaterThan(half);
  expect(apps.scoreApplicationRound({[s.id]:best},['teacher'])).toBe(full); // deterministic
  for(const bad of [{},{'x':'y'}]){
   expect(apps.scoreApplicationRound(bad,[])).toBeGreaterThanOrEqual(0);
   expect(apps.scoreApplicationRound(bad,[])).toBeLessThanOrEqual(100);
  }
 });
 it('applicationFlags rewards each group and a valid recommender set',()=>{
  expect(apps.applicationFlags(bestAppAnswers(),['teacher','counselor'])).toEqual(['apps-smart','rec-smart','volunteer','recommender-ok']);
  expect(apps.applicationFlags({},[])).toEqual([]);
  const noRec={...bestAppAnswers(),[apps.SCENARIOS.find(s=>s.group==='recommendation')!.id]:'mom'};
  expect(apps.applicationFlags(noRec,['teacher'])).not.toContain('rec-smart');
  expect(apps.applicationFlags(bestAppAnswers(),['mom'])).not.toContain('recommender-ok');
 });
});

describe('money act: scenario and offer content',()=>{
 it('covers both groups, with exactly one best choice per scenario',()=>{
  expect(new Set(money.SCENARIOS.map(s=>s.group))).toEqual(new Set(['fafsa','gpa']));
  for(const s of money.SCENARIOS){
   expect(money.bestPoints(s)).toBe(10);
   expect(s.choices.filter(c=>c.points===money.bestPoints(s))).toHaveLength(1);
   expect(s.choices.some(c=>c.points===0)).toBe(true);
   for(const c of s.choices)expect(c.say).toBeTruthy();
  }
 });
 it('covers FAFSA, grants vs loans, subsidized vs unsubsidized, borrowing and aid offers',()=>{
  const ids=money.SCENARIOS.map(s=>s.id);
  for(const id of ['m-fafsa','m-grants','m-subsidized','m-borrow','m-offer','g-how','g-retake','g-plan','g-advisor'])expect(ids).toContain(id);
  const sub=money.SCENARIOS.find(s=>s.id==='m-subsidized')!;
  expect(sub.choices.find(c=>c.points===10)!.label).toMatch(/subsidized/i);
 });
 it('the made-up offer has consistent gift, loan and work totals',()=>{
  expect(money.offerGifts(money.OFFER)).toBe(13200);
  expect(money.offerWork(money.OFFER)).toBe(2400);
  expect(money.offerNeed(money.OFFER)).toBe(8400);
  expect(money.sumKind(money.OFFER,'loan')).toBe(9500); // the most a first-year student on their own may borrow in federal Direct Loans
  for(const l of money.OFFER.lines)expect(['gift','loan','work']).toContain(l.kind);
 });
});

describe('money act: GPA math',()=>{
 it('gpa is credit-weighted, not a simple average',()=>{
  expect(money.gpa(money.TRANSCRIPT)).toBeCloseTo(23/11,5); // ≈ 2.0909
  expect(money.gpa([{id:'a',name:'A',credits:1,grade:4},{id:'b',name:'B',credits:3,grade:0}])).toBeCloseTo(1,5);
  expect(money.gpa([])).toBe(0);
 });
 it('retakeGpa models replacement and both-attempts policies',()=>{
  expect(money.retakeGpa(money.TRANSCRIPT,'math',4,true)).toBeCloseTo(35/11,5); // ≈ 3.1818
  expect(money.retakeGpa(money.TRANSCRIPT,'math',4,false)).toBeCloseTo(39/15,5); // both attempts count
  expect(money.retakeGpa(money.TRANSCRIPT,'nope',4,true)).toBeCloseTo(23/11,5); // unknown course unchanged
 });
 it('gpaRecoveryPlan projects semesters and flags when to see an advisor',()=>{
  const plan=money.gpaRecoveryPlan(23,11,3.0,{grade:3.5,credits:15});
  expect(plan.semesters).toBe(2);
  expect(plan.reachable).toBe(true);
  expect(plan.advise).toBe(false);
  expect(plan.finalGpa).toBeCloseTo(128/41,5);
  const already=money.gpaRecoveryPlan(35,11,3.0,{grade:3.5,credits:15});
  expect(already.semesters).toBe(0);
  expect(already.reachable).toBe(true);
  const long=money.gpaRecoveryPlan(23,11,3.35,{grade:3.5,credits:15});
  expect(long.reachable).toBe(true);
  expect(long.semesters).toBeGreaterThan(4);
  expect(long.advise).toBe(true);
  const never=money.gpaRecoveryPlan(23,11,3.95,{grade:3.5,credits:15});
  expect(never.reachable).toBe(false);
  expect(never.advise).toBe(true);
 });
});

describe('money act: loans and aid offer rules',()=>{
 it('interestWhileInSchool is zero for subsidized loans and accrues for unsubsidized',()=>{
  expect(money.interestWhileInSchool(12000,0.065,4,true)).toBe(0);
  expect(money.interestWhileInSchool(12000,0.065,4,false)).toBeCloseTo(3120,5);
  expect(money.interestWhileInSchool(0,0.065,4,false)).toBe(0);
 });
 it('borrowPoints rewards borrowing exactly the gap and punishes overborrowing',()=>{
  expect(money.borrowPoints(money.OFFER,'need')).toBe(100);
  expect(money.borrowPoints(money.OFFER,'sub')).toBe(50); // leaves part of the bill unpaid
  expect(money.borrowPoints(money.OFFER,'none')).toBe(0);
  const all=money.borrowPoints(money.OFFER,'all');
  expect(all).toBeGreaterThan(0);
  expect(all).toBeLessThan(25);
  expect(money.borrowPoints(money.OFFER,'full')).toBe(0);
  expect(money.borrowPoints(money.OFFER,'nope')).toBe(0);
 });
 it('scoreAidOffer combines sorting (60) and the borrow choice (40)',()=>{
  expect(money.scoreAidOffer(money.OFFER,bestSorts(),'need')).toBe(100);
  expect(money.scoreAidOffer(money.OFFER,{},'need')).toBe(40);
  expect(money.scoreAidOffer(money.OFFER,bestSorts(),'full')).toBe(60);
  const oneWrong={...bestSorts(),[money.OFFER.lines[0].id]:'loan'};
  expect(money.scoreAidOffer(money.OFFER,oneWrong,'need')).toBeLessThan(100);
  expect(money.scoreAidOffer(money.OFFER,oneWrong,'need')).toBeGreaterThanOrEqual(0);
 });
});

describe('money act: round scoring',()=>{
 it('scoreGpaLab counts correct answers out of 100',()=>{
  expect(money.scoreGpaLab(bestGpaAnswers())).toBe(100);
  expect(money.scoreGpaLab({})).toBe(0);
  const one=bestGpaAnswers();delete one[money.GPA_QUIZ[0].id];
  expect(money.scoreGpaLab(one)).toBe(Math.round(2/3*100));
  expect(money.scoreGpaLab({...bestGpaAnswers(),[money.GPA_QUIZ[0].id]:'wrong'})).toBe(Math.round(2/3*100));
 });
 it('scoreMoneyRound: everything best scores 100; parts stand alone; junk stays in 0–100',()=>{
  expect(money.scoreMoneyRound(bestMoneyAnswers(),bestSorts(),'need',bestGpaAnswers())).toBe(100);
  expect(money.scoreMoneyRound({}, {},'',{})).toBe(0);
  expect(money.scoreMoneyRound(bestMoneyAnswers(),{},'',{})).toBe(40); // scenarios only: below the 60 pass mark
  expect(money.scoreMoneyRound({},bestSorts(),'need',{})).toBe(30); // aid offer only
  expect(money.scoreMoneyRound({},{},'',bestGpaAnswers())).toBe(30); // GPA lab only
  expect(money.scoreMoneyRound(bestMoneyAnswers(),bestSorts(),'need',bestGpaAnswers())).toBe(100); // deterministic
  for(const bad of [{},{'x':'y'}]){
   const sc=money.scoreMoneyRound(bad,bad,'nope',bad);
   expect(sc).toBeGreaterThanOrEqual(0);
   expect(sc).toBeLessThanOrEqual(100);
  }
 });
 it('moneyFlags rewards FAFSA smarts, offer reading, borrowing and GPA planning',()=>{
  expect(money.moneyFlags(bestMoneyAnswers(),bestSorts(),'need',bestGpaAnswers())).toEqual(['fafsa-smart','gpa-smart','aid-read','borrow-smart','gpa-planner']);
  expect(money.moneyFlags({}, {},'',{})).toEqual([]);
  expect(money.moneyFlags(bestMoneyAnswers(),bestSorts(),'all',bestGpaAnswers())).not.toContain('borrow-smart');
  const noFafsa={...bestMoneyAnswers(),[money.SCENARIOS.find(s=>s.group==='fafsa')!.id]:'pay'};
  expect(money.moneyFlags(noFafsa,bestSorts(),'need',bestGpaAnswers())).not.toContain('fafsa-smart');
 });
});

describe('both acts: exported shape and separability',()=>{
 it('export render-able activity objects with the expected ids',()=>{
  expect(apps.applicationsAct.id).toBe('applications');
  expect(money.moneyAct.id).toBe('money');
  expect(typeof apps.applicationsAct.render).toBe('function');
  expect(typeof money.moneyAct.render).toBe('function');
 });
 it('best-possible scores reach the 60 pass mark',()=>{
  expect(apps.scoreApplicationRound(bestAppAnswers(),['teacher','counselor'])).toBeGreaterThanOrEqual(60);
  expect(money.scoreMoneyRound(bestMoneyAnswers(),bestSorts(),'need',bestGpaAnswers())).toBeGreaterThanOrEqual(60);
 });
});
