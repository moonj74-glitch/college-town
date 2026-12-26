// v0.20: the career specialties. The rules, the lists and the flags they save.
import {describe,it,expect} from 'vitest';
import {SPECIALTIES,isCareerHand,orderOk,scoreSpecialty,scoreTask,specFlag,specsDone,taskLesson,type Answer,type CareerHand,type Task} from '../src/acts/specialties';
import {HANDS,HAND_IDS} from '../src/content';
import {flagHand,fresh,validate} from '../src/state';
const careers=Object.keys(SPECIALTIES) as CareerHand[],all=careers.flatMap(c=>SPECIALTIES[c].map(s=>({c,s}))),tasks=all.flatMap(x=>x.s.tasks);
const best=(t:Task):Answer=>t.kind==='choice'?t.choices.reduce((a,b)=>b.points>a.points?b:a).id:t.kind==='read'?t.odd:t.kind==='order'?t.steps.map(s=>s.id):t.items.filter(i=>i.ok).map(i=>i.id);
describe('career specialties',()=>{
 it('gives all four professions three each, with three tasks of at least two kinds',()=>{expect(careers).toEqual(['career-radiology','career-mechanic','career-coding','career-chef']);expect(all).toHaveLength(12);
  for(const {s} of all){expect(s.tasks).toHaveLength(3);expect(new Set(s.tasks.map(t=>t.kind)).size,s.id).toBeGreaterThan(1);expect(s.work.length).toBeGreaterThan(40);expect(s.path.length).toBeGreaterThan(40);}});
 it('has a saved mark for each, and no two share a name',()=>{for(const c of careers)expect(HANDS[c].flags.filter(f=>f.startsWith('spec-'))).toEqual(SPECIALTIES[c].map(s=>specFlag(s.id)));
  expect(new Set(all.map(x=>x.s.id)).size).toBe(12);expect(new Set(tasks.map(t=>t.id)).size).toBe(36);expect(HAND_IDS.filter(isCareerHand)).toEqual(careers);});
 it('scores the best answers 100 and an empty or wrong one low',()=>{for(const {s} of all){const right=Object.fromEntries(s.tasks.map(t=>[t.id,best(t)]));expect(scoreSpecialty(s,right),s.id).toBe(100);expect(scoreSpecialty(s,{}),s.id).toBe(0);}
  for(const t of tasks){expect(scoreTask(t,t.kind==='choice'||t.kind==='read'?'nonsense':[])).toBe(0);if(t.kind==='pick')expect(scoreTask(t,t.items.map(i=>i.id)),'tapping everything').toBeLessThan(60);}});
 it('has one best answer to each question, one reading that is off, and steps that only depend on earlier ones',()=>{for(const t of tasks){
  if(t.kind==='choice'){const top=Math.max(...t.choices.map(c=>c.points));expect(t.choices.filter(c=>c.points===top)).toHaveLength(1);for(const c of t.choices)expect(c.say.length).toBeGreaterThan(10);}
  if(t.kind==='read')expect(t.rows.filter(r=>r.id===t.odd)).toHaveLength(1);
  if(t.kind==='order')t.steps.forEach((s,i)=>s.after.forEach(a=>{const at=t.steps.findIndex(x=>x.id===a);expect(at).toBeGreaterThanOrEqual(0);expect(at).toBeLessThan(i);}));
  if(t.kind==='pick'){expect(t.items.some(i=>i.ok)).toBe(true);expect(t.items.some(i=>!i.ok)).toBe(true);}}});
 it('accepts any workable order, not only the written one, and refuses the reverse',()=>{const t=SPECIALTIES['career-coding'].flatMap(s=>s.tasks).find(t=>t.id==='laptop')!;if(t.kind!=='order')throw Error();
  expect(orderOk(t,['cut','logs','keys','tell','next'])).toBe(true);expect(orderOk(t,['keys','cut','logs','tell','next'])).toBe(false);
  for(const x of tasks)if(x.kind==='order'){expect(orderOk(x,x.steps.map(s=>s.id).reverse())).toBe(false);expect(orderOk(x,x.steps.map(s=>s.id).slice(1))).toBe(false);expect(orderOk(x,x.steps.map(()=>x.steps[0].id))).toBe(false);}});
 it('explains every answer, and a miss names what would have been right',()=>{for(const t of tasks){const ok=taskLesson(t,best(t));expect(ok.verdict,t.id).toBe('right');expect(ok.text.length).toBeGreaterThan(20);expect(ok.answer).toBeUndefined();
  const miss=taskLesson(t,t.kind==='choice'?t.choices.at(-1)!.id:t.kind==='read'?t.rows.find(r=>r.id!==t.odd)!.id:t.kind==='order'?best(t).slice().reverse() as string[]:[]);expect(miss.verdict,t.id).not.toBe('right');expect(miss.answer||miss.lines?.length,t.id).toBeTruthy();}});
 it('does the sums it teaches: the rolls, the paychecks, the photo, the pads and the readings',()=>{expect(30/12*500).toBe(1250);const pay=[50,50,50,50,250];expect(pay.reduce((a,b)=>a+b)/5).toBe(90);expect([...pay].sort((a,b)=>a-b)[2]).toBe(50);expect(6200/(40+90+180)).toBe(20);
  const v=(id:string)=>{const t=tasks.find(t=>t.id===id)!;if(t.kind!=='read')throw Error();return t.rows.map(r=>({odd:r.id===t.odd,n:parseFloat(r.value),label:r.label}));};
  for(const r of v('pads'))expect(r.n<3).toBe(r.odd);for(const r of v('log'))expect(r.label.includes('fridge')?r.n>5:r.n<60,r.label).toBe(r.odd);for(const r of v('volts'))if(r.label.includes('running'))expect(r.n<13.5).toBe(r.odd);});
 it('keeps a finished specialty in the save, without counting as a play of the try-out or changing its best',()=>{let s=fresh();for(const {c,s:x} of all)s=flagHand(s,c,specFlag(x.id));for(const c of careers){expect(specsDone(c,s.hands[c].flags)).toBe(3);expect(s.hands[c]).toMatchObject({plays:0,best:0,done:false});}
  expect(validate(JSON.parse(JSON.stringify(s))).hands).toEqual(s.hands);expect(flagHand(s,'career-chef','spec-brakes')).toBe(s);expect(s.keeps).toEqual([]);});
});
