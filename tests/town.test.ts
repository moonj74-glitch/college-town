// v0.12: the first-day list for brand-new visits, the students who sit about indoors, and the tray you carry.
import { describe, it, expect } from 'vitest';
import * as T from 'three';
import { OFF, STEP_IDS, DONE_NOTE, parse, start, steps, nextLine, newlyDone, finished, doneCount, type FirstDay } from '../src/firstday';
import { fresh, collect, met, validate, type Save } from '../src/state';
import { ORDERS, ORDER_IDS, ORDER_SLOT, CAFE_PEOPLE } from '../src/content';
import { npcLife, activity, REST, STAGE, type Npc } from '../src/life';
import type { Figure } from '../src/models';

describe('the first-day list',()=>{
 it('is off unless this device says otherwise, whatever is in storage',()=>{
  for(const raw of [null,undefined,'','nonsense','[]','null','7','{"on":"yes"}','{"on":1,"room":1}'])expect(parse(raw as string|null)).toEqual(OFF);
  expect(parse('{"on":true,"room":true,"map":false,"extra":"ignored"}')).toEqual({on:true,room:true,map:false});expect(parse('{"on":false,"room":true,"map":true}').on).toBe(false);});
 it('starts with four steps, none done, and points a new arrival to their room',()=>{
  const fd=start(),s=fresh(),st=steps(fd,s,'quad');expect(st.map(x=>x.id)).toEqual(STEP_IDS);expect(st.every(x=>!x.done)).toBe(true);expect(doneCount(fd,s)).toBe(0);
  expect(nextLine(fd,s,'quad')).toBe('First day · Find your room. Room 2B is up in Halvard Hall, on the quad.');
  expect(nextLine(fd,s,'hill')).toMatch(/^First day · Find your room\. Head back|^First day · Find your room\. Take the Night Bus to the Old Quad\./);});
 it('ticks each step from what you actually did, in any order, and says only what is new',()=>{
  let fd:FirstDay=start(),s:Save=fresh(),seen=newlyDone([],fd,s);expect(seen).toEqual([]);
  s=collect(s,'quad-rubber-duck');let now=newlyDone(seen,fd,s);expect(now).toEqual(['keepsake']);seen=[...seen,...now];expect(nextLine(fd,s,'quad')).toMatch(/Find your room/);
  fd={...fd,room:true};now=newlyDone(seen,fd,s);expect(now).toEqual(['room']);seen=[...seen,...now];expect(nextLine(fd,s,'room')).toBe('First day · Say hello to a neighbor. Head back out to the quad. Someone is usually at the art club table, by the notice board.');
  s=met(s,'rosa');now=newlyDone(seen,fd,s);expect(now).toEqual(['hello']);seen=[...seen,...now];expect(finished(fd,s)).toBe(false);expect(nextLine(fd,s,'quad')).toBe('First day · Open the map in your journal. It shows what is around you and how the places connect.');
  fd={...fd,map:true};expect(newlyDone(seen,fd,s)).toEqual(['map']);expect(finished(fd,s)).toBe(true);expect(doneCount(fd,s)).toBe(4);expect(nextLine(fd,s,'quad')).toBe('');
  for(const id of STEP_IDS)expect(DONE_NOTE[id]).toMatch(/^you /);});
 it('gives quad hints only on Level 1, because neighbors and keepsakes are on every level',()=>{
  const fd={...start(),room:true},s=fresh();expect(steps(fd,s,'quad').find(x=>x.id==='keepsake')!.hint).toBe('Try near the bench to the right of the statue.');
  expect(steps(fd,s,'library').find(x=>x.id==='hello')!.hint).toBe('');expect(steps(fd,s,'party').find(x=>x.id==='keepsake')!.hint).toBe('');expect(nextLine(fd,s,'party')).toBe('First day · Say hello to a neighbor.');});
 it('never shows for a visit that did not start it, and never touches the save',()=>{
  let s:Save=collect(fresh(),'quad-rubber-duck');s=met(s,'theo');expect(nextLine(OFF,s,'quad')).toBe('');expect(nextLine(parse(null),fresh(),'quad')).toBe('');
  /* The save format is exactly what it was (schema 7 since v0.17's Level 4), and a round trip through validation changes nothing. */
  expect(Object.keys(fresh()).sort()).toEqual(['acts','avatar','cafe','case','case2','case3','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine','case4'].sort());expect(fresh().schemaVersion).toBe(8);expect(validate(JSON.parse(JSON.stringify(s)))).toEqual(s);});
});

