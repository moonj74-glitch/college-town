// v0.11: the rules behind the living town. Voices, music and movement are planned as plain data,
// so they can be checked here without a browser or speakers.
import { describe, it, expect } from 'vitest';
import * as T from 'three';
import { plan, Speech, VOICES, type Blip } from '../src/voice';
import { arrange, STYLES, TUNE_OF, BEATS, type Tune } from '../src/music';
import { activity, wave, cheer, talking, stride, LIMITS, REST, BUSY, route, sight, clear, nearestClear, Walker, STUDENT, MALLARD, STAGE, type Pose, type Kind, type Space } from '../src/life';
import { AREAS, NPCS } from '../src/content';

const LINE='“Hey! I’m Theo: art club president, zine maker. Want a zine? They’re free.”';
describe('sound-voices',()=>{
 it('every neighbor who speaks has a voice, and no two are alike',()=>{for(const id of NPCS)expect(VOICES[id],id).toBeTruthy();
  const ids=Object.keys(VOICES);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=VOICES[ids[i]],b=VOICES[ids[j]];expect(Math.abs(Math.log2(a.base/b.base))>.15||a.wave!==b.wave,`${ids[i]} vs ${ids[j]}`).toBe(true);expect(a.rate!==b.rate||a.wave!==b.wave).toBe(true);}});
 it('a line always sounds the same, letters appear in order, and the whole line is timed',()=>{const a=plan(LINE,VOICES.theo),b=plan(LINE,VOICES.theo);expect(a).toEqual(b);
  expect(a.times).toHaveLength([...LINE].length+1);for(let i=1;i<a.times.length;i++)expect(a.times[i]).toBeGreaterThanOrEqual(a.times[i-1]);expect(a.total).toBeGreaterThan(1.5);expect(a.total).toBeLessThan(6);expect(a.blips.length).toBeGreaterThan(10);});
 it('pitches stay in a comfortable range and each voice keeps to its own',()=>{for(const [id,v] of Object.entries(VOICES)){const p=plan(LINE,v);for(const b of p.blips){expect(b.freq,id).toBeGreaterThanOrEqual(v.base*.8);expect(b.freq,id).toBeLessThanOrEqual(v.base*3.5);expect(b.dur).toBeGreaterThan(.05);expect(b.dur).toBeLessThan(.15);}}
  const mean=(id:string)=>{const b=plan(LINE,VOICES[id]).blips;return b.reduce((s,x)=>s+x.freq,0)/b.length;};expect(mean('gus')).toBeLessThan(mean('rosa'));expect(mean('rosa')).toBeLessThan(mean('sam'));});
 it('questions rise at the end and statements fall',()=>{const v=VOICES.ines,last=(t:string)=>plan(t,v).blips.at(-1)!;const q=last('“Is that really a goose?”'),s=last('“That is really a goose.”');expect(q.to).toBeGreaterThan(q.freq);expect(s.to).toBeLessThan(s.freq);expect(q.freq).toBeGreaterThan(s.freq);});
 it('pauses at punctuation; narration outside the quotation marks is silent and quicker',()=>{const v=VOICES.rosa,a=plan('“One. Two.”',v),b=plan('“One Two”',v);expect(a.total).toBeGreaterThan(b.total+.4);
  const n=plan('Rosa unfolds a map. “Here.”',v);const quoteAt=[...'Rosa unfolds a map. “Here.”'].indexOf('“');expect(n.blips.every(x=>x.t>=n.times[quoteAt])).toBe(true);expect(n.blips.length).toBeGreaterThan(0);expect(plan('No quotation marks here',v).blips.length).toBeGreaterThan(3);});
 it('speech shows letters over time, can be skipped, and reports when the voice is sounding',()=>{const s=new Speech(),played:Blip[]=[];s.start(LINE,VOICES.theo);expect(s.done).toBe(false);
  s.tick(.5,b=>played.push(b));const early=s.shown;expect(early).toBeGreaterThan(3);expect(early).toBeLessThan(s.length);expect(played.length).toBeGreaterThan(0);expect(s.speaking).toBe(true);
  s.tick(1.2,b=>played.push(b));expect(s.shown).toBeGreaterThan(early);const n=played.length;s.finish();expect(s.shown).toBe(s.length);expect(s.done).toBe(true);expect(s.speaking).toBe(false);s.tick(3,b=>played.push(b));expect(played.length).toBe(n);
  s.start(LINE,VOICES.theo);s.tick(99,()=>{});expect(s.done).toBe(true);expect(s.shown).toBe(s.length);});
});

