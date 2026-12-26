import {describe,expect,it} from 'vitest';
import * as law from '../src/acts/drinking-law';
import * as safety from '../src/acts/safety';
import * as money from '../src/acts/money';
import * as aid from '../src/acts/aid';
import * as careers from '../src/acts/careers';
import {readdirSync,readFileSync} from 'node:fs';
// Facts that were wrong once (fact check of December 26, 2026). Claude, Opus 5.6 (claude-opus-5-6).
const all=[...readdirSync('src/acts').map(f=>'src/acts/'+f),'src/content.ts','src/dialogue.ts'].filter(f=>f.endsWith('.ts')).map(f=>readFileSync(f,'utf8').replace(/^\s*\/\/.*$/gm,'')).join('\n');
describe('facts that were wrong once',()=>{
 it('the driving limit is never said to be the same in every state',()=>{expect(law.LAW_FACTS.find(f=>f.id==='limit')!.fact).toMatch(/0\.05% in Utah/);expect(all).not.toMatch(/0\.08% in every/);});
 it('a drink left alone is never offered as safe, covered or not',()=>{expect(all).not.toMatch(/with you or (keep it )?covered/);const best=safety.SCENARIOS.find(s=>s.id==='d-unattended')!.choices.find(c=>c.points===10)!;expect(best.label).toMatch(/not safe to drink/);expect(best.label).not.toMatch(/hold it/);});
 it('the made-up offer stays inside the federal yearly limit',()=>{const loans=money.OFFER.lines.filter(l=>l.kind==='loan').reduce((n,l)=>n+l.amount,0);expect(loans).toBeLessThanOrEqual(9500);expect(money.OFFER.lines.find(l=>l.id==='sub')!.amount).toBeLessThanOrEqual(3500);const every=money.BORROW_CHOICES.find(b=>b.id==='all')!;expect(every.amount).toBe(loans);expect(every.label).toContain('$9,500');expect(money.borrowPoints(money.OFFER,'all')).toBeLessThan(money.borrowPoints(money.OFFER,'need'));});
 it('no aid reason that is marked wrong is true: the biggest award is not the cheapest school',()=>{const total=(l:aid.Letter)=>l.lines.reduce((n,x)=>n+x.amount,0),big=[...aid.LETTERS].sort((a,b)=>total(b)-total(a))[0];expect(aid.LETTERS.some(l=>aid.netPrice(l)<aid.netPrice(big))).toBe(true);});
 it('every bug fix passes exactly the tests that it says it passes',()=>{
  const sum=(p:number[])=>p.reduce((a,b)=>a+b,0);
  const total:Record<string,(p:number[],d:number)=>number>={minus:(p,d)=>d>0?sum(p)-d:sum(p),ignore:p=>sum(p),times:(p,d)=>d>0?sum(p)*d:sum(p)};
  const mean:Record<string,(p:number[])=>number>={plain:p=>sum(p)/p.length,minus1:p=>sum(p)/(p.length-1),hard2:p=>sum(p)/2};
  let seen=0;for(const b of careers.BUGS)for(const f of b.fixes){const run=total[f.id]??mean[f.id];if(!run)continue;seen++;
   const got=b.tests.map(t=>{const m=t.input.match(/\[([^\]]*)\](?:, *(\d+))?/)!;return run(m[1].split(',').map(Number),Number(m[2]))===Number(t.expected);});expect([f.id,got]).toEqual([f.id,f.passes]);}
  expect(seen).toBe(6);});
 it('tests, food and law are up to date',()=>{expect(all).not.toMatch(/with and without a calculator|Analytical Reasoning|fully prevents pregnancy|“sip” exception|pedal feels soft/);});
});
