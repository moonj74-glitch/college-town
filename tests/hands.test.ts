// v0.10: save schema 7 (whole-collection display, earned keepsakes, hands-on progress, zine, café round; 6→7 migration in g3-migration.test.ts).
import { describe, it, expect } from 'vitest';
import { fresh, validate, collect, showItem, hideItem, moveItem, showAll, hideAll, toggleDisplay, grantKeep, finishHand, flagHand, setZine, startRound, serve, endRound, owns, type Save, type Zine } from '../src/state';
import { FINDABLE_IDS, KEEP_IDS, CORE_FINDS } from '../src/content';
// A schema 5 save can only hold the centennial year's finds (Level 4 arrived in schema 7).
const CORE_IDS=CORE_FINDS.map(f=>f.id);
import { GOALS } from '../src/acts/corner';
import { FINDABLES, KEEPS } from '../src/content';
import { DISPLAY_SLOTS, slotOf } from '../src/shelf';

// A realistic v0.9 (schema 5) save: a full collection, three curated picks, a decorated room and Campus Life progress.
function v5Save(){const s=fresh() as unknown as Record<string,unknown>;const {keeps:_k,hands:_h,zine:_z,cafe:_c,case4:_c4,...rest}=s;
 const acts=structuredClone(rest.acts as Record<string,{plays:number;best:number;done:boolean;flags:string[]}>);acts.corner={plays:2,best:100,done:true,flags:['display','paint']};acts.kitchen={plays:1,best:80,done:true,flags:['r-omelet']};
 return {...rest,schemaVersion:5,items:[...CORE_IDS],displayed:'kazoo',case:['started','bill','tail','refs','sample','tested','note','solved'],room:{placed:[{id:'rug',cell:4,rot:0},{id:'herb-pot',cell:1,rot:0}],printHung:true},acts,corner:{wall:3,display:['ticket-1926','kazoo','galaxy-marble']},avatar:{skin:4,hair:'bun',hairColor:2,top:3,glasses:'round'}};}
const zine=(over:Partial<Zine>={}):Zine=>({tpl:1,bg:2,title:'Duck Facts',caption:'Mallards have curly tails. Mostly.',stickers:[{k:0,x:50,y:40,s:2,r:0},{k:1,x:20,y:80,s:1,r:3}],...over});

