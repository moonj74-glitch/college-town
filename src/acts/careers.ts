// Career try-outs (G3, v0.14-draft): four complete hands-on mini-games — medical imaging
// technician, auto mechanic, software developer and professional cook — each a full loop:
// brief → task rounds → debrief with what the job is really like plus high-level, approximate
// pay and entry-path facts. Every scan, engine, listing and ticket is synthetic teaching data,
// not real patient, vehicle, codebase or kitchen data.
//
// ALL WORDING IN THIS FILE IS DRAFT — awaiting Jason's audio review (2026-12-18); every content
// table below carries that marker. Career facts are high-level and approximate: no specific
// salary is presented as fact. The parent session registers the four ids in content.ts
// (HAND_IDS, HANDS, KEEPS) and acts/index.ts (HAND_ACTS); the ids are widened through string so
// this file typechecks both before and after that registration lands.
import { type Host, esc, btn, bindId, on, mixed, mixedSteps, teach, showLesson, choiceLesson } from './host';
import type { HandId } from '../content';
import { finishHand, grantKeep } from '../state';
import { bindSpecialtyMenu, isCareerHand, renderSpecialty, specialtyMenu, type CareerHand } from './specialties';

const RAD_ID='career-radiology' as string as HandId;
const MECH_ID='career-mechanic' as string as HandId;
const CODE_ID='career-coding' as string as HandId;
const CHEF_ID='career-chef' as string as HandId;

const clamp100=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// High-level and approximate only: pay and entry paths vary by region and employer, and no
// specific salary is presented as fact.
export interface CareerFact {reality:string;entry:string;pay:string}
export const CAREER_FACTS:Record<'radiology'|'mechanic'|'coding'|'chef',CareerFact>={
 radiology:{reality:'Part technician, part people person. You position patients, run the equipment and check image quality while a radiologist (a doctor) reads the images. Much of the shift is on your feet, and nights or weekends are common in hospitals.',
  entry:'Commonly a 2-year associate’s or 4-year bachelor’s program in radiologic technology plus a certification exam; licensing rules vary by state or province, so check your local requirements.',
  pay:'Varies widely by region, setting (hospital vs. clinic) and shift differentials. Treat any figure as approximate and check local job listings.'},
 mechanic:{reality:'Diagnosis is most of the job: listen, read the gauges, test before replacing parts. It is physical, sometimes dirty work, and modern cars are rolling computers.',
  entry:'High-school vo-tech, community-college automotive programs and apprenticeships are all common paths; in the US, ASE certification is the standard credential. Requirements vary by employer.',
  pay:'Varies by region, shop type and experience; some shops pay flat-rate (by the job), so income can depend on hours billed. Approximate only — check locally.'},
 coding:{reality:'Most of the job is reading, understanding and debugging existing code — not typing new code. You work in teams, review each other’s work and keep learning.',
  entry:'Many paths: a computer-science degree, a bootcamp, or self-taught study with a portfolio. Internships and open-source contributions help; requirements vary by employer.',
  pay:'Varies enormously by region, industry and seniority. Approximate only — check local listings.'},
 chef:{reality:'Fast, hot, loud and team-based. Timing, temperatures and cleanliness are constant; the creative plating is a small part of most shifts. Feet and knees take a beating.',
  entry:'Culinary school is one path; many cooks start with on-the-job training or apprenticeships. Food-safety certification (for example ServSafe in the US) is commonly required — rules vary by location.',
  pay:'Starting pay is often modest and varies by venue, region and tips. Approximate only — check local listings.'},
};

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// Suggested keepsakes; the parent session copies these into content.ts KEEPS (with from: HandId).
export const CAREER_KEEPS={
 radiology:{id:'rad-pin',name:'Imaging club pin',blurb:'A small enamel pin shaped like a lead apron: “Read first, expose second.”'},
 mechanic:{id:'mech-wrench',name:'Training-bench wrench',blurb:'A 10 mm combination wrench from the practice bench, tagged with your name.'},
 coding:{id:'code-sticker',name:'“It works now” sticker',blurb:'A laptop sticker from the coding club: a little bug with a line through it.'},
 chef:{id:'chef-towel',name:'Line cook’s towel',blurb:'A folded kitchen towel embroidered with your station number. Smells faintly of garlic.'},
} as const;

// Suggested HANDS flags per career; the parent session copies these into content.ts HANDS.
export const CAREER_FLAGS={
 radiology:['scans','modality','alara'],
 mechanic:['diag','ordered','shop-safe'],
 coding:['isolated','fixed'],
 chef:['sequenced','temps-safe','clean-kitchen','on-time'],
} as const;

// The shared debrief screen every career try-out ends with.
function debriefScreen(h:Host,o:{career:HandId;eyebrow:string;title:string;score:number;lines:string[];fact:CareerFact;keep:{id:string;name:string;blurb:string};keepGranted:boolean;onAgain:()=>void;onResume:()=>void}){
 h.panel.innerHTML=h.top('CAREER TRY-OUTS')+`<h1 id="panel-title">${esc(o.title)}</h1>
 <div class="result"><p class="eyebrow">${esc(o.eyebrow)} <span>${o.score}/100</span></p><ul class="clues">${o.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>
 <h2>What the job is really like</h2><p>${esc(o.fact.reality)}</p>
 <p><b>Entry path (approximate):</b> ${esc(o.fact.entry)}</p>
 <p><b>Pay (approximate):</b> ${esc(o.fact.pay)}</p>
 ${o.keepGranted?`<p class="fine">Keepsake earned: <b>${esc(o.keep.name)}</b> — ${esc(o.keep.blurb)} It’s waiting in Room 2B with your collection.</p>`:''}
 <p class="fine">Career facts here are high-level and approximate; verify pay and entry requirements locally.</p>
 <div class="buttons">${btn('Try it again','again',true)}${h.back(false)}</div>${isCareerHand(o.career)?specialtyMenu(h,o.career):''}`;
 if(isCareerHand(o.career))bindSpecialtyMenu(h,o.career);
 bindId(h,'again',o.onAgain);bindId(h,'resume',o.onResume);
}

// ---------------------------------------------------------------------------
// career-radiology — medical imaging technician
// ---------------------------------------------------------------------------

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export interface Modality {id:string;name:string;usesRadiation:boolean;bestFor:string;note:string}
export const MODALITIES:Modality[]=[
 {id:'xray',name:'X-ray',usesRadiation:true,bestFor:'Bones and chest images; fast and widely available',note:'Uses a small dose of ionizing radiation.'},
 {id:'ct',name:'CT scan',usesRadiation:true,bestFor:'Detailed cross-section slices; fast in emergencies',note:'Uses more radiation than an X-ray; the benefit must outweigh the dose.'},
 {id:'mri',name:'MRI',usesRadiation:false,bestFor:'Soft tissue, brain and joints',note:'Uses strong magnets and radio waves — no ionizing radiation. Loud and slow.'},
 {id:'ultrasound',name:'Ultrasound',usesRadiation:false,bestFor:'Pregnancy, heart and abdomen; real-time moving images',note:'Uses sound waves — no ionizing radiation.'},
];
export const modalityUsesRadiation=(id:string)=>MODALITIES.find(m=>m.id===id)?.usesRadiation??false;
// An answer is right only when it is 'yes' or 'no' and matches the modality's real radiation use.
export const modalityAnswerOk=(id:string,answer:string)=>answer==='yes'||answer==='no'?((answer==='yes')===modalityUsesRadiation(id)):false;

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// Synthetic density grids (values 0–9, higher = denser). Not real patient data.
export interface Scan {id:string;title:string;context:string;grid:number[][];finding:'none'|'mass'|'fracture';at:[number,number]|null;readNote:string}
export const SCANS:Scan[]=[
 {id:'scan-mass',title:'Scan A — the bright cluster',context:'A synthetic density grid (0–9). Higher numbers are denser tissue.',finding:'mass',at:[4,4],
  grid:[[4,5,4,5,4,5,4,5],[5,4,5,4,5,4,5,4],[4,5,4,5,4,5,4,5],[5,4,5,8,9,4,5,4],[4,5,4,9,8,5,4,5],[5,4,5,4,5,4,5,4],[4,5,4,5,4,5,4,5],[5,4,5,4,5,4,5,4]],
  readNote:'The bright cluster is a dense mass; in a real clinic a radiologist reads the image, not the technician.'},
 {id:'scan-line',title:'Scan B — the dark line',context:'The same kind of grid, a different synthetic slice.',finding:'fracture',at:[4,5],
  grid:[[5,4,6,5,4,5,6,4],[4,6,5,4,6,5,4,6],[5,4,6,5,4,1,5,4],[4,5,4,6,5,2,4,5],[6,4,5,4,6,1,5,4],[4,6,5,4,5,2,6,5],[5,4,6,5,4,6,5,4],[4,5,4,6,5,4,6,5]],
  readNote:'A straight dark line can be a fracture line — but real reads need training and a radiologist.'},
 {id:'scan-normal',title:'Scan C — the quiet one',context:'Not every scan shows a finding.',finding:'none',at:null,
  grid:[[4,5,3,6,4,5,3,4],[5,3,6,4,5,3,6,5],[3,6,4,5,3,6,4,5],[6,4,5,3,6,4,5,3],[4,5,3,6,4,5,3,6],[5,3,6,4,5,3,6,4],[3,6,4,5,3,6,4,5],[6,4,5,3,6,4,5,3]],
  readNote:'Nothing abnormal on this synthetic grid. “Normal” is a real and common read.'},
];

