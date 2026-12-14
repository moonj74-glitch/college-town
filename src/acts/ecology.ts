// Campus Ecology: sample two plots with a quadrat, compare what you found, test one change against an
// unchanged control plot over three seasons, and draw only the conclusion the data supports.
// The model is simplified and its numbers are made up; the direction of each effect follows published
// field studies (less frequent mowing, native plants and leaf litter help insects; night lighting harms moths).
import { type Activity, type Host, esc, btn, on, bindId, rng, result } from './host';

export type Species='grass'|'clover'|'dandelion'|'violet'|'bee'|'beetle'|'ant'|'spider'|'moth';
export const LABEL:Record<Species,string>={grass:'Grass only',clover:'White clover',dandelion:'Dandelion',violet:'Wild violet',bee:'Bumblebee',beetle:'Ground beetle',ant:'Ants',spider:'Spider',moth:'Moth (resting)'};
export const POLLINATORS:Species[]=['bee','moth'];
const PLOTS={
 mowed:{name:'Mowed lawn, by the maple',weights:{grass:16,clover:4,dandelion:2,ant:2,beetle:1} as Partial<Record<Species,number>>},
 wild:{name:'Unmowed edge, by the ginkgo',weights:{grass:6,clover:5,dandelion:3,violet:3,bee:3,beetle:2,ant:2,spider:2,moth:1} as Partial<Record<Species,number>>},
};
export type PlotId=keyof typeof PLOTS;
// A target id names a plot only if it is one of these two (GREV Z.ai L3).
export const isPlot=(id:string):id is PlotId=>Object.hasOwn(PLOTS,id);
export function makePlot(id:PlotId,seed:number):Species[]{const r=rng(seed),w=Object.entries(PLOTS[id].weights) as [Species,number][],tot=w.reduce((a,x)=>a+x[1],0);
 return Array.from({length:25},()=>{let x=r()*tot;for(const [s,n] of w){x-=n;if(x<0)return s;}return 'grass';});}
// v0.15: the two plots are the quad's lawn beds. Walk up to one, look at the grass and throw the frame: it lands on
// the next square of an order shuffled when the survey starts, so where it lands never depends on what is there.
export const BEDS:Record<PlotId,{x:number;z:number;w:number;d:number;avoid:[number,number,number][]}>={
 mowed:{x:13,z:8.2,w:4,d:6,avoid:[[13.2,8.4,.6]]},wild:{x:-12,z:10,w:6,d:6,avoid:[[-12.3,10.2,.6],[-10.6,9.2,.75]]}};
export const PLACE:Record<PlotId,string>={mowed:'mowed lawn',wild:'unmowed edge'};
// Where square i of a plot is on its bed (5 by 5), nudged clear of the tree trunk and the field kit.
export function cellSpot(id:PlotId,i:number){const b=BEDS[id];let x=b.x+((i%5)-2)*b.w/5,z=b.z+(Math.floor(i/5)-2)*b.d/5;
 for(const [ax,az,r] of b.avoid){const dx=x-ax,dz=z-az,d=Math.hypot(dx,dz);if(d<r){const k=d?r/d:0;x=d?ax+dx*k:ax+r;z=d?az+dz*k:az;}}return {x,z};}
