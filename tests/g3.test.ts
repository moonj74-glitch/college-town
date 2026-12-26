// G3 (v0.14-draft): unit tests for the four career try-outs' pure rule functions
// (src/acts/careers.ts). No DOM: every function under test is deterministic and pure.
import { describe, it, expect } from 'vitest';
import {
 // shared
 CAREER_FLAGS, CAREER_KEEPS, CAREER_FACTS,
 // radiology
 MODALITIES, modalityUsesRadiation, modalityAnswerOk, SCANS, detectFinding, scoreScanRead,
 ALARA, alaraPoints, bestAlara, isAlaraCorrect, scoreRadiologyRound, radiologyFlags,
 MASS_MIN, MASS_SIZE, FRACTURE_MAX, FRACTURE_LEN,
 // mechanic
 SYMPTOMS, CAUSES, TESTS, confirmingTest, MECH_CASES, diagnoseEngine, validateFixOrder,
 SHOP_SAFETY, scoreMechanicCase, scoreMechanicRound, mechanicFlags,
 // coding
 BUGS, isolateBug, chooseFix, runTests, scoreCodingRound, codingFlags,
 // chef
 TICKETS, BOARD_PLANS, crossContaminationOk, safeTemp, validateSequence, ticketMinutes, onTime,
 scoreKitchenTicket, scoreChefRound, chefFlags,
 radiologyAct, mechanicAct, codingAct, chefAct,
} from '../src/acts/careers';

const bestScanAnswers=()=>Object.fromEntries(SCANS.map(s=>[s.id,{finding:s.finding,cell:s.at}]));
const bestModAnswers=()=>Object.fromEntries(MODALITIES.map(m=>[m.id,m.usesRadiation?'yes':'no']));
const bestAlaraAnswers=()=>Object.fromEntries(ALARA.map(q=>[q.id,q.choices.find(c=>c.points===bestAlara(q))!.id]));

const bestMechAnswers=()=>Object.fromEntries(MECH_CASES.map(c=>{
 const cause=CAUSES.find(x=>x.id===c.cause)!;
 return [c.id,{cause:c.cause,test:cause.test,order:cause.fix.map(s=>s.id)}];
}));
const bestSafetyPicks=()=>SHOP_SAFETY.filter(a=>a.ok).map(a=>a.id);

const bestCodeAnswers=()=>Object.fromEntries(BUGS.map(b=>[b.id,{line:b.faultLine,fix:b.fixes.find(f=>f.ok)!.id}]));

const bestChefAnswers=()=>Object.fromEntries(TICKETS.map(t=>[t.id,{
 orders:Object.fromEntries(t.items.map(i=>[i.id,i.steps.map(s=>s.id)])),
 temps:Object.fromEntries(t.items.filter(i=>i.safeTempC!==undefined).map(i=>[i.id,i.safeTempC!])),
 plan:'separate',
}]));

describe('career try-outs: exported shape',()=>{
 it('exports four render-able hands-on acts with the expected ids',()=>{
  expect(radiologyAct.id).toBe('career-radiology');
  expect(mechanicAct.id).toBe('career-mechanic');
  expect(codingAct.id).toBe('career-coding');
  expect(chefAct.id).toBe('career-chef');
  for(const a of [radiologyAct,mechanicAct,codingAct,chefAct])expect(typeof a.render).toBe('function');
 });
 it('suggests keepsakes, flags and approximate career facts for all four professions',()=>{
  for(const k of ['radiology','mechanic','coding','chef'] as const){
   expect(CAREER_KEEPS[k].id).toBeTruthy();
   expect(CAREER_KEEPS[k].name).toBeTruthy();
   expect(CAREER_FLAGS[k].length).toBeGreaterThan(0);
   expect(CAREER_FACTS[k].reality).toBeTruthy();
   expect(CAREER_FACTS[k].entry).toBeTruthy();
   expect(CAREER_FACTS[k].pay).toMatch(/approximate/i);
  }
 });
});

