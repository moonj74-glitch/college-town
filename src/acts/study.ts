// Study Hall (v0.16): Sam's optional practice questions at the Writing Center's round table, on things College
// Town has already taught. A miss comes back once at the end of the round, and every answer says where in town
// it is taught, with "Show me the way" there. No gate, no badge, no score kept: the round lives in memory only.
import { type Host, btn, bindId, esc, on, rng, shuffle } from './host';
import type { Way } from '../way';
import { wayToAct } from '../way';

// The right answer is always choices[0]; the panel shuffles the order each round.
export interface Question {id:string;q:string;choices:[string,string,string];why:string;where:Way}
const KITCHEN=wayToAct('kitchen'),WELL=wayToAct('wellness'),AID=wayToAct('aid'),TIME=wayToAct('timemachine');
export const QUESTIONS:Question[]=[
 {id:'primary',q:'The 1962 Quad Courier was written the week the capsule was sealed. Theo’s zine retells a legend about it today. Which is the primary source for what happened in 1962?',choices:['The 1962 Quad Courier','Theo’s zine','Neither: they are both secondary'],why:'A primary source comes from the time, from people who were there. A zine is good evidence of what people believe now.',where:{area:'library',target:'microfilm',name:'the microfilm reader in the Hollis Library'}},
 {id:'feet',q:'One foot is exactly 0.3048 meters. How far is 20 feet?',choices:['6.096 meters','2 meters','60.96 meters'],why:'20 × 0.3048 = 6.096. Dev worked it out for the sundial’s move.',where:{area:'hill',target:'npc:dev',name:'Dev at the Night Owl'}},
 {id:'dates',q:'The Hollis statue was dedicated in 1971. The time capsule was sealed in 1962. The legend says it was buried that day under the statue, which was already standing. Can that be right?',choices:['No: in 1962 the statue wasn’t there yet','Yes: people often bury things under statues','Only if the capsule was moved in 1971'],why:'Checking the dates is how Ines showed the legend couldn’t be right.',where:{area:'library',target:'npc:ines',name:'Ines at the archive desk'}},
 {id:'pen',q:'Experiment 02 showed the doodle’s ink lines up with the communal pen on the notice board. What does that tell you?',choices:['The ink is consistent with that pen, not who used it','Who drew the label','That Theo’s marker was used'],why:'Everybody uses the pen on a string, so a match can’t point to one person. Nobody needs to be blamed.',where:{area:'lab',target:'bench',name:'the experiment bench in the Make Lab'}},
 {id:'poultry',q:'What internal temperature makes poultry safe to eat?',choices:['165°F','140°F','120°F'],why:'Poultry and reheated leftovers should reach 165°F; check with a thermometer.',where:KITCHEN},
 {id:'leftovers',q:'How soon should leftovers go into the fridge?',choices:['Within 2 hours','The next morning','Once they are completely cold, however long that takes'],why:'Bacteria grow fast between 40°F and 140°F, so refrigerate within 2 hours.',where:KITCHEN},
 {id:'hands',q:'How long should you scrub your hands with soap before cooking?',choices:['About 20 seconds','About 3 seconds','Only if they look dirty'],why:'Soap and 20 seconds of scrubbing come first in every recipe.',where:KITCHEN},
 {id:'sleep',q:'How much sleep a night do adults need?',choices:['At least 7 hours','About 5 hours','It doesn’t matter if you catch up at the weekend'],why:'At least 7 hours. In the Wellness week, short nights drain energy and raise stress the next day.',where:WELL},
 {id:'lifeline',q:'In the United States, what number reaches the Suicide & Crisis Lifeline?',choices:['988','411','311'],why:'Call or text 988. In an emergency, call emergency services.',where:WELL},
 {id:'pell',q:'Which of these do you not pay back?',choices:['A Federal Pell Grant','A Direct Unsubsidized Loan','A Parent PLUS loan'],why:'A Pell Grant is based on financial need and isn’t repaid. Loans are, and a Parent PLUS loan is in the parent’s name.',where:AID},
 {id:'unsub',q:'On an unsubsidized loan, when does interest start adding up?',choices:['Right away, even while you’re in school','Only after you graduate','Never, while you’re a student'],why:'Unsubsidized interest adds up from the start. On subsidized loans it is covered while you are enrolled at least half-time.',where:AID},
 {id:'workstudy',q:'How do you get work-study money?',choices:['You earn it by working a job','It’s a grant paid before classes start','It’s a loan you repay after graduating'],why:'Work-study is paid as you work, so it isn’t money off the bill up front.',where:AID},
 {id:'titleix',q:'What did Title IX, passed in 1972, say?',choices:['No one may be excluded from a federally funded education program because of sex','Every college must offer free tuition','Students must be 18 to enroll'],why:'One of the documented-history clippings in Ines’s Time Machine box.',where:TIME},
 {id:'ada',q:'When was the Americans with Disabilities Act signed?',choices:['July 26, 1990','June 1972','1962'],why:'Another of the documented-history clippings in Ines’s Time Machine box.',where:TIME},
 {id:'control',q:'Why does Campus Ecology keep a control plot that isn’t changed?',choices:['To tell the change’s effect apart from the year’s ups and downs','In case the first plot gets mowed by mistake','To count twice as many bees'],why:'Without a control, a good year for bees could look like your change worked.',where:wayToAct('ecology')},
 {id:'jupiter',q:'How many of Jupiter’s moons did Galileo spot as little dots beside it?',choices:['Four','One','Twelve'],why:'Dev points them out from the telescope on Library Hill.',where:{area:'hill',target:'telescope',name:'the telescope on Library Hill'}},
];
const Q=(id:string)=>QUESTIONS.find(q=>q.id===id)!;

