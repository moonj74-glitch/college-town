// Campus Time Machine: Ines brings out a box of mixed-up objects. Place each one in its decade using the
// clues it carries, then spot the object that doesn't belong in a scene. Documented history is labeled
// separately from College Town's own (fictional) story.
import { type Activity, type Host, esc, btn, on, bindId, rng, shuffle, result } from './host';

export type Era='1926'|'1946'|'1962'|'1972'|'1990'|'2026';
export const ERAS:Era[]=['1926','1946','1962','1972','1990','2026'];
export interface Artifact {id:string;name:string;clue:string;era:Era;fiction?:boolean}
export const ARTIFACTS:Artifact[]=[
 {id:'ticket',name:'Opening-day ticket',clue:'“College Town · Opening Day · Admit One.” The college opened a hundred years before its centennial.',era:'1926',fiction:true},
 {id:'radio',name:'Radio program card',clue:'“Tonight on the wireless: dance music from the city.” Regular radio broadcasting had begun only a few years earlier, in 1920.',era:'1926'},
 {id:'nib',name:'Dip pen and ink blotter',clue:'Ballpoint pens weren’t sold in the U.S. until the end of 1945. Before then, students wrote with dip pens or fountain pens.',era:'1926'},
 {id:'gibill',name:'Veteran’s enrollment form',clue:'It cites the Servicemen’s Readjustment Act of 1944, the “GI Bill”, which paid tuition for World War II veterans.',era:'1946'},
 {id:'quonset',name:'Temporary housing notice',clue:'“Married veterans: apply for the new Quonset huts behind Halvard.” Campuses ran short of housing when veterans enrolled after the war.',era:'1946'},
 {id:'ballpoint',name:'Newspaper ad: “It writes under water!”',clue:'An ad for the new ballpoint pen, which went on sale in the U.S. in late 1945.',era:'1946'},
 {id:'sliderule',name:'Slide rule',clue:'The case says “Engineering exam, 1962.” Students calculated with these until pocket calculators arrived in the 1970s.',era:'1962'},
 {id:'punchcard',name:'Computer punch card',clue:'Stamped “Computing Center, 1962.” Programs were fed to the college’s one computer on stacks of these cards.',era:'1962'},
 {id:'hollisletter',name:'Prof. Hollis’s letter',clue:'Sealed in the time capsule under the new sundial. Signed “the Make Lab”.',era:'1962',fiction:true},
 {id:'titleix',name:'Newspaper clipping, June 1972',clue:'Reports Title IX of the Education Amendments of 1972: no one may be excluded from a federally funded education program because of sex.',era:'1972'},
 {id:'calculator',name:'Ad: “Replaces your slide rule!”',clue:'An ad for an early scientific pocket calculator. The first ones went on sale in 1972.',era:'1972'},
 {id:'beog',name:'Grant brochure',clue:'Explains the new Basic Educational Opportunity Grant (created in 1972; renamed the Pell Grant in 1980).',era:'1972'},
 {id:'ada',name:'Newspaper clipping, July 1990',clue:'Reports the signing of the Americans with Disabilities Act on July 26, 1990.',era:'1990'},
 {id:'floppy',name:'3.5-inch floppy disk',clue:'Labeled “TERM PAPER FINAL final2.” It holds 1.44 megabytes.',era:'1990'},
 {id:'catalog',name:'“Using our new online catalog” guide',clue:'Libraries were replacing drawers of index cards with computer terminals.',era:'1990'},
 {id:'poster',name:'Centennial poster',clue:'“100 YEARS · 1926–2026.” From the kiosk on Library Hill.',era:'2026',fiction:true},
 {id:'phone',name:'Class schedule on a phone',clue:'A smartphone app with this week’s classes and a reminder about the capsule.',era:'2026'},
 {id:'login',name:'Online course login slip',clue:'A username and a reminder to set up two-factor sign-in.',era:'2026'},
];
export const DOCUMENTED:Record<Era,{history:string;story:string;source:string}>={
 '1926':{history:'Radio broadcasting began in 1920. Students wrote with dip pens or fountain pens; ballpoint pens came later.',story:'College Town opens its doors.',source:'Library of Congress, history of radio; Smithsonian, history of the ballpoint pen'},
 '1946':{history:'The Servicemen’s Readjustment Act of 1944 (the GI Bill) paid for veterans’ education. After World War II, millions of veterans used it, and many colleges added temporary housing.',story:'Halvard Hall fills up; Quonset huts appear behind it.',source:'U.S. National Archives, Servicemen’s Readjustment Act (1944)'},
 '1962':{history:'Slide rules were standard calculating tools; computers read programs from punched cards.',story:'Prof. Hollis seals a time capsule under the new sundial, with a brass duck inside.',source:'Smithsonian National Museum of American History, slide rule and punch-card collections'},
 '1972':{history:'Title IX (1972) barred exclusion on the basis of sex from federally funded education programs. The same law created Basic Educational Opportunity Grants, renamed Pell Grants in 1980. Pocket scientific calculators went on sale.',story:'The Make Lab’s slide rules go into a drawer.',source:'U.S. Department of Education, Title IX and Federal Pell Grant history'},
 '1990':{history:'The Americans with Disabilities Act was signed on July 26, 1990. Libraries were moving from card catalogs to online catalogs.',story:'The 1988 renovation moved the sundial 20 feet north.',source:'U.S. National Archives and ADA.gov, Americans with Disabilities Act (1990)'},
 '2026':{history:'Classes, schedules and library catalogs live online and on phones.',story:'College Town turns 100 and seals a new capsule for 2126.',source:'(the present day)'},
};
// Spot the object that doesn't belong in a scene.
export interface Scene {era:Era;text:string;items:string[];odd:number;why:string}
export const SCENES:Scene[]=[
 {era:'1926',text:'A 1926 dormitory desk',items:['A dip pen','An inkwell','A ballpoint pen','A stack of letters'],odd:2,why:'Ballpoint pens weren’t on sale in the U.S. until late 1945.'},
 {era:'1962',text:'An engineering exam, 1962',items:['A slide rule','A pencil','A pocket calculator','A protractor'],odd:2,why:'Pocket scientific calculators arrived in 1972. In 1962 it would be the slide rule.'},
 {era:'1990',text:'The library, 1990',items:['A floppy disk','An online catalog terminal','A smartphone','A photocopier'],odd:2,why:'Smartphones didn’t exist yet; they arrived years later.'},
];
export function check(a:Artifact,era:Era){return a.era===era;}