describe('career-radiology: scan reading rules',()=>{
 it('detectFinding reproduces the authored finding and center of every synthetic scan',()=>{
  for(const s of SCANS)expect(detectFinding(s.grid)).toEqual({finding:s.finding,at:s.at});
 });
 it('detectFinding handles edge cases: empty grids, small clusters, short runs, horizontal lines',()=>{
  expect(detectFinding([])).toEqual({finding:'none',at:null});
  expect(detectFinding([[]])).toEqual({finding:'none',at:null});
  // two dense cells only: below MASS_SIZE, so not a mass
  const small=Array.from({length:8},()=>Array(8).fill(4));
  small[3][3]=9;small[3][4]=9;
  expect(detectFinding(small).finding).toBe('none');
  // three connected dense cells: a mass
  small[4][4]=9;
  expect(detectFinding(small).finding).toBe('mass');
  // a horizontal dark run of exactly FRACTURE_LEN
  const flat=Array.from({length:8},()=>Array(8).fill(5));
  for(let c=2;c<2+FRACTURE_LEN;c++)flat[6][c]=FRACTURE_MAX;
  const f=detectFinding(flat);
  expect(f.finding).toBe('fracture');
  expect(f.at![0]).toBe(6);
  // a run one cell short is not a fracture
  const short=Array.from({length:8},()=>Array(8).fill(5));
  for(let c=2;c<2+FRACTURE_LEN-1;c++)short[6][c]=FRACTURE_MAX;
  expect(detectFinding(short).finding).toBe('none');
  // dense threshold is respected
  const below=Array.from({length:8},()=>Array(8).fill(MASS_MIN-1));
  expect(detectFinding(below).finding).toBe('none');
 });
 it('scoreScanRead rewards the right finding and center, and normal scans reward no mark',()=>{
  for(const s of SCANS){
   expect(scoreScanRead(s,s.finding,s.at)).toBe(100);
   expect(scoreScanRead(s,'none',null)).toBe(s.finding==='none'?100:0);
  }
  const mass=SCANS.find(s=>s.finding==='mass')!;
  expect(scoreScanRead(mass,'mass',[mass.at![0]+1,mass.at![1]])).toBe(100); // within one cell
  expect(scoreScanRead(mass,'mass',[0,0])).toBe(60); // right finding, wrong center
  expect(scoreScanRead(mass,'fracture',mass.at)).toBe(40); // wrong finding, right center
  const normal=SCANS.find(s=>s.finding==='none')!;
  expect(scoreScanRead(normal,'none',[3,3])).toBe(60); // marked a normal scan
 });
 it('modalityAnswerOk knows which modalities use ionizing radiation',()=>{
  expect(modalityUsesRadiation('xray')).toBe(true);
  expect(modalityUsesRadiation('ct')).toBe(true);
  expect(modalityUsesRadiation('mri')).toBe(false);
  expect(modalityUsesRadiation('ultrasound')).toBe(false);
  expect(modalityAnswerOk('xray','yes')).toBe(true);
  expect(modalityAnswerOk('xray','no')).toBe(false);
  expect(modalityAnswerOk('mri','no')).toBe(true);
  expect(modalityAnswerOk('mri','yes')).toBe(false);
  expect(modalityAnswerOk('xray','maybe')).toBe(false);
  expect(modalityAnswerOk('nope','yes')).toBe(false);
 });
 it('ALARA questions have exactly one best choice each',()=>{
  for(const q of ALARA){
   expect(bestAlara(q)).toBe(10);
   expect(q.choices.filter(c=>c.points===bestAlara(q))).toHaveLength(1);
   expect(q.choices.some(c=>c.points===0)).toBe(true);
   const best=q.choices.find(c=>c.points===10)!;
   expect(isAlaraCorrect(q,best.id)).toBe(true);
   expect(alaraPoints(q,'nope')).toBe(0);
   for(const c of q.choices)if(c.id!==best.id)expect(isAlaraCorrect(q,c.id)).toBe(false);
  }
 });
});

