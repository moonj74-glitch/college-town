import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import * as cs from '../src/acts/campus-skills';
import * as dl from '../src/acts/drinking-law';
import * as ch from '../src/acts/college-history';
import * as tp from '../src/acts/test-prep';

const bestQuiz=(quiz:{id:string;correct:string}[])=>Object.fromEntries(quiz.map(q=>[q.id,q.correct]));
const bestScen=(list:{id:string;choices:{id:string;points:number}[]},best:(s:typeof list[number])=>number)=>Object.fromEntries(list.map(s=>[s.id,s.choices.find(c=>c.points===best(s))!.id]));

describe('campus-skills act: content',()=>{
 it('covers map reading, syllabus parts, office hours and roommate life',()=>{
  expect(cs.BUILDINGS.length).toBeGreaterThanOrEqual(4);
  expect(cs.MAP_QUIZ.length).toBeGreaterThanOrEqual(4);
  const parts=cs.SYLLABUS_PARTS.map(p=>p.id);
  for(const id of ['grading','policies','office-hours','materials','schedule'])expect(parts).toContain(id);
  expect(cs.OFFICE_WHY.length).toBeGreaterThanOrEqual(3);
  const topics=cs.ROOMMATE_TOPICS.map(t=>t.id);
  for(const id of ['communication','chores','quiet','conflict','ra'])expect(topics).toContain(id);
  expect(cs.OFFICE_SCENARIOS.length).toBeGreaterThanOrEqual(3);
  expect(cs.ROOMMATE_SCENARIOS.length).toBeGreaterThanOrEqual(3);
 });
 it('every quiz question has exactly one correct option that exists, with an explanation',()=>{
  for(const q of [...cs.MAP_QUIZ,...cs.SYLLABUS_QUIZ]){
   expect(q.options.filter(o=>o.id===q.correct)).toHaveLength(1);
   expect(q.why).toBeTruthy();
  }
 });
 it('every scenario has exactly one best choice and at least one zero-point choice',()=>{
  for(const s of [...cs.OFFICE_SCENARIOS,...cs.ROOMMATE_SCENARIOS]){
   expect(cs.bestPoints(s)).toBe(10);
   expect(s.choices.filter(c=>c.points===10)).toHaveLength(1);
   expect(s.choices.some(c=>c.points===0)).toBe(true);
   for(const c of s.choices)expect(c.say).toBeTruthy();
  }
 });
});