export const MASS_MIN=7;// density at or above this counts as dense
export const MASS_SIZE=3;// a mass needs a connected cluster of at least this many dense cells
export const FRACTURE_MAX=2;// density at or below this counts as a dark line
export const FRACTURE_LEN=4;// a fracture line needs a straight run of at least this many dark cells
export interface Finding {finding:'none'|'mass'|'fracture';at:[number,number]|null}
// Pure pattern reading of a synthetic grid: a dense mass is a connected cluster (up/down/left/
// right) of cells >= MASS_MIN with at least MASS_SIZE cells; a fracture line is a straight
// horizontal or vertical run of >= FRACTURE_LEN cells <= FRACTURE_MAX. A mass wins if both exist.
export function detectFinding(grid:number[][]):Finding{
 const R=grid.length;if(!R||!grid[0].length)return {finding:'none',at:null};
 const C=grid[0].length;
 let massSize=0,massAt:[number,number]|null=null;
 const seen:boolean[][]=Array.from({length:R},()=>Array(C).fill(false));
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){
  if(seen[r][c]||grid[r][c]<MASS_MIN)continue;
  const stack:[number,number][]=[[r,c]];seen[r][c]=true;const cells:[number,number][]=[];
  while(stack.length){const cur=stack.pop()!;const y=cur[0],x=cur[1];cells.push(cur);
   for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const ny=y+d[0],nx=x+d[1];
    if(ny>=0&&ny<R&&nx>=0&&nx<C&&!seen[ny][nx]&&grid[ny][nx]>=MASS_MIN){seen[ny][nx]=true;stack.push([ny,nx]);}}}
  if(cells.length>=MASS_SIZE&&cells.length>massSize){
   massSize=cells.length;
   massAt=[Math.round(cells.reduce((n,p)=>n+p[0],0)/cells.length),Math.round(cells.reduce((n,p)=>n+p[1],0)/cells.length)];}
 }
 let lineLen=0,lineAt:[number,number]|null=null;
 for(let r=0;r<R;r++){let c=0;while(c<C){
  if(grid[r][c]>FRACTURE_MAX){c++;continue;}
  let e=c;while(e+1<C&&grid[r][e+1]<=FRACTURE_MAX)e++;
  if(e-c+1>=FRACTURE_LEN&&e-c+1>lineLen){lineLen=e-c+1;lineAt=[r,Math.round((c+e)/2)];}
  c=e+1;}}
 for(let c=0;c<C;c++){let r=0;while(r<R){
  if(grid[r][c]>FRACTURE_MAX){r++;continue;}
  let e=r;while(e+1<R&&grid[e+1][c]<=FRACTURE_MAX)e++;
  if(e-r+1>=FRACTURE_LEN&&e-r+1>lineLen){lineLen=e-r+1;lineAt=[Math.round((r+e)/2),c];}
  r=e+1;}}
 if(massSize>0&&massAt)return {finding:'mass',at:massAt};
 if(lineLen>0&&lineAt)return {finding:'fracture',at:lineAt};
 return {finding:'none',at:null};
}

// One scan read is worth 100: the finding type 60, the marked center 40 (within one cell of the
// true center; for a normal scan, leaving the grid unmarked is the correct “center”).
export function scoreScanRead(scan:Scan,finding:string,cell:[number,number]|null):number{
 const f=finding===scan.finding?60:0;
 let c=0;
 if(scan.finding==='none')c=cell===null?40:0;
 else if(cell&&scan.at)c=(Math.abs(cell[0]-scan.at[0])<=1&&Math.abs(cell[1]-scan.at[1])<=1)?40:0;
 return f+c;
}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export interface AlaraChoice {id:string;label:string;points:number;say:string}
export interface AlaraQuestion {id:string;title:string;text:string;choices:AlaraChoice[]}
export const ALARA:AlaraQuestion[]=[
 {id:'time',title:'Time near the source',text:'You need to stay in the room while the X-ray runs. What does ALARA say about time?',choices:[
  {id:'less',label:'Spend as little time near the source as possible — dose adds up with every second',points:10,say:'ALARA means “as low as reasonably achievable”: less time near the source means less dose.'},
  {id:'more',label:'Stay as long as you like — time does not change the dose',points:0,say:'Time matters: dose accumulates the longer you are exposed.'},
  {id:'patient',label:'Time only matters for the patient, not for staff',points:0,say:'Staff dose matters too — that is why technologists step behind the barrier.'}]},
 {id:'distance',title:'Distance from the source',text:'You can step back from the machine before it runs. Why?',choices:[
  {id:'inverse',label:'Intensity drops sharply with distance (the inverse-square law), so stepping back reduces dose a lot',points:10,say:'Doubling your distance cuts exposure to about a quarter — distance is one of the strongest protections.'},
  {id:'same',label:'Distance makes no difference to the dose',points:0,say:'Distance matters a great deal — exposure falls off with the square of the distance.'},
  {id:'closer',label:'Standing closer is safer because you can watch the patient',points:0,say:'Watching the patient matters, but staff protect themselves with distance and barriers.'}]},
 {id:'shielding',title:'Shielding',text:'What is the lead apron (or the barrier behind the console) for?',choices:[
  {id:'shield',label:'Shielding: dense material absorbs radiation before it reaches you',points:10,say:'Time, distance, shielding — the three ALARA principles. Lead and concrete absorb radiation.'},
  {id:'decor',label:'It is mostly traditional uniform styling',points:0,say:'It is functional shielding, not decoration.'},
  {id:'warm',label:'It keeps you warm in a cold room',points:0,say:'Its job is radiation protection — shielding.'}]},
];
export const alaraPoints=(q:AlaraQuestion,choiceId:string)=>q.choices.find(c=>c.id===choiceId)?.points??0;
export const bestAlara=(q:AlaraQuestion)=>Math.max(...q.choices.map(c=>c.points));
export const isAlaraCorrect=(q:AlaraQuestion,choiceId:string)=>{const p=alaraPoints(q,choiceId);return p>0&&p===bestAlara(q);};

