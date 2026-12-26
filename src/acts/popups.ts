// Courtyard Pop-Ups: plan an event on the quad with a budget, a layout and volunteers, then run it as
// the afternoon changes around you. Results are shown as a map of the crowd.
import { type Activity, type Host, esc, btn, money, meter, on, bindId, rng, result } from './host';

export const EVENTS={
 market:{name:'Night Market',draw:220,needs:['food','booth','trash'],about:'Food, crafts and string lights.'},
 showcase:{name:'Student Showcase',draw:180,needs:['stage','seats','booth'],about:'Bands, poems and a dance team.'},
 openhouse:{name:'Make Lab Open House',draw:160,needs:['booth','info','seats'],about:'Demos, chromatography and the cardboard robot.'},
} as const;
export type EventId=keyof typeof EVENTS;
export const STATIONS={
 food:{name:'Food stall',cost:120,power:true},stage:{name:'Stage and sound',cost:160,power:true},booth:{name:'Booth table',cost:40,power:false},
 seats:{name:'Seating',cost:50,power:false},tent:{name:'Tent',cost:110,power:false},trash:{name:'Trash and recycling',cost:30,power:false},info:{name:'Info table and signs',cost:40,power:false},
} as const;
export type Station=keyof typeof STATIONS;
export const BUDGET=600;
// The courtyard: 4 columns × 3 rows. Column 1 is the walkway from the bus stop to the gate and must
// stay clear. Two cells have power outlets.
export const COLS=4,ROWS=3,PATH_COL=1,POWER=[0,7];
export const VOLUNTEERS={dev:'Dev runs food',theo:'Theo makes posters',rosa:'Rosa handles power and lights',sam:'Sam emcees'} as const;
export type Vol=keyof typeof VOLUNTEERS;
export interface Plan {event:EventId;cells:(Station|null)[];vols:Vol[]}
export const cost=(p:Plan)=>p.cells.reduce((a,c)=>a+(c?STATIONS[c].cost:0),0);
export function problems(p:Plan){const out:string[]=[];
 p.cells.forEach((c,i)=>{if(!c)return;if(i%COLS===PATH_COL)out.push(`${STATIONS[c].name} blocks the walkway. Keep column 2 clear for wheelchairs, strollers and everyone else.`);if(STATIONS[c].power&&!POWER.includes(i))out.push(`${STATIONS[c].name} needs one of the two power outlets (marked ⚡).`);});
 for(const n of EVENTS[p.event].needs)if(!p.cells.includes(n as Station))out.push(`A ${EVENTS[p.event].name} needs: ${STATIONS[n as Station].name.toLowerCase()}.`);
 const food=p.cells.indexOf('food'),trash=p.cells.indexOf('trash');if(food>=0&&trash>=0&&!adjacent(food,trash))out.push('Put the trash and recycling next to the food, or the courtyard fills with napkins.');
 if(cost(p)>BUDGET)out.push(`Over budget by ${money(cost(p)-BUDGET)}.`);return out;}