describe('music',()=>{
 it('every place has a tune',()=>{for(const id of Object.keys(AREAS))expect(STYLES[TUNE_OF[id as keyof typeof TUNE_OF]],id).toBeTruthy();});
 it('each arrangement is 32 bars of in-range notes in order, with the melody on top',()=>{for(const tune of Object.keys(STYLES) as Tune[]){const a=arrange(tune);expect(a.beats).toBe(BEATS);expect(a.notes.length,tune).toBeGreaterThan(60);
  for(let i=0;i<a.notes.length;i++){const n=a.notes[i];expect(n.t).toBeGreaterThanOrEqual(0);expect(n.t).toBeLessThan(BEATS);expect(n.midi).toBeGreaterThanOrEqual(28);expect(n.midi).toBeLessThanOrEqual(100);expect(n.gain).toBeGreaterThan(0);expect(n.gain).toBeLessThan(.6);expect(n.dur).toBeGreaterThan(0);if(i)expect(n.t).toBeGreaterThanOrEqual(a.notes[i-1].t);}
  const lead=a.notes.filter(n=>n.inst===STYLES[tune].lead);expect(lead.length,tune).toBeGreaterThan(tune==='library'?40:90);}});
 it('the same theme is heard everywhere, moved to each place’s key',()=>{const first=(t:Tune)=>arrange(t).notes.filter(n=>n.inst===STYLES[t].lead).slice(0,4).map(n=>n.midi-STYLES[t].key-STYLES[t].octave);expect(first('quad')).toEqual(first('party'));expect(first('quad')).toEqual(first('hill'));
  expect(arrange('library').notes.length).toBeLessThan(arrange('hill').notes.length);expect(arrange('party').bpm).toBeGreaterThan(arrange('hill').bpm);});
});

const inLimits=(p:Pose)=>{for(const a of [p.l,p.r])for(const k of ['fwd','out','bend','twist'] as const){expect(a[k]).toBeGreaterThanOrEqual(LIMITS[k][0]);expect(a[k]).toBeLessThanOrEqual(LIMITS[k][1]);}};
describe('living figures',()=>{
 it('every activity keeps arms within natural limits, and busy ones actually move',()=>{for(const kind of ['idle','sketch','lamp','tinker','stir','sort','write','type','party','read','chat','sip'] as Kind[]){let moved=false;const p0=activity(kind,0,.3);
  for(let t=0;t<40;t+=.13){const p=activity(kind,t,.3);inLimits(p);if(JSON.stringify(p)!==JSON.stringify(p0))moved=true;}expect(moved,kind).toBe(true);}
  for(const k of Object.values(BUSY))expect(activity(k,1)).toBeTruthy();});
 it('a wave raises the right arm and comes back down; a cheer raises both; talking moves only while speaking',()=>{for(let k=0;k<=1;k+=.05){inLimits(wave(k,REST));inLimits(cheer(k,REST));}
  expect(wave(.5,REST).r.out).toBeGreaterThan(1.8);expect(wave(.5,REST).l).toEqual(REST.l);expect(wave(0,REST).r.out).toBeCloseTo(REST.r.out,5);expect(wave(1,REST).r.out).toBeCloseTo(REST.r.out,5);
  expect(cheer(.5,REST).l.fwd).toBeGreaterThan(2);expect(cheer(.5,REST).r.fwd).toBeGreaterThan(2);
  expect(talking(1,0)).toEqual(talking(7,0));expect(talking(1,1)).not.toEqual(talking(1.4,1));for(let t=0;t<20;t+=.2)inLimits(talking(t,1,.5));
  const s=stride(Math.PI/2);expect(s.leg).toBeCloseTo(.5);expect(s.pose.l.fwd).toBeLessThan(0);expect(s.pose.r.fwd).toBeGreaterThan(0);expect(stride(1,0).leg).toBe(0);});
});

