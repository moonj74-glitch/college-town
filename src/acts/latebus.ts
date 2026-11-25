// "The Late Bus" (Level 4, v0.17): the timetable at the Maple Street stop, Lou's two-week log with a dot plot
// and three questions about it, and wording the corrected notice with Sam. Progress lives in case4, saved
// through commit like every case; wrong answers only say "look again".
import { type Host, btn, bindId, esc, on } from './host';
import { LATE_LOG, NOTICE4_BODY, logStats } from '../content';
import { flag4 } from '../state';

const has=(h:Host,f:string)=>h.state().case4.includes(f);
// A dot plot of minutes late: one dot per night, stacked by value. Thursdays show in gold once you've spotted them.
export function dotPlot(showDays:boolean){const W=330,H=160,x=(m:number)=>18+m*20,stack:Record<number,number>={};
 const dots=LATE_LOG.map(([wk,day,wet,m])=>{const k=stack[m]=(stack[m]??0)+1;const thu=showDays&&day==='Thu';return `<circle cx="${x(m)}" cy="${H-43-(k-1)*13}" r="5.5" fill="${thu?'#c99a2e':'#2c6a59'}"${wet?' stroke="#3f5b8f" stroke-width="2.2"':''}><title>Week ${wk} ${day}${wet?', rain':''}: ${m} min</title></circle>`;}).join('');
 const ticks=[0,2,4,6,8,10,12,14].map(m=>`<text x="${x(m)}" y="${H-22}" font-size="10" text-anchor="middle" fill="#5f6f63">${m}</text>`).join('');
 return `<svg class="dotplot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot plot of minutes late over fourteen nights: eight nights at 0, three at 1, one at 2, one at 12 and one at 14."><line x1="12" y1="${H-36}" x2="${W-10}" y2="${H-36}" stroke="#9d937f"/>${ticks}${dots}<text x="${x(7)}" y="${H-5}" font-size="10" text-anchor="middle" fill="#5f6f63">minutes late</text></svg>`;}
const table=()=>`<table class="log"><thead><tr><th>Night</th><th>Weather</th><th>Minutes late</th></tr></thead><tbody>${LATE_LOG.map(([wk,day,wet,m])=>`<tr><td>Week ${wk} · ${day}</td><td>${wet?'Rain':'Dry'}</td><td>${m}</td></tr>`).join('')}</tbody></table>`;

// The three log questions; choice 0 is right. Each sets its case flag when answered.
export const LOG_QS:{flag:string;q:string;choices:[string,string,string];right:string;wrong:[string,string]}[]=[
 {flag:'plot',q:'On a typical night, how late is the 9:40?',choices:['On time: most nights it’s 0 minutes late','About 2 minutes late: that’s the average','Very late: 12 to 14 minutes'],
  right:'Right. Line up all fourteen delays: the middle one, the median, is 0. The mean (add them up and divide by 14) is 31 ÷ 14, about 2.2 minutes. Neither one says “always late”.',
  wrong:['That’s the mean, 31 ÷ 14, about 2.2. But look at the dots: no typical night looks like that. Where does the middle of the fourteen fall?','Two nights were. Count the dots at 0.']},
 {flag:'day',q:'Which nights were very late?',choices:['Both Thursdays','Both rainy nights','The weekends'],right:'Both Thursdays: 14 minutes, then 12. Every other night was within 2 minutes.',
  wrong:['Check the weather column: one rainy night was 0 minutes late.','The weekends were 0 to 2 minutes. Look at the two dots far to the right.']},
 {flag:'rain',q:'The second Thursday was rainy. Could rain explain the late nights?',choices:['Unlikely: the other rainy nights were on time','Yes: rain slows buses down','There’s no way to tell from the log'],
  right:'Compare like with like. The rainy Tuesday was 0 minutes late and the rainy Saturday 1, while the dry Thursday was the latest of all. It’s the day, not the weather: the same idea as the control plot in Campus Ecology.',
  wrong:['It can, but this log says otherwise: find the other two rainy nights.','The weather column is right there. How late were the other rainy nights?']},
];
let picked:{flag:string;i:number}|null=null;
export function resetLateBus(){picked=null;step=0;miss=false;}
const ORDER:Record<string,number[]>={plot:[1,0,2],day:[2,0,1],rain:[1,2,0]};

export function timetable(h:Host){const started=has(h,'started'),posted=has(h,'solved');
 h.panel.innerHTML=h.top('MAPLE STREET')+`<h1 id="panel-title">The Night Bus timetable</h1><div class="paper"><b>NIGHT BUS · MAPLE STREET STOP</b><br>Arrives nightly 9:40 pm. Old Quad · Library Hill · Maple Street · Home.<br><small>Printed spring 2019</small></div>
 ${posted?`<div class="paper"><b>THURSDAYS · MARKET NIGHTS</b><br>${esc(NOTICE4_BODY)}</div><p class="fine">Taped over the old notes by Lou. Someone has written “THANK YOU” underneath.</p>`:`<p>Notes are taped all over it: <b>“ALWAYS LATE!!”</b> · <b>“Waited forever Thurs.”</b> · <b>“Is this timetable fiction?”</b></p>`}
 <div id="clue" role="status" class="clue"></div><div class="buttons">${!started?btn('Is it really always late?','tt-start',true):''}${has(h,'detour')&&!has(h,'source')?btn('When was this timetable made?','tt-source',true):''}${h.back(false)}</div>`;
 bindId(h,'tt-start',()=>{h.commit(s=>flag4(s,'started'));h.note('New in your journal: “The Late Bus.” Entirely optional.',6000);h.sound.pickup();h.redraw();h.panel.querySelector('#clue')!.textContent='Lou, the driver, is in the depot at the east end of the street. Drivers keep records.';});
 bindId(h,'tt-source',()=>{h.commit(s=>flag4(s,'source'));h.note('The timetable’s date was added to your case notes.',6000);h.sound.pickup();h.redraw();h.panel.querySelector('#clue')!.textContent='Printed spring 2019. The market began in 2023, so the timetable is older than the detour. Lou’s log is the record of what really happens; the timetable has gone stale.';});
 bindId(h,'resume',h.resume);}