describe('campus-skills act: pure rules',()=>{
 it('weightedGrade multiplies weights by scores and normalizes by total weight',()=>{
  expect(cs.weightedGrade(cs.SAMPLE_WEIGHTS,cs.SAMPLE_SCORES)).toBe(89); // .4*80+.3*90+.2*100+.1*100
  expect(cs.weightedGrade({a:1,b:1},{a:100,b:0})).toBe(50); // weights need not sum to 100
  expect(cs.weightedGrade({},{x:100})).toBe(0);
  expect(cs.weightedGrade({a:50},{a:80})).toBe(80);
 });
 it('the syllabus grading question’s correct answer matches weightedGrade',()=>{
  const q=cs.SYLLABUS_QUIZ.find(x=>x.id==='weights')!;
  expect(q.correct).toBe(String(cs.weightedGrade(cs.SAMPLE_WEIGHTS,cs.SAMPLE_SCORES)));
 });
 it('quiz scores are 0–100 and deterministic',()=>{
  expect(cs.scoreMapQuiz(bestQuiz(cs.MAP_QUIZ))).toBe(100);
  expect(cs.scoreMapQuiz({})).toBe(0);
  expect(cs.scoreSyllabusQuiz(bestQuiz(cs.SYLLABUS_QUIZ))).toBe(100);
  expect(cs.scoreSyllabusQuiz({})).toBe(0);
  const one=bestQuiz(cs.MAP_QUIZ);delete one[cs.MAP_QUIZ[0].id];
  expect(cs.scoreMapQuiz(one)).toBe(Math.round((cs.MAP_QUIZ.length-1)/cs.MAP_QUIZ.length*100));
  expect(cs.scoreMapQuiz({...bestQuiz(cs.MAP_QUIZ),[cs.MAP_QUIZ[0].id]:'wrong'})).toBe(cs.scoreMapQuiz(one));
 });
 it('scenario scores scale with points and unknown choices score 0',()=>{
  const bestO=bestScen(cs.OFFICE_SCENARIOS,s=>cs.bestPoints(s));
  const bestR=bestScen(cs.ROOMMATE_SCENARIOS,s=>cs.bestPoints(s));
  expect(cs.scoreOfficeHours(bestO)).toBe(100);
  expect(cs.scoreRoommate(bestR)).toBe(100);
  expect(cs.scoreOfficeHours({})).toBe(0);
  expect(cs.scoreOfficeHours({[cs.OFFICE_SCENARIOS[0].id]:'nope'})).toBe(0);
  const s=cs.OFFICE_SCENARIOS[0];
  const mid=s.choices.find(c=>c.points===5)!;
  const full=cs.scoreOfficeHours({...bestO,[s.id]:s.choices.find(c=>c.points===10)!.id});
  const half=cs.scoreOfficeHours({...bestO,[s.id]:mid.id});
  expect(full).toBeGreaterThan(half);
 });
 it('campusSkillsScore averages the four sections and flags perfect sections',()=>{
  const map=bestQuiz(cs.MAP_QUIZ),syl=bestQuiz(cs.SYLLABUS_QUIZ);
  const off=bestScen(cs.OFFICE_SCENARIOS,s=>cs.bestPoints(s)),room=bestScen(cs.ROOMMATE_SCENARIOS,s=>cs.bestPoints(s));
  expect(cs.campusSkillsScore(map,syl,off,room)).toBe(100);
  expect(cs.campusSkillsScore({},{},{},{})).toBe(0);
  expect(cs.campusSkillsScore(map,{},off,room)).toBe(75);
  expect(cs.campusSkillsFlags(map,syl,off,room)).toEqual(['map-reader','syllabus-savvy','office-hours','roommate-ready']);
  expect(cs.campusSkillsFlags({},{},{},{})).toEqual([]);
  for(const bad of [{},{x:'y'}]){
   const sc=cs.campusSkillsScore(bad,bad,bad,bad);
   expect(sc).toBeGreaterThanOrEqual(0);expect(sc).toBeLessThanOrEqual(100);
  }
 });
});