describe('save schema 7',()=>{
 it('a v0.9 (schema 5) save keeps everything; its three picks stay first and every other find joins the display',()=>{const old=v5Save(),s=validate(old);
  expect(s.schemaVersion).toBe(8);expect(s.items).toEqual(CORE_IDS);expect(s.corner.display.slice(0,3)).toEqual(['ticket-1926','kazoo','galaxy-marble']);expect([...s.corner.display].sort()).toEqual([...CORE_IDS].sort());expect(s.case4).toEqual([]);
  expect(s.corner.wall).toBe(3);expect(s.room).toEqual(old.room);expect(s.avatar).toEqual(old.avatar);expect(s.displayed).toBe('kazoo');expect(s.case).toEqual(old.case);expect(s.acts).toEqual(old.acts);
  expect(s.keeps).toEqual([]);expect(s.zine).toBeNull();expect(s.cafe).toEqual({tray:[],served:[]});expect(Object.values(s.hands).every(h=>h.plays===0&&!h.done));
  expect(GOALS.find(g=>g.id==='display')!.met(s)).toBe(true);});
 it('rejects a schema 5 save whose display breaks the old three-item rule, and a v7 display of things you don’t own',()=>{const bad={...v5Save(),corner:{wall:0,display:['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble']}};expect(()=>validate(bad)).toThrow();
  expect(()=>validate({...fresh(),corner:{wall:0,display:['kazoo']}})).toThrow();expect(()=>validate({...fresh(),keeps:['paper-bridge'],corner:{wall:0,display:['paper-bridge','paper-bridge']}})).toThrow();});
 it('display operations change presentation, never ownership',()=>{let s:Save={...fresh(),items:['kazoo','ginkgo-leaf','chess-pawn'],keeps:['paper-bridge']};const own=()=>[s.items,s.keeps];const before=JSON.stringify(own());
  s=showAll(s);expect(s.corner.display).toEqual(['ginkgo-leaf','chess-pawn','kazoo','paper-bridge']);s=moveItem(s,'paper-bridge',-3);expect(s.corner.display[0]).toBe('paper-bridge');expect(moveItem(s,'paper-bridge',-1)).toBe(s);
  s=hideItem(s,'kazoo');expect(s.corner.display).not.toContain('kazoo');s=showItem(s,'kazoo');expect(s.corner.display.at(-1)).toBe('kazoo');expect(showItem(s,'kazoo')).toBe(s);expect(showItem(s,'party-hat')).toBe(s);
  s=hideAll(s);expect(s.corner.display).toEqual([]);s=toggleDisplay(s,'chess-pawn');expect(s.corner.display).toEqual(['chess-pawn']);expect(JSON.stringify(own())).toBe(before);validate(s);});
 it('new finds join the end of the display; an earned keepsake is given once and displayed',()=>{let s=collect(fresh(),'kazoo');s=collect(s,'kazoo');expect(s.corner.display).toEqual(['kazoo']);
  s=grantKeep(s,'paper-bridge');s=grantKeep(s,'paper-bridge');expect(s.keeps).toEqual(['paper-bridge']);expect(s.corner.display).toEqual(['kazoo','paper-bridge']);expect(owns(s,'paper-bridge')).toBe(true);
  expect(grantKeep(s,'framed-zine')).toBe(s);expect(grantKeep(s,'not-a-keep')).toBe(s);validate(s);});
 it('earned keepsakes never count toward the 18 finds or the certificate',()=>{let s={...fresh(),items:[...FINDABLE_IDS]};for(const k of ['paper-bridge','beanery-mug'])s=grantKeep(s,k);expect(s.items).toHaveLength(24);expect(CORE_FINDS).toHaveLength(18);expect(KEEP_IDS.some(k=>FINDABLE_IDS.includes(k))).toBe(false);});
 it('hands-on progress: plays, best, pass mark and known milestones only',()=>{let s=finishHand(fresh(),'bridge',33,['brief1','nope']);expect(s.hands.bridge).toEqual({plays:1,best:33,done:false,flags:['brief1']});s=finishHand(s,'bridge',100,['brief2','brief3']);expect(s.hands.bridge.done).toBe(true);
  s=flagHand(s,'zine','pinned','pinned','junk');expect(s.hands.zine.flags).toEqual(['pinned']);expect(()=>validate({...s,hands:{...s.hands,cafe:{plays:0,best:0,done:true,flags:[]}}})).toThrow();expect(()=>validate({...s,hands:{...s.hands,cafe:{plays:1,best:101,done:false,flags:[]}}})).toThrow();});
 it('a zine design is saved within bounds; bad artwork is refused',()=>{const s=setZine(fresh(),zine());expect(validate(s).zine).toEqual(zine());expect(validate(grantKeep(s,'framed-zine')).keeps).toEqual(['framed-zine']);
  for(const z of [zine({title:'x'.repeat(25)}),zine({caption:'line\nbreak'}),zine({title:'tab\there'}),zine({tpl:3}),zine({bg:-1}),zine({stickers:Array(9).fill({k:0,x:1,y:1,s:1,r:0})}),zine({stickers:[{k:8,x:1,y:1,s:1,r:0}]}),zine({stickers:[{k:0,x:101,y:1,s:1,r:0}]}),zine({stickers:[{k:0,x:NaN,y:1,s:1,r:0}]}),zine({stickers:[{k:0,x:1,y:1,s:4,r:0}]}),{...zine(),extra:1} as Zine]){
   expect(setZine(fresh(),z).zine).toBeNull();expect(()=>validate({...fresh(),zine:z})).toThrow();}
  expect(validate({...fresh(),zine:zine({title:'<b onclick=x>hi</b>'})}).zine!.title).toBe('<b onclick=x>hi</b>');
  expect(()=>validate({...fresh(),keeps:['framed-zine'],corner:{wall:0,display:[]}})).toThrow();});
 it('a café round holds three orders for three different people; serving moves the right one only',()=>{let s=startRound(fresh(),['t-bun','r-tea','g-scone']);expect(startRound(s,['t-cortado','r-soup','g-coffee'])).toBe(s);
  let r=serve(s,'rosa','t-bun');expect(r.ok).toBe(false);expect(r.s).toBe(s);r=serve(s,'theo','t-bun');expect(r.ok).toBe(true);s=r.s;expect(s.cafe).toEqual({tray:['r-tea','g-scone'],served:['t-bun']});validate(s);
  expect(serve(s,'theo','t-bun').ok).toBe(false);s=endRound(s);expect(s.cafe).toEqual({tray:[],served:[]});
  for(const cafe of [{tray:['t-bun','t-cortado','g-scone'],served:[]},{tray:['t-bun'],served:[]},{tray:['t-bun','r-tea','g-scone'],served:['t-bun']},{tray:['x','r-tea','g-scone'],served:[]}])expect(()=>validate({...fresh(),cafe})).toThrow();});
});

