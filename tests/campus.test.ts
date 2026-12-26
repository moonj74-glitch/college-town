import {describe,it,expect} from 'vitest';
import {fresh,validate,finishAct,finishHand,flagAct,earned,toggleDisplay,paint,place,actsDone,type Save} from '../src/state';
import {ACT_IDS,ACTS,DECOR} from '../src/content';
import * as apt from '../src/acts/apartment';
import * as aid from '../src/acts/aid';
import * as kit from '../src/acts/kitchen';
import * as well from '../src/acts/wellness';
import * as couns from '../src/acts/counselor';
import * as tm from '../src/acts/timemachine';
import * as eco from '../src/acts/ecology';
import * as odd from '../src/acts/oddities';
import * as pop from '../src/acts/popups';
import {GOALS,cornerScore,clearPath,THEO_ON,theoOnShelf} from '../src/acts/corner';
import {FINDABLE_IDS,KEEP_IDS} from '../src/content';

describe('v0.14: Theo notices the keepsake by the door',()=>{
 it('has a line for every keepsake, about the first one on display, and none for an empty shelf',()=>{
  expect(Object.keys(THEO_ON).sort()).toEqual([...FINDABLE_IDS,...KEEP_IDS].sort());
  const s=fresh();expect(theoOnShelf(s)).toBe('');
  expect(theoOnShelf({...s,corner:{...s.corner,display:['kazoo','quad-rubber-duck']}})).toBe(THEO_ON.kazoo);});
});

describe('save schema v5: Campus Life progress',()=>{
 it('a fresh visit has all ten activities untried and the original room',()=>{const s=fresh();expect(Object.keys(s.acts)).toEqual([...ACT_IDS]);expect(actsDone(s)).toBe(0);expect(s.corner).toEqual({wall:0,display:[]});});
 it('version 4 saves gain empty progress; version 4 data with campus decorations is rejected',()=>{const {acts:_a,corner:_c,keeps:_kp,hands:_h,zine:_z,cafe:_cf,case4:_c4,...v4}={...fresh(),schemaVersion:4} as Record<string,unknown>;const s=validate(v4);expect(s.schemaVersion).toBe(8);expect(s.acts.kitchen.plays).toBe(0);
  const bad={...v4,room:{placed:[{id:'globe',cell:0,rot:0}],printHung:false}};expect(()=>validate(bad)).toThrow();});
 it('finishing keeps the best score, counts plays, passes at 60 and only accepts known milestones',()=>{let s=fresh();s=finishAct(s,'kitchen',40,60,['r-omelet','nonsense']);expect(s.acts.kitchen).toEqual({plays:1,best:40,done:false,flags:['r-omelet']});
  s=finishAct(s,'kitchen',85);s=finishAct(s,'kitchen',50);expect(s.acts.kitchen).toMatchObject({plays:3,best:85,done:true});expect(validate(s)).toEqual(s);});
 it('rejects broken progress: unknown activity, impossible scores, done without playing, marks that are not marks',()=>{const s=fresh();
  for(const bad of [{...s,acts:{...s.acts,extra:{plays:0,best:0,done:false,flags:[]}}},{...s,acts:{...s.acts,aid:{plays:1,best:140,done:true,flags:[]}}},{...s,acts:{...s.acts,aid:{plays:0,best:0,done:true,flags:[]}}},{...s,acts:{...s.acts,aid:{plays:1,best:10,done:false,flags:['not a mark!']}}},{...s,acts:{...s.acts,aid:{plays:1,best:10,done:false,flags:['twice','twice']}}},{...s,acts:{...s.acts,aid:{plays:1,best:10,done:false,flags:Array.from({length:65},(_,i)=>'m'+i)}}},{...s,acts:{...s.acts,aid:{plays:1,best:10,done:false,flags:[7 as unknown as string]}}},{...s,corner:{wall:9,display:[]}},{...s,corner:{wall:0,display:['kazoo']}}])expect(()=>validate(bad)).toThrow();});
 it('keeps a mark from a newer version, in activities and try-outs, and goes on playing without losing it (v0.20.1)',()=>{const s=fresh(),newer={...s,acts:{...s.acts,aid:{plays:2,best:70,done:true,flags:['from-later']}},hands:{...s.hands,'career-radiology':{plays:0,best:0,done:false,flags:['spec-later']}}};
  const back=validate(JSON.parse(JSON.stringify(newer)));expect(back).toEqual(newer);const on=finishHand(finishAct(back,'aid',90),'career-radiology',80,['scans']);expect(on.acts.aid.flags).toEqual(['from-later']);expect(on.hands['career-radiology'].flags).toEqual(['spec-later','scans']);expect(validate(on)).toEqual(on);});
 it('earned decorations unlock only after their activity, and validation agrees',()=>{let s=fresh();expect(earned(s,'chess-set')).toBe(false);expect(place(s,'chess-set',3)).toBe(s);
  s=finishAct(s,'oddities',90,60,['solved']);s=place(s,'chess-set',3);expect(s.room.placed.some(p=>p.id==='chess-set')).toBe(true);expect(validate(s)).toEqual(s);
  for(const d of DECOR.filter(d=>d.unlock))expect(ACT_IDS).toContain(d.unlock);});
 it('display holds every keepsake you own, never one you don’t (v0.10: no three-item limit); paint stays in range',()=>{let s:Save={...fresh(),items:['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble']};
  for(const id of ['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble','party-hat'])s=toggleDisplay(s,id);expect(s.corner.display).toEqual(['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble']);s=toggleDisplay(s,'kazoo');expect(s.corner.display).toEqual(['ginkgo-leaf','chess-pawn','galaxy-marble']);expect(s.items).toHaveLength(4);
  expect(paint(s,9)).toBe(s);expect(paint(s,3).corner.wall).toBe(3);expect(validate(flagAct(s,'corner','paint','nope'))).toBeTruthy();});
});