export function latelog(h:Host){
 if(!has(h,'log')){h.panel.innerHTML=h.top('NIGHT BUS DEPOT')+`<h1 id="panel-title">Lou’s departure log</h1><p class="intro">A worn notebook on the dispatcher’s counter, every line in the same pencil. It’s Lou’s; better ask before reading someone’s log.</p><div class="buttons">${h.back(false)}</div>`;bindId(h,'resume',h.resume);return;}
 const st=logStats(),q=LOG_QS.find(x=>!has(h,x.flag)),last=picked&&LOG_QS.find(x=>x.flag===picked!.flag);
 const feedback=last?`<p class="event${picked!.i===0?'':' warn'}"><b>${picked!.i===0?'✓':'Look again.'}</b> ${esc(picked!.i===0?last.right:last.wrong[picked!.i-1])}</p>`:'';
 h.panel.innerHTML=h.top('NIGHT BUS DEPOT')+`<h1 id="panel-title">Lou’s departure log</h1><p class="fine">When the 9:40 reached the Maple Street stop, two weeks. Made-up numbers, for the game. Rainy nights have a blue ring.</p>${dotPlot(has(h,'day'))}
 <details><summary>All fourteen nights</summary>${table()}</details>${has(h,'plot')?`<p class="fine">Mean ${st.sum} ÷ ${st.n} ≈ ${st.mean.toFixed(1)} min · median ${st.median} min.</p>`:''}${feedback}
 ${q?`<h2>${esc(q.q)}</h2><div class="topics">${ORDER[q.flag].map(i=>`<button class="topic" data-pick="${i}">${esc(q.choices[i])}</button>`).join('')}</div>`:`<p>${has(h,'market')?'The log shows when; Rosa and Lou explained why.':'The log shows when the bus is late, but not why. What is different about Thursdays? Ask around.'}</p>`}<div class="buttons">${h.back(!q)}</div>`;
 on(h,'pick',v=>{const i=Number(v);picked={flag:q!.flag,i};if(i===0){h.commit(s=>flag4(s,q!.flag));h.sound.pickup();}h.redraw();requestAnimationFrame(()=>h.panel.querySelector<HTMLElement>('[data-pick],#resume')?.focus());});
 bindId(h,'resume',h.resume);}

// Wording the notice with Sam: three lines, each a choice between a clear version and a vague one.
export const DRAFT:{clear:string;vague:string;why:string}[]=[
 {clear:'On Thursdays, market nights, the Night Bus comes round by Birch Street.',vague:'Due to circumstances, service may be affected on certain evenings.',why:'It says which nights and what changes.'},
 {clear:'It reaches this stop at about 9:52, not 9:40.',vague:'Riders should allow additional time as necessary.',why:'A real time lets riders plan.'},
 {clear:'Other nights: no change.',vague:'We apologize for any inconvenience that may or may not have occurred.',why:'Short and true, and it tells most riders they’re fine.'},
];
let step=0,miss=false;
export function draft(h:Host){
 if(has(h,'clear')){h.panel.innerHTML=h.top('MAPLE STREET')+`<h1 id="panel-title">Your notice</h1><div class="paper"><b>THURSDAYS · MARKET NIGHTS</b><br>${esc(NOTICE4_BODY)}</div><p class="intro">Sam: “When, what changes, what to do. Nobody’s blamed, because nobody did anything wrong. Take it to Lou.”</p><div class="buttons">${h.back(true)}</div>`;bindId(h,'resume',h.resume);return;}
 if(!(has(h,'source')||has(h,'revealed'))){h.panel.innerHTML=h.top('MAPLE STREET')+`<h1 id="panel-title">A notice for the stop</h1><p class="intro">Sam: “Happy to help with the wording once you know what it should say. What changes, and since when?”</p><div class="buttons">${h.back(true)}</div>`;bindId(h,'resume',h.resume);return;}
 const d=DRAFT[step],flip=step%2===1,opts=flip?[['vague',d.vague],['clear',d.clear]]:[['clear',d.clear],['vague',d.vague]];
 h.panel.innerHTML=h.top('MAPLE STREET')+`<h1 id="panel-title">Word the notice with Sam</h1><p class="eyebrow">LINE ${step+1} OF ${DRAFT.length}</p><p>Which is clearer for someone waiting at the stop?</p><div class="topics">${opts.map(([k,t])=>`<button class="topic" data-line="${k}">${esc(t)}</button>`).join('')}</div>${miss?`<p class="event warn"><b>Sam:</b> “Read it as a rider at 9:41 in the rain. Does it tell you what to do?”</p>`:''}${step?`<div class="paper">${DRAFT.slice(0,step).map(x=>esc(x.clear)).join(' ')}</div>`:''}<div class="buttons">${h.back(false)}</div>`;
 on(h,'line',v=>{if(v!=='clear'){miss=true;h.redraw();return;}miss=false;h.note(`Sam: “Yes. ${d.why}”`,4500);step++;if(step>=DRAFT.length){step=0;h.commit(s=>flag4(s,'clear'));h.sound.success();h.note('Notice drafted. Take it to Lou in the depot to post.',6000);}h.redraw();requestAnimationFrame(()=>h.panel.querySelector<HTMLElement>('[data-line],#resume')?.focus());});
 bindId(h,'resume',h.resume);}
