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
// The order answers are shown in: mixed once per round, then kept while that round lasts, so a redraw never moves
// them and a new round does. The lists in the activity files are written with the right answer (or the first step)
// first. That order itself is never shown.
const orders=new WeakMap<object,Map<string,string[]>>();
export function mixed<T extends {id:string}>(round:object,key:string,list:readonly T[],random:()=>number=Math.random):T[]{
 let m=orders.get(round);if(!m)orders.set(round,m=new Map());let o=m.get(key);
 if(!o){const written=list.map(x=>x.id);o=shuffle(written,random);m.set(key,o);}
 return o.map(id=>list.find(x=>x.id===id)!);}
// Steps to put in order: mixed as well, but never handed over already in order.
export function mixedSteps<T extends {id:string}>(round:object,key:string,list:readonly T[],random:()=>number=Math.random):T[]{
 const out=mixed(round,key,list,random);if(list.length<2||out.some((x,i)=>x.id!==list[i].id))return out;
 orders.get(round)!.set(key,[...list.slice(1),list[0]].map(x=>x.id));return mixed(round,key,list,random);}
// What an answer taught, on a screen of its own until "Next". The step itself has already been recorded, so leaving
// here loses nothing. A notice can't carry this: it goes by in a few seconds.
export type Verdict='right'|'partly'|'wrong';
export interface Lesson{eyebrow?:string;title:string;verdict:Verdict;chose?:string;answer?:string;text:string;lines?:string[]}
const lessons=new WeakMap<object,Lesson>();
const VERDICT:Record<Verdict,string>={right:'✓ Right.',partly:'◐ Partly.',wrong:'✗ Not quite.'};
export function teach(round:object,l:Lesson){lessons.set(round,l);}
export function showLesson(h:Host,head:string,round:object):boolean{const l=lessons.get(round);if(!l)return false;
 h.panel.innerHTML=head+`<div class="lesson" data-verdict="${l.verdict}"><p class="eyebrow">${esc(l.eyebrow??'YOUR ANSWER')}</p><h2>${esc(l.title)}</h2>${l.chose?`<p class="fine">You chose: ${esc(l.chose)}</p>`:''}
 <p id="lesson-text" class="event${l.verdict==='right'?'':' warn'}"><b>${VERDICT[l.verdict]}</b> ${esc(l.text)}${l.answer?` <span class="better">${esc(l.answer)}</span>`:''}</p>${l.lines?.length?`<ul class="clues">${l.lines.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
 <div class="buttons">${btn('Next','lesson-next',true,'aria-describedby="lesson-text"')}${h.back(false)}</div>`;
 bindId(h,'lesson-next',()=>{lessons.delete(round);h.redraw();});bindId(h,'resume',h.resume);return true;}
// The lesson for a question with one right answer, and for a scenario whose choices are worth points.
export const quizLesson=(q:{ask:string;options:{id:string;label:string}[];correct:string;why:string},pick:string):Lesson=>({title:q.ask,verdict:pick===q.correct?'right':'wrong',
 chose:q.options.find(o=>o.id===pick)?.label,answer:pick===q.correct?undefined:`The answer: ${q.options.find(o=>o.id===q.correct)?.label}`,text:q.why});
export function choiceLesson(s:{title:string;choices:{id:string;label:string;points:number;say:string}[]},pick:string):Lesson{const c=s.choices.find(x=>x.id===pick),top=s.choices.reduce((a,b)=>b.points>a.points?b:a);
 const verdict:Verdict=!c||c.points<=0?'wrong':c.points===top.points?'right':'partly';
 return {title:s.title,verdict,chose:c?.label,answer:verdict==='right'?undefined:`A better choice: ${top.label}`,text:c?.say??''};}