// A round: questions still to ask (front first), the order each one's choices are shown in, and the tally.
// last is the answer just given, shown until "Next".
export interface Round {queue:string[];order:Record<string,number[]>;missed:string[];first:number;second:number;total:number;last:{id:string;pick:number;ok:boolean;again:boolean}|null}
// Questions not asked recently come first, so a few rounds cover the whole list.
export function newRound(seed:number,avoid:string[]=[],n=5):Round{const r=rng(seed),qs=shuffle(QUESTIONS,r).sort((a,b)=>+avoid.includes(a.id)-+avoid.includes(b.id)).slice(0,n);
 return {queue:qs.map(q=>q.id),order:Object.fromEntries(qs.map(q=>[q.id,shuffle([0,1,2],r)])),missed:[],first:0,second:0,total:n,last:null};}
// Answer the question at the front with choice index `pick` (0 is right). A first miss goes to the back once.
export function answer(R:Round,pick:number):Round{const id=R.queue[0];if(!id||R.last)return R;const ok=pick===0,again=R.missed.includes(id),retry=!ok&&!again;
 return {...R,queue:[...R.queue.slice(1),...(retry?[id]:[])],missed:retry?[...R.missed,id]:R.missed,first:R.first+(ok&&!again?1:0),second:R.second+(ok&&again?1:0),last:{id,pick,ok,again}};}
export const next=(R:Round):Round=>({...R,last:null});

let R:Round|null=null;let asked:string[]=[];
export function resetStudy(){R=null;}
export function study(h:Host){
 const head=h.top('HOLLIS LIBRARY')+'<h1 id="panel-title">Study Hall</h1>';
 const start=()=>{R=newRound(Math.floor(Math.random()*2147483646)+1,asked);asked=[...asked,...R.queue].slice(-10);h.redraw();};
 if(!R){h.panel.innerHTML=head+`<p class="intro">Sam pulls out a chair at the round table. “Practice questions, if you like, on things you’ve picked up around town. Nothing’s marked and nothing’s kept. Trying to remember an answer, then checking it, sticks better than reading it again. Anything you miss comes back at the end of the round.”</p><div class="buttons">${btn('Start a round (5 questions)','start',true)}${h.back(false)}</div>`;
  bindId(h,'start',start);bindId(h,'resume',h.resume);return;}
 const G=R;
 if(G.last){const q=Q(G.last.id),L=G.last;
  h.panel.innerHTML=head+`<p class="eyebrow">${L.again?'SECOND TRY':'QUESTION'}</p><h2>${esc(q.q)}</h2>
  <p class="event${L.ok?'':' warn'}"><b>${L.ok?'✓ Right.':'✗ Not quite.'}</b> ${L.ok?'':`The answer: ${esc(q.choices[0])}. `}${esc(q.why)}</p>
  <p class="fine">Where it’s taught: ${esc(q.where.name)}.${!L.ok&&!L.again?' This one comes back at the end of the round.':''}</p>
  <div class="buttons">${btn(G.queue.length?'Next question':'See how it went','next',true)}${btn('Show me the way','goto')}</div>`;
  bindId(h,'next',()=>{R=next(G);h.redraw();});bindId(h,'goto',()=>h.way(q.where));return;}
 if(!G.queue.length){const both=G.first===G.total;
  h.panel.innerHTML=head+`<div class="result"><p class="eyebrow">ROUND DONE</p><h2>${G.first} of ${G.total} on the first try${G.second?`, and ${G.second} more on the second`:''}.</h2>
  <p>${both?'“All of them. You could tutor here.”':G.first+G.second===G.total?'“See? The misses came back and you had them. That’s the trick.”':'“The ones that slip are the ones worth asking about. Ines, Dev, the Bursar, the Kitchen: everyone in town is happy to explain twice. Asking for help is a skill, not a confession.”'}</p>
  <p class="fine">Nothing from the round is saved; it’s only practice.</p></div><div class="buttons">${btn('Another round','start',true)}${h.back(false)}</div>`;
  bindId(h,'start',start);bindId(h,'resume',h.resume);return;}
 const q=Q(G.queue[0]),again=G.missed.includes(q.id),asked1=G.total-G.queue.filter(id=>!G.missed.includes(id)).length+1;
 h.panel.innerHTML=head+`<p class="eyebrow">${again?'SECOND TRY':`QUESTION ${Math.min(asked1,G.total)} OF ${G.total}`}</p><h2>${esc(q.q)}</h2><div class="topics">${G.order[q.id].map(i=>`<button class="topic" data-pick="${i}">${esc(q.choices[i])}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
 on(h,'pick',v=>{R=answer(G,Number(v));h.redraw();});bindId(h,'resume',h.resume);}