export const adjacent=(a:number,b:number)=>Math.abs(a%COLS-b%COLS)+Math.abs(Math.floor(a/COLS)-Math.floor(b/COLS))===1;
export interface Twist {id:string;title:string;text:string;handled:(p:Plan)=>boolean;ok:string;choices:{label:string;people:number;happy:number;cost:number}[]}
export const TWISTS:Twist[]=[
 {id:'rain',title:'Rain at six',text:'Dark clouds roll in. The forecast said 40% chance.',handled:p=>p.cells.includes('tent'),ok:'The tent keeps everyone dry. People crowd under it, laughing.',choices:[{label:'Move it all into the Student Commons',people:-.25,happy:-5,cost:0},{label:'Hand out ponchos ($40)',people:-.1,happy:0,cost:40},{label:'Keep going in the rain',people:-.45,happy:-15,cost:0}]},
 {id:'power',title:'The power trips',text:'Pop. The outlet by the gate goes dark.',handled:p=>p.vols.includes('rosa'),ok:'Rosa resets the breaker in two minutes and moves one plug to a different circuit.',choices:[{label:'Unplug the powered stations and wait for Facilities',people:-.1,happy:-10,cost:0},{label:'Rent a quiet generator ($60)',people:0,happy:-2,cost:60}]},
 {id:'line',title:'A long line for food',text:'The line wraps around the statue.',handled:p=>p.vols.includes('dev')||p.cells.filter(c=>c==='food').length>1,ok:'Dev runs the stall like a pit crew. The line moves fast.',choices:[{label:'Turn a booth into a second serving table',people:0,happy:-3,cost:0},{label:'Let it be',people:-.05,happy:-12,cost:0}]},
 {id:'quiet',title:'Not many people yet',text:'At four o’clock the courtyard is half empty.',handled:p=>p.vols.includes('theo')||p.cells.includes('info'),ok:'Theo’s posters are everywhere. People keep arriving.',choices:[{label:'Ask friends to post about it',people:.1,happy:0,cost:0},{label:'Wait and hope',people:-.1,happy:0,cost:0}]},
];
export function dealTwists(seed:number,ev:EventId,cells:(Station|null)[]=[]){const r=rng(seed),pool=TWISTS.filter(t=>(t.id!=='line'||(EVENTS[ev].needs as readonly string[]).includes('food'))&&(t.id!=='power'||cells.some(c=>c&&STATIONS[c].power)));return pool.sort(()=>r()-.5).slice(0,3);}
export function forecast(p:Plan){const set=new Set(p.cells.filter(Boolean));let people=EVENTS[p.event].draw*(1+.06*set.size)*(p.vols.includes('theo')?1.2:1)*(p.cells.includes('info')?1.1:1);let happy=60+(set.has('seats')?10:0)+(p.vols.includes('sam')&&set.has('stage')?10:0)+(set.has('trash')?5:0);return {people,happy};}