const shuffle=(seed:number)=>{const r=rng(seed),a=[...Array(25).keys()];for(let i=24;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function tally(cells:Species[],seen:number[]){const t:Partial<Record<Species,number>>={};for(const i of seen)t[cells[i]]=(t[cells[i]]??0)+1;return t;}
export const richness=(t:Partial<Record<Species,number>>)=>Object.keys(t).filter(k=>k!=='grass').length;
export const pollinators=(t:Partial<Record<Species,number>>)=>POLLINATORS.reduce((a,s)=>a+(t[s]??0),0);

export const CHANGES={
 strip:{label:'Stop mowing a strip of lawn',effect:{bees:1.6,moths:1.15,birds:1.2},why:'Fewer mowings let clover and wildflowers bloom, which feeds bees.'},
 lights:{label:'Dim the path lamps after midnight',effect:{bees:1,moths:1.5,birds:1.05},why:'Bright lights at night pull moths off course and away from flowers.'},
 leaves:{label:'Leave fallen leaves under the trees',effect:{bees:1.15,moths:1.2,birds:1.35},why:'Leaf litter shelters insects through winter, and birds eat those insects.'},
} as const;
export type Change=keyof typeof CHANGES;
export type Measure='bees'|'moths'|'birds';
// Three seasons of counts on the changed plot and on an unchanged control plot, with year-to-year noise.
export function simulate(change:Change,seed:number){const r=rng(seed),base={bees:8,moths:6,birds:4};const out:{season:number;treat:Record<Measure,number>;control:Record<Measure,number>}[]=[];
 for(let s=1;s<=3;s++){const k=Math.min(1,s/2);const noise=()=>.85+r()*.3;const mk=(boost:boolean)=>Object.fromEntries((Object.keys(base) as Measure[]).map(m=>[m,Math.round(base[m]*(boost?1+(CHANGES[change].effect[m]-1)*k:1)*noise())])) as Record<Measure,number>;out.push({season:s,treat:mk(true),control:mk(false)});}
 return out;}
export interface Claim {id:string;text:string;ok:(change:Change,data:ReturnType<typeof simulate>)=>boolean;why:string}
export const claims=(change:Change,measure:Measure):Claim[]=>[
 {id:'supported',text:`Over three seasons, the changed plot had more ${measure} than the unchanged control plot.`,ok:(_c,d)=>d.reduce((a,x)=>a+x.treat[measure]-x.control[measure],0)>0,why:'A comparison with a control, across more than one season, is the claim this data can support.'},
 {id:'proves',text:`This proves ${CHANGES[change].label.toLowerCase()} will double ${measure} on every campus.`,ok:()=>false,why:'One small trial on one campus can’t prove a result everywhere, and nothing here doubled reliably.'},
 {id:'nocontrol',text:`${measure[0].toUpperCase()+measure.slice(1)} went up in season 3, so the change worked.`,ok:()=>false,why:'Without comparing to the control plot, a good year for everyone looks like an effect.'},
 {id:'unmeasured',text:'The change also made the soil healthier.',ok:()=>false,why:'Soil wasn’t measured. The data can’t say anything about it.'},
 {id:'unclear',text:'The two plots came out about the same; no clear difference yet.',ok:(_c,d)=>d.reduce((a,x)=>a+x.treat[measure]-x.control[measure],0)<=0,why:'When changed and control plots match, the honest answer is “not yet”: run more seasons or more plots.'},
];
export const bestMeasure=(c:Change):Measure=>(Object.entries(CHANGES[c].effect) as [Measure,number][]).sort((a,b)=>b[1]-a[1])[0][0];

type Stage='survey'|'compare'|'design'|'results'|'conclude'|'recommend'|'end';
let g:{stage:Stage;plots:Record<PlotId,Species[]>;seen:Record<PlotId,number[]>;order:Record<PlotId,number[]>;cmp?:PlotId;change?:Change;predict?:'up'|'same'|'down';data?:ReturnType<typeof simulate>;claim?:string;points:number;notes:string[]}|null=null;
const fresh=()=>{const s=Date.now()%5003;return {stage:'survey' as Stage,plots:{mowed:makePlot('mowed',s),wild:makePlot('wild',s+11)},seen:{mowed:[],wild:[]},order:{mowed:shuffle(s+23),wild:shuffle(s+37)},points:0,notes:[] as string[]};};
// Throwing the frame out on the quad (v0.15). Nothing here is saved; a reload starts a fresh survey, as before.
let changed=()=>{};export const onSamples=(f:()=>void)=>{changed=f;};
export const surveyLeft=(id:PlotId)=>g?.stage==='survey'?8-g.seen[id].length:0;
export function throwFrame(id:PlotId){if(!surveyLeft(id))return null;const G=g!,i=G.order[id].find(c=>!G.seen[id].includes(c))!;G.seen[id].push(i);changed();return {cell:i,species:G.plots[id][i],n:G.seen[id].length};}
export const samples=()=>{const G=g;return G?(['mowed','wild'] as PlotId[]).flatMap(id=>G.seen[id].map(i=>({plot:id,cell:i,species:G.plots[id][i]}))):[];};
export function resetEcology(){g=null;changed();}
const ICON:Record<Species,string>={grass:'·',clover:'☘',dandelion:'✿',violet:'❀',bee:'🐝',beetle:'▪',ant:'∴',spider:'✳',moth:'ʌ'};
export const ecology:Activity={id:'ecology',render(h:Host){if(!g){g=fresh();changed();}const G=g;
 const head=h.top('CAMPUS ECOLOGY')+`<h1 id="panel-title">Campus Ecology</h1>`;
 const grid=(id:PlotId)=>`<div class="quadrat" role="group" aria-label="${esc(PLOTS[id].name)}">${G.plots[id].map((s,i)=>{const seen=G.seen[id].includes(i);return `<button class="q${seen?' seen':''}" data-cell="${id}:${i}" aria-label="${seen?LABEL[s]:'Unsampled square '+(i+1)}" ${seen?'disabled':''}>${seen?ICON[s]:''}</button>`;}).join('')}</div>`;
 const tab=(id:PlotId)=>{const t=tally(G.plots[id],G.seen[id]);return `<p class="fine">${G.seen[id].length} of 8 samples · species (not counting grass): <b>${richness(t)}</b> · pollinators: <b>${pollinators(t)}</b></p><p class="tally">${(Object.entries(t) as [Species,number][]).map(([s,n])=>`${LABEL[s]} ×${n}`).join(' · ')||'Nothing recorded yet.'}</p>`;};
 if(G.stage==='survey'){const done=G.seen.mowed.length>=8&&G.seen.wild.length>=8;
  h.panel.innerHTML=head+`<p class="fine">Rosa hands you a clipboard and a square frame. “Throw the frame, write down what’s inside, repeat. Eight throws per plot. Same effort in both, or the comparison isn’t fair.”</p>
  ${done?'':`<p class="fine">The plots are the two lawn beds on the quad: the unmowed edge is right here around the ginkgo, and the mowed lawn is across the square around the maple by the street. Walk up to a bed, look at the grass and throw the frame there, or tap squares below.</p>`}
  <div class="plots">${(['mowed','wild'] as PlotId[]).map(id=>`<div><h3>${esc(PLOTS[id].name)}</h3>${grid(id)}${tab(id)}</div>`).join('')}</div>
  <div class="buttons">${btn('Compare the plots','compare',true,done?'':'disabled')}${done?'':btn('Go and throw it outside','outside')}${h.back(false)}</div>`;
  on(h,'cell',v=>{const [id,i]=v.split(':') as [PlotId,string];if(G.seen[id].includes(Number(i)))return;if(G.seen[id].length>=8){h.note('That plot has its eight samples. Equal effort in both plots.');return;}G.seen[id].push(Number(i));changed();h.redraw();});
  bindId(h,'outside',()=>{h.note('Walk up to a lawn bed, look at the grass and throw the frame. The unmowed edge is around the ginkgo here; the mowed lawn is around the maple across the square.',7000);h.resume();});
  bindId(h,'compare',()=>{G.stage='compare';h.flag('ecology','survey');h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='compare'){const t={mowed:tally(G.plots.mowed,G.seen.mowed),wild:tally(G.plots.wild,G.seen.wild)};
  h.panel.innerHTML=head+`<h2>Which plot had more kinds of living things?</h2>${(['mowed','wild'] as PlotId[]).map(id=>`<p><b>${esc(PLOTS[id].name)}:</b> ${richness(t[id])} species, ${pollinators(t[id])} pollinators.</p>`).join('')}<p>Judge from your samples, not from a guess.</p><div class="chips">${(['mowed','wild'] as PlotId[]).map(id=>`<button class="chip" data-cmp="${id}">${esc(PLOTS[id].name)}</button>`).join('')}<button class="chip" data-cmp="same">About the same</button></div>`;
  on(h,'cmp',v=>{const rm=richness(t.mowed),rw=richness(t.wild),truth=rw>rm?'wild':rm>rw?'mowed':'same';const ok=v===truth;G.points+=ok?20:0;G.notes.push(ok?'Your comparison matched your data.':`Your data said ${truth==='same'?'about the same':PLOTS[truth as PlotId].name}.`);h.note(G.notes.at(-1)!,5000);G.stage='design';h.redraw();});return;}
 if(G.stage==='design'){h.panel.innerHTML=head+`<h2>Design an experiment</h2><p>Facilities will let you change one thing on one plot for three seasons. A matching plot stays unchanged as the control.</p><div class="cards small">${(Object.keys(CHANGES) as Change[]).map(c=>`<button class="card${G.change===c?' on':''}" aria-pressed="${G.change===c}" data-change="${c}"><b>${esc(CHANGES[c].label)}</b></button>`).join('')}</div>
  ${G.change?`<p class="group-label">Your prediction for ${bestMeasure(G.change)} on the changed plot</p><div class="chips">${(['up','same','down'] as const).map(p=>`<button class="chip${G.predict===p?' on':''}" aria-pressed="${G.predict===p}" data-predict="${p}">${p==='up'?'More':p==='same'?'No change':'Fewer'}</button>`).join('')}</div>`:''}
  <div class="buttons">${btn('Run three seasons','run',true,G.change&&G.predict?'':'disabled')}</div>`;
  on(h,'change',c=>{G.change=c as Change;h.redraw();});on(h,'predict',p=>{G.predict=p as 'up';h.redraw();});
  bindId(h,'run',()=>{G.data=simulate(G.change!,Date.now()%997);G.points+=10;G.stage='results';h.flag('ecology','experiment');h.redraw();});return;}
 const C=G.change!,m=bestMeasure(C),D=G.data!;
 if(G.stage==='results'){const max=Math.max(...D.flatMap(d=>[d.treat[m],d.control[m]]));
  h.panel.innerHTML=head+`<h2>${esc(CHANGES[C].label)}: ${m} counted</h2><svg class="chart" viewBox="0 0 300 150" role="img" aria-label="${D.map(d=>`Season ${d.season}: changed ${d.treat[m]}, control ${d.control[m]}`).join('; ')}">${D.map((d,i)=>{const x=30+i*90,ht=d.treat[m]/max*110,hc=d.control[m]/max*110;return `<rect x="${x}" y="${130-ht}" width="28" height="${ht}" fill="#5f8a4f"/><rect x="${x+32}" y="${130-hc}" width="28" height="${hc}" fill="#c9c4b6"/><text x="${x+30}" y="145" text-anchor="middle" font-size="10">Season ${d.season}</text><text x="${x+14}" y="${125-ht}" text-anchor="middle" font-size="10">${d.treat[m]}</text><text x="${x+46}" y="${125-hc}" text-anchor="middle" font-size="10">${d.control[m]}</text>`;}).join('')}</svg>
  <p class="fine"><span class="key g"></span> changed plot <span class="key c"></span> control plot. A simplified model with made-up numbers.</p><p>You predicted: <b>${G.predict==='up'?'more':G.predict==='same'?'no change':'fewer'}</b>.</p><div class="buttons">${btn('What can you conclude?','next',true)}</div>`;
  bindId(h,'next',()=>{G.points+=G.predict==='up'?10:0;G.stage='conclude';h.redraw();});return;}
 if(G.stage==='conclude'){const cl=claims(C,m);
  h.panel.innerHTML=head+`<h2>Which statement does your data support?</h2><div class="topics">${cl.map(c=>`<button class="topic" data-claim="${c.id}">${esc(c.text)}</button>`).join('')}</div>`;
  on(h,'claim',id=>{const c=cl.find(x=>x.id===id)!,ok=c.ok(C,D);G.points+=ok?30:0;(G as {supported?:boolean}).supported=cl[0].ok(C,D);G.notes.push((ok?'Supported. ':'Not supported. ')+c.why);h.note(G.notes.at(-1)!,7000);G.stage='recommend';h.redraw();});return;}
 if(G.stage==='recommend'){h.panel.innerHTML=head+`<h2>Recommend it to Facilities?</h2><p>Rosa reads your results. “If the evidence holds up, I can make it permanent.”</p><div class="topics"><button class="topic" data-rec="yes">Recommend it, with your data and the control comparison</button><button class="topic" data-rec="wait">Run another season first</button></div>`;
  on(h,'rec',v=>{const sup=(G as {supported?:boolean}).supported;const flags=v==='yes'&&sup?[C]:[];G.points+=(v==='yes')===!!sup?30:10;if(v==='yes'&&!sup)G.notes.push('Rosa holds off: the data didn’t show a clear difference yet.');const sc=Math.min(100,G.points);(G as {score?:number}).score=sc;G.stage='end';h.finish('ecology',sc,flags);if(v==='yes'&&sup)h.note(C==='strip'?'Rosa marks out a no-mow pollinator strip by the ginkgo. Go and look.':'Rosa adds it to the facilities plan.',6000);h.redraw();});return;}
 const sc=(G as {score?:number}).score??0;
 h.panel.innerHTML=head+result('Field notes',sc,[...G.notes.map(esc),esc(CHANGES[C].why),'Equal effort in both plots and an unchanged control are what make the comparison fair.'],'Field Notes',h.state().acts.ecology.done)+`<div class="buttons">${btn('New survey','again',true)}${h.back(false)}</div>`;
 bindId(h,'again',()=>{g=fresh();changed();h.redraw();});bindId(h,'resume',()=>{g=null;changed();h.resume();});
}};
