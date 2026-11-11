// Your Corner: goals for Room 2B on top of the existing planner. Cells run 0–8 from the window wall
// (0–2) to the door wall (6–8); the door is by cell 8 and the desk by cell 2.
import { DECOR, ROOM_CELLS, PAINTS } from '../content';
import type { Save } from '../state';
const objAt=(s:Save,cell:number)=>s.room.placed.find(p=>p.cell===cell&&DECOR.find(d=>d.id===p.id)!.layer==='object')?.id;
const near=(a:number,b:number)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
const SEATS=['beanbag','chess-set'],LIGHTS=['lamp','lantern'],PLANTS=['fern','herb-pot','wildflowers'];
// A free route of cells (rugs and mats are fine to walk on) from the door to the desk.
export function clearPath(s:Save){const free=(i:number)=>!objAt(s,i);if(!free(8)||!free(2))return false;const seen=new Set([8]),q=[8];
 while(q.length){const c=q.shift()!;if(c===2)return true;for(let n=0;n<ROOM_CELLS;n++)if(near(c,n)&&free(n)&&!seen.has(n)){seen.add(n);q.push(n);}}return false;}
export interface Goal {id:string;name:string;how:string;met:(s:Save)=>boolean;theo:[string,string]}
export const GOALS:Goal[]=[
 {id:'nook',name:'Reading nook',how:'A seat (the beanbag or the chess table) right next to a light (the floor lamp or the lantern).',met:s=>s.room.placed.some(p=>SEATS.includes(p.id)&&s.room.placed.some(q=>LIGHTS.includes(q.id)&&near(p.cell,q.cell))),theo:['“A seat with a lamp beside it. I could read here for a week.”','“Where would I read? Put a seat by a light.”']},
 {id:'light',name:'Plant by the window',how:'A plant (the fern, herb pots or pollinator planter) in the row by the window.',met:s=>s.room.placed.some(p=>PLANTS.includes(p.id)&&p.cell<3),theo:['“Your plant is living its best life by that window.”','“That plant wants the window row.”']},
 {id:'path',name:'Clear path',how:'Nothing (except rugs and mats) blocking a route from the door to the desk.',met:clearPath,theo:['“I walked straight to your desk. No shins were harmed.”','“I tripped on the way to the desk. Clear a path from the door.”']},
 {id:'display',name:'Keepsakes on display',how:'At least three keepsakes on display: the first three sit on the shelf by the door.',met:s=>s.corner.display.length>=3,theo:['“The display shelf! Tell me the story of every one of these.”','“Your display shelf by the door has room for three keepsakes. Put a few out.”']},
 {id:'paint',name:'Your own color',how:'Repaint the accent wall in the planner.',met:s=>s.corner.wall!==0,theo:[`“New paint. It finally feels like your room.”`,'“The wall is still the color everyone gets. Try a new paint.”']},
];
export const cornerScore=(s:Save)=>GOALS.filter(g=>g.met(s)).length*20;
export const paintName=(i:number)=>PAINTS[i]?.[0]??PAINTS[0][0];