export interface ScanAnswer {finding:string;cell:[number,number]|null}
// Round score 0–100: the three scan reads 60, modality basics 20, ALARA safety 20.
export function scoreRadiologyRound(scanAnswers:Record<string,ScanAnswer>,modAnswers:Record<string,string>,alaraAnswers:Record<string,string>):number{
 const scanPts=SCANS.reduce((n,s)=>{const a=scanAnswers[s.id];return n+(a?scoreScanRead(s,a.finding,a.cell):0);},0);
 const scanMax=SCANS.length*100;
 const modCorrect=MODALITIES.filter(m=>modalityAnswerOk(m.id,modAnswers[m.id]??'')).length;
 const alaraEarned=ALARA.reduce((n,q)=>n+alaraPoints(q,alaraAnswers[q.id]??''),0);
 const alaraMax=ALARA.reduce((n,q)=>n+bestAlara(q),0);
 return clamp100((scanMax?scanPts/scanMax*60:0)+(modCorrect/MODALITIES.length*20)+(alaraMax?alaraEarned/alaraMax*20:0));
}
export function radiologyFlags(scanAnswers:Record<string,ScanAnswer>,modAnswers:Record<string,string>,alaraAnswers:Record<string,string>):string[]{
 const flags:string[]=[];
 if(SCANS.every(s=>{const a=scanAnswers[s.id];return !!a&&scoreScanRead(s,a.finding,a.cell)===100;}))flags.push('scans');
 if(MODALITIES.every(m=>modalityAnswerOk(m.id,modAnswers[m.id]??'')))flags.push('modality');
 if(ALARA.every(q=>isAlaraCorrect(q,alaraAnswers[q.id]??'')))flags.push('alara');
 return flags;
}

type RadStage='intro'|'scan'|'modality'|'alara'|'end';
interface RadRound{stage:RadStage;scanI:number;finding:string;cell:[number,number]|null;scanAnswers:Record<string,ScanAnswer>;modAnswers:Record<string,string>;alaraI:number;alaraAnswers:Record<string,string>;score:number|null;keepGranted:boolean}
let rad:RadRound|null=null;
const freshRad=():RadRound=>({stage:'intro',scanI:0,finding:'',cell:null,scanAnswers:{},modAnswers:{},alaraI:0,alaraAnswers:{},score:null,keepGranted:false});