describe('career-radiology: round scoring',()=>{
 it('scoreRadiologyRound: best answers score 100; parts stand alone; junk stays in 0–100',()=>{
  expect(scoreRadiologyRound(bestScanAnswers(),bestModAnswers(),bestAlaraAnswers())).toBe(100);
  expect(scoreRadiologyRound({}, {}, {})).toBe(0);
  expect(scoreRadiologyRound(bestScanAnswers(),{}, {})).toBe(60); // scans only: at the pass mark
  expect(scoreRadiologyRound({},bestModAnswers(),{})).toBe(20);
  expect(scoreRadiologyRound({},{},bestAlaraAnswers())).toBe(20);
  expect(scoreRadiologyRound(bestScanAnswers(),bestModAnswers(),bestAlaraAnswers())).toBe(100); // deterministic
  for(const bad of [{},{'x':'y'}]){
   const sc=scoreRadiologyRound(bad as Record<string,never>,bad as Record<string,string>,bad as Record<string,string>);
   expect(sc).toBeGreaterThanOrEqual(0);
   expect(sc).toBeLessThanOrEqual(100);
  }
 });
 it('radiologyFlags rewards clean reads, modality basics and ALARA',()=>{
  expect(radiologyFlags(bestScanAnswers(),bestModAnswers(),bestAlaraAnswers())).toEqual(['scans','modality','alara']);
  expect(radiologyFlags({}, {}, {})).toEqual([]);
  const oneBad={...bestScanAnswers(),[SCANS[0].id]:{finding:'none',cell:null}};
  expect(radiologyFlags(oneBad,bestModAnswers(),bestAlaraAnswers())).not.toContain('scans');
  expect(radiologyFlags(bestScanAnswers(),{...bestModAnswers(),xray:'no'},bestAlaraAnswers())).not.toContain('modality');
 });
});

describe('career-mechanic: diagnosis rules',()=>{
 it('every symptom and cause reference is well formed',()=>{
  const symIds=SYMPTOMS.map(s=>s.id);
  for(const c of CAUSES){
   for(const s of c.signs)expect(symIds).toContain(s);
   expect(TESTS.some(t=>t.id===c.test&&t.forCause===c.id)).toBe(true);
   for(const st of c.fix)for(const dep of st.after)expect(c.fix.some(x=>x.id===dep)).toBe(true);
  }
  for(const c of MECH_CASES)for(const s of c.symptoms)expect(symIds).toContain(s);
 });
 it('diagnoseEngine matches exactly one cause per training vehicle, and it is the authored one',()=>{
  for(const c of MECH_CASES){
   const matches=CAUSES.filter(x=>diagnoseEngine(c.symptoms,x.id));
   expect(matches.map(m=>m.id)).toEqual([c.cause]);
  }
  expect(diagnoseEngine(['click-no-start'],'battery')).toBe(false); // missing a sign
  expect(diagnoseEngine(['click-no-start','slow-crank','squeal-belt'],'battery')).toBe(true); // extra signs ok
  expect(diagnoseEngine([],'battery')).toBe(false);
  expect(diagnoseEngine(['click-no-start','slow-crank'],'nope')).toBe(false);
 });
 it('a training vehicle shows only the signs of its own fault (v0.19.6)',()=>{
  for(const c of MECH_CASES)expect([...c.symptoms].sort()).toEqual([...CAUSES.find(x=>x.id===c.cause)!.signs].sort());
 });
 it('confirmingTest accepts only the test designed for the cause',()=>{
  for(const c of CAUSES){
   expect(confirmingTest(c.id,c.test)).toBe(true);
   for(const t of TESTS)if(t.id!==c.test)expect(confirmingTest(c.id,t.id)).toBe(false);
  }
  expect(confirmingTest('battery','nope')).toBe(false);
 });
 it('validateFixOrder enforces completeness, uniqueness and prerequisites',()=>{
  const battery=CAUSES.find(c=>c.id==='battery')!;
  const good=battery.fix.map(s=>s.id);
  expect(validateFixOrder('battery',good).ok).toBe(true);
  expect(validateFixOrder('battery',[...good].reverse()).ok).toBe(false);
  expect(validateFixOrder('battery',good.slice(1)).ok).toBe(false); // missing a step
  expect(validateFixOrder('battery',[...good,good[0]]).ok).toBe(false); // duplicate
  expect(validateFixOrder('battery',['off','neg','clean','swap','reconnect','extra']).ok).toBe(false); // unknown
  expect(validateFixOrder('nope',good).ok).toBe(false);
  // a prerequisite after its dependent is rejected with a problem message
  const swapped=[...good];const i=swapped.indexOf('neg');[swapped[i],swapped[i+1]]=[swapped[i+1],swapped[i]];
  const check=validateFixOrder('battery',swapped);
  expect(check.ok).toBe(false);
  expect(check.problems.join(' ')).toMatch(/prerequisite/i);
 });
 it('shop safety has both safe and unsafe practices',()=>{
  expect(SHOP_SAFETY.some(a=>a.ok)).toBe(true);
  expect(SHOP_SAFETY.some(a=>!a.ok)).toBe(true);
  for(const a of SHOP_SAFETY)expect(a.say).toBeTruthy();
 });
});

