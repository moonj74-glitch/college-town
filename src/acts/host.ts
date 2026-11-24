// What every Campus Life activity can use from the game. Activities draw into the shared dialog panel,
// keep their round in memory, and save progress through commit (so saves stay serialized and validated).
import type { ActId } from '../content';
import type { Save } from '../state';
import type { Way } from '../way';
export interface Host {
 panel:HTMLElement;
 state:()=>Save;
 commit:(fn:(s:Save)=>Save)=>void;
 note:(text:string,ms?:number)=>void;
 sound:{ui:()=>void;success:()=>void;pickup:()=>void};
 top:(right?:string)=>string;
 back:(primary?:boolean)=>string;
 redraw:()=>void;
 resume:()=>void;
 open:(next:string,arg?:string)=>void;
 finish:(id:ActId,score:number,flags?:string[],pass?:number)=>void;
 flag:(id:ActId,...flags:string[])=>void;
 reduced:()=>boolean;
 way:(w:Way)=>void;
}
export interface Activity {id:ActId;render(h:Host):void}
export const esc=(t:string|number)=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
export const btn=(label:string,id:string,primary=false,extra='')=>`<button id="${id}" class="${primary?'primary':''}" ${extra}>${label}</button>`;
export const money=(n:number)=>(n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
// A labeled bar for meters such as money, energy or attendance (value 0–100).
export const meter=(label:string,value:number,tone='ok')=>`<div class="meter ${tone}" role="img" aria-label="${esc(label)}: ${Math.round(value)} of 100"><span>${esc(label)}</span><i style="width:${Math.max(0,Math.min(100,value))}%"></i><b>${Math.round(value)}</b></div>`;
// Click handling for every element with data-<key>, passing its value.
export function on(h:Host,key:string,fn:(value:string,el:HTMLElement)=>void){h.panel.querySelectorAll<HTMLElement>(`[data-${key}]`).forEach(el=>el.addEventListener('click',()=>{h.sound.ui();fn(el.dataset[key.replace(/-(.)/g,(_,c)=>c.toUpperCase())]!,el);}));}
export function bindId(h:Host,id:string,fn:()=>void){h.panel.querySelector('#'+id)?.addEventListener('click',()=>{h.sound.ui();fn();});}
// Seeded random numbers, so a round can be replayed and tested.
export function rng(seed:number){let x=(seed>>>0)||1;return ()=>{x=(x*16807)%2147483647;return x/2147483647;};}
export function shuffle<T>(arr:readonly T[],r:()=>number){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// The result screen every activity ends with.
export function result(title:string,score:number,lines:string[],badge:string,done:boolean){return `<div class="result"><p class="eyebrow">RESULT <span>${score}/100</span></p><h2>${esc(title)}</h2><ul class="clues">${lines.map(l=>`<li>${l}</li>`).join('')}</ul>${done?`<p class="badge-line"><i class="done">BADGE</i> ${esc(badge)}</p>`:'<p class="fine">Score 60 or more to earn the badge. You can play again any time; your best result is kept.</p>'}</div>`;}
