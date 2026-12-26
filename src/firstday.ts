// The first-day list (v0.12): four small, optional things for a brand-new visit, so a new player has
// somewhere to start. It is remembered on this device only (like the guide and the volume sliders) and
// is never written to the save, so no visit made before this version sees it and nothing depends on it.
import { wayTo, LEVEL_OF, type AreaId } from './content';
import type { Save } from './state';
import type { Topic } from './dialogue';

export const FIRST_DAY_KEY='college-town-firstday';
// on: the list is showing. room and map: the two steps the save cannot tell us about.
export interface FirstDay {on:boolean;room:boolean;map:boolean}
export const OFF:FirstDay={on:false,room:false,map:false};
export type StepId='room'|'hello'|'keepsake'|'map';
export interface Step {id:StepId;text:string;hint:string;area:AreaId|null;done:boolean}
const TEXT:Record<StepId,[string,string,AreaId|null]>={
 room:['Find your room.','','room'],
 hello:['Say hello to a neighbor.','Someone is usually at the art club table, by the notice board.','quad'],
 keepsake:['Pick up something small that catches your eye.','Try near the bench to the right of the statue.','quad'],
 map:['Open the map in your journal.','It shows what is around you and how the places connect.',null],
};
export const STEP_IDS:StepId[]=['room','hello','keepsake','map'];

// Anything unexpected in storage means "no list": the game never depends on it.
export function parse(raw:string|null|undefined):FirstDay{if(!raw)return {...OFF};try{const v=JSON.parse(raw) as Record<string,unknown>;if(!v||typeof v!=='object'||Array.isArray(v))return {...OFF};return {on:v.on===true,room:v.room===true,map:v.map===true};}catch{return {...OFF};}}
export const start=():FirstDay=>({on:true,room:false,map:false});
export function steps(fd:FirstDay,s:Save,here:AreaId):Step[]{const done:Record<StepId,boolean>={room:fd.room,hello:s.talked.length>0,keepsake:s.items.length>0,map:fd.map};
 // Hints point around the Old Quad, so they are only given on Level 1; neighbors and keepsakes are on every level.
 const hintFor=(id:StepId,hint:string,area:AreaId|null)=>id==='room'?wayTo(here,'room'):!area?hint:LEVEL_OF[here]!==1?'':area===here?hint:[wayTo(here,area),hint].filter(Boolean).join(' ');
 return STEP_IDS.map(id=>{const [text,hint,area]=TEXT[id];return {id,text,hint:hintFor(id,hint,area),area,done:done[id]};});}
export const doneCount=(fd:FirstDay,s:Save)=>steps(fd,s,'quad').filter(x=>x.done).length;
export const finished=(fd:FirstDay,s:Save)=>doneCount(fd,s)===STEP_IDS.length;
// The line under the place name: the first thing still to do, or nothing once the list is off or finished.
export function nextLine(fd:FirstDay,s:Save,here:AreaId){if(!fd.on)return '';const st=steps(fd,s,here).find(x=>!x.done);return st?`First day · ${[st.text,st.hint].filter(Boolean).join(' ')}`:'';}
// What just happened, for the notice: names the steps newly done since `before`.
export function newlyDone(before:readonly StepId[],fd:FirstDay,s:Save):StepId[]{return steps(fd,s,'quad').filter(x=>x.done&&!before.includes(x.id)).map(x=>x.id);}
export const DONE_NOTE:Record<StepId,string>={room:'you found your room',hello:'you met a neighbor',keepsake:'you found a keepsake',map:'you opened the map'};

// Move-in day (v0.18): while the first day's room step is still to do, you carry a moving box. It goes
// down when you reach Room 2B, or away if you skip the list. Like the list, it is kept on this device only.
export const carryingBox=(fd:FirstDay)=>fd.on&&!fd.room;
// Added after the room step's notice (whose wording is held), never in place of it.
export const BOX_DOWN='You set your box down by the bed. Room 2B is home now.';
export const MOVE_IN_NOTE='Move-in day: one box, one key. Your room is 2B, in Halvard Hall, and the box goes down there. Anyone on the quad can point the way.';
// One extra question for the Level 1 neighbors while you carry the box. It changes nothing in the visit.
const MOVE_IN_LINES:Record<string,string>={
 rosa:'“Welcome to the neighborhood! Halvard Hall is the building at the far end of the quad, away from the street. 2B’s door is the one on the right. I fixed the hall light up there last week, so you’ll see where you’re going. Lift with your legs.”',
 theo:'“A new neighbor! Room 2B is in Halvard Hall: far end of the quad from the street, door on the right. Drop that box off and come back for a zine. Every new room needs something on the wall.”',
 gus:'“Moving in? Then please put that box down anywhere but my bench. Room 2B is just along the quad from here, the other door on this side. Welcome to College Town.”',
};
export function moveInTopic(npc:string,fd:FirstDay):Topic|null{const line=MOVE_IN_LINES[npc];return line&&carryingBox(fd)?{id:'movein',ask:'I’m moving in today. Where’s Room 2B?',reply:()=>line}:null;}
