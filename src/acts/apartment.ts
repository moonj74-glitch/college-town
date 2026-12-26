// Real-World Apartment: three months in Apartment 3B. Pick a place, plan each month, live through
// what happens, recover from mistakes. All money is made up and illustrative.
import { type Activity, type Host, esc, btn, money, meter, on, bindId, rng, shuffle, result } from './host';

export const INCOME=1650; // take-home pay a month from two part-time jobs (illustrative)
export const PHONE=45;
export interface Unit {id:'studio'|'shared'|'house';name:string;rent:number;utilities:number;comfort:number;note:string;roommates:boolean}
export const UNITS:Unit[]=[
 {id:'studio',name:'Studio, on your own',rent:950,utilities:110,comfort:70,roommates:false,note:'Quiet and private. Every bill is yours.'},
 {id:'shared',name:'Two-bedroom, shared with Jordan',rent:600,utilities:60,comfort:60,roommates:true,note:'Half the rent and utilities. Jordan is friendly, works nights and is not a morning person.'},
 {id:'house',name:'Room in a house with three others',rent:520,utilities:45,comfort:50,roommates:true,note:'The cheapest. Four people, one bathroom, one very full fridge.'},
];
export const FOOD={cook:{label:'Cook most meals',cost:230,comfort:0},mix:{label:'Cook some, eat out some',cost:330,comfort:4},out:{label:'Eat out most days',cost:520,comfort:8}} as const;
export const RIDE={bus:{label:'Monthly bus pass',cost:50},bike:{label:'Bike (tune-ups and a lock)',cost:15},car:{label:'Car (payment, gas, insurance)',cost:390}} as const;
export const SAVE_OPTS=[0,50,100,200] as const;
export type Food=keyof typeof FOOD;export type Ride=keyof typeof RIDE;
export interface Plan {food:Food;ride:Ride;save:number;insure:boolean}
export interface Life {unit:Unit;month:number;cash:number;fund:number;comfort:number;late:number;overdrafts:number;recovered:boolean;paid:boolean[];log:string[]}

export function monthlyCosts(u:Unit,p:Plan){return {rent:u.rent,utilities:u.utilities,food:FOOD[p.food].cost,ride:RIDE[p.ride].cost,phone:PHONE,insurance:p.insure?15:0,savings:p.save};}
export const total=(c:Record<string,number>)=>Object.values(c).reduce((a,b)=>a+b,0);
export function startLife(u:Unit):Life{return {unit:u,month:0,cash:250,fund:0,comfort:u.comfort,late:0,overdrafts:0,recovered:false,paid:[],log:[]};}
// Pay day and bills. Rent comes first; whatever is left covers the rest. Savings go to the emergency fund.
export function payMonth(l:Life,p:Plan):Life{const c=monthlyCosts(l.unit,p);const cash=l.cash+INCOME-total(c);
 return {...l,cash,fund:l.fund+p.save,comfort:clamp(l.comfort+FOOD[p.food].comfort),paid:[...l.paid,true]};}
export const clamp=(n:number,a=0,b=100)=>Math.max(a,Math.min(b,n));

