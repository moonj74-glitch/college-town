// Wellness Center: plan a real week (a shift, a midterm, friends) one evening at a time. Choices change
// energy, stress, mood, readiness and connection. Not medical advice; it practices habits and asking for help.
import { type Activity, type Host, esc, btn, meter, on, bindId, result } from './host';

export interface Meters {energy:number;stress:number;mood:number;ready:number;connect:number}
export const START:Meters={energy:60,stress:45,mood:60,ready:20,connect:50};
const c=(n:number)=>Math.max(0,Math.min(100,n));
export const EVENING={
 study:{label:'Study in a focused block',d:{ready:14,stress:-3,energy:-6}},
 cram:{label:'Study for hours, no breaks',d:{ready:10,stress:8,energy:-14}},
 move:{label:'Go for a run or a walk',d:{energy:6,stress:-10,mood:6}},
 friends:{label:'Dinner with friends',d:{connect:14,mood:8,stress:-4}},
 rest:{label:'Read, draw or play music',d:{stress:-8,mood:6}},
 scroll:{label:'Scroll your phone in bed',d:{stress:2,mood:-3,energy:-4}},
 shift:{label:'Work an extra shift',d:{energy:-10,stress:4}},
} as const;
export type Evening=keyof typeof EVENING;
export const BEDTIME={early:{label:'In bed by 11 (about 8 hours)',hours:8},normal:{label:'Midnight-ish (about 7 hours)',hours:7},late:{label:'After 2 a.m. (about 5 hours)',hours:5}} as const;
export type Bed=keyof typeof BEDTIME;
// Adults need at least 7 hours of sleep (CDC). Short nights drain energy and raise stress the next day.
export function night(m:Meters,bed:Bed):Meters{const h=BEDTIME[bed].hours;return {...m,energy:c(m.energy+(h>=8?18:h>=7?10:-14)),stress:c(m.stress+(h>=7?-4:10)),mood:c(m.mood+(h>=7?2:-6))};}
export function evening(m:Meters,picks:Evening[]):Meters{let n={...m};for(const p of picks)for(const [k,v] of Object.entries(EVENING[p].d))n={...n,[k]:c(n[k as keyof Meters]+v)};return n;}
export interface Moment {day:string;title:string;text:string;choices:{label:string;d:Partial<Meters>;say:string;support?:boolean}[]}
export const MOMENTS:Moment[]=[
 {day:'Monday',title:'A busy week ahead',text:'A midterm on Thursday, a closing shift on Wednesday, and your roommate’s birthday on Friday.',choices:[
  {label:'Write the week down: classes, shift, study blocks, sleep',d:{stress:-8,ready:4},say:'Seeing it on paper makes it smaller.'},
  {label:'Keep it all in your head',d:{stress:6},say:'It rattles around in there all day.'}]},
 {day:'Tuesday',title:'A message from Kai',text:'Your friend Kai texts: “I haven’t really slept in weeks. Nothing feels worth doing anymore. Sorry to dump this on you.”',choices:[
  {label:'Call them. Listen, ask how you can help, and offer to walk with them to the counseling center',d:{connect:10,stress:4},say:'Kai says nobody had asked like that. You walk over together tomorrow. (If a friend ever talks about wanting to die or hurt themselves, call or text 988 together, or call emergency services if they’re in danger now.)',support:true},
  {label:'Send “cheer up, everyone gets sad” and a funny video',d:{connect:-6},say:'Kai sends a thumbs up and goes quiet.'},
  {label:'Tell them to toughen up; midterms are hard for everyone',d:{connect:-12,mood:-4},say:'Kai doesn’t answer.'}]},
 {day:'Wednesday',title:'Everything at once',text:'After your shift you’re exhausted and the midterm is tomorrow. Your chest feels tight.',choices:[
  {label:'Review your notes for one focused hour, then sleep',d:{ready:8,stress:-6},say:'One hour, done. Lights out.'},
  {label:'Pull an all-nighter',d:{ready:6,energy:-30,stress:12},say:'You see 4 a.m. It does not see you back.'},
  {label:'Drop by the Wellness Center’s evening hours to talk it through, then sleep',d:{stress:-12,ready:2},say:'A peer educator walks you through a breathing exercise and a plan for tomorrow.',support:true}]},
 {day:'Thursday',title:'The midterm',text:'You sit down, turn over the page and read the first question.',choices:[{label:'Begin',d:{},say:''}]},
 {day:'Friday',title:'After the week',text:'The birthday dinner is tonight. You’re tired, but the week is done.',choices:[
  {label:'Go for an hour, then head home to rest',d:{connect:8,mood:8},say:'Cake, laughter, an early night.'},
  {label:'Skip it and sleep',d:{energy:10,connect:-6},say:'You rest. You miss the cake.'},
  {label:'Go out until 3 a.m.',d:{connect:10,energy:-16},say:'Great night. Saturday is a write-off.'}]},
];
export function exam(m:Meters){return Math.round(c(m.ready*.6+m.energy*.3+(100-m.stress)*.2));}
export function weekScore(m:Meters,examScore:number,support:number){return Math.round(c(examScore*.35+(m.energy+m.mood+(100-m.stress)+m.connect)/4*.45+support*10));}