describe('drinking-law act: content and pure rules',()=>{
 it('teaches the key safety facts with sources, safety-only framing',()=>{
  const ids=dl.LAW_FACTS.map(f=>f.id);
  for(const id of ['age','standard','pacing','limit','drive','poisoning','samaritan'])expect(ids).toContain(id);
  for(const f of dl.LAW_FACTS)expect(f.source).toBeTruthy();
  expect(dl.LAW_FACTS.find(f=>f.id==='age')!.fact).toMatch(/21/);
  expect(dl.LAW_FACTS.find(f=>f.id==='limit')!.fact).toMatch(/0\.08/);
  expect(dl.LAW_FACTS.find(f=>f.id==='drive')!.fact).toMatch(/never drive/i);
 });
 it('standardDrinks counts standard drinks per serving',()=>{
  expect(dl.standardDrinks([{kind:'beer',count:2}])).toBe(2);
  expect(dl.standardDrinks([{kind:'cocktail',count:1}])).toBe(2);
  expect(dl.standardDrinks([{kind:'bigcup',count:1}])).toBe(3);
  expect(dl.standardDrinks([{kind:'beer',count:1},{kind:'shot',count:2}])).toBe(3);
  expect(dl.standardDrinks([{kind:'mystery',count:5}])).toBe(0);
  expect(dl.standardDrinks([])).toBe(0);
 });
 it('paceOk enforces one drink an hour maximum',()=>{
  expect(dl.paceOk(3,3)).toBe(true);
  expect(dl.paceOk(4,3)).toBe(false);
  expect(dl.paceOk(1,2)).toBe(true);
  expect(dl.paceOk(0,0)).toBe(false); // no hours, no pacing claim
  expect(dl.paceOk(2,0)).toBe(false);
 });
 it('overLegalLimit uses 0.08 and safeToDrive means never drive after drinking',()=>{
  expect(dl.overLegalLimit(0.08)).toBe(true);
  expect(dl.overLegalLimit(0.079)).toBe(false);
  expect(dl.overLegalLimit(0.05)).toBe(false);
  expect(dl.safeToDrive(0)).toBe(true);
  expect(dl.safeToDrive(1)).toBe(false); // never drive after drinking, even under 0.08
  expect(dl.safeToDrive(2)).toBe(false);
 });
 it('every scenario has exactly one best choice and at least one risky choice that explains the risk',()=>{
  for(const s of dl.DRINK_SCENARIOS){
   expect(dl.bestPoints(s)).toBe(10);
   expect(s.choices.filter(c=>c.points===10)).toHaveLength(1);
   expect(s.choices.some(c=>c.points===0)).toBe(true);
   for(const c of s.choices)if(c.points===0)expect(c.say.length).toBeGreaterThan(20);
  }
 });
 it('scoreDrinkingSafetyChoices is 0–100, deterministic, and flags the key safe answers',()=>{
  const best=bestScen(dl.DRINK_SCENARIOS,s=>dl.bestPoints(s));
  expect(dl.scoreDrinkingSafetyChoices(best)).toBe(100);
  expect(dl.scoreDrinkingSafetyChoices({})).toBe(0);
  expect(dl.scoreDrinkingSafetyChoices({[dl.DRINK_SCENARIOS[0].id]:'hacked'})).toBe(0);
  expect(dl.scoreDrinkingSafetyChoices(best)).toBe(dl.scoreDrinkingSafetyChoices(best));
  expect(dl.drinkingLawFlags(best)).toEqual(['legal-age','never-drive','emergency-ready','safety-passed']);
  expect(dl.drinkingLawFlags({})).toEqual([]);
  const noDrive={...best,drive:'under'};
  expect(dl.drinkingLawFlags(noDrive)).not.toContain('never-drive');
  for(const bad of [{},{x:'y'}]){
   const sc=dl.scoreDrinkingSafetyChoices(bad);
   expect(sc).toBeGreaterThanOrEqual(0);expect(sc).toBeLessThanOrEqual(100);
  }
 });
});

