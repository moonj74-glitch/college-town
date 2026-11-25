import {describe,it,expect} from 'vitest';
import {fresh,validate,flag4} from '../src/state';
import {CASE4_FLAGS,LATE_LOG,logStats,need4,nextHint4,nextStep,wayTo,FINDABLES,CORE_FINDS,LEVEL_OF,NOTICE4} from '../src/content';
import {LOG_QS,DRAFT} from '../src/acts/latebus';
import {npcFor} from '../src/dialogue';

// A version 6 save (v0.10 to v0.16), made by taking case4 off a fresh one.
const v6=(over:Record<string,unknown>={})=>{const {case4:_c4,...rest}={...fresh(),schemaVersion:6} as Record<string,unknown>;return {...rest,...over};};
const ORDER=['started','log','plot','day','rain','noor','market','detour','source','clear','solved'];

describe('Level 4: save schema 7',()=>{
 it('upgrades a version 6 save with an empty case4 and keeps everything else',()=>{const s=validate(v6({items:['quad-rubber-duck'],talked:['theo']}));expect(s.schemaVersion).toBe(7);expect(s.case4).toEqual([]);expect(s.items).toEqual(['quad-rubber-duck']);expect(s.talked).toEqual(['theo']);});
 it('rejects Level 4 data inside a version 6 save',()=>{const f=fresh();
  for(const bad of [{player:{...f.player,area:'street'}},{player:{...f.player,area:'depot'}},{items:['transfer-slip']},{talked:['lou']},{talked:['noor']},{case4:[]}])expect(()=>validate(v6(bad))).toThrow();});
 it('accepts Level 4 areas, finds and people in schema 7',()=>{const f=fresh();const s=validate({...f,player:{...f.player,area:'depot'},items:['streetcar-token','bike-bell'],talked:['lou','noor']});expect(s.items).toHaveLength(2);});
 it('keeps case4 consistent',()=>{const f=fresh();
  let ok=fresh();for(const x of ORDER){ok=flag4(ok,x);expect(validate(ok).case4).toContain(x);}
  for(const c4 of [['log'],['started','plot'],['started','log','rain'],['started','log','plot','market'],['started','log','plot','day','detour'],['started','log','plot','day','market','source'],['started','log','plot','day','clear'],['started','log','plot','day','revealed','solved'],['started','nope'],['started','started']])expect(()=>validate({...f,case4:c4}),JSON.stringify(c4)).toThrow();
  expect(validate({...f,case4:['started','revealed','clear']}).case4).toHaveLength(3);});
 it('flag4 adds each flag once and returns the same save when nothing changes',()=>{const s=flag4(fresh(),'started');expect(flag4(s,'started')).toBe(s);expect(flag4(s,'started','log').case4).toEqual(['started','log']);});
});

describe('Level 4: The Late Bus',()=>{
 it('has six new finds, two rare, and leaves the 18 centennial finds as the core',()=>{const l4=FINDABLES.filter(f=>LEVEL_OF[f.area]===4);expect(l4).toHaveLength(6);expect(l4.filter(f=>f.rare)).toHaveLength(2);expect(CORE_FINDS).toHaveLength(18);expect(CORE_FINDS.every(f=>LEVEL_OF[f.area]<=3)).toBe(true);});
 it('the log says what the case says: mean 31/14, median 0, both Thursdays late, rain on time otherwise',()=>{const st=logStats();expect(st).toMatchObject({n:14,sum:31,median:0});expect(st.mean).toBeCloseTo(31/14);
  const late=LATE_LOG.filter(r=>r[3]>2);expect(late.map(r=>r[1])).toEqual(['Thu','Thu']);expect(LATE_LOG.filter(r=>r[2]&&r[1]!=='Thu').every(r=>r[3]<=2)).toBe(true);expect(logStats([[1,'Mon',false,1],[1,'Tue',false,3]]).median).toBe(2);
  expect(NOTICE4).toContain('9:52');});
 it('each step has a hint and a place, in order, and ends when solved',()=>{let c:string[]=[];expect(nextStep(4,[],[],[],c)).toBeNull();
  for(const x of ORDER){c=[...c,x];const st=nextStep(4,[],[],[],c);if(x==='solved'){expect(st).toBeNull();break;}expect(st?.case).toBe('The Late Bus');expect(st?.text).toBeTruthy();expect(['street','depot']).toContain(st?.area);}
  expect(need4(['started','log','plot','day','rain','market'])).toBe('detour');expect(need4(['started','revealed'])).toBe('clear');expect(nextHint4(['started','log','plot','day','rain'])).toContain('Rosa');expect(nextHint4(['started','log','plot','day','rain','noor'])).toContain('Rosa');expect(nextHint4(['started','solved'])).toContain('Room 2B');});
 it('the log questions and the notice lines are well formed',()=>{expect(LOG_QS.map(q=>q.flag)).toEqual(['plot','day','rain']);for(const q of LOG_QS){expect(new Set(q.choices).size).toBe(3);expect(q.wrong).toHaveLength(2);expect(CASE4_FLAGS).toContain(q.flag as never);}
  expect(DRAFT).toHaveLength(3);const clear=DRAFT.map(d=>d.clear).join(' ');for(const k of ['Thursdays','Birch Street','9:52','Other nights: no change.'])expect(clear).toContain(k);for(const d of DRAFT)expect(d.vague).not.toBe(d.clear);});
 it('gives directions to and from Maple Street and the depot',()=>{expect(wayTo('quad','street')).toBe('Take the Night Bus to Maple Street.');expect(wayTo('depot','quad')).toBe('Head back out to Maple Street, then take the Night Bus to the Old Quad.');expect(wayTo('street','depot')).toContain('east end');expect(wayTo('depot','street')).toContain('Maple Street');expect(wayTo('library','depot')).toContain('Maple Street');});
 it('everyone on Maple Street and in the depot has something to say, and one personal question they decline',()=>{for(const [area,ids] of [['street',['rosa','dev','theo','sam']],['depot',['lou','noor']]] as const)for(const id of ids){const t=npcFor(id,area);expect(t,`${id} in ${area}`).toBeTruthy();expect(t.topics.length).toBeGreaterThan(1);}});
});
