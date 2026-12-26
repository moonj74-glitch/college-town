// Bursar's Aid Lab: read three made-up award letters, sort free money from loans and work, read the
// fine print, compare what each school really costs, then see what borrowing means later.
import { type Activity, type Host, esc, btn, money, on, bindId, result } from './host';

export type Kind='gift'|'loan'|'work';
export interface Line {name:string;amount:number;kind:Kind;fine:string;oneYear?:boolean;parent?:boolean}
export interface Letter {id:string;school:string;kind:string;costs:[string,number][];lines:Line[]}
export const LETTERS:Letter[]=[
 {id:'ct',school:'College Town',kind:'Four-year college, live in Halvard Hall',costs:[['Tuition and fees',14200],['Housing and food',12400],['Books and supplies',1200],['Transportation and personal',3600]],lines:[
  {name:'Federal Pell Grant',amount:5200,kind:'gift',fine:'A federal grant based on financial need. You don’t pay it back.'},
  {name:'Founders Scholarship',amount:6000,kind:'gift',fine:'Renews every year if you keep a 2.5 GPA.'},
  {name:'State Opportunity Grant',amount:2500,kind:'gift',fine:'A state grant for in-state students with need.'},
  {name:'Federal Direct Subsidized Loan',amount:3500,kind:'loan',fine:'A loan. The government pays the interest while you’re enrolled at least half-time.'},
  {name:'Federal Direct Unsubsidized Loan',amount:2000,kind:'loan',fine:'A loan. Interest starts adding up right away, even while you’re in school.'},
  {name:'Federal Work-Study',amount:2400,kind:'work',fine:'Money you earn at a campus job, paid as you work. Not taken off the bill up front.'}]},
 {id:'ng',school:'Northgate State',kind:'Four-year university, three hours away',costs:[['Tuition and fees',10900],['Housing and food',12600],['Books and supplies',1100],['Transportation and personal',3300]],lines:[
  {name:'Federal Pell Grant',amount:5200,kind:'gift',fine:'A federal grant based on financial need. You don’t pay it back.'},
  {name:'Northgate Welcome Award',amount:4000,kind:'gift',fine:'FIRST YEAR ONLY. Not renewed after freshman year.',oneYear:true},
  {name:'Federal Direct Subsidized Loan',amount:3500,kind:'loan',fine:'A loan. The government pays the interest while you’re enrolled at least half-time.'},
  {name:'Federal Direct Unsubsidized Loan',amount:2000,kind:'loan',fine:'A loan. Interest starts adding up right away.'},
  {name:'Parent PLUS Loan',amount:9000,kind:'loan',fine:'A loan in your parent’s name, not yours. They would owe it.',parent:true}]},
 {id:'lcc',school:'Lakeshore Community College',kind:'Two years, living at home, then transfer',costs:[['Tuition and fees',4100],['Housing and food (at home)',6800],['Books and supplies',1300],['Transportation and personal',2400]],lines:[
  {name:'Federal Pell Grant',amount:5200,kind:'gift',fine:'A federal grant based on financial need. You don’t pay it back.'},
  {name:'State Opportunity Grant',amount:2500,kind:'gift',fine:'A state grant for in-state students with need.'},
  {name:'Lakeshore Foundation Scholarship',amount:1000,kind:'gift',fine:'Renews in your second year if you stay enrolled full-time.'},
  {name:'Federal Work-Study',amount:1800,kind:'work',fine:'Money you earn at a campus job, paid as you work.'}]},
];
export const coa=(l:Letter)=>l.costs.reduce((a,c)=>a+c[1],0);
export const sumKind=(l:Letter,k:Kind,firstYearOnly=true)=>l.lines.filter(x=>x.kind===k&&(firstYearOnly||!x.oneYear)).reduce((a,x)=>a+x.amount,0);
// Net price: what a year costs after free money (grants and scholarships). Loans still have to be repaid.
export const netPrice=(l:Letter)=>coa(l)-sumKind(l,'gift');
// Borrowing you take on in your own name (parent loans are your parent's debt).
export const ownLoans=(l:Letter)=>l.lines.filter(x=>x.kind==='loan'&&!x.parent).reduce((a,x)=>a+x.amount,0);
// Monthly payment on a fixed-rate loan: P·r / (1 − (1+r)^−n).
export function monthlyPayment(principal:number,annualRate:number,years:number){const r=annualRate/12,n=years*12;if(principal<=0)return 0;return r===0?principal/n:principal*r/(1-Math.pow(1+r,-n));}
export const RATE=.065; // illustrative interest rate; real federal rates change every year
// Four years at each school: borrowing in your own name, assuming one-year awards are not renewed.
export function fourYearBorrowing(l:Letter){if(l.id==='lcc')return 2*ownLoans(l)+2*(3500+2000);return 4*ownLoans(l);}
export function fourYearGap(l:Letter){const gift=l.id==='lcc'?2*sumKind(l,'gift',false)+2*(5200+2500):sumKind(l,'gift')+3*sumKind(l,'gift',false);const cost=l.id==='lcc'?2*coa(l)+2*coa(LETTERS[0]):4*coa(l);return cost-gift;}

