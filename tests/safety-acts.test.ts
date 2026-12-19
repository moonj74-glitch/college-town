import {describe,it,expect} from 'vitest';
import * as safety from '../src/acts/safety';
import * as sh from '../src/acts/sexual-health';

const bestAnswers=()=>Object.fromEntries(safety.SCENARIOS.map(s=>[s.id,s.choices.find(c=>c.points===safety.bestPoints(s))!.id]));
const allCorrect=()=>Object.fromEntries(sh.QUIZ.map(q=>[q.id,q.correct]));

describe('safety act: scenario content',()=>{
 it('covers both groups, with exactly one best choice and at least one unsafe choice per scenario',()=>{
  expect(new Set(safety.SCENARIOS.map(s=>s.group))).toEqual(new Set(['drink','bystander']));
  for(const s of safety.SCENARIOS){
   expect(safety.bestPoints(s)).toBe(10);
   expect(s.choices.filter(c=>c.points===safety.bestPoints(s))).toHaveLength(1);
   expect(s.choices.some(c=>c.points===0)).toBe(true);
   for(const c of s.choices)expect(c.say).toBeTruthy();
  }
 });
 it('teaches the four bystander Ds and real reporting contacts with example framing',()=>{
  expect((Object.keys(safety.BYSTANDER_MOVES) as safety.BystanderMove[]).sort()).toEqual(['delay','delegate','direct','distract']);
  for(const id of ['ra','security','titleix','counseling','emergency'] as safety.ContactId[])expect(safety.CONTACTS[id].name).toBeTruthy();
  expect(safety.CONTACTS.emergency.when).toMatch(/first/i);
 });
});

describe('safety act: pure rules',()=>{
 it('isSafetyStepCorrect marks only the best choice',()=>{
  for(const s of safety.SCENARIOS){
   const best=s.choices.find(c=>c.points===safety.bestPoints(s))!;
   expect(safety.isSafetyStepCorrect(s,best.id)).toBe(true);
   for(const c of s.choices)if(c.id!==best.id)expect(safety.isSafetyStepCorrect(s,c.id)).toBe(false);
   expect(safety.isSafetyStepCorrect(s,'nope')).toBe(false);
  }
 });
 it('scoreSafetyRound: best answers plus a valid path score 100; halves stand alone at 50',()=>{
  expect(safety.scoreSafetyRound(bestAnswers(),['friend','ra','titleix'])).toBe(100);
  expect(safety.scoreSafetyRound({},[])).toBe(0);
  expect(safety.scoreSafetyRound(bestAnswers(),[])).toBe(50); // no valid path: below the 60 pass mark
  expect(safety.scoreSafetyRound({},['security'])).toBe(50); // valid path, no scenarios
  expect(safety.scoreSafetyRound({[safety.SCENARIOS[0].id]:'hacked'},['security'])).toBe(50); // unknown answers score 0
 });
 it('partial answers scale the scenario half deterministically',()=>{
  const s=safety.SCENARIOS[0];
  const best=s.choices.find(c=>c.points===10)!.id,mid=s.choices.find(c=>c.points===5)!.id;
  const full=safety.scoreSafetyRound({[s.id]:best},['security']);
  const half=safety.scoreSafetyRound({[s.id]:mid},['security']);
  expect(full).toBeGreaterThan(half);
  expect(safety.scoreSafetyRound({[s.id]:best},['security'])).toBe(full); // deterministic
 });
 it('safetyFlags rewards drink smarts, bystander moves, escalation and a valid path',()=>{
  expect(safety.safetyFlags(bestAnswers(),['friend','ra','security'])).toEqual(['drink-smart','bystander','escalated','reported']);
  expect(safety.safetyFlags({},[])).toEqual([]);
  const noEsc={...bestAnswers(),'b-escalate':'drop'};
  expect(safety.safetyFlags(noEsc,['friend','ra','security'])).not.toContain('escalated');
  expect(safety.safetyFlags(bestAnswers(),['friend'])).not.toContain('reported');
 });
});