import { sag, holds, briefMet, bridgeScore, BRIEFS, SHAPES, SPANS } from '../src/acts/bridge';
import { pickOrders } from '../src/acts/cafe';
import { cleanText, theoSays } from '../src/acts/zine';
import { ORDERS } from '../src/content';
describe('hands-on activity rules',()=>{
 it('paper bridge model: more washers and wider gaps sag more; folding and bracing sag less',()=>{expect(sag(0,12,2)).toBeLessThan(sag(0,12,3));expect(sag(1,12,4)).toBeLessThan(sag(1,16,4));expect(sag(1,16,4)).toBeLessThan(sag(0,16,4));expect(sag(2,20,4)).toBeLessThan(sag(1,20,4));
  for(const sp of SPANS)for(let s=0;s<SHAPES.length;s++)expect(holds(s,sp,0)).toBe(true);});
 it('each brief needs a better shape than the one before, and a narrower gap never counts',()=>{
  expect(briefMet(0,0,12,4)).toBe(false);expect(briefMet(0,1,12,4)).toBe(true);expect(briefMet(0,1,10,4)).toBe(false);
  expect(briefMet(1,0,16,6)).toBe(false);expect(briefMet(1,1,16,6)).toBe(true);
  expect(briefMet(2,1,20,10)).toBe(false);expect(briefMet(2,2,20,10)).toBe(true);expect(briefMet(2,2,20,9)).toBe(false);
  expect(bridgeScore([])).toBe(0);expect(bridgeScore(['brief1','brief2'])).toBe(67);expect(bridgeScore(BRIEFS.map(b=>b.flag))).toBe(100);});
 it('a café round always has one order each for Theo, Rosa and Gus, and varies between rounds',()=>{const seen=new Set<string>();
  for(let seed=1;seed<30;seed++){const o=pickOrders(seed);expect(o).toHaveLength(3);expect(new Set(o.map(id=>ORDERS.find(x=>x.id===id)!.to))).toEqual(new Set(['theo','rosa','gus']));expect(pickOrders(seed)).toEqual(o);seen.add(o.join());validate(startRound(fresh(),o));}
  expect(seen.size).toBeGreaterThan(4);});
 it('zine text is cleaned to its limit and Theo reacts to what is on the cover',()=>{expect(cleanText('a\nb\tc'.padEnd(40,'x'),24)).toHaveLength(24);expect(cleanText('line sep',24)).toBe('line sep');
  expect(theoSays(zine())).toContain('duck');expect(theoSays(zine({stickers:[],title:''}))).toContain('No title');expect(theoSays(zine({stickers:[]}))).toContain('Just words');});
});
describe('review fixes (v0.10)',()=>{
 it('a v0.1 (version 1) save shows its duck in the room display',()=>{const s=validate({schemaVersion:1,player:{x:0,z:0,yaw:0,pitch:0},settings:{fov:70,sensitivity:1,invertY:false,snapTurn:false,reducedMotion:false,textSize:100},items:['quad-rubber-duck'],displayed:null});expect(s.corner.display).toEqual(['quad-rubber-duck']);});
 it('Theo’s café order varies within the first few rounds',()=>{const theo=new Set(Array.from({length:8},(_,i)=>pickOrders(i+1).find(o=>o.startsWith('t-'))));expect(theo.size).toBe(2);});
});

describe('a place for every keepsake',()=>{
 it('the shelf by the door and the cabinet hold everything you can own',()=>{const all=[...FINDABLES,...KEEPS];expect(DISPLAY_SLOTS).toBeGreaterThanOrEqual(all.length);
  const seen=new Set<string>();all.forEach((_,i)=>{const p=slotOf(i);for(const v of [p.x,p.y,p.z])expect(Number.isFinite(v)).toBe(true);expect(p.where).not.toMatch(/shelf 5 of 4/);seen.add([p.x,p.y,p.z].map(v=>v.toFixed(3)).join());});expect(seen.size).toBe(all.length);});
});