export const REASONS=[
 {id:'net',label:'Lowest net price after free money',ok:(l:Letter)=>LETTERS.every(o=>netPrice(l)<=netPrice(o))},
 {id:'renew',label:'Its scholarships renew',ok:(l:Letter)=>l.lines.some(x=>x.kind==='gift'&&/[Rr]enew/.test(x.fine))&&!l.lines.some(x=>x.oneYear)},
 {id:'noparent',label:'No loan in my parent’s name',ok:(l:Letter)=>!l.lines.some(x=>x.parent)},
 {id:'lessdebt',label:'Least borrowing over four years',ok:(l:Letter)=>LETTERS.every(o=>fourYearBorrowing(l)<=fourYearBorrowing(o))},
 {id:'bigaward',label:'Its award total is the biggest, so it costs the least',ok:()=>false},
];

let g:{stage:'intro'|'sort'|'compare'|'loan'|'end';letter:number;sorted:Record<string,Kind|undefined>;opened:Set<string>;mistakes:number;pick?:string;reasons:Set<string>;reasonScore:number;borrow:number;years:number}|null=null;
const fresh=()=>({stage:'intro' as const,letter:0,sorted:{},opened:new Set<string>(),mistakes:0,reasons:new Set<string>(),reasonScore:0,borrow:22000,years:10});
const KIND_LABEL:Record<Kind,string>={gift:'Free money',loan:'Loan · pay back',work:'Work-study · earn it'};
export const aid:Activity={id:'aid',render(h:Host){g??=fresh();const G=g;
 const head=h.top('BURSAR’S AID LAB')+`<h1 id="panel-title">Bursar’s Aid Lab</h1><p class="disclaimer">Educational simulation with made-up schools and numbers. Not financial advice: real aid depends on your situation, and a real financial aid office can explain your own letter.</p>`;
 if(G.stage==='intro'){h.panel.innerHTML=head+`<p class="intro">Three award letters came for the same student. They all say “Congratulations!” in large type. Your job: work out what each school would really cost.</p><ol class="steps"><li>Sort every line into free money, loans or work-study. Tap a line’s fine print first.</li><li>Compare the real cost of each school.</li><li>See what borrowing means after graduation.</li></ol><div class="buttons">${btn('Open the letters','go',true)}${h.back(false)}</div>`;bindId(h,'go',()=>{G.stage='sort';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='sort'){const L=LETTERS[G.letter],all=L.lines.every((_,i)=>G.sorted[L.id+i]===L.lines[i].kind);
  h.panel.innerHTML=head+`<div class="letter-doc"><p class="eyebrow">${esc(L.school.toUpperCase())} <span>LETTER ${G.letter+1} OF 3</span></p><h2>Congratulations!</h2><p class="fine">${esc(L.kind)} · Cost of attendance for one year: <b>${money(coa(L))}</b></p>
  <ul class="aid-lines">${L.lines.map((x,i)=>{const k=G.sorted[L.id+i],ok=k===x.kind;return `<li class="${k?(ok?'ok':'bad'):''}"><div><b>${esc(x.name)}</b> <span>${money(x.amount)}</span>${k?`<em class="mark">${ok?'✓ Correct':'✗ Not quite: check the fine print'}</em>`:''}${G.opened.has(L.id+i)?`<small class="fine-print">${esc(x.fine)}</small>`:`<button class="link" data-open="${i}">Read the fine print</button>`}</div><div class="chips">${(['gift','loan','work'] as Kind[]).map(kk=>`<button class="chip${k===kk?' on':''}" aria-pressed="${k===kk}" data-sort="${i}:${kk}">${KIND_LABEL[kk]}</button>`).join('')}</div></li>`;}).join('')}</ul></div>
  <p class="fine">${all?'All sorted correctly.':'Wrong sorts are marked; the fine print says what each line really is.'}</p><div class="buttons">${all?btn(G.letter<2?'Next letter':'Compare the schools','next',true):''}${h.back(false)}</div>`;
  on(h,'open',i=>{G.opened.add(L.id+i);h.redraw();});
  on(h,'sort',v=>{const [i,k]=v.split(':');if(L.lines[Number(i)].kind!==k)G.mistakes++;G.sorted[L.id+i]=k as Kind;h.redraw();});
  bindId(h,'next',()=>{if(G.letter<2)G.letter++;else{G.stage='compare';h.flag('aid','sorted');}h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='compare'){h.panel.innerHTML=head+`<h2>What each school really costs</h2><table class="budget compare"><tr><th></th>${LETTERS.map(l=>`<th>${esc(l.school)}</th>`).join('')}</tr>
  <tr><td>Cost of attendance (a year)</td>${LETTERS.map(l=>`<td>${money(coa(l))}</td>`).join('')}</tr><tr><td>Free money</td>${LETTERS.map(l=>`<td>${money(sumKind(l,'gift'))}</td>`).join('')}</tr>
  <tr class="sum"><td>Net price (a year)</td>${LETTERS.map(l=>`<td>${money(netPrice(l))}</td>`).join('')}</tr><tr><td>Loans offered to you</td>${LETTERS.map(l=>`<td>${money(ownLoans(l))}</td>`).join('')}</tr>
  <tr><td>Loans in a parent’s name</td>${LETTERS.map(l=>`<td>${money(l.lines.filter(x=>x.parent).reduce((a,x)=>a+x.amount,0))}</td>`).join('')}</tr><tr><td>Work-study (earned)</td>${LETTERS.map(l=>`<td>${money(sumKind(l,'work'))}</td>`).join('')}</tr></table>
  <p class="fine">Lakeshore’s four years assume two years there, then two at College Town after transferring.</p>
  <p class="group-label">Which school would you choose for this student, who wants a bachelor’s degree and as little debt as possible?</p><div class="chips">${LETTERS.map(l=>`<button class="chip${G.pick===l.id?' on':''}" aria-pressed="${G.pick===l.id}" data-pick="${l.id}">${esc(l.school)}</button>`).join('')}</div>
  ${G.pick?`<p class="group-label">Why? Pick every reason that is true for your choice.</p><div class="chips">${REASONS.map(r=>`<button class="chip${G.reasons.has(r.id)?' on':''}" aria-pressed="${G.reasons.has(r.id)}" data-reason="${r.id}">${esc(r.label)}</button>`).join('')}</div>`:''}
  <div class="buttons">${G.pick&&G.reasons.size?btn('Check my reasons','check',true):''}${h.back(false)}</div>`;
  on(h,'pick',id=>{G.pick=id;G.reasons.clear();h.redraw();});on(h,'reason',id=>{G.reasons.has(id)?G.reasons.delete(id):G.reasons.add(id);h.redraw();});
  bindId(h,'check',()=>{const L=LETTERS.find(l=>l.id===G.pick)!;const lines=REASONS.filter(r=>G.reasons.has(r.id)).map(r=>r.ok(L)?`✓ ${r.label}: true for ${L.school}.`:`✗ ${r.label}: not true for ${L.school}${r.id==='bigaward'?' (a big total can be mostly loans)':''}.`);
   const right=REASONS.filter(r=>G.reasons.has(r.id)&&r.ok(L)).length,wrong=G.reasons.size-right;G.reasonScore=Math.max(0,right*12-wrong*10);h.note(lines.join(' '),9000);h.flag('aid','compared');G.borrow=fourYearBorrowing(L);G.stage='loan';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='loan'){const pay=monthlyPayment(G.borrow,RATE,G.years),total=pay*G.years*12,target=280;
  h.panel.innerHTML=head+`<h2>After graduation</h2><p>Borrowing over four years at your chosen school: <b>${money(G.borrow)}</b>. Adjust it to see what changes. The rate here is ${(RATE*100).toFixed(1)}% and illustrative; real federal rates are set each year.</p>
  <label class="slider">Amount borrowed <output>${money(G.borrow)}</output><input id="borrow" type="range" min="0" max="40000" step="1000" value="${G.borrow}"></label>
  <label class="slider">Years to repay <output>${G.years}</output><input id="years" type="range" min="5" max="20" step="1" value="${G.years}"></label>
  <table class="budget"><tr><td>Monthly payment</td><td><b>${money(pay)}</b></td></tr><tr><td>Total repaid</td><td>${money(total)}</td></tr><tr><td>Interest paid</td><td>${money(total-G.borrow)}</td></tr></table>
  <p class="fine">Goal: keep the payment under ${money(target)} a month, about 8% of a ${money(3500)} monthly paycheck (an illustrative budgeting rule of thumb). Notice how a longer term lowers the payment but raises the interest.</p>
  <div class="buttons">${btn('Finish','done',true,pay<=target?'':'disabled')}${h.back(false)}</div>`;
  for(const id of ['borrow','years'])h.panel.querySelector<HTMLInputElement>('#'+id)!.addEventListener('change',e=>{const v=Number((e.target as HTMLInputElement).value);if(id==='borrow')G.borrow=v;else G.years=v;h.redraw();});
  bindId(h,'done',()=>{const sc=Math.max(0,Math.min(100,40-G.mistakes*4+G.reasonScore+(G.years<=10?20:10)+(G.borrow<=20000?16:8)));G.stage='end';h.finish('aid',sc,['loan']);(G as {score?:number}).score=sc;h.redraw();});bindId(h,'resume',h.resume);return;}
 const sc=(G as {score?:number}).score??0;h.panel.innerHTML=head+result('You read the fine print',sc,[`Sorting mistakes: ${G.mistakes}. Free money is grants and scholarships; loans are paid back with interest; work-study is earned at a job.`,'Net price is the cost of attendance minus free money. It’s the number to compare.','A “first year only” award makes the next three years cost more.','A loan in a parent’s name is still family debt.'],'Fine Print',h.state().acts.aid.done)+`<div class="buttons">${btn('Start over','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