// A 12 x 8 m yard with a wall across the middle and a gap at the east end, plus a round planter.
const yard:Space={bounds:[-6,6,-4,4],obstacles:[[-1.5,0,9,.4]],circles:[[4.2,2,.4]]};
describe('getting around',()=>{
 it('finds a way through the gap, never through the wall, and straightens it',()=>{const r=route(yard,[-4,-3],[-4,3])!;expect(r).toBeTruthy();expect(r.length).toBeLessThan(8);
  expect(Math.hypot(r[0][0]+4,r[0][1]+3)).toBeLessThan(.6);expect(Math.hypot(r.at(-1)![0]+4,r.at(-1)![1]-3)).toBeLessThan(.6);
  for(const [x,z] of r)expect(clear(yard,x,z)).toBe(true);for(let i=1;i<r.length;i++)expect(sight(yard,r[i-1],r[i])).toBe(true);expect(Math.max(...r.map(p=>p[0]))).toBeGreaterThan(3);});
 it('says so when there is no way',()=>{expect(route({bounds:[-6,6,-4,4],obstacles:[[0,0,12,.4]],circles:[]},[-4,-3],[-4,3])).toBeNull();expect(sight(yard,[-4,-3],[-4,3])).toBe(false);});
 const cam=(x:number,z:number)=>{const c=new T.PerspectiveCamera();c.position.set(x,1.65,z);return c;};
 const walker=(look=STUDENT)=>new Walker(new T.Group(),new T.Group(),undefined,[[-4,-3],[-4,3],[5,-3],[1,3]],2,look);
 it('a walker gets somewhere, stays out of obstacles, and stands still with reduced motion',()=>{const w=walker(),far=cam(50,50),start=[w.x,w.z];let travelled=0,px=w.x,pz=w.z;
  for(let i=0;i<60*40;i++){w.update(yard,far,1/60,i/60,false);travelled+=Math.hypot(w.x-px,w.z-pz);px=w.x;pz=w.z;expect(clear(yard,w.x,w.z,.29)).toBe(true);}
  expect(travelled).toBeGreaterThan(8);expect(travelled).toBeLessThan(40*STUDENT.speed+.5);
  const still=walker(),s0=[still.x,still.z];for(let i=0;i<600;i++)still.update(yard,far,1/60,i/60,true);expect([still.x,still.z]).toEqual(s0);void start;});
 it('stops and turns to you when you are close, steps aside when you crowd it, and the mallard quacks once in a while',()=>{const w=walker();w.wait=99;const x0=w.x,z0=w.z,near=cam(w.x+.9,w.z);
  for(let i=0;i<90;i++)w.update(yard,near,1/60,i/60,false);expect([w.x,w.z]).toEqual([x0,z0]);expect(Math.abs(Math.atan2(Math.sin(w.heading-Math.PI/2),Math.cos(w.heading-Math.PI/2)))).toBeLessThan(.2);expect(w.waveT).toBeGreaterThan(0);
  const crowd=cam(w.x+.3,w.z);for(let i=0;i<60;i++)w.update(yard,crowd,1/60,i/60,false);expect(w.x).toBeLessThan(x0-.2);expect(clear(yard,w.x,w.z,.29)).toBe(true);
  let quacks=0,met=0;STAGE.onQuack=()=>{quacks++;};STAGE.onMallard=()=>{met++;return true;};const d=walker(MALLARD),by=cam(d.x+1,d.z);for(let i=0;i<60*20;i++)d.update(yard,by,1/60,i/60,false);
  expect(quacks).toBeGreaterThanOrEqual(1);expect(quacks).toBeLessThan(4);expect(met).toBe(1); /* it greets you, then gets on with its day */STAGE.onQuack=()=>{};STAGE.onMallard=()=>true;});
 it('review fixes: no burst of voice sounds after a pause; a walker leaves a new obstacle, stops waiting after a while, and ignores the title camera',()=>{
  // A long gap (a hidden tab) must not play the backlog at once.
  const sp=new Speech(),played:Blip[]=[];sp.start(LINE,VOICES.theo);sp.tick(.3,b=>played.push(b));const n=played.length;sp.tick(3.2,b=>played.push(b));expect(played.length-n).toBeLessThanOrEqual(3);
  // An obstacle appears on top of a walker: it walks out and carries on.
  const w=walker();w.wait=99;const space:Space={bounds:yard.bounds,obstacles:[...yard.obstacles,[w.x,w.z,1.2,1.2]],circles:yard.circles},far=cam(50,50);expect(clear(space,w.x,w.z,.3)).toBe(false);expect(nearestClear(space,w.x,w.z)).toBeTruthy();
  for(let i=0;i<180;i++)w.update(space,far,1/60,i/60,false);expect(clear(space,w.x,w.z,.29)).toBe(true);
  // Someone standing next to a walker for a long time: it waits a few seconds, then gets on with its walk.
  const p=walker();p.wait=.1;let moved=0,px=p.x,pz=p.z;const beside=cam(p.x+1,p.z);for(let i=0;i<60*12;i++){beside.position.set(p.x+1,1.65,p.z);p.update(yard,beside,1/60,i/60,false);moved+=Math.hypot(p.x-px,p.z-pz);px=p.x;pz=p.z;}expect(moved).toBeGreaterThan(1.5);
  // While the title screen's camera drifts past, walkers carry on as if nobody were there.
  STAGE.present=false;const t=walker();t.wait=99;const on=cam(t.x+.3,t.z),x0=t.x;for(let i=0;i<60;i++)t.update(yard,on,1/60,i/60,false);expect(t.x).toBe(x0);expect(t.waveT).toBe(0);STAGE.present=true;
 });
});