let g:{stage:'pick'|'plan'|'day'|'end';plan:Plan;sel:Station;twists:Twist[];step:number;people:number;happy:number;spent:number;log:string[];seed:number}|null=null;
const fresh=()=>({stage:'pick' as const,plan:{event:'market' as EventId,cells:Array(COLS*ROWS).fill(null) as (Station|null)[],vols:[] as Vol[]},sel:'booth' as Station,twists:[] as Twist[],step:0,people:0,happy:0,spent:0,log:[] as string[],seed:Date.now()%4001});
const map=(p:Plan,crowd=0)=>`<div class="court" role="group" aria-label="Courtyard layout">${p.cells.map((c,i)=>`<button class="cell${i%COLS===PATH_COL?' path':''}" data-cell="${i}" aria-label="${c?STATIONS[c].name:i%COLS===PATH_COL?'Walkway':'Empty'}${POWER.includes(i)?', power outlet':''}">${POWER.includes(i)?'<em>⚡</em>':''}${c?`<b>${esc(STATIONS[c].name)}</b>`:i%COLS===PATH_COL?'<small>walkway</small>':''}${crowd?'<span class="crowd">'+'•'.repeat(Math.min(9,Math.round(crowd/60*(1+(i%3)))))+'</span>':''}</button>`).join('')}</div>`;
export const popups:Activity={id:'popups',render(h:Host){g??=fresh();const G=g,P=G.plan;
 const head=h.top('EVENTS OFFICE')+`<h1 id="panel-title">Courtyard Pop-Ups</h1>`;
 if(G.stage==='pick'){h.panel.innerHTML=head+`<p class="intro">The events office has a courtyard slot on the quad this Friday, ${money(BUDGET)} and a clipboard. What will you run?</p><div class="cards">${(Object.keys(EVENTS) as EventId[]).map(e=>`<button class="card" data-ev="${e}"><b>${esc(EVENTS[e].name)}</b><span>${esc(EVENTS[e].about)}</span><small>Needs ${EVENTS[e].needs.map(n=>STATIONS[n as Station].name.toLowerCase()).join(', ')}</small></button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'ev',e=>{P.event=e as EventId;G.stage='plan';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='plan'){const pr=problems(P),f=forecast(P);
  h.panel.innerHTML=head+`<h2>Plan the ${esc(EVENTS[P.event].name)}</h2><p>Pick a station, then tap a square to place it (tap again to clear). Spent <b class="${cost(P)>BUDGET?'neg':''}">${money(cost(P))}</b> of ${money(BUDGET)}. Forecast: 40% chance of rain after six.</p>
  <div class="chips">${(Object.keys(STATIONS) as Station[]).map(s=>`<button class="chip${G.sel===s?' on':''}" aria-pressed="${G.sel===s}" data-st="${s}">${esc(STATIONS[s].name)} <small>${money(STATIONS[s].cost)}${STATIONS[s].power?' · ⚡':''}</small></button>`).join('')}</div>
  ${map(P)}<p class="fine">North is the Commons gate; south is the bus stop.</p>
  <p class="group-label">Volunteers (pick up to 3)</p><div class="chips">${(Object.keys(VOLUNTEERS) as Vol[]).map(v=>`<button class="chip${P.vols.includes(v)?' on':''}" aria-pressed="${P.vols.includes(v)}" data-vol="${v}">${esc(VOLUNTEERS[v])}</button>`).join('')}</div>
  <div class="meters">${meter('Expected turnout',Math.min(100,f.people/4))}</div>
  ${pr.length?`<ul class="clues warn">${pr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="fine">The plan works on paper. Now the afternoon gets a vote.</p>'}
  <div class="buttons">${btn('Run the event','run',true,pr.length?'disabled':'')}${btn('Pick a different event','other')}</div>`;
  on(h,'st',s=>{G.sel=s as Station;h.redraw();});on(h,'cell',i=>{const n=Number(i);P.cells[n]=P.cells[n]===G.sel?null:G.sel;h.redraw();});
  on(h,'vol',v=>{const x=v as Vol;P.vols=P.vols.includes(x)?P.vols.filter(y=>y!==x):P.vols.length<3?[...P.vols,x]:P.vols;h.redraw();});
  bindId(h,'run',()=>{const f2=forecast(P);G.people=f2.people;G.happy=f2.happy;G.spent=cost(P);G.twists=dealTwists(G.seed,P.event,P.cells);G.step=0;G.stage='day';h.redraw();});bindId(h,'other',()=>{G.stage='pick';h.redraw();});return;}
 if(G.stage==='day'){const T=G.twists[G.step];const handled=T.handled(P);
  h.panel.innerHTML=head+map(P,G.people)+`<div class="meters">${meter('Turnout',Math.min(100,G.people/4))}${meter('Happiness',G.happy,G.happy<50?'warn':'ok')}</div><div class="event"><p class="eyebrow">EVENT DAY · ${G.step+1} OF ${G.twists.length}</p><h2>${esc(T.title)}</h2><p>${esc(T.text)}</p>${handled?`<p><b>${esc(T.ok)}</b></p>`:''}</div>
  <div class="topics">${handled?`<button class="topic" data-go="ok">Carry on</button>`:T.choices.map((c,i)=>`<button class="topic" data-go="${i}">${esc(c.label)}</button>`).join('')}</div>`;
  on(h,'go',v=>{if(v==='ok'){G.happy=Math.min(100,G.happy+4);G.log.push(T.ok);}else{const c=T.choices[Number(v)];G.people*=1+c.people;G.happy=Math.max(0,Math.min(100,G.happy+c.happy));G.spent+=c.cost;G.log.push(`${T.title}: ${c.label.toLowerCase()}.`);}
   G.step++;if(G.step>=G.twists.length){G.stage='end';const sc=Math.round(Math.min(100,G.people/4)*.45+G.happy*.45+(G.spent<=BUDGET?10:0));(G as {score?:number}).score=sc;h.finish('popups',sc,[P.event,...(sc>=60?['stand']:[])]);}h.redraw();});return;}
 const sc=(G as {score?:number}).score??0;
 h.panel.innerHTML=head+map(P,G.people)+result(`${EVENTS[P.event].name}: ${Math.round(G.people)} people came`,sc,[`Happiness ${Math.round(G.happy)}/100. Spent ${money(G.spent)} of ${money(BUDGET)}.`,...G.log.map(esc),sc>=60?'The pop-up stand stays up on the quad for next time.':'Next time: a tent for the forecast and a volunteer who knows the power panel are cheap insurance.'],'Crowd Pleaser',h.state().acts.popups.done)+`<div class="buttons">${btn('Plan another','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