describe('career-mechanic: round scoring',()=>{
 it('scoreMechanicCase: perfect work scores 100, parts stand alone',()=>{
  for(const c of MECH_CASES){
   const cause=CAUSES.find(x=>x.id===c.cause)!;
   expect(scoreMechanicCase(c,{cause:c.cause,test:cause.test,order:cause.fix.map(s=>s.id)})).toBe(100);
   expect(scoreMechanicCase(c,{cause:'belt',test:cause.test,order:cause.fix.map(s=>s.id)})).toBe(60); // wrong diagnosis
   expect(scoreMechanicCase(c,{cause:c.cause,test:'oil-check',order:cause.fix.map(s=>s.id)})).toBe(80); // wrong test
   expect(scoreMechanicCase(c,{cause:c.cause,test:cause.test,order:[]})).toBe(60); // no order
  }
 });
 it('scoreMechanicRound: best answers plus safe picks score 100; junk stays in 0–100',()=>{
  expect(scoreMechanicRound(bestMechAnswers(),bestSafetyPicks())).toBe(100);
  const empty=scoreMechanicRound({},[]);
  expect(empty).toBeGreaterThanOrEqual(0);
  expect(empty).toBeLessThanOrEqual(100);
  expect(scoreMechanicRound(bestMechAnswers(),[])).toBeLessThan(100); // no safety picks
  expect(scoreMechanicRound({},bestSafetyPicks())).toBeLessThan(100); // no diagnoses
  expect(scoreMechanicRound(bestMechAnswers(),bestSafetyPicks())).toBe(100); // deterministic
  expect(scoreMechanicRound(bestMechAnswers(),[...bestSafetyPicks(),'just-jack'])).toBeLessThan(100); // unsafe pick costs
 });
 it('mechanicFlags rewards diagnosis, ordering and shop safety',()=>{
  expect(mechanicFlags(bestMechAnswers(),bestSafetyPicks())).toEqual(['diag','ordered','shop-safe']);
  expect(mechanicFlags({},[])).toEqual([]);
  const badDiag={...bestMechAnswers(),[MECH_CASES[0].id]:{cause:'belt',test:'load-test',order:[]}};
  expect(mechanicFlags(badDiag,bestSafetyPicks())).not.toContain('diag');
  expect(mechanicFlags(bestMechAnswers(),[...bestSafetyPicks(),'hot-cap'])).not.toContain('shop-safe');
 });
});

describe('career-coding: bug isolation rules',()=>{
 it('isolateBug matches only the faulty line of each listing',()=>{
  for(const b of BUGS){
   expect(isolateBug(b,b.faultLine)).toBe(true);
   b.listing.forEach((_,i)=>{if(i!==b.faultLine)expect(isolateBug(b,i)).toBe(false);});
   expect(isolateBug(b,-1)).toBe(false);
   expect(isolateBug(b,b.listing.length)).toBe(false);
  }
 });
 it('chooseFix accepts only the fix that passes, and runTests reports per test',()=>{
  for(const b of BUGS){
   const ok=b.fixes.find(f=>f.ok)!;
   expect(chooseFix(b,ok.id)).toBe(true);
   expect(runTests(b,ok.id)).toEqual(b.tests.map(()=>true));
   for(const f of b.fixes){
    expect(chooseFix(b,f.id)).toBe(f.ok);
    expect(runTests(b,f.id)).toEqual(f.passes);
   }
   expect(chooseFix(b,'nope')).toBe(false);
   expect(runTests(b,'nope')).toEqual(b.tests.map(()=>false));
   // each bug has exactly one passing fix
   expect(b.fixes.filter(f=>f.ok)).toHaveLength(1);
  }
 });
 it('the hardcoded fix passes one test by luck and fails the rest',()=>{
  const b=BUGS.find(x=>x.id==='bug-average')!;
  const hard=b.fixes.find(f=>f.id==='hard2')!;
  expect(hard.ok).toBe(false);
  expect(runTests(b,'hard2')).toEqual([true,false,false]);
 });
});

