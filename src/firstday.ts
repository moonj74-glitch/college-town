// The first-day list (v0.12): four small, optional things for a brand-new visit, so a new player has
// somewhere to start. It is remembered on this device only (like the guide and the volume sliders) and
// is never written to the save, so no visit made before this version sees it and nothing depends on it.
import { wayTo, LEVEL_OF, type AreaId } from './content';
import type { Save } from './state';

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
