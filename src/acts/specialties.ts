// Career specialties (v0.20): where each try-out's job can go. Three short shifts for each profession, each with three
// tasks of different kinds, and what that work is really like. They are offered beside the try-out, never required.
// Everything is made up for teaching: no real cars, code, people or kitchens.
//
// ALL WORDING IN THIS FILE IS DRAFT, awaiting Jason's review (REVIEW_SHEET.md section 21). The right answer is written
// first in every list; the game mixes them.
import { type Host, type Lesson, esc, btn, bindId, on, mixed, mixedSteps, teach, showLesson, choiceLesson } from './host';
import { HANDS, type HandId } from '../content';
import { flagHand } from '../state';

export interface ChoiceTask {kind:'choice';id:string;title:string;text:string;choices:{id:string;label:string;points:number;say:string}[]}
export interface OrderTask {kind:'order';id:string;title:string;text:string;steps:{id:string;label:string;after:string[]}[];why:string}
export interface PickTask {kind:'pick';id:string;title:string;text:string;items:{id:string;label:string;ok:boolean;say:string}[]}
export interface ReadTask {kind:'read';id:string;title:string;text:string;rows:{id:string;label:string;value:string}[];odd:string;why:string}
export type Task=ChoiceTask|OrderTask|PickTask|ReadTask;
export interface Specialty {id:string;name:string;line:string;tasks:Task[];work:string;path:string}
export type CareerHand='career-mechanic'|'career-coding'|'career-chef';