describe('career-coding: round scoring',()=>{
 it('scoreCodingRound: best answers score 100; halves stand alone; junk stays in 0–100',()=>{
  expect(scoreCodingRound(bestCodeAnswers())).toBe(100);
  expect(scoreCodingRound({})).toBe(0);
  const linesOnly=Object.fromEntries(BUGS.map(b=>[b.id,{line:b.faultLine,fix:'nope'}]));
  expect(scoreCodingRound(linesOnly)).toBe(50); // below the 60 pass mark
  const fixesOnly=Object.fromEntries(BUGS.map(b=>[b.id,{line:-1,fix:b.fixes.find(f=>f.ok)!.id}]));
  expect(scoreCodingRound(fixesOnly)).toBe(50);
  expect(scoreCodingRound(bestCodeAnswers())).toBe(100); // deterministic
  const sc=scoreCodingRound({x:{line:0,fix:'y'}});
  expect(sc).toBeGreaterThanOrEqual(0);
  expect(sc).toBeLessThanOrEqual(100);
 });
 it('codingFlags rewards isolation and passing fixes',()=>{
  expect(codingFlags(bestCodeAnswers())).toEqual(['isolated','fixed']);
  expect(codingFlags({})).toEqual([]);
  const badLine={...bestCodeAnswers(),[BUGS[0].id]:{line:0,fix:BUGS[0].fixes.find(f=>f.ok)!.id}};
  expect(codingFlags(badLine)).not.toContain('isolated');
  expect(codingFlags(badLine)).toContain('fixed');
 });
});