export interface Choice {label:string;cash?:number;fund?:number;comfort?:number;say:string}
export interface Event {id:string;title:string;text:string;when?:(l:Life,p:Plan)=>boolean;choices:(l:Life,p:Plan)=>Choice[]}
export const EVENTS:Event[]=[
 {id:'phone',title:'Crack.',text:'Your phone slides off the counter. The screen is a spiderweb, but it still works.',choices:()=>[
  {label:'Repair it now ($120)',cash:-120,say:'Fixed. Expensive, but done.'},
  {label:'Put on a $15 case and live with the crack',cash:-15,comfort:-4,say:'It works. You squint a lot.'}]},
 {id:'dishes',title:'The dishes',text:'Dishes have been piling up for four days. They aren’t yours.',when:l=>l.unit.roommates,choices:()=>[
  {label:'Talk it through and make a chore chart together',comfort:8,say:'Awkward for five minutes, better for months.'},
  {label:'Say nothing and stew',comfort:-10,say:'The dishes stay. So does the mood.'},
  {label:'Do them all yourself, again',comfort:-4,say:'Clean kitchen. Slightly resentful you.'}]},
 {id:'cold',title:'Cold snap',text:'A week of freezing nights. The heat runs all the time.',choices:(l)=>[
  {label:`Keep it warm (+${money(l.unit.roommates?40:70)} on the bill)`,cash:l.unit.roommates?-40:-70,say:'Toasty. The bill noticed.'},
  {label:'Turn it down two degrees and wear a sweater (+$25)',cash:-25,comfort:-3,say:'Sweater season, a little early.'}]},
 {id:'shift',title:'Extra shift?',text:'The Beanery is short-staffed Saturday and asks if you can cover.',choices:()=>[
  {label:'Take the shift (+$140)',cash:140,comfort:-4,say:'Tired, but $140 ahead.'},
  {label:'Say no; you need the rest',comfort:3,say:'You sleep in. It’s glorious.'}]},
 {id:'birthday',title:'Birthday dinner',text:'Your friend’s birthday dinner is at a restaurant downtown.',choices:()=>[
  {label:'Go ($45 with tip)',cash:-45,comfort:5,say:'A great night.'},
  {label:'Suggest a potluck instead ($12 for a dish)',cash:-12,comfort:5,say:'Everyone brings something. It’s better than the restaurant.'},
  {label:'Skip it',comfort:-6,say:'You save money and miss the stories.'}]},
 {id:'ride',title:'Getting around',text:'Something goes wrong on the way to work.',choices:(_l,p)=>p.ride==='car'?[
  {label:'Fix the brakes now ($260)',cash:-260,say:'Safe to drive again.'},{label:'Take the bus for a week while you save up ($15)',cash:-15,comfort:-3,say:'Slower, but you get to read on the bus.'}]
  :p.ride==='bike'?[{label:'Patch the flat yourself ($8 kit)',cash:-8,say:'Hands greasy, problem solved.'},{label:'Shop repair ($25)',cash:-25,say:'Fixed while you wait.'}]
  :[{label:'Fares went up $10. Pay it',cash:-10,say:'Annoying, but small.'},{label:'Walk the short trips this month',comfort:-2,say:'Good for the legs.'}]},
 {id:'groceries',title:'Prices are up',text:'Groceries cost more this month.',choices:(_l,p)=>p.food==='cook'?[{label:'Plan meals around what’s on sale (+$10)',cash:-10,say:'Rice and beans had a big month.'},{label:'Buy the usual (+$30)',cash:-30,say:'Same cart, bigger total.'}]:[{label:'Cook a few more meals at home (+$5)',cash:-5,say:'Cheaper than you expected.'},{label:'Keep eating out (+$45)',cash:-45,say:'Restaurants raised prices too.'}]},
 {id:'leak',title:'Drip, drip',text:'The upstairs neighbor’s pipe leaks onto your laptop.',choices:(_l,p)=>p.insure?[{label:'Call your renter’s insurance',cash:-50,say:'They cover the laptop after the $50 deductible. Worth every $15.'}]:[{label:'Replace the laptop yourself ($450)',cash:-450,say:'Painful. Renter’s insurance would have covered most of it.'},{label:'Borrow a friend’s old one for now',comfort:-6,say:'It works, slowly.'}]},
 {id:'paycheck',title:'Late paycheck',text:'Your paycheck will land five days after rent is due.',choices:(l)=>[
  {label:'Email the landlord now and ask for a short extension',comfort:2,say:'Mr. Pruitt says thanks for the heads-up. No fee.'},
  {label:'Say nothing and pay late ($50 fee)',cash:-50,fund:0,say:'The late fee arrives on time.'}]},
];
// Three events a month, never the same one twice in a game, and only ones that make sense for your place.
export function deal(seed:number,l:Life,p:Plan,used:string[]){const r=rng(seed);return shuffle(EVENTS.filter(e=>!used.includes(e.id)&&(!e.when||e.when(l,p))),r).slice(0,3);}
export function apply(l:Life,c:Choice):Life{return {...l,cash:l.cash+(c.cash??0),fund:l.fund+(c.fund??0),comfort:clamp(l.comfort+(c.comfort??0)),log:[...l.log,c.say]};}
export interface Fix {id:string;label:string;run:(l:Life)=>Life}
// Ways out of a negative balance. Every one of them works; some cost more than others.
export const FIXES:Fix[]=[
 {id:'fund',label:'Use your emergency fund',run:l=>{const use=Math.min(l.fund,-l.cash);return {...l,fund:l.fund-use,cash:l.cash+use};}},
 {id:'shifts',label:'Pick up two extra shifts (+$280, tiring)',run:l=>({...l,cash:l.cash+280,comfort:clamp(l.comfort-8)})},
 {id:'sell',label:'Sell the bike rack and old textbooks (+$90)',run:l=>({...l,cash:l.cash+90})},
 {id:'plan',label:'Call the utility company for a payment plan (+$100 now, $10 fee)',run:l=>({...l,cash:l.cash+90})},
 {id:'borrow',label:'Ask family or a friend for a small loan you’ll repay ($150)',run:l=>({...l,cash:l.cash+150,comfort:clamp(l.comfort-3)})},
];
// Each way back works once in a game, and the fund only while there is something in it.
export const fixesLeft=(l:Life,used:string[])=>FIXES.filter(f=>(f.id!=='fund'||l.fund>0)&&!used.includes(f.id));
// Going below zero costs a $35 fee once per month.
export function overdraft(l:Life):Life{return {...l,cash:l.cash-35,overdrafts:l.overdrafts+1};}
export function score(l:Life){const fund=Math.min(30,l.fund/12),comfort=l.comfort*.3,clean=l.overdrafts?0:25,cash=l.cash>=0?15:0;return Math.round(clamp(fund+comfort+clean+cash));}