type Stage='intro'|'evening'|'moment'|'end';
let g:{stage:Stage;day:number;m:Meters;picks:Evening[];bed:Bed;support:number;exam:number;log:string[];sleep:number[]}|null=null;
const fresh=()=>({stage:'intro' as Stage,day:0,m:{...START},picks:[] as Evening[],bed:'normal' as Bed,support:0,exam:0,log:[] as string[],sleep:[] as number[]});
export const wellness:Activity={id:'wellness',render(h:Host){g??=fresh();const G=g;
 const head=h.top('WELLNESS CENTER')+`<h1 id="panel-title">Wellness Center</h1><p class="disclaimer">A practice week, not medical advice. If you’re struggling, talk to someone you trust or a professional. In the U.S., you can call or text 988 to reach the 988 Suicide &amp; Crisis Lifeline; if someone is in immediate danger, call emergency services.</p>`;
 const meters=`<div class="meters">${meter('Energy',G.m.energy,G.m.energy<35?'warn':'ok')}${meter('Stress',G.m.stress,G.m.stress>65?'warn':'ok')}${meter('Mood',G.m.mood)}${meter('Ready for the midterm',G.m.ready)}${meter('Connection',G.m.connect)}</div>`;
 const M=MOMENTS[G.day];
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">One week, Monday to Friday. Each day brings a moment to handle, and each evening you choose two things to do and when to go to bed.</p><p class="fine">Guidelines used here: adults need at least 7 hours of sleep (CDC), and about 150 minutes of moderate activity a week (U.S. Physical Activity Guidelines).</p><div class="buttons">${btn('Start Monday','go',true)}${h.back(false)}</div>`;bindId(h,'go',()=>{G.stage='moment';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='moment'){if(M.title==='The midterm'){G.exam=exam(G.m);}
  h.panel.innerHTML=head+meters+`<div class="event"><p class="eyebrow">${M.day.toUpperCase()}</p><h2>${esc(M.title)}</h2><p>${esc(M.text)}</p>${M.title==='The midterm'?`<p><b>Your score: ${G.exam}%.</b> ${G.exam>=80?'Steady and prepared.':G.exam>=60?'Solid. Sleep and review both helped.':'Rough. Tired brains don’t retrieve well, however long you studied.'}</p>`:''}</div><div class="topics">${M.choices.map((ch,i)=>`<button class="topic" data-pick="${i}">${esc(ch.label)}</button>`).join('')}</div>`;
  on(h,'pick',i=>{const ch=M.choices[Number(i)];for(const [k,v] of Object.entries(ch.d))G.m={...G.m,[k]:c(G.m[k as keyof Meters]+(v as number))};if(ch.support)G.support++;if(ch.label.startsWith('Write the week down'))(G as {planned?:boolean}).planned=true;if(ch.say){G.log.push(`${M.day}: ${ch.say}`);h.note(ch.say,4500);}
   if(G.day>=MOMENTS.length-1){const sc=weekScore(G.m,G.exam,G.support);G.stage='end';h.finish('wellness',sc,[...(G.support?['support']:[]),...((G as {planned?:boolean}).planned?['planned']:[])]);(G as {score?:number}).score=sc;}else G.stage='evening';h.redraw();});return;}
 if(G.stage==='evening'){const two=G.picks.length===2;
  h.panel.innerHTML=head+meters+`<h2>${M.day} evening</h2><p>Choose two things to do (${G.picks.length}/2), then a bedtime.</p><div class="chips">${(Object.keys(EVENING) as Evening[]).filter(k=>k!=='shift'||M.day==='Monday').map(k=>`<button class="chip${G.picks.includes(k)?' on':''}" aria-pressed="${G.picks.includes(k)}" data-ev="${k}">${esc(EVENING[k].label)}</button>`).join('')}</div>
  <p class="group-label">Bedtime</p><div class="chips">${(Object.keys(BEDTIME) as Bed[]).map(k=>`<button class="chip${G.bed===k?' on':''}" aria-pressed="${G.bed===k}" data-bed="${k}">${esc(BEDTIME[k].label)}</button>`).join('')}</div>
  <div class="buttons">${btn('Sleep on it','sleep',true,two?'':'disabled')}</div>`;
  on(h,'ev',k=>{const e=k as Evening;G.picks=G.picks.includes(e)?G.picks.filter(x=>x!==e):G.picks.length<2?[...G.picks,e]:[G.picks[1],e];h.redraw();});on(h,'bed',k=>{G.bed=k as Bed;h.redraw();});
  bindId(h,'sleep',()=>{G.m=night(evening(G.m,G.picks),G.bed);G.sleep.push(BEDTIME[G.bed].hours);G.picks=[];G.day++;G.stage='moment';h.redraw();});return;}
 const sc=(G as {score?:number}).score??0,avg=G.sleep.length?G.sleep.reduce((a,b)=>a+b,0)/G.sleep.length:0;
 h.panel.innerHTML=head+meters+result('Your week',sc,[`Midterm: ${G.exam}%.`,`Average sleep: about ${avg.toFixed(1)} hours a night.${avg<7?' Below the 7 hours adults need; it showed in your energy.':''}`,G.support?`You reached out for support ${G.support===1?'once':G.support+' times'}: for a friend, for yourself, or both. Asking early is a skill, not a weakness.`:'Nobody needed to be alone with a hard week. Next time, try reaching out: the Wellness Center, a counselor or a friend.',...G.log.slice(-2).map(esc)],'Steady Week',h.state().acts.wellness.done)+`<div class="buttons">${btn('Try the week again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