export const SPECIALTIES:Record<CareerHand,Specialty[]>={
 'career-mechanic':[
  {id:'brakes',name:'Brakes and tires',line:'The parts that stop the car, and the parts that touch the road.',tasks:[
   {kind:'read',id:'pads',title:'Four pads, four numbers',text:'You measured the brake pads at each wheel. On this car the shop replaces pads at 3 mm. Tap the reading that needs work.',rows:[{id:'fl',label:'Front left',value:'7 mm'},{id:'fr',label:'Front right',value:'2 mm'},{id:'rl',label:'Rear left',value:'6 mm'},{id:'rr',label:'Rear right',value:'6 mm'}],odd:'fr',why:'2 mm is under the shop’s line. One front pad this much thinner than its partner is a clue too: something on that side may be sticking. Replace both front sides, and find out why.'},
   {kind:'choice',id:'pedal',title:'The sinking pedal',text:'You hold the brake at a stop, and the pedal slowly sinks to the floor. What now?',choices:[
    {id:'leak',label:'Keep the car here and look for where the pressure is going',points:10,say:'A sinking pedal can mean leaking fluid or a worn master cylinder. Either way, nobody drives it until it is fixed.'},
    {id:'topup',label:'Top up the brake fluid and send it home',points:0,say:'Fluid doesn’t get used up. Topping up hides a leak until the day the brakes don’t work.'},
    {id:'pads',label:'Fit new front pads and see if that helps',points:0,say:'Thin pads grind and squeal. They don’t make the pedal sink, so this fixes the wrong thing.'}]},
   {kind:'order',id:'wheel',title:'Put the wheel back on',text:'The brakes are done. Tap the steps in the order you would do them.',steps:[{id:'hand',label:'Start every lug nut by hand',after:[]},{id:'snug',label:'Snug them in a star pattern, wheel still off the ground',after:['hand']},{id:'lower',label:'Lower the car onto its tires',after:['snug']},{id:'torque',label:'Tighten to the car’s own number with a torque wrench, in a star again',after:['lower']}],why:'By hand first, so no thread is damaged. The star pattern pulls the wheel on flat, and the torque wrench makes it tight enough without being too tight.'}],
   work:'Steady, physical work with a clear result: the car stops straight. Many new technicians start here.',
   path:'The same start as any mechanic. In the US, ASE has separate certificates for brakes and for suspension and steering.'},
  {id:'electrical',name:'Electrical and diagnostics',line:'Finding a fault you can’t see, with a meter and patience.',tasks:[
   {kind:'read',id:'volts',title:'Is it charging?',text:'With the engine running, a healthy charging system usually shows about 13.5 to 14.7 volts at the battery. Tap the reading that points to the fault.',rows:[{id:'off',label:'Battery, engine off',value:'12.6 V'},{id:'fuse',label:'Fuse box, engine off',value:'12.6 V'},{id:'run',label:'Battery, engine running',value:'12.3 V'}],odd:'run',why:'The voltage should rise when the engine runs. It dropped, so the battery is running the car alone. Check the belt, the wiring and the alternator before blaming the battery.'},
   {kind:'choice',id:'fuse2',title:'The fuse that keeps blowing',text:'The radio’s fuse blew. You put in a new one, and it blew at once.',choices:[
    {id:'short',label:'Look for the short circuit before fitting another',points:10,say:'The fuse is doing its job. Something in that circuit is letting too much current through, and that is what needs fixing.'},
    {id:'bigger',label:'Fit a bigger fuse so it holds',points:0,say:'Then the wire becomes the weak point. It heats up inside the dash, and that is how car fires start.'},
    {id:'again',label:'Keep trying new fuses of the same size',points:0,say:'Each one will blow for the same reason. The fuse isn’t the fault.'}]},
   {kind:'order',id:'code',title:'Chase a warning light',text:'The engine light is on. Tap the steps in the order you would do them.',steps:[{id:'read',label:'Read the code and write it down',after:[]},{id:'look',label:'Look up what the code means on this exact car',after:['read']},{id:'test',label:'Test the part and its wiring',after:['look']},{id:'fix',label:'Repair what the test proved',after:['test']},{id:'drive',label:'Clear the code and drive, to see that it stays away',after:['fix']}],why:'A code names a circuit, not a broken part. Testing before buying parts is most of what a diagnostic technician is paid for.'}],
   work:'Slow thinking and careful notes. You may spend an hour finding a fault that takes five minutes to repair.',
   path:'Mechanic training plus extra electrical classes. In the US, ASE has a certificate for electrical and electronic systems.'},
  {id:'ev',name:'Hybrid and electric cars',line:'High-voltage batteries, motors, and rules that keep you alive.',tasks:[
   {kind:'choice',id:'orange',title:'The orange cable',text:'You spot a thick orange cable under a hybrid. Its cover is scraped open. You are not trained on high voltage.',choices:[
    {id:'stop',label:'Touch nothing, keep people back and get the high-voltage technician',points:10,say:'Orange means high voltage. It can kill, even with the car switched off. Only someone trained and equipped goes near it.'},
    {id:'tape',label:'Wrap it in electrical tape for now',points:0,say:'Tape isn’t made for this, and getting close enough to wrap it is the danger.'},
    {id:'warm',label:'Feel whether the cable is warm',points:0,say:'You can’t feel whether a cable is live before it is too late. Never touch it.'}]},
   {kind:'order',id:'down',title:'Watch a trained technician power it down',text:'You are watching, not doing. Tap the steps in the order the technician does them.',steps:[{id:'key',label:'Switch the car off and put the key well away',after:[]},{id:'gloves',label:'Check the rated gloves for damage, then put them on',after:['key']},{id:'plug',label:'Disconnect the high-voltage battery the way the maker says',after:['gloves']},{id:'wait',label:'Wait as long as the maker says',after:['plug']},{id:'zero',label:'Prove with a meter that the voltage is gone',after:['wait']}],why:'Parts of the system hold their charge after it is disconnected, which is why there is a wait. And nobody trusts it until a meter says so.'},
   {kind:'read',id:'cells',title:'One weak group',text:'A battery pack is many small groups in a row, and they should all read nearly the same. Tap the one that doesn’t belong.',rows:[{id:'g1',label:'Group 1',value:'3.91 V'},{id:'g2',label:'Group 2',value:'3.90 V'},{id:'g3',label:'Group 3',value:'3.92 V'},{id:'g4',label:'Group 4',value:'3.42 V'},{id:'g5',label:'Group 5',value:'3.91 V'}],odd:'g4',why:'The weakest group holds back the whole pack. The next step is finding out why it is low, not swapping the entire battery.'}],
   work:'Part mechanic, part electrician. There are fewer oil changes, more computers, and strict safety rules every single time.',
   path:'Mechanic training first, then high-voltage safety training, often from a carmaker. In the US, ASE has a hybrid and electric specialist certificate.'}],
 'career-coding':[
  {id:'web',name:'Front end: what people see',line:'Buttons, pages and screens that work for everybody.',tasks:[
   {kind:'pick',id:'button',title:'A button for everyone',text:'You are building a “Sign up” button. Tap everything you would do, and leave the rest.',items:[{id:'label',label:'Give it clear words, not just a picture',ok:true,say:'A screen reader can say words out loud. It can’t guess what a picture means.'},{id:'keys',label:'Make it work from the keyboard',ok:true,say:'Many people can’t use a mouse.'},{id:'contrast',label:'Check that the words stand out from the color behind them',ok:true,say:'Pale gray on white disappears in sunlight, and for many eyes everywhere.'},{id:'red',label:'Show a mistake by turning the box red, with no words',ok:false,say:'Some people can’t see that red. Say what went wrong in words as well.'},{id:'tiny',label:'Make it tiny so the page looks clean',ok:false,say:'Thumbs are bigger than mouse pointers.'}]},
   {kind:'read',id:'slow',title:'The slow page',text:'This page takes far too long to open. Here is what it loads. Tap what you would fix first.',rows:[{id:'css',label:'Page styles',value:'40 KB'},{id:'font',label:'Lettering',value:'90 KB'},{id:'photo',label:'Photo at the top',value:'6,200 KB'},{id:'js',label:'Page code',value:'180 KB'}],odd:'photo',why:'The photo is twenty times bigger than everything else put together. Saving it at the size it is shown fixes most of the wait in one step.'},
   {kind:'choice',id:'sideways',title:'It slides sideways',text:'On a phone, the page can be pushed sideways and the words run off the edge.',choices:[
    {id:'find',label:'Find what is wider than the screen and let it shrink',points:10,say:'Usually one thing has a fixed width. Fix that, and the whole page fits again.'},
    {id:'hide',label:'Hide the part that sticks out',points:0,say:'Then the words are cut off, and nobody can reach them at all.'},
    {id:'laptop',label:'Add a note asking people to use a laptop',points:0,say:'For many people the phone is the only computer they have.'}]}],
   work:'Half building, half looking. You try your own work on small screens, slow connections and with the mouse unplugged.',
   path:'A degree, a bootcamp or teaching yourself. A few finished pages you can show matter a lot.'},
  {id:'data',name:'Data',line:'Turning a pile of numbers into an honest answer.',tasks:[
   {kind:'read',id:'rain',title:'The strange Thursday',text:'A class wrote down the rain each day. Before you make a chart, tap the number you would check first.',rows:[{id:'mon',label:'Monday',value:'4 mm'},{id:'tue',label:'Tuesday',value:'0 mm'},{id:'wed',label:'Wednesday',value:'5 mm'},{id:'thu',label:'Thursday',value:'480 mm'},{id:'fri',label:'Friday',value:'3 mm'}],odd:'thu',why:'Maybe somebody lost a decimal point, or maybe there was a flood. Ask, and look at the notebook. Don’t change it or drop it without saying so.'},
   {kind:'choice',id:'typical',title:'A typical paycheck',text:'Four people on a team are paid $50 a day. The boss is paid $250. A headline says, “Average pay here is $90!” Which number is closest to what a typical person there gets?',choices:[
    {id:'median',label:'$50, the one in the middle when you line them up',points:10,say:'The average really is $90, but nobody is paid that. One big number pulled it up. The middle one, the median, tells you more here.'},
    {id:'mean',label:'$90, because averages are always the fairest',points:0,say:'The arithmetic is right, but nobody on the team gets $90. One big number can pull an average a long way.'},
    {id:'top',label:'$250, because it is the highest',points:0,say:'That is one person out of five.'}]},
   {kind:'order',id:'question',title:'From a question to an answer',text:'“Do more students visit the library when it rains?” Tap the steps in order.',steps:[{id:'ask',label:'Write the question down',after:[]},{id:'gather',label:'Collect the visits and the weather for the same days',after:['ask']},{id:'clean',label:'Look for gaps and mistakes',after:['gather']},{id:'chart',label:'Make a chart',after:['clean']},{id:'say',label:'Say what it shows, and what it can’t show',after:['chart']}],why:'The question comes first, or you will find whatever you were hoping for. The last step matters just as much: rain and visits going together doesn’t prove that one causes the other.'}],
   work:'More cleaning than charting. Most of the time goes into finding out whether the numbers can be trusted.',
   path:'Often a degree with statistics or computing. Smaller jobs start with spreadsheets and a database class.'},
  {id:'security',name:'Security',line:'Thinking like a burglar so you can lock the right door.',tasks:[
   {kind:'choice',id:'phish',title:'“Your account closes today”',text:'A message says it is from the IT desk. It wants your password within the hour, or your account closes.',choices:[
    {id:'report',label:'Don’t answer. Report it to the IT desk at the address you already use',points:10,say:'Hurry and a password are the two signs. A real IT desk doesn’t need your password.'},
    {id:'ask',label:'Write back and ask whether it is real',points:0,say:'The person who wrote it will say yes. Check some other way.'},
    {id:'send',label:'Send it quickly and change it later',points:0,say:'A few minutes is all they need.'}]},
   {kind:'pick',id:'habits',title:'Good locks',text:'Tap the habits you would teach a new team.',items:[{id:'unique',label:'A different password for every account, kept in a password manager',ok:true,say:'When one site leaks, the others stay locked.'},{id:'two',label:'A second step when signing in',ok:true,say:'A stolen password alone is no longer enough.'},{id:'update',label:'Install updates soon',ok:true,say:'Many break-ins use a hole that was already fixed.'},{id:'shared',label:'One login the whole team shares',ok:false,say:'Then nobody can tell who did what, and it can’t be taken back from one person.'},{id:'incode',label:'Keep the password written in the program’s code',ok:false,say:'Everyone who ever sees the code has it, for good.'}]},
   {kind:'order',id:'laptop',title:'The stolen laptop',text:'Someone’s work laptop was stolen from a bus. Tap the steps in the order you would do them.',steps:[{id:'cut',label:'Cut off everything the laptop could reach',after:[]},{id:'keys',label:'Change the passwords that were saved on it',after:['cut']},{id:'logs',label:'Check whether anybody has used it to get in',after:['cut']},{id:'tell',label:'Tell the people whose information was touched',after:['logs']},{id:'next',label:'Write down what to do differently next time',after:['tell']}],why:'Close the door first, then look around. The person who reported it did the right thing. If people are blamed, the next one will wait before telling you.'}],
   work:'Quiet days of checking and teaching, and now and then a very long one. A lot of the job is explaining things kindly.',
   path:'Many people start at a help desk or with networks. Beginner certificates such as CompTIA Security+ are common in the US.'}],
 'career-chef':[
  {id:'baking',name:'Baking and pastry',line:'Early mornings, exact weights, and dough that is alive.',tasks:[
   {kind:'choice',id:'scale',title:'Rolls for thirty',text:'The recipe makes 12 rolls with 500 g of flour. You need 30. How much flour?',choices:[
    {id:'right',label:'1,250 g',points:10,say:'30 is two and a half times 12, and two and a half times 500 is 1,250. Everything else gets multiplied the same way.'},
    {id:'three',label:'1,500 g',points:0,say:'That is three times the recipe, enough for 36 rolls.'},
    {id:'add',label:'518 g',points:0,say:'That adds 18, because you need 18 more rolls. Recipes grow by multiplying, not adding.'}]},
   {kind:'order',id:'bread',title:'A plain loaf',text:'Tap the steps in the order a baker does them.',steps:[{id:'mix',label:'Weigh and mix',after:[]},{id:'knead',label:'Knead until smooth',after:['mix']},{id:'rise',label:'Let it rise',after:['knead']},{id:'shape',label:'Shape the loaf',after:['rise']},{id:'proof',label:'Let the shaped loaf rise again',after:['shape']},{id:'bake',label:'Bake',after:['proof']}],why:'Kneading builds the stretchy net that holds the gas. The first rise fills it. Shaping knocks some of it out, so the loaf needs a second one.'},
   {kind:'choice',id:'flat',title:'The dough that never rose',text:'It has been two hours, and the dough is as flat as when you left it. Your helper mixed the yeast into boiling water.',choices:[
    {id:'dead',label:'The boiling water killed the yeast. Start again with warm water',points:10,say:'Yeast is alive. Warm water wakes it up, and boiling water kills it.'},
    {id:'wait',label:'Give it two more hours',points:0,say:'Dead yeast won’t come back, however long you wait.'},
    {id:'hot',label:'Bake it anyway in a hotter oven',points:0,say:'You would get a very hard, very flat loaf. The bubbles have to be there first.'}]}],
   work:'Many bakers start long before sunrise. The work is calmer than a dinner rush, and it is heavy: flour comes in big sacks.',
   path:'A baking and pastry program, or starting as a helper in a bakery and learning on the job.'},
  {id:'care',name:'Cooking for schools and hospitals',line:'Hundreds of meals, and some of them have to be exactly right.',tasks:[
   {kind:'pick',id:'nuts',title:'One tray with no nuts',text:'A child with a nut allergy is having lunch. Tap everything you would do, and leave the rest.',items:[{id:'labels',label:'Read every label, the sauce included',ok:true,say:'Nuts hide in sauces, crumbs and oils.'},{id:'hands',label:'Wash your hands and put on fresh gloves',ok:true,say:'A trace on a glove can be enough.'},{id:'clean',label:'Use a clean board, a clean pan and clean tools',ok:true,say:'A quick wipe isn’t enough. Wash them.'},{id:'name',label:'Mark the tray and hand it over yourself',ok:true,say:'The right food on the wrong tray is still the wrong food.'},{id:'pickout',label:'Pick the nuts out of the usual dish',ok:false,say:'What the nuts touched is still there.'},{id:'oil',label:'Fry it in the oil you used for the nut dish',ok:false,say:'The oil carries the nuts with it.'}]},
   {kind:'read',id:'log',title:'The ten o’clock check',text:'In this kitchen, hot food waits at 60 °C (140 °F) or more and cold food at 5 °C (41 °F) or less. Tap the one that is wrong.',rows:[{id:'milk',label:'Milk, in the fridge',value:'4 °C (39 °F)'},{id:'soup',label:'Soup, on the hot counter',value:'71 °C (160 °F)'},{id:'rice',label:'Rice, on the hot counter',value:'43 °C (109 °F)'},{id:'salad',label:'Salad, in the fridge',value:'3 °C (37 °F)'}],odd:'rice',why:'43 °C (109 °F) is right in the range where germs grow fastest. Nobody knows how long it has been there, so it is thrown out, and somebody checks the counter.'},
   {kind:'choice',id:'milk2',title:'“Is there milk in this?”',text:'A student asks about the soup. You didn’t make it.',choices:[
    {id:'check',label:'“Let me check.” Then read the recipe and the labels',points:10,say:'“I’ll check” is the best answer in any kitchen. It takes a minute, and a guess can put someone in the hospital.'},
    {id:'guess',label:'“I don’t think so.”',points:0,say:'It sounds friendly, and it is a guess. Somebody’s health depends on it.'},
    {id:'taste',label:'“Try a little and see.”',points:0,say:'For someone with an allergy, a little can be far too much.'}]}],
   work:'More regular hours than most restaurants, big pots, careful lists. You rarely hear applause, and people count on you every day.',
   path:'Kitchen experience and a food safety certificate. Some places add training in special diets.'},
  {id:'lead',name:'Running a kitchen',line:'The food, the people and the numbers, all at once.',tasks:[
   {kind:'read',id:'menu',title:'The dish that loses money',text:'Here is what the ingredients cost and what each dish sells for. Tap the one that needs a new price or a new recipe.',rows:[{id:'pasta',label:'Pasta',value:'costs $3, sells for $12'},{id:'fish',label:'Fish',value:'costs $11, sells for $14'},{id:'burger',label:'Burger',value:'costs $5, sells for $15'},{id:'salad2',label:'Salad',value:'costs $2, sells for $9'}],odd:'fish',why:'Only $3 is left from every fish, and that has to pay the cooks, the rent and the power. The more fish you sell, the worse the night goes.'},
   {kind:'choice',id:'behind',title:'Falling behind',text:'It is the busiest hour. Your newest cook has eight orders waiting and has gone very quiet.',choices:[
    {id:'help',label:'Send someone over to help now, and talk after the rush',points:10,say:'Quiet is often a sign of trouble. Help first. The lesson lands better when nobody is drowning.'},
    {id:'shout',label:'Shout across the kitchen to hurry up',points:0,say:'They already know. Now they are behind and scared, and that is when people get burned.'},
    {id:'swap',label:'Take over their station yourself and leave yours empty',points:4,say:'The orders move, but now nobody is watching the whole kitchen. That is your job in the rush.'}]},
   {kind:'order',id:'stock',title:'Tomorrow’s food',text:'Tap the steps in the order you would do them.',steps:[{id:'count',label:'Count what is already in the fridge',after:[]},{id:'list',label:'Write down what is missing',after:['count']},{id:'order2',label:'Send the order',after:['list']},{id:'check2',label:'When it arrives, check the dates and how cold it is',after:['order2']},{id:'rotate',label:'Put it away behind the older food',after:['check2']}],why:'Counting first stops you from buying what you already have. The older food goes in front, so it gets used first and less of it is thrown away.'}],
   work:'Less cooking than you would think. You plan, order, teach, fix problems and are often the last one out.',
   path:'Years of cooking first, in most kitchens. In the US, many places want somebody with a food protection manager certificate.'}],
};
export const isCareerHand=(id:string):id is CareerHand=>Object.hasOwn(SPECIALTIES,id);
export const specFlag=(id:string)=>'spec-'+id;
export const specsDone=(id:CareerHand,flags:readonly string[])=>SPECIALTIES[id].filter(s=>flags.includes(specFlag(s.id))).length;