describe('career-chef: kitchen rules',()=>{
 it('every ticket reference is well formed',()=>{
  for(const t of TICKETS){
   for(const i of t.items){
    const ids=i.steps.map(s=>s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for(const s of i.steps)for(const dep of s.after)expect(ids).toContain(dep);
    if(i.tempChoices){expect(i.safeTempC).toBeDefined();for(const c of i.tempChoices)expect(typeof c).toBe('number');}
   }
  }
  expect(BOARD_PLANS.length).toBeGreaterThanOrEqual(3);
 });
 it('validateSequence enforces completeness and prerequisites for every item',()=>{
  for(const t of TICKETS)for(const i of t.items){
   const good=i.steps.map(s=>s.id);
   expect(validateSequence(i.steps,good).ok).toBe(true);
   expect(validateSequence(i.steps,[...good].reverse()).ok).toBe(false);
   expect(validateSequence(i.steps,good.slice(1)).ok).toBe(false);
  }
  // combine needs both boil and warm first
  const pasta=TICKETS[1].items.find(i=>i.id==='pasta')!;
  expect(validateSequence(pasta.steps,['combine','boil','warm']).ok).toBe(false);
  expect(validateSequence(pasta.steps,['boil','warm','combine']).ok).toBe(true);
 });
 it('safeTemp enforces minimum safe temperatures',()=>{
  const chicken=TICKETS[0].items.find(i=>i.id==='chicken')!;
  expect(safeTemp(chicken,74)).toBe(true);
  expect(safeTemp(chicken,82)).toBe(true);
  expect(safeTemp(chicken,63)).toBe(false);
  const soup=TICKETS[1].items.find(i=>i.id==='soup')!;
  expect(safeTemp(soup,60)).toBe(true);
  expect(safeTemp(soup,55)).toBe(false);
  const salad=TICKETS[0].items.find(i=>i.id==='salad')!;
  expect(safeTemp(salad,0)).toBe(true); // no temperature requirement
 });
 it('crossContaminationOk separates raw from ready-to-eat, and relaxes when there is no raw food',()=>{
  const t1=TICKETS[0]; // raw chicken + ready-to-eat salad
  expect(crossContaminationOk(t1,'separate')).toBe(true);
  expect(crossContaminationOk(t1,'same-washed')).toBe(true);
  expect(crossContaminationOk(t1,'same')).toBe(false);
  expect(crossContaminationOk(t1,'')).toBe(false);
  const t2=TICKETS[1]; // no raw food: any plan is fine
  expect(crossContaminationOk(t2,'same')).toBe(true);
  expect(crossContaminationOk(t2,'')).toBe(true);
 });
 it('ticketMinutes and onTime model one pair of hands against the due time',()=>{
  for(const t of TICKETS){
   const full=Object.fromEntries(t.items.map(i=>[i.id,i.steps.map(s=>s.id)]));
   const total=t.items.reduce((n,i)=>n+i.steps.reduce((m,s)=>m+s.minutes,0),0);
   expect(ticketMinutes(t,full)).toBe(total);
   expect(onTime(t,full)).toBe(total<=t.dueMinutes);
   expect(onTime(t,{})).toBe(false); // nothing ordered is not “on time”
   const partial=Object.fromEntries(t.items.map(i=>[i.id,i.steps.slice(0,1).map(s=>s.id)]));
   expect(ticketMinutes(t,partial)).toBeLessThan(total);
  }
 });
});

describe('career-chef: round scoring',()=>{
 it('scoreKitchenTicket: a perfect ticket scores 100; parts stand alone',()=>{
  for(const t of TICKETS){
   const best=bestChefAnswers()[t.id];
   expect(scoreKitchenTicket(t,best)).toBe(100);
   expect(scoreKitchenTicket(t,{orders:{},temps:{},plan:''})).toBe(0);
   const noTemps={...best,temps:{}};
   expect(scoreKitchenTicket(t,noTemps)).toBeLessThan(100);
   const badPlan={...best,plan:'same'};
   expect(scoreKitchenTicket(t,badPlan)).toBe(t.id==='ticket-1'?80:100); // ticket 2 has no raw food
   const badSeq={...best,orders:Object.fromEntries(t.items.map(i=>[i.id,[...i.steps.map(s=>s.id)].reverse()]))};
   expect(scoreKitchenTicket(t,badSeq)).toBeLessThan(100);
  }
 });
 it('scoreChefRound: best answers score 100; junk stays in 0–100 and deterministic',()=>{
  expect(scoreChefRound(bestChefAnswers())).toBe(100);
  expect(scoreChefRound({})).toBe(0);
  expect(scoreChefRound(bestChefAnswers())).toBe(100);
  const sc=scoreChefRound({x:{orders:{},temps:{},plan:'same'}});
  expect(sc).toBeGreaterThanOrEqual(0);
  expect(sc).toBeLessThanOrEqual(100);
 });
 it('chefFlags rewards sequencing, temperatures, cleanliness and timing',()=>{
  expect(chefFlags(bestChefAnswers())).toEqual(['sequenced','temps-safe','clean-kitchen','on-time']);
  expect(chefFlags({})).toEqual([]);
  const best=bestChefAnswers();
  const badTemp=structuredClone(best);
  badTemp['ticket-1'].temps.chicken=63;
  expect(chefFlags(badTemp)).not.toContain('temps-safe');
  const badPlan=structuredClone(best);
  badPlan['ticket-1'].plan='same';
  expect(chefFlags(badPlan)).not.toContain('clean-kitchen');
 });
});

describe('career try-outs: pass marks',()=>{
 it('best-possible scores reach the 60 pass mark for all four professions',()=>{
  expect(scoreRadiologyRound(bestScanAnswers(),bestModAnswers(),bestAlaraAnswers())).toBeGreaterThanOrEqual(60);
  expect(scoreMechanicRound(bestMechAnswers(),bestSafetyPicks())).toBeGreaterThanOrEqual(60);
  expect(scoreCodingRound(bestCodeAnswers())).toBeGreaterThanOrEqual(60);
  expect(scoreChefRound(bestChefAnswers())).toBeGreaterThanOrEqual(60);
 });
});