describe('safety act: reporting paths',()=>{
 it('accepts paths with a reporting contact and a planned escalation',()=>{
  expect(safety.validateReportingPath(['friend','ra','titleix']).ok).toBe(true);
  expect(safety.validateReportingPath(['ra','security']).ok).toBe(true);
  expect(safety.validateReportingPath(['security']).ok).toBe(true);
  expect(safety.validateReportingPath(['counseling','titleix']).ok).toBe(true);
 });
 it('rejects empty, unknown, duplicated, report-less and no-escalation paths',()=>{
  expect(safety.validateReportingPath([]).ok).toBe(false);
  expect(safety.validateReportingPath(['friend']).ok).toBe(false);
  expect(safety.validateReportingPath(['ra']).ok).toBe(false); // no escalation planned
  expect(safety.validateReportingPath(['counseling']).ok).toBe(false);
  expect(safety.validateReportingPath(['ra','ra','security']).ok).toBe(false);
  expect(safety.validateReportingPath(['dean','security']).ok).toBe(false);
  const problems=safety.validateReportingPath(['ra']).problems.join(' ');
  expect(problems).toMatch(/escalation/i);
 });
 it('immediate danger puts emergency services first',()=>{
  expect(safety.validateReportingPath(['emergency'],true).ok).toBe(true);
  expect(safety.validateReportingPath(['emergency','ra'],true).ok).toBe(true);
  expect(safety.validateReportingPath(['ra','emergency'],true).ok).toBe(false);
  expect(safety.validateReportingPath(['friend','ra'],true).ok).toBe(false);
 });
});

describe('sexual-health act: content and pure rules',()=>{
 it('lessons cover the required topics and stay metaphor-based',()=>{
  const ids=sh.LESSONS.map(l=>l.id);
  for(const id of ['anatomy','sperm-egg','consent','protection','help'])expect(ids).toContain(id);
  expect(sh.LESSONS.find(l=>l.id==='anatomy')!.text).toMatch(/banana/i);
  for(const l of sh.LESSONS)expect(l.text.length).toBeGreaterThan(40);
 });
 it('every quiz question has exactly one correct option that exists, with an explanation',()=>{
  for(const q of sh.QUIZ){
   expect(q.options.filter(o=>o.id===q.correct)).toHaveLength(1);
   expect(q.why).toBeTruthy();
  }
 });
 it('sexualHealthQuizScore counts correct answers out of 100',()=>{
  expect(sh.sexualHealthQuizScore(allCorrect())).toBe(100);
  expect(sh.sexualHealthQuizScore({})).toBe(0);
  const one=allCorrect();delete one[sh.QUIZ[0].id];
  expect(sh.sexualHealthQuizScore(one)).toBe(Math.round((sh.QUIZ.length-1)/sh.QUIZ.length*100));
  expect(sh.sexualHealthQuizScore({...allCorrect(),[sh.QUIZ[0].id]:'wrong'})).toBe(Math.round((sh.QUIZ.length-1)/sh.QUIZ.length*100));
 });
 it('isQuizCorrect and sexualHealthFlags work',()=>{
  const q=sh.QUIZ.find(x=>x.id==='consent')!;
  expect(sh.isQuizCorrect(q,q.correct)).toBe(true);
  expect(sh.isQuizCorrect(q,'silence')).toBe(false);
  expect(sh.sexualHealthFlags(allCorrect())).toEqual(['consent','health-info','quiz-passed']);
  expect(sh.sexualHealthFlags({})).toEqual([]);
  const noConsent={...allCorrect(),consent:'silence'};
  expect(sh.sexualHealthFlags(noConsent)).not.toContain('consent');
 });
});

describe('both acts: exported shape and separability',()=>{
 it('export render-able activity objects with the expected ids',()=>{
  expect(safety.safetyAct.id).toBe('safety');
  expect(sh.sexualHealthAct.id).toBe('sexual-health');
  expect(typeof safety.safetyAct.render).toBe('function');
  expect(typeof sh.sexualHealthAct.render).toBe('function');
 });
 it('scores stay within 0–100 and the pass mark is reachable',()=>{
  expect(safety.scoreSafetyRound(bestAnswers(),['friend','ra','security'])).toBeGreaterThanOrEqual(60);
  expect(sh.sexualHealthQuizScore(allCorrect())).toBeGreaterThanOrEqual(60);
  for(const bad of [{}, {'x':'y'}]){
   expect(safety.scoreSafetyRound(bad,[])).toBeGreaterThanOrEqual(0);
   expect(safety.scoreSafetyRound(bad,[])).toBeLessThanOrEqual(100);
  }
 });
});