// A set of steps is in a workable order when each one comes after everything it needs.
export const orderOk=(t:OrderTask,order:readonly string[])=>order.length===t.steps.length&&new Set(order).size===order.length&&t.steps.every(s=>order.includes(s.id)&&s.after.every(a=>order.indexOf(a)<order.indexOf(s.id)));
export type Answer=string|string[];
// Every task is worth 100. A choice can be partly right; "tap everything" counts each line, less the half that doing nothing would earn.
export function scoreTask(t:Task,a:Answer):number{
 if(t.kind==='choice'){const top=Math.max(...t.choices.map(c=>c.points));return Math.round((t.choices.find(c=>c.id===a)?.points??0)/top*100);}
 if(t.kind==='read')return a===t.odd?100:0;
 if(!Array.isArray(a))return 0;
 if(t.kind==='order')return orderOk(t,a)?100:0;
 const missed=t.items.filter(i=>i.ok!==a.includes(i.id)).length;return Math.max(0,100-missed*Math.ceil(100/(t.items.length/2)));}
export const scoreSpecialty=(s:Specialty,answers:Record<string,Answer>)=>Math.round(s.tasks.reduce((n,t)=>n+scoreTask(t,answers[t.id]??''),0)/s.tasks.length);
export function taskLesson(t:Task,a:Answer):Lesson{const sc=scoreTask(t,a),verdict=sc===100?'right':sc>0?'partly':'wrong';
 if(t.kind==='choice')return choiceLesson(t,a as string);
 if(t.kind==='read'){const label=(id:string)=>{const r=t.rows.find(x=>x.id===id);return r?`${r.label}, ${r.value}`:'';};return {title:t.title,verdict,chose:label(a as string),answer:sc===100?undefined:`The one to tap: ${label(t.odd)}`,text:t.why};}
 if(t.kind==='order')return {title:t.title,verdict,text:t.why,lines:sc===100?[]:[`An order that works: ${t.steps.map((s,i)=>`${i+1}. ${s.label}`).join('; ')}.`]};
 const off=t.items.filter(i=>i.ok!==a.includes(i.id));
 return {title:t.title,verdict,text:off.length?`${t.items.length-off.length} of ${t.items.length} are right. Look at ${off.length===1?'this one':'these'} again:`:'You found every one, and left the others alone.',lines:(off.length?off:t.items).map(i=>`${i.ok?'Do':'Don’t'}: ${i.label}. ${i.say}`)};}

