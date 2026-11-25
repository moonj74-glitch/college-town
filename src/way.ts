// "Show me the way" (v0.13): a marker that leads you to one thing you chose to try, through doors and
// the Night Bus, and steps aside when you get there. It lives only in this tab's memory: it is never
// saved, never starts by itself, and stopping it (or reloading) changes nothing about your visit.
import { ACTS,HANDS,LEVEL_OF,type ActId,type AreaId,type HandId } from './content';

export interface Way {area:AreaId;target:string;name:string}
// The outdoor place each area opens onto. The party has no doors that open.
const OUTSIDE:Record<AreaId,AreaId>={quad:'quad',lab:'quad',room:'quad',commons:'quad',apartment:'quad',hill:'hill',library:'hill',party:'party',street:'street',depot:'street'};
// The thing you walk up to for each Campus Life activity (Your Corner is the room planner).
export const actTarget=(id:ActId)=>id==='corner'?'planner':'act:'+id;
export const wayToAct=(id:ActId):Way=>({area:ACTS[id].area as AreaId,target:actTarget(id),name:ACTS[id].name});
export const wayToHand=(id:HandId):Way=>({area:HANDS[id].area as AreaId,target:'act:'+id,name:HANDS[id].name});

// What to head for next in the place you are standing: the thing itself, a door, or the bus stop.
export function nextHop(here:AreaId,w:Way):string{
 if(here===w.area)return w.target;
 const out=OUTSIDE[here];if(here!==out)return 'door:'+out;
 if(LEVEL_OF[here]!==LEVEL_OF[w.area])return 'bus';
 return 'door:'+w.area;}

const DOOR:Record<string,string>={'door:quad':'the way out to the quad','door:hill':'the way out to Library Hill','door:lab':'the Make Lab door','door:room':'the Halvard Hall door','door:commons':'the gate to the Student Commons','door:apartment':'the crosswalk to Maple Street','door:library':'the library doors','door:street':'the way out to Maple Street','door:depot':'the depot door',bus:'the Night Bus stop'};
// The line under the place name: where the marker is and how far, using the map's bearings.
export function wayLine(w:Way,hop:string,dist:number,dir:string){
 const where=dist<1.5?dir:`${Math.round(dist)} m, ${dir}`;
 return hop===w.target?`Showing the way · ${w.name} · ${where}`:`Showing the way to ${w.name} · first ${DOOR[hop]??'the way out'} · ${where}`;}