// A stand-in figure: the joints npcLife moves, without any drawing.
function figure(x:number,z:number,ry=0):Figure{const g=()=>new T.Group(),root=g(),body=g(),head=g();root.add(body);body.add(head);root.position.set(x,0,z);root.rotation.y=ry;
 return {root,body,head,rig:{armL:g(),armR:g(),elbowL:g(),elbowR:g(),eyes:g(),smile:new T.Mesh(),mouth:new T.Mesh()}};}
const camAt=(x:number,z:number)=>{const c=new T.PerspectiveCamera();c.position.set(x,1.65,z);return c;};
const run=(npcs:Npc[],cam:T.Camera,seconds:number,reduced=false,t0=0)=>{for(let t=t0;t<t0+seconds;t+=1/30)npcLife(npcs,cam,t,1/30,reduced);};

describe('students who sit and stand about indoors',()=>{
 it('mind their own business from across the room, where a neighbor would turn to look at you',()=>{STAGE.talking='';STAGE.present=true;
  const extra:Npc={id:'extra:commons:1',fig:figure(0,0),yaw:0,kind:'read',extra:true},neighbor:Npc={id:'theo',fig:figure(0,0),yaw:0,kind:'sketch'},cam=camAt(3.5,2);
  run([extra,neighbor],cam,4);expect(Math.abs(neighbor.fig.head.rotation.y)).toBeGreaterThan(.6);expect(Math.abs(extra.fig.head.rotation.y)).toBeLessThan(.25);
  /* A reader looks down at the book. */ expect(extra.fig.head.rotation.x).toBeGreaterThan(.15);expect(extra.waveT??0).toBe(0);expect(neighbor.cool).toBeGreaterThan(0);});
 it('look up and wave when you are right beside them',()=>{
  const extra:Npc={id:'extra:library:1',fig:figure(0,0),yaw:0,kind:'read',extra:true};run([extra],camAt(1.2,1.4),.3);expect(extra.waveT).toBeGreaterThan(0);
  run([extra],camAt(1.2,1.4),2.5,false,.3);expect(Math.abs(extra.fig.head.rotation.y)).toBeGreaterThan(.4);});
 it('hold their pose with reduced motion, so a book stays in the hands that hold it',()=>{
  const extra:Npc={id:'extra:commons:2',fig:figure(2,1),yaw:0,kind:'read',extra:true},neighbor:Npc={id:'gus',fig:figure(-2,1),yaw:0,kind:'tinker'};run([extra,neighbor],camAt(9,9),2,true);
  const a=extra.fig.rig!.armL.rotation.x,b=extra.fig.rig!.elbowL.rotation.x;expect(a).toBeCloseTo(-activity('read',0,2*1.7+1).l.fwd,5);expect(Math.abs(b)).toBeGreaterThan(1);
  run([extra,neighbor],camAt(9,9),1,true,2);expect(extra.fig.rig!.armL.rotation.x).toBe(a);expect(extra.fig.rig!.elbowL.rotation.x).toBe(b);
  /* Neighbors still stand at rest with reduced motion, as before. */ expect(neighbor.fig.rig!.armL.rotation.x).toBeCloseTo(-REST.l.fwd,5);expect(extra.waveT??0).toBe(0);});
});

describe('the tray you carry on Dev’s round',()=>{
 it('gives every order a place, one place per person, left to right',()=>{
  expect(Object.keys(ORDER_SLOT).sort()).toEqual([...ORDER_IDS].sort());for(const o of ORDERS)expect(ORDER_SLOT[o.id]).toBe(CAFE_PEOPLE.indexOf(o.to as typeof CAFE_PEOPLE[number])-1);
  expect(new Set(Object.values(ORDER_SLOT))).toEqual(new Set([-1,0,1]));});
});
