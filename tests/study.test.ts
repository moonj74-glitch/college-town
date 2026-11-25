// v0.16 Study Hall: practice questions on what the town already taught; misses come back once; nothing saved.
import { describe, it, expect } from 'vitest';
import { QUESTIONS, newRound, answer, next } from '../src/acts/study';
import { ACTS, LEVEL_OF } from '../src/content';
import { MORE_ACTS } from '../src/acts';

describe('Study Hall', () => {
 it('has well-formed questions that point somewhere real in town', () => {
  expect(new Set(QUESTIONS.map(q=>q.id)).size).toBe(QUESTIONS.length);
  for(const q of QUESTIONS){expect(new Set(q.choices).size).toBe(3);expect(q.where.area in LEVEL_OF).toBe(true);expect(q.where.area).not.toBe('party');expect(q.why.length).toBeGreaterThan(10);}
  expect(Object.keys(ACTS)).not.toContain('study');expect(Object.keys(MORE_ACTS)).toEqual(['study','timetable','latelog','draft']);
 });
 it('asks five, brings a first miss back once at the end, and counts first and second tries', () => {
  let R=newRound(7);expect(R.queue.length).toBe(5);expect(new Set(R.queue).size).toBe(5);
  for(const id of R.queue)expect([...R.order[id]].sort()).toEqual([0,1,2]);
  const missed=R.queue[0];R=answer(R,1);expect(R.last).toMatchObject({id:missed,ok:false,again:false});expect(R.queue.at(-1)).toBe(missed);
  expect(answer(R,0)).toBe(R);// no second answer before "Next"
  R=next(R);for(let i=0;i<4;i++)R=next(answer(R,0));
  expect(R.queue).toEqual([missed]);R=answer(R,2);expect(R.last).toMatchObject({again:true,ok:false});R=next(R);
  expect(R.queue).toEqual([]);expect(R.first).toBe(4);expect(R.second).toBe(0);
  let S=newRound(7);const m=S.queue[0];S=next(answer(S,2));for(let i=0;i<4;i++)S=next(answer(S,0));S=next(answer(S,0));expect(S.first).toBe(4);expect(S.second).toBe(1);expect(S.missed).toEqual([m]);
 });
 it('prefers questions not asked recently, so a few rounds cover the list', () => {
  const a=newRound(3),b=newRound(4,a.queue),c=newRound(5,[...a.queue,...b.queue]);
  expect(b.queue.some(id=>a.queue.includes(id))).toBe(false);expect(c.queue.some(id=>a.queue.includes(id)||b.queue.includes(id))).toBe(false);
 });
});