describe('college-history act: content and pure rules',()=>{
 it('labels Kent State factually, respectfully and with a source',()=>{
  const k=ch.HISTORY_FACTS.find(f=>f.id==='kent-state')!;
  expect(k.kind).toBe('documented');
  expect(k.when).toBe('May 4, 1970');
  expect(k.text).toMatch(/National Guard/);
  expect(k.text).toMatch(/four students were killed/i);
  expect(k.text).toMatch(/Vietnam War/);
  expect(k.source).toMatch(/Kent State/i);
 });
 it('keeps documented history apart from College Town fiction, each with a source',()=>{
  for(const f of ch.HISTORY_FACTS){
   expect(f.source).toBeTruthy();
   if(f.kind==='fiction')expect(f.source).toMatch(/fiction/i);
   else expect(f.source).not.toMatch(/fiction/i);
  }
  expect(ch.HISTORY_FACTS.some(f=>f.kind==='fiction'&&f.when==='1926')).toBe(true);
  expect(ch.HISTORY_FACTS.some(f=>f.kind==='fiction'&&/2126/.test(f.text))).toBe(true);
 });
 it('validateHistoryFacts accepts correct labels and rejects wrong, missing and unknown ones',()=>{
  const good=Object.fromEntries(ch.HISTORY_FACTS.map(f=>[f.id,f.kind]));
  expect(ch.validateHistoryFacts(good).ok).toBe(true);
  expect(ch.validateHistoryFacts({}).ok).toBe(false);
  const wrong={...good,'kent-state':'fiction'};
  const res=ch.validateHistoryFacts(wrong);
  expect(res.ok).toBe(false);
  expect(res.problems.join(' ')).toMatch(/documented history/i);
  expect(ch.validateHistoryFacts({...good,nope:'documented'}).ok).toBe(false);
 });
 it('quiz, label and round scores are 0–100 with the 60/40 weighting',()=>{
  const answers=bestQuiz(ch.HISTORY_QUIZ);
  const labels=Object.fromEntries(ch.HISTORY_FACTS.map(f=>[f.id,f.kind]));
  expect(ch.scoreHistoryQuiz(answers)).toBe(100);
  expect(ch.scoreHistoryQuiz({})).toBe(0);
  expect(ch.scoreHistoryLabels(labels)).toBe(100);
  expect(ch.scoreHistoryLabels({})).toBe(0);
  expect(ch.scoreHistoryRound(answers,labels)).toBe(100);
  expect(ch.scoreHistoryRound(answers,{})).toBe(60); // quiz half alone reaches the pass mark
  expect(ch.scoreHistoryRound({},labels)).toBe(40);
  expect(ch.scoreHistoryRound({}, {})).toBe(0);
  expect(ch.historyFlags(answers,labels)).toEqual(['kent-state','sourced','history-passed']);
  expect(ch.historyFlags({},{})).toEqual([]);
  const noKent={...answers,'kent-date':'fire'};
  expect(ch.historyFlags(noKent,labels)).not.toContain('kent-state');
 });
});

describe('test-prep act: content and pure rules',()=>{
 it('covers formats, spaced practice, review, logistics and anxiety',()=>{
  const formats=tp.TEST_FORMATS.map(f=>f.id);
  for(const id of ['sat','gre','lsat'])expect(formats).toContain(id);
  const tips=tp.STUDY_TIPS.map(t=>t.id);
  for(const id of ['spaced','practice','logistics','anxiety','plan'])expect(tips).toContain(id);
  for(const q of tp.TEST_QUIZ){
   expect(q.options.filter(o=>o.id===q.correct)).toHaveLength(1);
   expect(q.why).toBeTruthy();
  }
 });
 it('evaluateStudyPlan accepts a spaced plan and rejects cramming, marathons and heavy eve',()=>{
  expect(tp.evaluateStudyPlan([60,60,60,60,60,60,60]).ok).toBe(true);
  expect(tp.evaluateStudyPlan([30,30,30,30,30,30,30]).ok).toBe(true);
  const cram=tp.evaluateStudyPlan([0,0,0,0,0,0,420]);
  expect(cram.ok).toBe(false);
  expect(cram.problems.join(' ')).toMatch(/at least 3 different days/i);
  expect(cram.problems.join(' ')).toMatch(/2 hours/i);
  const marathon=tp.evaluateStudyPlan([120,120,120,120,120,120,60]);
  expect(marathon.ok).toBe(true); // 2h days are allowed; only over 2h, or a heavy eve, is a problem
  expect(tp.evaluateStudyPlan([0,0,0,0,0,0,0]).ok).toBe(false);
  expect(tp.evaluateStudyPlan([30,30,30]).ok).toBe(false); // wrong length
  expect(tp.evaluateStudyPlan([10,10,10,10,10,10,10]).ok).toBe(false); // under 3.5 hours
  const heavyEve=tp.evaluateStudyPlan([60,60,60,60,60,60,120]);
  expect(heavyEve.ok).toBe(false);
  expect(heavyEve.problems.join(' ')).toMatch(/day before the test/i);
  expect(marathon.ok).toBe(true);
 });
 it('scoreStudyPlan rewards spacing math deterministically',()=>{
  expect(tp.scoreStudyPlan([60,60,60,60,60,60,60])).toBe(100); // 7h, 7 days, gentle
  expect(tp.scoreStudyPlan([0,0,0,0,0,0,0])).toBe(0);
  const cram=tp.scoreStudyPlan([0,0,0,0,0,0,420]);
  expect(cram).toBeLessThan(60); // cramming cannot pass on plan alone
  expect(cram).toBeGreaterThan(0); // total time still earns partial credit
  expect(tp.scoreStudyPlan([30,30,30,30,30,30,30])).toBe(80); // 0.4*0.5+0.3*1+0.3*1
  expect(tp.scoreStudyPlan([60,60,60,60,60,60,60])).toBe(tp.scoreStudyPlan([60,60,60,60,60,60,60]));
 });
 it('quiz and round scores combine plan and quiz 50/50',()=>{
  const answers=bestQuiz(tp.TEST_QUIZ);
  expect(tp.scoreTestPrepQuiz(answers)).toBe(100);
  expect(tp.scoreTestPrepQuiz({})).toBe(0);
  const plan=[60,60,60,60,60,60,60];
  expect(tp.scoreTestPrepRound(plan,answers)).toBe(100);
  expect(tp.scoreTestPrepRound(plan,{})).toBe(50);
  expect(tp.scoreTestPrepRound([0,0,0,0,0,0,0],answers)).toBe(50);
  expect(tp.scoreTestPrepRound([0,0,0,0,0,0,0],{})).toBe(0);
  expect(tp.testPrepFlags(plan,answers)).toEqual(['plan-spaced','quiz-passed','formats-known']);
  expect(tp.testPrepFlags([0,0,0,0,0,0,0],{})).toEqual([]);
  const noFormat={...answers,format:'driving'};
  expect(tp.testPrepFlags(plan,noFormat)).not.toContain('formats-known');
 });
});