describe('Campus Life rules',()=>{
 it('apartment: monthly bills add up, overdraft costs a fee, every fix works, score rewards savings',()=>{const u=apt.UNITS[1],p:apt.Plan={food:'cook',ride:'bus',save:100,insure:true};
  expect(apt.total(apt.monthlyCosts(u,p))).toBe(600+60+230+50+45+15+100);let l=apt.payMonth(apt.startLife(u),p);expect(l.cash).toBe(250+1650-1100);expect(l.fund).toBe(100);
  const poor=apt.overdraft({...l,cash:-50});expect(poor.cash).toBe(-85);expect(poor.overdrafts).toBe(1);for(const f of apt.FIXES)expect(f.run({...poor,fund:500}).cash).toBeGreaterThan(poor.cash);
  expect(apt.score({...l,fund:400,comfort:80})).toBeGreaterThan(apt.score({...l,fund:0,comfort:40,overdrafts:1}));
  const evs=apt.deal(3,l,p,[]);expect(evs).toHaveLength(3);expect(new Set(evs.map(e=>e.id)).size).toBe(3);expect(apt.deal(3,apt.startLife(apt.UNITS[0]),p,[]).some(e=>e.id==='dishes')).toBe(false);});
 it('aid: net price subtracts only free money; parent loans are not yours; payment formula',()=>{const [ct,ng,lcc]=aid.LETTERS;expect(aid.coa(ct)).toBe(31400);expect(aid.netPrice(ct)).toBe(31400-13700);expect(aid.ownLoans(ng)).toBe(5500);
  expect(aid.netPrice(lcc)).toBeLessThan(aid.netPrice(ng));expect(aid.monthlyPayment(10000,.065,10)).toBeCloseTo(113.55,1);expect(aid.monthlyPayment(12000,0,10)).toBe(100);
  const ok=(r:string,l:aid.Letter)=>aid.REASONS.find(x=>x.id===r)!.ok(l);expect(ok('net',lcc)).toBe(true);expect(ok('noparent',ng)).toBe(false);expect(ok('renew',ng)).toBe(false);expect(ok('bigaward',ct)).toBe(false);});
 it('kitchen: safe order passes, unsafe orders are explained, cooking reaches 165°F, scorch without stirring',()=>{const r=kit.RECIPES[0];expect(kit.orderProblems(r,['hands','rinse','veg','board','wash','cook'])).toEqual([]);
  expect(kit.orderProblems(r,['hands','rinse','board','veg','wash','cook']).join()).toMatch(/own board/);expect(kit.orderProblems(r,['rinse','hands','veg','board','wash','cook']).join()).toMatch(/clean hands/);
  let p:kit.Pan={minute:0,temp:70,scorch:0,sinceStir:0};for(let i=0;i<7;i++)p=kit.cookMinute(p,'medium',true);expect(p.temp).toBeGreaterThanOrEqual(165);expect(kit.doneness(r,p)).toBe('good');
  let q:kit.Pan={minute:0,temp:70,scorch:0,sinceStir:0};for(let i=0;i<5;i++)q=kit.cookMinute(q,'high',false);expect(kit.doneness(r,q)).toBe('burnt');
  expect(kit.plate(kit.SHELF.filter(i=>['chicken','rice','broccoli','pepper'].includes(i.id)))).toBe(100);});
 it('wellness: under 7 hours of sleep drains energy; support choices exist every week',()=>{const short=well.night(well.START,'late'),full=well.night(well.START,'early');expect(full.energy).toBeGreaterThan(short.energy);expect(short.stress).toBeGreaterThan(full.stress);
  expect(well.MOMENTS.flatMap(m=>m.choices).filter(c=>c.support).length).toBeGreaterThanOrEqual(2);expect(well.exam({...well.START,ready:90,energy:80,stress:20})).toBeGreaterThan(well.exam({...well.START,ready:60,energy:15,stress:90}));});
 it('counselor: every file has several good fits, and asking the key questions counts',()=>{for(const f of couns.FILES){expect(Object.values(f.fit).filter(v=>v>=2).length).toBeGreaterThanOrEqual(2);for(const k of f.key)expect(f.answers[k]).toBeTruthy();}
  const f=couns.FILES[0];expect(couns.rate(f,'apprentice',0,f.key).points).toBe(100);expect(couns.rate(f,'fouryear',1,[]).outcome).toBe('poor');});
 it('time machine: three objects per decade, fiction marked, every decade sourced, one anachronism per scene',()=>{for(const e of tm.ERAS){expect(tm.ARTIFACTS.filter(a=>a.era===e)).toHaveLength(3);expect(tm.DOCUMENTED[e].source).toBeTruthy();}
  expect(tm.ARTIFACTS.filter(a=>a.fiction).map(a=>a.id).sort()).toEqual(['hollisletter','poster','ticket']);for(const s of tm.SCENES)expect(s.items[s.odd]).toBeTruthy();});
 it('ecology: plots differ, sampling tallies, the supported claim matches the data, unmeasured claims never pass',()=>{const m=eco.makePlot('mowed',5),w=eco.makePlot('wild',5);const all=[...Array(25).keys()];
  expect(eco.richness(eco.tally(w,all))).toBeGreaterThan(eco.richness(eco.tally(m,all)));const d=eco.simulate('strip',42);expect(d).toHaveLength(3);
  const cl=eco.claims('strip','bees'),sum=d.reduce((a,x)=>a+x.treat.bees-x.control.bees,0);expect(cl.find(c=>c.id==='supported')!.ok('strip',d)).toBe(sum>0);expect(cl.find(c=>c.id==='unclear')!.ok('strip',d)).toBe(sum<=0);
  for(const id of ['proves','nocontrol','unmeasured'])expect(cl.find(c=>c.id===id)!.ok('strip',d)).toBe(false);});
 it('ecology outdoors (v0.15): every square sits on its lawn bed, clear of the tree and the field kit and apart from the others; no survey, no throw',()=>{
  for(const id of ['mowed','wild'] as const){const b=eco.BEDS[id],spots=[...Array(25).keys()].map(i=>eco.cellSpot(id,i));
   for(const s of spots){expect(Math.abs(s.x-b.x)).toBeLessThanOrEqual(b.w/2-.25);expect(Math.abs(s.z-b.z)).toBeLessThanOrEqual(b.d/2-.25);for(const [ax,az,r] of b.avoid)expect(Math.hypot(s.x-ax,s.z-az)).toBeGreaterThanOrEqual(r-1e-9);}
   for(let i=0;i<25;i++)for(let j=i+1;j<25;j++)expect(Math.hypot(spots[i].x-spots[j].x,spots[i].z-spots[j].z),`${id} ${i} ${j}`).toBeGreaterThan(.55);}
  eco.resetEcology();expect(eco.surveyLeft('wild')).toBe(0);expect(eco.throwFrame('wild')).toBeNull();expect(eco.samples()).toEqual([]);});
 it('oddities: only the slow-game hypothesis with two supporting clues passes',()=>{expect(odd.judge('game',['note','receipts']).ok).toBe(true);expect(odd.judge('game',['note','log']).ok).toBe(false);expect(odd.judge('prank',['board','note']).why).toMatch(/locked/);expect(odd.judge('game',['note']).ok).toBe(false);});
 it('pop-ups: the walkway, power, needs, trash placement and budget are all checked',()=>{const cells=Array(12).fill(null);const p:pop.Plan={event:'market',cells,vols:[]};expect(pop.problems(p).length).toBeGreaterThan(0);
  p.cells=['food',null,'booth',null,'trash',null,null,null,null,null,null,null];expect(pop.problems(p)).toEqual([]);p.cells[5]='booth';expect(pop.problems(p).join()).toMatch(/walkway/);p.cells[5]=null;p.cells[2]='stage';expect(pop.problems(p).join()).toMatch(/power/);
  expect(pop.forecast({event:'market',cells:['food',null,'booth','info','trash',null,null,null,null,null,null,null],vols:['theo']}).people).toBeGreaterThan(pop.forecast({event:'market',cells:['food',null,'booth',null,'trash',null,null,null,null,null,null,null],vols:[]}).people);});
 it('your corner: goals score 20 each; a blocked path is detected',()=>{let s:Save={...fresh(),items:['kazoo','ginkgo-leaf','chess-pawn']};expect(cornerScore(s)).toBe(GOALS.filter(g=>g.met(s)).length*20);
  s={...s,room:{...s.room,placed:[...s.room.placed,{id:'books',cell:5,rot:0},{id:'side-table',cell:7,rot:0},{id:'beanbag',cell:8,rot:0}]}};expect(clearPath(s)).toBe(false);
  for(const id of ACT_IDS)expect(ACTS[id].flags.length).toBeGreaterThan(0);});
});