let g:{stage:'pick'|'plan'|'event'|'month'|'fix'|'end';life?:Life;plan:Plan;events:Event[];step:number;used:string[];usedFixes:string[];seed:number}|null=null;
const newGame=():NonNullable<typeof g>=>({stage:'pick',plan:{food:'cook',ride:'bus',save:50,insure:false},events:[],step:0,used:[],usedFixes:[],seed:Date.now()%100000});
export const apartment:Activity={id:'apartment',render(h:Host){g??=newGame();const G=g;
 const head=h.top('APARTMENT 3B')+`<h1 id="panel-title">Real-World Apartment</h1>`;
 const stats=(l:Life)=>`<div class="meters">${meter('Comfort',l.comfort,l.comfort<40?'warn':'ok')}</div><p class="money-line">Cash <b class="${l.cash<0?'neg':''}">${money(l.cash)}</b> · Emergency fund <b>${money(l.fund)}</b> · Month ${Math.min(3,l.month+1)} of 3</p>`;
 if(G.stage==='pick'){h.panel.innerHTML=head+`<p class="intro">Three months on your own, or nearly. Take-home pay is ${money(INCOME)} a month from two part-time jobs. Rent is due on the first.</p><p class="fine">A simulation with made-up, illustrative numbers.</p><div class="cards">${UNITS.map(u=>`<button class="card" data-unit="${u.id}"><b>${esc(u.name)}</b><span>Rent ${money(u.rent)} · utilities about ${money(u.utilities)}</span><small>${esc(u.note)}</small></button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'unit',id=>{G.life=startLife(UNITS.find(u=>u.id===id)!);G.stage='plan';h.flag('apartment','u-'+id);h.redraw();});bindId(h,'resume',h.resume);return;}
 const l=G.life!;
 if(G.stage==='plan'){const c=monthlyCosts(l.unit,G.plan),left=l.cash+INCOME-total(c);
  const opt=(group:string,val:string,label:string,cost:number,sel:boolean)=>`<button class="chip${sel?' on':''}" aria-pressed="${sel}" data-${group}="${val}">${esc(label)} <small>${money(cost)}</small></button>`;
  h.panel.innerHTML=head+stats(l)+`<h2>Plan month ${l.month+1}</h2><p class="fine">You have ${money(l.cash)} plus ${money(INCOME)} pay.</p>
  <p class="group-label">Food</p><div class="chips">${(Object.keys(FOOD) as Food[]).map(k=>opt('food',k,FOOD[k].label,FOOD[k].cost,G.plan.food===k)).join('')}</div>
  <p class="group-label">Getting to work</p><div class="chips">${(Object.keys(RIDE) as Ride[]).map(k=>opt('ride',k,RIDE[k].label,RIDE[k].cost,G.plan.ride===k)).join('')}</div>
  <p class="group-label">Into your emergency fund</p><div class="chips">${SAVE_OPTS.map(v=>opt('save',String(v),v?`Save ${money(v)}`:'Save nothing',v,G.plan.save===v)).join('')}</div>
  <p class="group-label">Renter’s insurance</p><div class="chips">${opt('insure','1','Yes, $15 a month',15,G.plan.insure)}${opt('insure','0','No',0,!G.plan.insure)}</div>
  <table class="budget"><tr><td>Rent</td><td>${money(c.rent)}</td></tr><tr><td>Utilities</td><td>${money(c.utilities)}</td></tr><tr><td>Food</td><td>${money(c.food)}</td></tr><tr><td>Transportation</td><td>${money(c.ride)}</td></tr><tr><td>Phone</td><td>${money(c.phone)}</td></tr><tr><td>Insurance</td><td>${money(c.insurance)}</td></tr><tr><td>Emergency fund</td><td>${money(c.savings)}</td></tr><tr class="sum"><td>Left after bills</td><td class="${left<0?'neg':''}">${money(left)}</td></tr></table>
  ${left<0?'<p class="warn-line">That plan spends more than you have. Change something, or the month starts in the red.</p>':left<100?'<p class="warn-line">Not much cushion for surprises.</p>':''}
  <div class="buttons">${btn('Live the month','live',true)}${h.back(false)}</div>`;
  on(h,'food',v=>{G.plan.food=v as Food;h.redraw();});on(h,'ride',v=>{G.plan.ride=v as Ride;h.redraw();});on(h,'save',v=>{G.plan.save=Number(v);h.redraw();});on(h,'insure',v=>{G.plan.insure=v==='1';h.redraw();});
  bindId(h,'live',()=>{G.life=payMonth(l,G.plan);G.events=deal(G.seed+l.month*7,G.life,G.plan,G.used);G.used.push(...G.events.map(e=>e.id));G.step=0;G.stage='event';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='event'){const e=G.events[G.step],cs=e.choices(l,G.plan);
  h.panel.innerHTML=head+stats(l)+`<div class="event"><p class="eyebrow">MONTH ${l.month+1} · ${G.step+1} OF ${G.events.length}</p><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p></div><div class="topics">${cs.map((c,i)=>`<button class="topic" data-pick="${i}">${esc(c.label)}</button>`).join('')}</div>`;
  on(h,'pick',i=>{const c=cs[Number(i)];G.life=apply(l,c);if(e.id==='paycheck'&&c.cash)G.life.late++;h.note(c.say,3500);G.step++;if(G.step>=G.events.length){if(G.life.cash<0){G.life=overdraft(G.life);G.stage='fix';}else G.stage='month';}h.redraw();});return;}
 if(G.stage==='fix'){const left=fixesLeft(l,G.usedFixes);h.panel.innerHTML=head+stats(l)+`<div class="event warn"><h2>You’re ${money(-l.cash)} short.</h2><p>The bank charged a $35 overdraft fee. Mistakes happen; what matters is the next step. ${left.length?'Pick a way back to zero.':'You have used every way back this game has, so this debt goes with you.'}</p></div><div class="topics">${left.length?left.map(f=>`<button class="topic" data-fix="${f.id}">${esc(f.label)}</button>`).join(''):`<button class="topic" data-carry="1">Carry the debt and go on</button>`}</div>`;
  on(h,'carry',()=>{G.stage='month';h.redraw();});
  on(h,'fix',id=>{G.usedFixes.push(id);const n={...FIXES.find(f=>f.id===id)!.run(l),recovered:true};G.life=n;if(n.cash>=0){G.stage='month';h.flag('apartment','recovered');}h.redraw();});return;}
 if(G.stage==='month'){const last=l.month>=2;h.panel.innerHTML=head+stats(l)+`<h2>Month ${l.month+1} done</h2><ul class="clues">${l.log.slice(-3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>Rent is paid for the month. ${l.cash<0?`You still owe ${money(-l.cash)}, and it comes out of next month.`:l.cash<120?'Money is tight going into next month.':'You have some breathing room.'}</p><div class="buttons">${btn(last?'See how it went':'Plan the next month','next',true)}</div>`;
  bindId(h,'next',()=>{if(last){G.stage='end';const sc=score(l);h.finish('apartment',sc);}else{G.life={...l,month:l.month+1,log:[]};G.stage='plan';}h.redraw();});return;}
 const sc=score(l),done=h.state().acts.apartment.done;
 h.panel.innerHTML=head+result('Three months, rent paid every time',sc,[`Emergency fund: ${money(l.fund)}. A fund of a few hundred dollars turns most surprises into an annoyance instead of a crisis.`,`Comfort: ${Math.round(l.comfort)}/100 in the ${esc(l.unit.name.toLowerCase())}.`,l.overdrafts?l.cash<0?`You went below zero ${l.overdrafts} time${l.overdrafts>1?'s':''}, and you still owe ${money(-l.cash)}. The fee each time is what makes a debt grow.`:`You went below zero ${l.overdrafts} time${l.overdrafts>1?'s':''} and recovered. That counts.`:'You never went below zero.',`Cash at the end: ${money(l.cash)}.`],'Rent Paid',done)+`<div class="buttons">${btn('Try a different apartment','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=newGame();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
export const resetApartment=()=>{g=null;};