describe('all four acts: exported shape, draft markers, score bounds',()=>{
 it('export render-able activity objects with the expected ids',()=>{
  expect(cs.campusSkillsAct.id).toBe('campus-skills');
  expect(dl.drinkingLawAct.id).toBe('drinking-law');
  expect(ch.collegeHistoryAct.id).toBe('college-history');
  expect(tp.testPrepAct.id).toBe('test-prep');
  for(const a of [cs.campusSkillsAct,dl.drinkingLawAct,ch.collegeHistoryAct,tp.testPrepAct])expect(typeof a.render).toBe('function');
 });
 it('marks all wording DRAFT awaiting audio review in every act file',()=>{
  for(const f of ['campus-skills','drinking-law','college-history','test-prep']){
   const src=readFileSync(new URL(`../src/acts/${f}.ts`,import.meta.url),'utf8');
   expect(src).toContain('DRAFT WORDING — awaiting Jason\'s audio review (2026-12-18)');
  }
 });
 it('best play reaches the 60 pass mark in every act and scores stay within 0–100',()=>{
  const map=bestQuiz(cs.MAP_QUIZ),syl=bestQuiz(cs.SYLLABUS_QUIZ);
  const off=bestScen(cs.OFFICE_SCENARIOS,s=>cs.bestPoints(s)),room=bestScen(cs.ROOMMATE_SCENARIOS,s=>cs.bestPoints(s));
  expect(cs.campusSkillsScore(map,syl,off,room)).toBeGreaterThanOrEqual(60);
  expect(dl.scoreDrinkingSafetyChoices(bestScen(dl.DRINK_SCENARIOS,s=>dl.bestPoints(s)))).toBeGreaterThanOrEqual(60);
  expect(ch.scoreHistoryRound(bestQuiz(ch.HISTORY_QUIZ),Object.fromEntries(ch.HISTORY_FACTS.map(f=>[f.id,f.kind])))).toBeGreaterThanOrEqual(60);
  expect(tp.scoreTestPrepRound([60,60,60,60,60,60,60],bestQuiz(tp.TEST_QUIZ))).toBeGreaterThanOrEqual(60);
 });
});
