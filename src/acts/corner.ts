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
// v0.14: on the tour, Theo notices the first keepsake on display (the shelf by the door).
export const THEO_ON:Record<string,string>={
 'quad-rubber-duck':'“The duck gets the spot by the door. Correct. Every room needs a greeter.”',
 'brass-bus-token':'“A bus token, front and centre. The Night Bus stopped taking those years ago, so it’s a ticket to nowhere. I love it.”',
 'ginkgo-leaf':'“A ginkgo leaf is the first thing anyone sees. That yellow does more for the room than paint.”',
 'chess-pawn':'“Is that the chess club’s pawn? Up front? You’re a menace. Keep it.”',
 'hollis-pin':'“The Hollis Society pin, by the door. That curled little tail? Somebody was paying attention in 1962.”',
 'galaxy-marble':'“The galaxy marble gets the front row. I’d stare at that instead of doing homework. Hypothetically.”',
 'paper-crane':'“A paper crane up front. Whoever folded that has steadier hands than me, and I cut stencils for fun.”',
 'fortune-slip':'“‘Notice first,’ on a fortune slip, by your door. That’s practically the room’s motto.”',
 'lens-cap':'“A brass lens cap as the headliner. It looks like a tiny trophy for something very specific.”',
 'clover-bookmark':'“The clover bookmark gets the spot by the door. Lucky first impression.”',
 'library-card-1962':'“A 1962 library card for ‘The Make Lab (all of it)’, first on the shelf. History you can hold.”',
 'star-chart':'“The star chart up front. Dev would spin that thing for an hour.”',
 'centennial-button':'“The centennial button, by the door. A hundred years, one tiny pin. Very on brand.”',
 'confetti-star':'“The confetti star that landed on Prof. Hollis! Front row. It earned it.”',
 'kazoo':'“The kazoo gets pride of place. Please don’t play it. Okay, one note.”',
 'party-hat':'“The party hat, first thing you see. Squashed, but it’s been through a lot. Haven’t we all.”',
 'ticket-1926':'“A 1926 opening-day ticket by your door? It waited a hundred years for a good shelf. It found one.”',
 'drake-feather':'“The curled drake feather, front and centre. It looks very serious. Fitting.”',
 'paper-bridge':'“Gus’s bridge model up front? He’ll pretend not to care, then come and visit it weekly.”',
 'framed-zine':'“Your zine cover first on the shelf. As the person who framed it: I’m honored.”',
 'beanery-mug':'“The Beanery mug, by the door. I pull espresso there three mornings a week and I’m still jealous.”',
 // v0.19 (joined Section G3 career keepsakes, 2026-12-23). Wording DRAFT, like the try-outs: REVIEW_SHEET.md section 12.
 'rad-pin':'“The imaging club pin, front and center. ‘Read first, expose second.’ Good advice for a shelf, too.”',
 'mech-wrench':'“A wrench with your name on it, first thing people see. Nobody is going to argue with this room.”',
 'code-sticker':'“The ‘It works now’ sticker up front. Bold. I’d have put it somewhere it could still be peeled off.”',
 'chef-towel':'“Your line-cook towel by the door. It still smells a little of garlic, which I’m choosing to call cozy.”',
 // v0.17, Level 4's six finds: new lines (the 21 above are unchanged and still await Jason's review).
 'transfer-slip':'“A Night Bus transfer slip by the door. ‘Thurs = late?’ on the back. Somebody else was noticing too.”',
 'seed-packet':'“Sunflower seeds up front. Plant them and this shelf gets taller than me.”',
 'shop-bookmark':'“The Second Chapter bookmark first on the shelf. Every room deserves a second chapter too.”',
 'bike-bell':'“A bike bell as the greeter. Ring it when guests arrive. Actually, please don’t.”',
 'streetcar-token':'“A 1926 streetcar token, front and centre. Rails on Maple Street! I have to draw that.”',
 'pressed-blossom':'“A pressed cherry blossom by the door. Somebody kept the spring, and now you have.”',
};
export const theoOnShelf=(s:Save)=>THEO_ON[s.corner.display[0]]??'';
export const cornerScore=(s:Save)=>GOALS.filter(g=>g.met(s)).length*20;
export const paintName=(i:number)=>PAINTS[i]?.[0]??PAINTS[0][0];