interface Round {career:CareerHand;spec:Specialty;i:number;order:string[];picks:string[];answers:Record<string,Answer>;score:number|null}
let round:Round|null=null;
const start=(career:CareerHand,id:string)=>{round={career,spec:SPECIALTIES[career].find(s=>s.id===id)!,i:0,order:[],picks:[],answers:{},score:null};};

// The three ways on from a try-out, shown on its first and last screens.
export function specialtyMenu(h:Host,career:CareerHand,but=''){const flags=h.state().hands[career].flags;
 return `<h2>Where this job can go</h2><p class="fine">Three short shifts, in any order, whenever you like.</p><div class="topics">${SPECIALTIES[career].filter(s=>s.id!==but).map(s=>`<button class="topic" data-spec="${s.id}"><b>${esc(s.name)}</b>${flags.includes(specFlag(s.id))?' <i class="done">✓ DONE</i>':''}<small>${esc(s.line)}</small></button>`).join('')}</div>`;}
export function bindSpecialtyMenu(h:Host,career:CareerHand){on(h,'spec',id=>{start(career,id);h.redraw();});}

// Draws the specialty being played, if there is one for this profession. False means the try-out draws itself.
export function renderSpecialty(h:Host,career:CareerHand,right:string):boolean{const G=round;if(!G||G.career!==career)return false;
 const S=G.spec,head=h.top(right)+`<h1 id="panel-title">${esc(S.name)}</h1><p class="disclaimer">A made-up shift for practice. Nothing here is a real car, program, person or kitchen.</p>`;
 if(showLesson(h,head,G))return true;
 const leave=()=>{bindId(h,'resume',h.resume);bindId(h,'spec-leave',()=>{round=null;h.redraw();});};
 if(G.i>=S.tasks.length){const sc=G.score??0;
  h.panel.innerHTML=head+`<div class="result"><p class="eyebrow">SHIFT COMPLETE <span>${sc}/100</span></p><p>${sc>=60?`${esc(S.name)}: done. It is marked on your list.`:'Score 60 or more to mark this one done. You can try again right away.'}</p></div>
  <h2>What the work is really like</h2><p>${esc(S.work)}</p><p><b>How people get there:</b> ${esc(S.path)}</p><p><b>Pay:</b> It varies a lot by place, employer and experience. Look at job listings near you.</p>
  <div class="buttons">${btn('Try this shift again','again',true)}${btn(`Back to ${esc(HANDS[career].name)}`,'spec-leave')}${h.back(false)}</div>${specialtyMenu(h,career,S.id)}`;
  bindId(h,'again',()=>{start(career,S.id);h.redraw();});bindSpecialtyMenu(h,career);leave();bindId(h,'resume',()=>{round=null;});return true;}
 const T=S.tasks[G.i],answer=(a:Answer)=>{G.answers[T.id]=a;teach(G,taskLesson(T,a));G.i++;G.order=[];G.picks=[];
  if(G.i>=S.tasks.length){G.score=scoreSpecialty(S,G.answers);if(G.score>=60&&!h.state().hands[career].flags.includes(specFlag(S.id))){h.commit(x=>flagHand(x,career,specFlag(S.id)));h.sound.success();}}
  h.redraw();};
 const ask=`<div class="event"><p class="eyebrow">TASK ${G.i+1} OF ${S.tasks.length}</p><h2>${esc(T.title)}</h2><p>${esc(T.text)}</p></div>`,foot=(b='')=>`<div class="buttons">${b}${btn('Leave this shift','spec-leave')}${h.back(false)}</div>`;
 if(T.kind==='choice'){h.panel.innerHTML=head+ask+`<div class="topics">${mixed(G,T.id,T.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div>`+foot();on(h,'pick',answer);}
 else if(T.kind==='read'){h.panel.innerHTML=head+ask+`<div class="topics readings">${T.rows.map(r=>`<button class="topic" data-reading="${r.id}"><span>${esc(r.label)}</span> <b>${esc(r.value)}</b></button>`).join('')}</div>`+foot();on(h,'reading',answer);}
 else if(T.kind==='pick'){h.panel.innerHTML=head+ask+`<div class="chips">${mixed(G,T.id,T.items).map(i=>`<button class="chip${G.picks.includes(i.id)?' on':''}" aria-pressed="${G.picks.includes(i.id)}" data-item="${i.id}">${esc(i.label)}</button>`).join('')}</div>`+foot(btn('Check my list','check-list',true,G.picks.length?'':'disabled'));
  on(h,'item',v=>{G.picks=G.picks.includes(v)?G.picks.filter(x=>x!==v):[...G.picks,v];h.redraw();});bindId(h,'check-list',()=>answer([...G.picks]));}
 else{h.panel.innerHTML=head+ask+`<div class="chips">${mixedSteps(G,T.id,T.steps).map(s=>`<button class="chip${G.order.includes(s.id)?' on':''}" aria-pressed="${G.order.includes(s.id)}" data-step="${s.id}" ${G.order.includes(s.id)?'disabled':''}>${esc(s.label)}</button>`).join('')}</div>
  <p class="group-label">Your order</p><div class="chips">${G.order.length?G.order.map((id,i)=>`<button class="chip on" data-unstep="${i}" aria-label="Take back step ${i+1}: ${esc(T.steps.find(s=>s.id===id)!.label)}">${i+1}. ${esc(T.steps.find(s=>s.id===id)!.label)}</button>`).join(''):'<span class="fine">Nothing yet. Tap a step above; tap it again down here to take it back.</span>'}</div>`+foot(btn('Check my order','check-order',true,G.order.length===T.steps.length?'':'disabled'));
  on(h,'step',v=>{if(!G.order.includes(v))G.order.push(v);h.redraw();});on(h,'unstep',v=>{G.order.splice(Number(v),1);h.redraw();});bindId(h,'check-order',()=>answer([...G.order]));}
 leave();return true;}
