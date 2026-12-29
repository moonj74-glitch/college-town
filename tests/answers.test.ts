import 'fake-indexeddb/auto';
import {describe,expect,it} from 'vitest';
import {choiceLesson,mixed,mixedSteps,quizLesson,rng} from '../src/acts/host';
import {IndexedStore,Progress,collect} from '../src/state';
import {MAP_QUIZ,OFFICE_SCENARIOS} from '../src/acts/campus-skills';
import {CAUSES} from '../src/acts/careers';
import fs from 'node:fs';
const ids=(l:{id:string}[])=>l.map(x=>x.id).join();
describe('the order answers are shown in',()=>{
 it('is mixed for each round, and the right answer is not always first',()=>{const Q=MAP_QUIZ[0],r=rng(7),first=[0,0,0];
  for(let i=0;i<600;i++){const o=mixed({},Q.id,Q.options,r);expect(o).toHaveLength(3);expect(new Set(o).size).toBe(3);first[o.findIndex(x=>x.id===Q.correct)]++;}
  for(const n of first)expect(n).toBeGreaterThan(130);});
 it('stays put while the round lasts',()=>{const G={},Q=MAP_QUIZ[0],a=ids(mixed(G,Q.id,Q.options));for(let i=0;i<30;i++)expect(ids(mixed(G,Q.id,Q.options))).toBe(a);});
 it('never hands over steps already in order',()=>{const r=rng(3);for(const c of CAUSES)for(let i=0;i<200;i++){const G={},o=mixedSteps(G,c.id,c.fix,r);expect(ids(o)).not.toBe(ids(c.fix));expect([...o].map(x=>x.id).sort()).toEqual(c.fix.map(x=>x.id).sort());expect(ids(mixedSteps(G,c.id,c.fix,r))).toBe(ids(o));}});
 it('is used wherever an activity lists answers from the files',()=>{for(const f of ['applications','campus-skills','careers','college-history','drinking-law','money','safety','sexual-health','test-prep']){const src=fs.readFileSync(`src/acts/${f}.ts`,'utf8');
  expect(src,f).not.toMatch(/\$\{\w+\.(options|choices|fixes)\.map\(\w+=>`<button/);expect(src,f).toMatch(/showLesson\(h,head,G\)/);}});
});
describe('what an answer taught',()=>{
 it('names the right answer after a miss, and only then',()=>{const Q=MAP_QUIZ[0],wrong=Q.options.find(o=>o.id!==Q.correct)!;
  expect(quizLesson(Q,Q.correct)).toMatchObject({verdict:'right',answer:undefined,text:Q.why});
  const l=quizLesson(Q,wrong.id);expect(l.verdict).toBe('wrong');expect(l.chose).toBe(wrong.label);expect(l.answer).toContain(Q.options.find(o=>o.id===Q.correct)!.label);});
 it('says when a choice was partly right',()=>{const s=OFFICE_SCENARIOS[0];expect(choiceLesson(s,'specific').verdict).toBe('right');expect(choiceLesson(s,'grade').verdict).toBe('partly');expect(choiceLesson(s,'nothing').verdict).toBe('wrong');expect(choiceLesson(s,'grade').answer).toContain(s.choices[0].label);});
});
describe('what players read',()=>{
 it('no working note about drafts is shown to players',()=>{for(const f of fs.readdirSync('src/acts'))for(const l of fs.readFileSync('src/acts/'+f,'utf8').split('\n'))if(!l.trim().startsWith('//'))expect(l,f).not.toMatch(/is DRAFT|audio review/i);});
});
describe('a dropped save connection',()=>{
 it('is opened again, so later saves still work',async()=>{const store=new IndexedStore('ct-dropped'),p=new Progress(store);await p.init();p.update(s=>collect(s));await p.save();expect(p.status).toBe('Saved');
  // What a phone does to a page in the background.
  (await (store as unknown as {connection:Promise<IDBDatabase>}).connection).close();
  p.update(s=>({...s,settings:{...s.settings,volume:33}}));await p.save();expect(p.error).toBe('');expect(p.status).toBe('Saved');
  expect((await new IndexedStore('ct-dropped').read() as {settings:{volume:number}}).settings.volume).toBe(33);});
 it('sends each save off at once, so a page being closed does not wait for a reply',async()=>{const real=IDBTransaction.prototype.commit;let sent=0;IDBTransaction.prototype.commit=function(){sent++;return real.call(this);};
  try{const store=new IndexedStore('ct-leaving'),p=new Progress(store);await p.init();p.update(s=>({...s,settings:{...s.settings,volume:20}}));await p.save();expect(sent).toBe(1);
   expect((await store.read() as {settings:{volume:number}}).settings.volume).toBe(20);}finally{IDBTransaction.prototype.commit=real;}});
});