let g:{pile:Artifact[];placed:Record<string,Era>;sel?:string;tries:number;wrong:number;stage:'place'|'scenes'|'end';scene:number;spotted:number;open?:Era}|null=null;
const fresh=()=>({pile:shuffle(ARTIFACTS,rng(Date.now()%6007)),placed:{} as Record<string,Era>,tries:0,wrong:0,stage:'place' as const,scene:0,spotted:0});
export const timemachine:Activity={id:'timemachine',render(h:Host){g??=fresh();const G=g;
 const head=h.top('HOLLIS LIBRARY · ARCHIVE')+`<h1 id="panel-title">Campus Time Machine</h1>`;
 if(G.stage==='place'){const left=G.pile.filter(a=>!G.placed[a.id]),sel=G.pile.find(a=>a.id===G.sel);
  h.panel.innerHTML=head+`<p class="fine">Ines sets a box on the archive desk. “Somebody mixed up the decades. Each object carries a clue. <b>Tap an object, then its decade.</b> Gloves on.”</p>
  <div class="eras">${ERAS.map(e=>{const here=G.pile.filter(a=>G.placed[a.id]===e);return `<button class="era${here.length===3?' full':''}" data-era="${e}"><b>${e}</b><span>${here.map(a=>esc(a.name)).join('<br>')||'·'}</span></button>`;}).join('')}</div>
  ${sel?`<div class="paper"><b>${esc(sel.name)}</b> ${esc(sel.clue)}</div>`:''}
  <div class="chips stack">${left.map(a=>`<button class="chip${G.sel===a.id?' on':''}" aria-pressed="${G.sel===a.id}" data-art="${a.id}">${esc(a.name)}</button>`).join('')}</div>
  ${G.open?`<div class="paper"><p class="eyebrow">${G.open} <span>UNLOCKED</span></p><p><b>Documented history:</b> ${esc(DOCUMENTED[G.open].history)}</p><p class="fine">Source: ${esc(DOCUMENTED[G.open].source)}</p><p><b>College Town story (fiction):</b> ${esc(DOCUMENTED[G.open].story)}</p></div>`:''}
  <div class="buttons">${left.length?'':btn('Spot what doesn’t belong','scenes',true)}${h.back(false)}</div>`;
  on(h,'art',id=>{G.sel=id;h.redraw();});
  on(h,'era',e=>{const a=G.pile.find(x=>x.id===G.sel);if(!a){h.note('Pick an object first.');return;}G.tries++;if(check(a,e as Era)){G.placed[a.id]=e as Era;G.sel=undefined;const n=G.pile.filter(x=>G.placed[x.id]===e).length;if(n===3){G.open=e as Era;h.flag('timemachine','e'+e);h.sound.success();}}else{G.wrong++;h.note(`Not ${e}. Read the clue again: ${a.clue}`,7000);}h.redraw();});
  bindId(h,'scenes',()=>{G.stage='scenes';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scenes'){const S=SCENES[G.scene];
  h.panel.innerHTML=head+`<h2>${esc(S.text)}</h2><p>One of these objects couldn’t be there. Which?</p><div class="topics">${S.items.map((it,i)=>`<button class="topic" data-odd="${i}">${esc(it)}</button>`).join('')}</div>`;
  on(h,'odd',i=>{const ok=Number(i)===S.odd;if(ok)G.spotted++;h.note((ok?'Yes. ':'Not that one. ')+S.why,6000);if(G.scene<SCENES.length-1)G.scene++;else{G.stage='end';const sc=Math.max(0,Math.round(70-G.wrong*4+G.spotted*10));(G as {score?:number}).score=sc;h.finish('timemachine',sc);}h.redraw();});return;}
 const sc=(G as {score?:number}).score??0;
 h.panel.innerHTML=head+result('Everything back in its decade',sc,[`${ARTIFACTS.length} objects placed with ${G.wrong} wrong guess${G.wrong===1?'':'es'}.`,`${G.spotted} of ${SCENES.length} out-of-place objects spotted.`,'The ticket, Hollis’s letter and the centennial poster belong to College Town’s own story, which is fiction. The laws, dates and inventions are documented history.'],'Time Traveler',h.state().acts.timemachine.done)+`<div class="buttons">${btn('Shuffle the box again','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});
}};
