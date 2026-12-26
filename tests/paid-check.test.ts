// The findings of the code check of 2026-12-26, each made to happen here before it was repaired.
// Claude, Opus 5.6 (claude-opus-5-6), 2026-12-26, v0.21.2.
import {describe,expect,it} from 'vitest';
import 'fake-indexeddb/auto';
import {Progress,IndexedStore,fresh,collect,validate,DUCK_ID,finishAct,type Save} from '../src/state';
import {dealFiles,FILES} from '../src/acts/counselor';
import {RECIPES,spend,orderProblems,BUDGET,type Item} from '../src/acts/kitchen';
import {fixesLeft,FIXES,startLife,UNITS} from '../src/acts/apartment';
import {ACT_IDS,CORE_ACTS} from '../src/content';
import apartment from '../src/acts/apartment.ts?raw';
import popups from '../src/acts/popups.ts?raw';
import main from '../src/main.ts?raw';
const all=(name:string)=>new Promise<Record<string,unknown>>((ok,no)=>{const o=indexedDB.open(name);o.onerror=()=>no(o.error);o.onsuccess=()=>{const db=o.result,st=db.transaction('progress').objectStore('progress'),k=st.getAllKeys(),v=st.getAll();v.onsuccess=()=>{db.close();ok(Object.fromEntries(k.result.map((x,i)=>[String(x),v.result[i]])));};};});
const put=(name:string,key:string,value:unknown)=>new Promise<void>((ok,no)=>{const o=indexedDB.open(name);o.onsuccess=()=>{const db=o.result,tx=db.transaction('progress','readwrite');tx.objectStore('progress').put(value,key);tx.oncomplete=()=>{db.close();ok();};tx.onerror=()=>no(tx.error);};});
const start=async()=>{const name='pc-'+crypto.randomUUID(),p=new Progress(new IndexedStore(name));await p.init();p.update(collect);await p.save();return {name,p};};
const town=(yaw:number):Save=>({...fresh(),player:{...fresh().player,yaw}});
describe('a restore never loses a visit',()=>{
 it('keeps the visit it replaces, and the two are stored together',async()=>{const {name,p}=await start();await p.restore(town(1));const d=await all(name);
  expect((d.save as Save).player.yaw).toBe(1);expect((d['before-restore'] as Save).items).toEqual([DUCK_ID]);});
 it('leaves the stored visit and the older copy alone when the restore cannot be stored',async()=>{const {name,p}=await start();await p.restore(town(1));const before=await all(name);
  const real=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(this:IDBObjectStore,v:unknown,k?:IDBValidKey){if(k==='save')throw new DOMException('no room','QuotaExceededError');return real.call(this,v,k);} as typeof real;
  try{await expect(p.restore(town(2))).rejects.toThrow();}finally{IDBObjectStore.prototype.put=real;}
  await new Promise(r=>setTimeout(r,20));expect(await all(name)).toEqual(before);expect(p.state.player.yaw).toBe(1);});
 it('keeps an unreadable stored visit as it is, and the older copy too',async()=>{const {name,p}=await start();await p.restore(town(1));const older=(await all(name))['before-restore'];const odd={schemaVersion:88,kept:'a year of finds'};await put(name,'save',odd);
  const q=new Progress(new IndexedStore(name));await q.init();expect(q.protectedSave).toBe(true);q.update(collect);await q.restore(town(2));const d=await all(name);
  expect((d.save as Save).player.yaw).toBe(2);expect(d['unreadable-1']).toEqual(odd);expect(d['before-restore']).toEqual(older);
  await put(name,'save',{schemaVersion:89});const r=new Progress(new IndexedStore(name));await r.init();await r.restore(town(3));const e=await all(name);expect(e['unreadable-1']).toEqual(odd);expect(e['unreadable-2']).toEqual({schemaVersion:89});});
 it('keeps the real visit, not the temporary one, when the store could not be read at the start only',async()=>{const {name,p}=await start();const real=(await all(name)).save;expect(p.error).toBe('');
  const store=new IndexedStore(name),read=store.read.bind(store);store.read=async()=>{throw Error('busy');};const q=new Progress(store);await q.init();store.read=read;expect(q.protectedSave).toBe(true);
  await q.restore(town(2));const d=await all(name);expect(d['before-restore']).toEqual(real);expect((await q.copy())!.items).toEqual([DUCK_ID]);});
});
describe('small things the check found',()=>{
 it('every student can come to the counselor',()=>{const seen=new Set<string>();for(let s=0;s<7919;s++)for(const f of dealFiles(s).files)seen.add(f.id);expect(seen.size).toBe(FILES.length);});
 it('a basket of exactly $12.00 is not over $12',()=>{const it=(price:number)=>({id:'x',name:'x',price,group:'veg'}) as Item;expect(spend([4.5,2.2,1.1,1.8,2.4].map(it))).toBe(12);expect(spend([.1,.2,.3,.4,.5].map(it))).toBe(1.5);expect(spend([it(6.01),it(6)])).toBeGreaterThan(BUDGET);});
 it('rinsing after the eggs are cracked is a mistake; before is not',()=>{const r=RECIPES.find(x=>x.id==='omelet')!,right=r.steps.map(s=>s.id);expect(orderProblems(r,right)).toEqual([]);
  const late=right.filter(x=>x!=='rinse');late.splice(late.indexOf('crack')+1,0,'rinse');expect(orderProblems(r,late).join()).toMatch(/before you crack the eggs/);});
 it('there is a way on when every way back to zero is used',()=>{const l=startLife(UNITS[0]);expect(fixesLeft({...l,fund:0},FIXES.map(f=>f.id))).toEqual([]);expect(fixesLeft({...l,fund:0},[]).map(f=>f.id)).not.toContain('fund');expect(apartment).toContain('data-carry');});
 it('the certificate still counts the ten activities it was made for',()=>{expect(CORE_ACTS).toEqual(ACT_IDS.slice(0,10));expect(CORE_ACTS).toHaveLength(10);let s=fresh();for(const id of CORE_ACTS)s=finishAct(s,id,90);expect(CORE_ACTS.every(id=>s.acts[id].done)).toBe(true);expect(validate(s)).toEqual(s);});
 it('no sentence shows its own code, and the event day counts its real number of turns',()=>{expect(main).not.toContain("'<span>All ${");expect(popups).not.toContain('OF 3');});
});