export const radiologyAct={id:RAD_ID,render(h:Host){
 if(renderSpecialty(h,RAD_ID as CareerHand,'CAREER TRY-OUTS · MEDICAL IMAGING'))return;
 rad??=freshRad();const G=rad;
 const head=h.top('CAREER TRY-OUTS · MEDICAL IMAGING')+`<h1 id="panel-title">Imaging Tech Try-Out</h1><p class="disclaimer">Synthetic teaching scans — grids of made-up density numbers, not real patient data.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){
  h.panel.innerHTML=head+`<p class="intro">A volunteer from the imaging club sets out three synthetic practice scans. “Read each one: say what you see and where. Then we’ll talk machines and radiation safety.” Score 60 or more to complete the try-out.</p>
  <div class="buttons">${btn('Start the shift','go',true)}${h.back(false)}</div>${specialtyMenu(h,RAD_ID as CareerHand)}`;bindSpecialtyMenu(h,RAD_ID as CareerHand);
  bindId(h,'go',()=>{G.stage='scan';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='scan'){const S=SCANS[G.scanI];
  h.panel.innerHTML=head+`<p class="eyebrow">SCAN ${G.scanI+1} OF ${SCANS.length}</p><h2>${esc(S.title)}</h2><p class="fine">${esc(S.context)}</p>
  <div role="group" aria-label="Synthetic scan grid" style="display:grid;grid-template-columns:repeat(8,minmax(0,2.2rem));gap:2px;margin:.5rem 0">${S.grid.map((row,r)=>row.map((v,c)=>{const sel=!!G.cell&&G.cell[0]===r&&G.cell[1]===c;
   return `<button data-cell="${r},${c}" aria-pressed="${sel}" aria-label="Row ${r+1}, column ${c+1}, density ${v}" style="width:100%;aspect-ratio:1;min-height:0;padding:0;border:2px solid ${sel?'#b8473a':'#00000033'};background:rgb(${v*28},${v*28},${v*28})"></button>`;}).join('')).join('')}</div>
  <p class="group-label">What do you see?</p><div class="chips">${([['none','Nothing abnormal'],['mass','A dense mass (bright cluster)'],['fracture','A fracture line (dark straight line)']] as const).map(([id,label])=>`<button class="chip${G.finding===id?' on':''}" aria-pressed="${G.finding===id}" data-finding="${id}">${label}</button>`).join('')}</div>
  <p class="fine">Tap the center of the finding on the grid (or leave it unmarked for “nothing abnormal”), then read the scan.</p>
  <div class="buttons">${btn('Read this scan','read',true,G.finding?'':'disabled')}${h.back(false)}</div>`;
  on(h,'cell',v=>{const [r,c]=v.split(',').map(Number);G.cell=[r,c];h.redraw();});
  on(h,'finding',v=>{G.finding=v;if(v==='none')G.cell=null;h.redraw();});
  bindId(h,'read',()=>{const sc=scoreScanRead(S,G.finding,G.cell);G.scanAnswers[S.id]={finding:G.finding,cell:G.cell};
   const d=detectFinding(S.grid);
   teach(G,{title:S.title,verdict:sc===100?'right':sc>0?'partly':'wrong',text:sc===100?`Clean read. ${S.readNote}`:`This synthetic grid shows ${d.finding==='none'?'nothing abnormal':d.finding==='mass'?'a dense mass':'a fracture line'}${d.at?` centered near row ${d.at[0]+1}, column ${d.at[1]+1}`:''}.`});
   G.scanI++;G.finding='';G.cell=null;
   if(G.scanI>=SCANS.length)G.stage='modality';
   h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='modality'){
  const done=MODALITIES.every(m=>G.modAnswers[m.id]);
  h.panel.innerHTML=head+`<p class="eyebrow">MODALITY BASICS</p><h2>Which machines use ionizing radiation?</h2>
  <p class="fine">Answer for each modality, then continue.</p>
  <ul class="clues">${MODALITIES.map(m=>`<li><b>${esc(m.name)}</b> — ${esc(m.bestFor)}. <span class="fine">${esc(m.note)}</span><div class="chips">${(['yes','no'] as const).map(a=>`<button class="chip${G.modAnswers[m.id]===a?' on':''}" aria-pressed="${G.modAnswers[m.id]===a}" data-mod="${m.id}:${a}">${a==='yes'?'Uses ionizing radiation':'No ionizing radiation'}</button>`).join('')}</div></li>`).join('')}</ul>
  <div class="buttons">${btn('Continue','next',true,done?'':'disabled')}${h.back(false)}</div>`;
  on(h,'mod',v=>{const [id,a]=v.split(':');G.modAnswers[id]=a;h.redraw();});
  bindId(h,'next',()=>{G.stage='alara';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='alara'){const Q=ALARA[G.alaraI];
  h.panel.innerHTML=head+`<div class="event"><p class="eyebrow">RADIATION SAFETY · ${G.alaraI+1} OF ${ALARA.length}</p><h2>${esc(Q.title)}</h2><p>${esc(Q.text)}</p></div>
  <div class="topics">${mixed(G,Q.id,Q.choices).map(c=>`<button class="topic" data-pick="${c.id}">${esc(c.label)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;
  on(h,'pick',id=>{G.alaraAnswers[Q.id]=id;teach(G,choiceLesson(Q,id));G.alaraI++;
   if(G.alaraI>=ALARA.length){const sc=scoreRadiologyRound(G.scanAnswers,G.modAnswers,G.alaraAnswers);G.score=sc;
    const flags=radiologyFlags(G.scanAnswers,G.modAnswers,G.alaraAnswers);
    G.keepGranted=sc>=60&&!h.state().keeps.includes(CAREER_KEEPS.radiology.id);
    h.commit(x=>finishHand(x,RAD_ID,sc,flags));
    if(G.keepGranted){h.commit(x=>grantKeep(x,CAREER_KEEPS.radiology.id));h.sound.success();}
    G.stage='end';}
   h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=radiologyFlags(G.scanAnswers,G.modAnswers,G.alaraAnswers);
 debriefScreen(h,{career:RAD_ID,eyebrow:'IMAGING SHIFT COMPLETE',title:'Imaging tech try-out — debrief',score:sc,fact:CAREER_FACTS.radiology,keep:CAREER_KEEPS.radiology,keepGranted:G.keepGranted,
  lines:[
   flags.includes('scans')?'You read all three synthetic scans correctly — finding and location.':'Reads to remember: a dense bright cluster can be a mass; a straight dark line can be a fracture; not every scan shows a finding.',
   flags.includes('modality')?'You know which modalities use ionizing radiation (X-ray, CT) and which do not (MRI, ultrasound).':'X-ray and CT use ionizing radiation; MRI and ultrasound do not.',
   flags.includes('alara')?'You applied ALARA: minimize time, maximize distance, use shielding.':'ALARA — as low as reasonably achievable: less time, more distance, proper shielding.'],
  onAgain:()=>{rad=freshRad();h.redraw();},onResume:()=>{rad=null;h.resume();}});
}};

// ---------------------------------------------------------------------------
// career-mechanic — auto mechanic
// ---------------------------------------------------------------------------

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SYMPTOMS:{id:string;label:string}[]=[
 {id:'click-no-start',label:'A single loud click when turning the key; the engine won’t crank'},
 {id:'slow-crank',label:'The engine cranks slowly, especially in cold weather'},
 {id:'squeal-belt',label:'A high-pitched squeal from the engine bay on startup'},
 {id:'overheat',label:'The temperature gauge climbs into the red within minutes'},
 {id:'puddle',label:'A green puddle under the front of the car'},
 {id:'brake-light',label:'The brake warning light is on, and the brakes have squealed for weeks'},
 {id:'grind-brake',label:'A grinding noise when braking'},
];

export interface FixStep {id:string;label:string;after:string[]}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export interface Cause {id:string;name:string;signs:string[];test:string;fix:FixStep[]}
export const CAUSES:Cause[]=[
 {id:'battery',name:'Weak or corroded battery',signs:['click-no-start','slow-crank'],test:'load-test',fix:[
  {id:'off',label:'Turn the car off and remove the key',after:[]},
  {id:'neg',label:'Disconnect the negative battery terminal first',after:['off']},
  {id:'clean',label:'Clean the terminals and load-test the battery',after:['neg']},
  {id:'swap',label:'Replace the battery only if it fails the test',after:['clean']},
  {id:'reconnect',label:'Reconnect the negative terminal last',after:['swap']}]},
 {id:'coolant',name:'Coolant leak and low coolant',signs:['overheat','puddle'],test:'pressure-test',fix:[
  {id:'cool',label:'Let the engine cool fully before opening anything',after:[]},
  {id:'check',label:'Check the coolant level and look for the leak',after:['cool']},
  {id:'pressure',label:'Run a cooling-system pressure test',after:['check']},
  {id:'repair',label:'Repair the leak, then refill and re-test',after:['pressure']}]},
 {id:'brakes',name:'Worn brake pads',signs:['grind-brake','brake-light'],test:'measure-pads',fix:[
  {id:'park',label:'Park on level ground and chock the wheels',after:[]},
  {id:'lift',label:'Lift the car and support it on jack stands',after:['park']},
  {id:'measure',label:'Measure the pad thickness on both sides',after:['lift']},
  {id:'replace',label:'Replace pads in axle pairs, then test the pedal',after:['measure']}]},
 {id:'belt',name:'Loose or worn serpentine belt',signs:['squeal-belt'],test:'belt-inspect',fix:[
  {id:'off2',label:'Turn the engine off and let it cool',after:[]},
  {id:'inspect',label:'Inspect the belt for cracks and glazing',after:['off2']},
  {id:'tension',label:'Check tension with the engine off',after:['inspect']},
  {id:'replacebelt',label:'Replace the belt if worn, then re-check tension',after:['tension']}]},
];
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const TESTS:{id:string;label:string;forCause:string}[]=[
 {id:'load-test',label:'Battery load test',forCause:'battery'},
 {id:'pressure-test',label:'Cooling-system pressure test',forCause:'coolant'},
 {id:'measure-pads',label:'Brake-pad thickness measurement',forCause:'brakes'},
 {id:'belt-inspect',label:'Belt tension and crack inspection',forCause:'belt'},
 {id:'oil-check',label:'Oil level check',forCause:'none'},
 {id:'tire-rotate',label:'Tire rotation',forCause:'none'},
];
// A test confirms a cause only when the test was designed for that cause.
export const confirmingTest=(causeId:string,testId:string)=>TESTS.find(t=>t.id===testId)?.forCause===causeId;

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export interface EngineCase {id:string;vehicle:string;symptoms:string[];cause:string}
export const MECH_CASES:EngineCase[]=[
 {id:'car-1',vehicle:'A hatchback that won’t start on a cold morning',symptoms:['click-no-start','slow-crank'],cause:'battery'},
 {id:'car-2',vehicle:'A sedan running hot with a puddle underneath',symptoms:['overheat','puddle'],cause:'coolant'},
 {id:'car-3',vehicle:'A wagon that grinds when braking',symptoms:['grind-brake','brake-light'],cause:'brakes'},
];
// A cause matches a symptom set when every one of its signs is present.
export const diagnoseEngine=(symptomIds:readonly string[],causeId:string):boolean=>{
 const c=CAUSES.find(x=>x.id===causeId);
 return !!c&&c.signs.every(s=>symptomIds.includes(s));
};

export interface OrderCheck {ok:boolean;problems:string[]}
interface OrderStep {id:string;label:string;after:string[]}
// An order is valid when it lists every step exactly once and every prerequisite comes earlier.
function checkOrder(steps:OrderStep[],order:string[]):OrderCheck{
 const problems:string[]=[];
 const ids=steps.map(s=>s.id);
 if(order.length!==ids.length)problems.push(`Expected ${ids.length} steps, got ${order.length}.`);
 for(const id of order)if(!ids.includes(id))problems.push(`Unknown step: ${id}.`);
 if(new Set(order).size!==order.length)problems.push('A step is listed twice.');
 order.forEach((id,i)=>{const st=steps.find(s=>s.id===id);if(!st)return;
  for(const dep of st.after){const j=order.indexOf(dep);
   if(j<0)problems.push(`“${st.label}” needs its prerequisite earlier in the order.`);
   else if(j>i)problems.push(`“${st.label}” comes before its prerequisite.`);}});
 return {ok:problems.length===0,problems};
}
export function validateFixOrder(causeId:string,order:string[]):OrderCheck{
 const c=CAUSES.find(x=>x.id===causeId);
 return c?checkOrder(c.fix,order):{ok:false,problems:['Unknown cause.']};
}

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const SHOP_SAFETY:{id:string;label:string;ok:boolean;say:string}[]=[
 {id:'jack-stands',label:'Support the car on jack stands before working underneath',ok:true,say:'A jack can fail. Jack stands carry the weight.'},
 {id:'just-jack',label:'Work under a car held up only by the hydraulic jack',ok:false,say:'Never trust a jack alone — it can slip or fail.'},
 {id:'disconnected',label:'Disconnect the battery before electrical work',ok:true,say:'Disconnected power prevents shorts and accidental starts.'},
 {id:'hot-cap',label:'Open the radiator cap while the engine is hot',ok:false,say:'Hot coolant is under pressure and can spray — let it cool first.'},
 {id:'eye-protection',label:'Wear eye protection when grinding, cutting or drilling',ok:true,say:'Fragments and sparks fly; eyes are irreplaceable.'},
 {id:'loose-clothes',label:'Wear loose sleeves and jewelry around moving parts',ok:false,say:'Loose items catch in moving parts — secure them first.'},
];

export interface MechanicCaseAnswer {cause:string;test:string;order:string[]}
// One vehicle is worth 100: diagnosis 40, confirming test 20, safe repair order 40.
export function scoreMechanicCase(c:EngineCase,a:MechanicCaseAnswer):number{
 const diag=a.cause===c.cause?40:0;
 const test=confirmingTest(c.cause,a.test)?20:0;
 const order=validateFixOrder(c.cause,a.order).ok?40:0;
 return diag+test+order;
}
// Round score 0–100: the three vehicles 75 (averaged), shop safety 25. Safety credit counts
// every safe practice picked and every unsafe one left unpicked.
export function scoreMechanicRound(answers:Record<string,MechanicCaseAnswer>,picks:string[]):number{
 const A=(c:EngineCase)=>answers[c.id]??{cause:'',test:'',order:[]};
 const caseAvg=MECH_CASES.reduce((n,c)=>n+scoreMechanicCase(c,A(c)),0)/MECH_CASES.length;
 const correct=SHOP_SAFETY.filter(a=>a.ok===picks.includes(a.id)).length;
 const safetyScore=correct/SHOP_SAFETY.length*100;
 return clamp100(caseAvg*0.75+safetyScore*0.25);
}
export function mechanicFlags(answers:Record<string,MechanicCaseAnswer>,picks:string[]):string[]{
 const flags:string[]=[];
 const A=(c:EngineCase)=>answers[c.id]??{cause:'',test:'',order:[]};
 if(MECH_CASES.every(c=>{const a=A(c);return a.cause===c.cause&&confirmingTest(c.cause,a.test);}))flags.push('diag');
 if(MECH_CASES.every(c=>validateFixOrder(c.cause,A(c).order).ok))flags.push('ordered');
 if(SHOP_SAFETY.every(a=>a.ok===picks.includes(a.id)))flags.push('shop-safe');
 return flags;
}

type MechStage='intro'|'case'|'safety'|'end';
interface MechRound{stage:MechStage;caseI:number;cause:string;test:string;order:string[];answers:Record<string,MechanicCaseAnswer>;picks:string[];score:number|null;keepGranted:boolean}
let mech:MechRound|null=null;
const freshMech=():MechRound=>({stage:'intro',caseI:0,cause:'',test:'',order:[],answers:{},picks:[],score:null,keepGranted:false});

export const mechanicAct={id:MECH_ID,render(h:Host){
 if(renderSpecialty(h,MECH_ID as CareerHand,'CAREER TRY-OUTS · AUTO SHOP'))return;
 mech??=freshMech();const G=mech;
 const head=h.top('CAREER TRY-OUTS · AUTO SHOP')+`<h1 id="panel-title">Mechanic Try-Out</h1><p class="disclaimer">Synthetic training vehicles and made-up symptoms — not real customer cars.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){
  h.panel.innerHTML=head+`<p class="intro">The shop mentor rolls three training cars into the bay, each with a list of symptoms. “Diagnose from the symptoms, pick the test that confirms it, then put the repair steps in a safe order. Last: shop safety.” Score 60 or more to complete the try-out.</p>
  <div class="buttons">${btn('Start the shift','go',true)}${h.back(false)}</div>${specialtyMenu(h,MECH_ID as CareerHand)}`;bindSpecialtyMenu(h,MECH_ID as CareerHand);
  bindId(h,'go',()=>{G.stage='case';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='case'){const C=MECH_CASES[G.caseI];
  const cause=G.cause?CAUSES.find(c=>c.id===G.cause):undefined;
  const fix=cause?cause.fix:[];
  const complete=!!cause&&!!G.test&&G.order.length===fix.length;
  h.panel.innerHTML=head+`<p class="eyebrow">VEHICLE ${G.caseI+1} OF ${MECH_CASES.length}</p><h2>${esc(C.vehicle)}</h2>
  <p class="group-label">What you notice</p><ul class="clues">${C.symptoms.map(s=>`<li>${esc(SYMPTOMS.find(x=>x.id===s)?.label??s)}</li>`).join('')}</ul>
  <p class="group-label">Most likely cause</p><div class="chips">${mixed(G,'cause:'+C.id,CAUSES).map(c=>`<button class="chip${G.cause===c.id?' on':''}" aria-pressed="${G.cause===c.id}" data-cause="${c.id}">${esc(c.name)}</button>`).join('')}</div>
  ${cause?`<p class="group-label">Confirming test</p><div class="chips">${mixed(G,'test:'+C.id,TESTS).map(t=>`<button class="chip${G.test===t.id?' on':''}" aria-pressed="${G.test===t.id}" data-test="${t.id}">${esc(t.label)}</button>`).join('')}</div>
  <p class="group-label">Repair order — tap the steps in the order you would do them</p>
  <div class="chips">${mixedSteps(G,`fix:${C.id}:${G.cause}`,fix).map(s=>`<button class="chip${G.order.includes(s.id)?' on':''}" aria-pressed="${G.order.includes(s.id)}" data-step="${s.id}" ${G.order.includes(s.id)?'disabled':''}>${esc(s.label)}</button>`).join('')}</div>
  <p class="group-label">Your order</p><div class="chips">${G.order.length?G.order.map((id,i)=>{const st=fix.find(s=>s.id===id)!;return `<button class="chip on" data-unstep="${i}">${i+1}. ${esc(st.label)}</button>`;}).join(''):'<span class="fine">Nothing yet — tap steps above.</span>'}</div>`:'<p class="fine">Pick a cause to see its repair steps.</p>'}
  <div class="buttons">${btn('Check my work','check',true,complete?'':'disabled')}${h.back(false)}</div>`;
  on(h,'cause',v=>{G.cause=v;G.test='';G.order=[];h.redraw();});
  on(h,'test',v=>{G.test=v;h.redraw();});
  on(h,'step',v=>{if(!G.order.includes(v))G.order.push(v);h.redraw();});
  on(h,'unstep',v=>{G.order.splice(Number(v),1);h.redraw();});
  bindId(h,'check',()=>{const a:MechanicCaseAnswer={cause:G.cause,test:G.test,order:[...G.order]};G.answers[C.id]=a;
   const sc=scoreMechanicCase(C,a);const trueCause=CAUSES.find(c=>c.id===C.cause)!;
   const trueTest=TESTS.find(t=>t.id===trueCause.test)?.label??'';
   const diagOk=a.cause===C.cause,testOk=confirmingTest(C.cause,a.test),orderOk=validateFixOrder(C.cause,a.order).ok;
   teach(G,{title:C.vehicle,verdict:sc===100?'right':diagOk?'partly':'wrong',text:sc===100?`Textbook. ${trueCause.name}, confirmed by the ${trueTest.toLowerCase()} and repaired in a safe order.`:`The signs point to ${trueCause.name.toLowerCase()}; the confirming test is the ${trueTest.toLowerCase()}, and repairs have a safe order.`,
    lines:sc===100?[]:[`${diagOk?'✓':'✗'} Cause`,`${testOk?'✓':'✗'} Confirming test`,`${orderOk?'✓':'✗'} Repair order. A safe one: ${trueCause.fix.map((f,i)=>`${i+1}. ${f.label}`).join('; ')}.`]});
   G.caseI++;G.cause='';G.test='';G.order=[];
   if(G.caseI>=MECH_CASES.length)G.stage='safety';
   h.redraw();});
  bindId(h,'resume',h.resume);return;}
 if(G.stage==='safety'){
  h.panel.innerHTML=head+`<p class="eyebrow">SHOP SAFETY</p><h2>Before you finish the shift</h2><p class="fine">Tap every practice you would actually follow. Some listed habits are unsafe — leave those untapped.</p>
  <div class="chips">${mixed(G,'shop',SHOP_SAFETY).map(a=>`<button class="chip${G.picks.includes(a.id)?' on':''}" aria-pressed="${G.picks.includes(a.id)}" data-safe="${a.id}">${esc(a.label)}</button>`).join('')}</div>
  <div class="buttons">${btn('Finish the shift','finish',true)}${h.back(false)}</div>`;
  on(h,'safe',v=>{G.picks=G.picks.includes(v)?G.picks.filter(x=>x!==v):[...G.picks,v];h.redraw();});
  bindId(h,'finish',()=>{const sc=scoreMechanicRound(G.answers,G.picks);G.score=sc;
   const flags=mechanicFlags(G.answers,G.picks);
   G.keepGranted=sc>=60&&!h.state().keeps.includes(CAREER_KEEPS.mechanic.id);
   h.commit(x=>finishHand(x,MECH_ID,sc,flags));
   if(G.keepGranted){h.commit(x=>grantKeep(x,CAREER_KEEPS.mechanic.id));h.sound.success();}
   G.stage='end';h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=mechanicFlags(G.answers,G.picks);
 debriefScreen(h,{career:MECH_ID,eyebrow:'SHIFT COMPLETE',title:'Mechanic try-out — debrief',score:sc,fact:CAREER_FACTS.mechanic,keep:CAREER_KEEPS.mechanic,keepGranted:G.keepGranted,
  lines:[
   flags.includes('diag')?'You diagnosed all three vehicles from their symptoms and picked the confirming test each time.':'Diagnosis first: match every sign, then confirm with the right test before replacing any part.',
   flags.includes('ordered')?'Your repair orders respected every prerequisite — safe order matters as much as the fix.':'Repairs have an order: power off and cool down first, supports before going underneath, test before replacing.',
   flags.includes('shop-safe')?'You picked every safe shop practice and left the unsafe ones alone.':'Shop safety: jack stands, disconnected batteries, eye protection — and never open a hot radiator.'],
  onAgain:()=>{mech=freshMech();h.redraw();},onResume:()=>{mech=null;h.resume();}});
}};

// ---------------------------------------------------------------------------
// career-coding — software developer
// ---------------------------------------------------------------------------

export interface BugFix {id:string;label:string;ok:boolean;passes:boolean[];say:string}
export interface BugTest {id:string;input:string;expected:string}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
// Synthetic bug reports and tiny pseudocode listings. faultPattern matches only the faulty line.
export interface Bug {id:string;title:string;report:string;listing:string[];faultLine:number;faultPattern:RegExp;fixes:BugFix[];tests:BugTest[]}
export const BUGS:Bug[]=[
 {id:'bug-total',title:'The cart total bug',report:'“Whenever a discount is applied, the receipt total comes out wrong — the discount seems to be added instead of subtracted.”',
  listing:['function total(prices, discount) {','  sum = 0','  for p in prices:','    sum = sum + p','  if discount > 0:','    sum = sum + discount','  return sum','}'],
  faultLine:5,faultPattern:/sum \+ discount/,
  fixes:[
   {id:'minus',label:'Line 6: change to sum = sum - discount',ok:true,passes:[true,true,true],say:'Subtracting the discount is the fix — the tests prove it.'},
   {id:'ignore',label:'Delete the discount lines so discounts are ignored',ok:false,passes:[false,false,true],say:'Ignoring discounts fails every test that uses one.'},
   {id:'times',label:'Line 6: change to sum = sum * discount',ok:false,passes:[false,false,true],say:'Multiplying by the discount is nonsense — every test that uses a discount fails.'}],
  tests:[
   {id:'t1',input:'total([10, 5], 3)',expected:'12'},
   {id:'t2',input:'total([10], 10)',expected:'0'},
   {id:'t3',input:'total([4, 4], 0)',expected:'8'}]},
 {id:'bug-average',title:'The average score bug',report:'“The class average is always too low — it looks like the code divides by one more than the number of scores.”',
  listing:['function average(scores) {','  total = 0','  for s in scores:','    total = total + s','  count = length(scores) + 1','  return total / count','}'],
  faultLine:4,faultPattern:/length\(scores\) \+ 1/,
  fixes:[
   {id:'plain',label:'Line 5: change to count = length(scores)',ok:true,passes:[true,true,true],say:'Dividing by the actual number of scores is the fix.'},
   {id:'minus1',label:'Line 5: change to count = length(scores) - 1',ok:false,passes:[false,false,false],say:'Now it divides by one too few — every test fails.'},
   {id:'hard2',label:'Line 5: change to count = 2',ok:false,passes:[true,false,false],say:'A hardcoded 2 passes one test by luck and fails the rest — hardcoding is not a fix.'}],
  tests:[
   {id:'t1',input:'average([80, 90])',expected:'85'},
   {id:'t2',input:'average([100])',expected:'100'},
   {id:'t3',input:'average([70, 80, 90])',expected:'80'}]},
];
// The faulty line is the one whose text matches the bug’s fault pattern.
export const isolateBug=(bug:Bug,line:number)=>line>=0&&line<bug.listing.length&&bug.faultPattern.test(bug.listing[line]);
export const chooseFix=(bug:Bug,fixId:string)=>bug.fixes.find(f=>f.id===fixId)?.ok===true;
// Running a fix against the bug’s tests returns one pass/fail per test, in order.
export const runTests=(bug:Bug,fixId:string):boolean[]=>{
 const f=bug.fixes.find(x=>x.id===fixId);
 return bug.tests.map((_,i)=>f?f.passes[i]===true:false);
};
// Round score 0–100: per bug, isolating the faulty line 50 and choosing a fix that passes 50.
export function scoreCodingRound(answers:Record<string,{line:number;fix:string}>):number{
 const per=BUGS.map(b=>{const a=answers[b.id];if(!a)return 0;return (isolateBug(b,a.line)?50:0)+(chooseFix(b,a.fix)?50:0);});
 return clamp100(per.reduce((n,x)=>n+x,0)/BUGS.length);
}
export function codingFlags(answers:Record<string,{line:number;fix:string}>):string[]{
 const flags:string[]=[];
 const A=(b:Bug)=>answers[b.id]??{line:-1,fix:''};
 if(BUGS.every(b=>isolateBug(b,A(b).line)))flags.push('isolated');
 if(BUGS.every(b=>chooseFix(b,A(b).fix)))flags.push('fixed');
 return flags;
}

type CodeStage='intro'|'bug'|'end';
interface CodeRound{stage:CodeStage;bugI:number;line:number|null;fix:string;tested:boolean;answers:Record<string,{line:number;fix:string}>;score:number|null;keepGranted:boolean}
let code:CodeRound|null=null;
const freshCode=():CodeRound=>({stage:'intro',bugI:0,line:null,fix:'',tested:false,answers:{},score:null,keepGranted:false});

export const codingAct={id:CODE_ID,render(h:Host){
 if(renderSpecialty(h,CODE_ID as CareerHand,'CAREER TRY-OUTS · SOFTWARE'))return;
 code??=freshCode();const G=code;
 const head=h.top('CAREER TRY-OUTS · SOFTWARE')+`<h1 id="panel-title">Developer Try-Out</h1><p class="disclaimer">Synthetic bug reports and tiny pseudocode listings — not a real codebase.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){
  h.panel.innerHTML=head+`<p class="intro">The coding club hands you two synthetic bug reports with their tiny pseudocode listings. “Find the faulty line, choose the fix, and run the tests.” Score 60 or more to complete the try-out.</p>
  <div class="buttons">${btn('Open the tickets','go',true)}${h.back(false)}</div>${specialtyMenu(h,CODE_ID as CareerHand)}`;bindSpecialtyMenu(h,CODE_ID as CareerHand);
  bindId(h,'go',()=>{G.stage='bug';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='bug'){const B=BUGS[G.bugI];
  const results=G.tested?runTests(B,G.fix):null;
  h.panel.innerHTML=head+`<p class="eyebrow">BUG ${G.bugI+1} OF ${BUGS.length}</p><h2>${esc(B.title)}</h2>
  <blockquote>${esc(B.report)}</blockquote>
  <p class="group-label">The listing — tap the line you think is faulty</p>
  <div style="font-family:monospace;background:#2f453d;color:#f3ead3;padding:.6rem;border-radius:6px">${B.listing.map((l,i)=>`<button data-line="${i}" aria-pressed="${G.line===i}" style="display:block;width:100%;text-align:left;white-space:pre-wrap;background:${G.line===i?'#4a6b5d':'transparent'};color:inherit;border:none;font:inherit;padding:2px 6px;cursor:pointer"><span style="opacity:.6">${i+1}</span>  ${esc(l)}</button>`).join('')}</div>
  <p class="group-label">Your fix</p><div class="chips">${mixed(G,B.id,B.fixes).map(f=>`<button class="chip${G.fix===f.id?' on':''}" aria-pressed="${G.fix===f.id}" data-fix="${f.id}">${esc(f.label)}</button>`).join('')}</div>
  ${results?`<p class="group-label">Test results</p><ul class="clues">${B.tests.map((t,i)=>`<li>${esc(t.input)} → expected ${esc(t.expected)}: <b>${results[i]?'PASS':'FAIL'}</b></li>`).join('')}</ul><p class="fine">${esc(B.fixes.find(f=>f.id===G.fix)?.say??'')}</p><p class="fine">${isolateBug(B,G.line??-1)?'✓ You found the faulty line.':'✗ The line you tapped is not the faulty one. Try another, or go on.'}</p>`:''}
  <div class="buttons">${btn('Run the tests','run',true,G.line!==null&&G.fix?'':'disabled')}${G.tested?btn(G.bugI+1<BUGS.length?'Next bug':'See the debrief','next',true):''}${h.back(false)}</div>`;
  on(h,'line',v=>{G.line=Number(v);G.tested=false;h.redraw();});
  on(h,'fix',v=>{G.fix=v;G.tested=false;h.redraw();});
  bindId(h,'run',()=>{G.answers[B.id]={line:G.line??-1,fix:G.fix};G.tested=true;
   const r=runTests(B,G.fix);
   h.note(r.every(Boolean)?'All tests pass. Ship it.':'Some tests fail — read the results and try a different fix.',6000);
   h.redraw();});
  bindId(h,'next',()=>{G.bugI++;G.line=null;G.fix='';G.tested=false;
   if(G.bugI>=BUGS.length){const sc=scoreCodingRound(G.answers);G.score=sc;
    const flags=codingFlags(G.answers);
    G.keepGranted=sc>=60&&!h.state().keeps.includes(CAREER_KEEPS.coding.id);
    h.commit(x=>finishHand(x,CODE_ID,sc,flags));
    if(G.keepGranted){h.commit(x=>grantKeep(x,CAREER_KEEPS.coding.id));h.sound.success();}
    G.stage='end';}
   h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=codingFlags(G.answers);
 debriefScreen(h,{career:CODE_ID,eyebrow:'TICKETS CLOSED',title:'Developer try-out — debrief',score:sc,fact:CAREER_FACTS.coding,keep:CAREER_KEEPS.coding,keepGranted:G.keepGranted,
  lines:[
   flags.includes('isolated')?'You isolated the faulty line in both listings — reading code carefully is most of the job.':'Isolating a bug means reading the code against the report until one line explains the symptom.',
   flags.includes('fixed')?'Both fixes passed every test — a fix is only done when the tests prove it.':'Always run the tests: a fix is only real when the tests pass, and hardcoding passes by luck only.'],
  onAgain:()=>{code=freshCode();h.redraw();},onResume:()=>{code=null;h.resume();}});
}};

// ---------------------------------------------------------------------------
// career-chef — professional kitchen
// ---------------------------------------------------------------------------

export interface PrepStep {id:string;label:string;minutes:number;after:string[]}
// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export interface TicketItem {id:string;name:string;raw?:boolean;ready?:boolean;steps:PrepStep[];safeTempC?:number;tempChoices?:number[];tempNote?:string}
export interface Ticket {id:string;title:string;dueMinutes:number;items:TicketItem[]}
export const TICKETS:Ticket[]=[
 {id:'ticket-1',title:'Ticket 1 — Friday dinner rush',dueMinutes:55,items:[
  {id:'chicken',name:'Roast chicken',raw:true,safeTempC:74,tempChoices:[63,74,82],tempNote:'Poultry is safe at 74 °C (165 °F) or above.',steps:[
   {id:'prep',label:'Pat dry and season the chicken',minutes:5,after:[]},
   {id:'cook',label:'Roast until the thickest part reads safe',minutes:15,after:['prep']},
   {id:'rest',label:'Rest before slicing',minutes:5,after:['cook']}]},
  {id:'salad',name:'Garden salad',ready:true,steps:[
   {id:'wash',label:'Wash hands and greens',minutes:3,after:[]},
   {id:'chop',label:'Chop the salad',minutes:4,after:['wash']},
   {id:'dress',label:'Dress and plate the salad',minutes:2,after:['chop']}]},
  {id:'rice',name:'Steamed rice',steps:[
   {id:'rinse',label:'Rinse the rice',minutes:2,after:[]},
   {id:'simmer',label:'Simmer the rice',minutes:12,after:['rinse']},
   {id:'fluff',label:'Fluff and hold covered',minutes:3,after:['simmer']}]}]},
 {id:'ticket-2',title:'Ticket 2 — Veggie lunch rush',dueMinutes:52,items:[
  {id:'soup',name:'Vegetable soup',safeTempC:60,tempChoices:[55,60,75],tempNote:'Hot holding is 60 °C (140 °F) or above.',steps:[
   {id:'chopveg',label:'Chop the vegetables',minutes:6,after:[]},
   {id:'simmerpot',label:'Simmer the soup',minutes:15,after:['chopveg']},
   {id:'hold',label:'Hold hot for service',minutes:2,after:['simmerpot']}]},
  {id:'pasta',name:'Pasta with sauce',steps:[
   {id:'boil',label:'Boil the pasta',minutes:10,after:[]},
   {id:'warm',label:'Warm the sauce',minutes:5,after:[]},
   {id:'combine',label:'Combine and plate',minutes:3,after:['boil','warm']}]},
  {id:'bread',name:'Garlic bread',steps:[
   {id:'slice',label:'Slice the bread',minutes:2,after:[]},
   {id:'toast',label:'Toast the garlic bread',minutes:8,after:['slice']}]}]},
];

// DRAFT WORDING — awaiting Jason's audio review (2026-12-18)
export const BOARD_PLANS:{id:string;label:string}[]=[
 {id:'separate',label:'Separate boards and knives for raw and ready-to-eat food'},
 {id:'same-washed',label:'Same board, washed and sanitized between raw and ready-to-eat'},
 {id:'same',label:'Same board and knife, no wash in between'},
];
// Cross-contamination rule: when a ticket has both raw and ready-to-eat food, the board plan must
// separate them or wash between; with no raw food (or no ready-to-eat food) any plan is fine.
export function crossContaminationOk(t:Ticket,plan:string):boolean{
 const hasRaw=t.items.some(i=>i.raw),hasReady=t.items.some(i=>i.ready);
 if(!hasRaw||!hasReady)return true;
 return plan==='separate'||plan==='same-washed';
}
// A temperature is safe when it meets the item’s minimum (items with no requirement are fine).
export const safeTemp=(item:TicketItem,tempC:number)=>item.safeTempC===undefined||tempC>=item.safeTempC;
// A step sequence is valid when it lists every step once and every prerequisite comes earlier.
export function validateSequence(steps:PrepStep[],order:string[]):OrderCheck{return checkOrder(steps,order);}
// Total hands-on minutes a set of orders represents (one pair of hands, steps done in order).
export function ticketMinutes(t:Ticket,orders:Record<string,string[]>):number{
 return t.items.reduce((n,item)=>n+(orders[item.id]??[]).reduce((m,id)=>m+(item.steps.find(s=>s.id===id)?.minutes??0),0),0);
}
// On time only when every step of every item is ordered and the total fits the ticket’s due time.
export const onTime=(t:Ticket,orders:Record<string,string[]>)=>t.items.every(i=>(orders[i.id]??[]).length===i.steps.length)&&ticketMinutes(t,orders)<=t.dueMinutes;

export interface KitchenAnswer {orders:Record<string,string[]>;temps:Record<string,number>;plan:string}
// One ticket is worth 100: sequencing 40, safe temperatures 30, cross-contamination 20, on time 10.
export function scoreKitchenTicket(t:Ticket,a:KitchenAnswer):number{
 const seqItems=t.items.filter(i=>validateSequence(i.steps,a.orders[i.id]??[]).ok).length;
 const seq=t.items.length?seqItems/t.items.length*40:0;
 const tempItems=t.items.filter(i=>i.tempChoices&&i.tempChoices.length);
 const tempOk=tempItems.filter(i=>safeTemp(i,a.temps[i.id]??NaN)).length;
 const temp=tempItems.length?tempOk/tempItems.length*30:30;
 const board=BOARD_PLANS.some(p=>p.id===a.plan)&&crossContaminationOk(t,a.plan)?20:0;
 const time=onTime(t,a.orders)?10:0;
 return clamp100(seq+temp+board+time);
}
// Round score 0–100: the mean of the ticket scores.
export function scoreChefRound(answers:Record<string,KitchenAnswer>):number{
 const empty:KitchenAnswer={orders:{},temps:{},plan:''};
 return clamp100(TICKETS.reduce((n,t)=>n+scoreKitchenTicket(t,answers[t.id]??empty),0)/TICKETS.length);
}
export function chefFlags(answers:Record<string,KitchenAnswer>):string[]{
 const flags:string[]=[];
 const empty:KitchenAnswer={orders:{},temps:{},plan:''};
 const A=(t:Ticket)=>answers[t.id]??empty;
 if(TICKETS.every(t=>t.items.every(i=>validateSequence(i.steps,A(t).orders[i.id]??[]).ok)))flags.push('sequenced');
 if(TICKETS.every(t=>t.items.filter(i=>i.tempChoices).every(i=>safeTemp(i,A(t).temps[i.id]??NaN))))flags.push('temps-safe');
 if(TICKETS.every(t=>crossContaminationOk(t,A(t).plan)))flags.push('clean-kitchen');
 if(TICKETS.every(t=>onTime(t,A(t).orders)))flags.push('on-time');
 return flags;
}

type ChefStage='intro'|'ticket'|'end';
interface ChefRound{stage:ChefStage;ticketI:number;orders:Record<string,string[]>;temps:Record<string,number>;plan:string;answers:Record<string,KitchenAnswer>;score:number|null;keepGranted:boolean}
let chef:ChefRound|null=null;
const freshChef=():ChefRound=>({stage:'intro',ticketI:0,orders:{},temps:{},plan:'',answers:{},score:null,keepGranted:false});

export const chefAct={id:CHEF_ID,render(h:Host){
 if(renderSpecialty(h,CHEF_ID as CareerHand,'CAREER TRY-OUTS · KITCHEN'))return;
 chef??=freshChef();const G=chef;
 const head=h.top('CAREER TRY-OUTS · KITCHEN')+`<h1 id="panel-title">Line Cook Try-Out</h1><p class="disclaimer">Synthetic tickets and made-up timings — not a real service.</p>`;
 if(showLesson(h,head,G))return;
 if(G.stage==='intro'){
  h.panel.innerHTML=head+`<p class="intro">The kitchen lead slides you two order tickets. “Sequence each dish’s steps, check your temperatures, keep raw and ready-to-eat apart, and beat the clock.” Score 60 or more to complete the try-out.</p>
  <div class="buttons">${btn('Read the tickets','go',true)}${h.back(false)}</div>${specialtyMenu(h,CHEF_ID as CareerHand)}`;bindSpecialtyMenu(h,CHEF_ID as CareerHand);
  bindId(h,'go',()=>{G.stage='ticket';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='ticket'){const T=TICKETS[G.ticketI];
  const complete=T.items.every(i=>(G.orders[i.id]??[]).length===i.steps.length)&&T.items.filter(i=>i.tempChoices).every(i=>G.temps[i.id]!==undefined)&&!!G.plan;
  h.panel.innerHTML=head+`<p class="eyebrow">${esc(T.title)}</p><h2>Due in ${T.dueMinutes} minutes</h2>
  ${T.items.map(item=>{const order=G.orders[item.id]??[];
   return `<div class="event"><h3>${esc(item.name)}${item.raw?' <span class="fine">(raw)</span>':''}${item.ready?' <span class="fine">(ready-to-eat)</span>':''}</h3>
   <div class="chips">${mixedSteps(G,T.id+item.id,item.steps).map(s=>`<button class="chip${order.includes(s.id)?' on':''}" aria-pressed="${order.includes(s.id)}" data-cstep="${item.id}:${s.id}" ${order.includes(s.id)?'disabled':''}>${esc(s.label)} · ${s.minutes} min</button>`).join('')}</div>
   <p class="fine">Your order: ${order.length?order.map((id,i)=>`${i+1}. ${esc(item.steps.find(s=>s.id===id)?.label??id)}`).join(' → '):'nothing yet'}</p>
   ${order.length?`<div class="chips">${order.map((id,i)=>`<button class="chip on" data-cunstep="${item.id}:${i}">undo step ${i+1}</button>`).join('')}</div>`:''}
   ${item.tempChoices?`<p class="group-label">Temperature</p><div class="chips">${item.tempChoices.map(t=>`<button class="chip${G.temps[item.id]===t?' on':''}" aria-pressed="${G.temps[item.id]===t}" data-temp="${item.id}:${t}">${t} °C</button>`).join('')}</div><p class="fine">${esc(item.tempNote??'')}</p>`:''}</div>`;}).join('')}
  <p class="group-label">Boards and knives</p><div class="chips">${mixed(G,T.id+'plan',BOARD_PLANS).map(p=>`<button class="chip${G.plan===p.id?' on':''}" aria-pressed="${G.plan===p.id}" data-plan="${p.id}">${esc(p.label)}</button>`).join('')}</div>
  <div class="buttons">${btn('Send the ticket','send',true,complete?'':'disabled')}${h.back(false)}</div>`;
  on(h,'cstep',v=>{const [item,step]=v.split(':');const o=[...(G.orders[item]??[])];if(!o.includes(step))o.push(step);G.orders[item]=o;h.redraw();});
  on(h,'cunstep',v=>{const [item,i]=v.split(':');const o=[...(G.orders[item]??[])];o.splice(Number(i),1);G.orders[item]=o;h.redraw();});
  on(h,'temp',v=>{const [item,t]=v.split(':');G.temps[item]=Number(t);h.redraw();});
  on(h,'plan',v=>{G.plan=v;h.redraw();});
  bindId(h,'send',()=>{const a:KitchenAnswer={orders:structuredClone(G.orders),temps:{...G.temps},plan:G.plan};G.answers[T.id]=a;
   const sc=scoreKitchenTicket(T,a);
   const seqBad=T.items.filter(i=>!validateSequence(i.steps,a.orders[i.id]??[]).ok),tempBad=T.items.filter(i=>i.tempChoices&&!safeTemp(i,a.temps[i.id]??NaN)),boardOk=crossContaminationOk(T,a.plan),timeOk=onTime(T,a.orders);
   teach(G,{title:T.title,verdict:sc===100?'right':sc>=60?'partly':'wrong',text:sc===100?'Ticket up — clean, safe and on time.':'Ticket sent. Here is what to tighten.',
    lines:sc===100?[]:[...seqBad.map(i=>`✗ ${i.name}: a workable order is ${i.steps.map((s,n)=>`${n+1}. ${s.label}`).join('; ')}.`),...tempBad.map(i=>`✗ ${i.name}: ${i.tempNote??`needs at least ${i.safeTempC} °C`}`),...(boardOk?[]:['✗ Boards and knives: raw and ready-to-eat food shared an unwashed board.']),...(timeOk?[]:['✗ The ticket ran past its due time.'])]});
   G.ticketI++;G.orders={};G.temps={};G.plan='';
   if(G.ticketI>=TICKETS.length){const sc2=scoreChefRound(G.answers);G.score=sc2;
    const flags=chefFlags(G.answers);
    G.keepGranted=sc2>=60&&!h.state().keeps.includes(CAREER_KEEPS.chef.id);
    h.commit(x=>finishHand(x,CHEF_ID,sc2,flags));
    if(G.keepGranted){h.commit(x=>grantKeep(x,CAREER_KEEPS.chef.id));h.sound.success();}
    G.stage='end';}
   h.redraw();});
  bindId(h,'resume',h.resume);return;}
 const sc=G.score??0,flags=chefFlags(G.answers);
 debriefScreen(h,{career:CHEF_ID,eyebrow:'SERVICE OVER',title:'Line cook try-out — debrief',score:sc,fact:CAREER_FACTS.chef,keep:CAREER_KEEPS.chef,keepGranted:G.keepGranted,
  lines:[
   flags.includes('sequenced')?'Every dish was sequenced with its prerequisites respected — mise en place before cooking.':'Sequence matters: prep before cooking, washing before chopping, resting after roasting.',
   flags.includes('temps-safe')?'Every temperature met its safety minimum.':'Know the minimums: poultry 74 °C (165 °F), hot holding 60 °C (140 °F) — and check local code.',
   flags.includes('clean-kitchen')?'Raw and ready-to-eat food never shared an unwashed board.':'Cross-contamination: separate boards, or wash and sanitize between raw and ready-to-eat.',
   flags.includes('on-time')?'Both tickets went out inside their due times.':'The clock is real: total hands-on minutes must fit the ticket time.'],
  onAgain:()=>{chef=freshChef();h.redraw();},onResume:()=>{chef=null;h.resume();}});
}};
