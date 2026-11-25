// The campus map (v0.12): a plan of the place you are in and an overview of the whole town.
// Everything here is plain data and SVG text, built from what the world already knows (bounds,
// obstacles and the things you can use), so the map can never drift from the town itself and can be
// tested without a browser. Nothing here changes the visit.
import { ACTS,ACT_IDS,FINDABLES,HANDS,HAND_IDS,LEVEL_OF,CASE3_PEOPLE,wayTo,type Level,type ActId,type AreaId,type HandId,type NpcId } from './content';
import { ROLES } from './dialogue';
import type { Save } from './state';

export interface MapTarget {id:string;label:string;pos:{x:number;z:number};enabled?:()=>boolean}
export interface MapArea {id:AreaId;bounds:readonly [number,number,number,number];obstacles:readonly (readonly number[])[];circles:readonly (readonly number[])[];targets:readonly MapTarget[]}
export type PinKind='way'|'person'|'do'|'place';
export interface Pin {n:number;kind:PinKind;name:string;note:string;x:number;z:number;px:number;pz:number;dist:number;dir:string}
export interface Plan {area:AreaId;view:[number,number,number,number];bounds:readonly [number,number,number,number];obstacles:readonly (readonly number[])[];circles:readonly (readonly number[])[];pins:Pin[];you:{x:number;z:number;yaw:number};r:number}

export const PLACE_NAME:Record<AreaId,string>={quad:'The Old Quad',lab:'The Make Lab',room:'Room 2B, Halvard Hall',commons:'The Student Commons',apartment:'Apartment 3B, Maple Street',hill:'Library Hill',library:'The Hollis Library',party:'Centennial Night',street:'Maple Street',depot:'The Night Bus depot'};
export const KIND_TITLE:Record<PinKind,string>={way:'Ways out',person:'People',do:'Things to do',place:'Around you'};
// Things you can walk up to that are neither a door, a person nor an activity.
const LANDMARK:Record<string,string>={cafe:'The Beanery',shelf:'Your discovery shelf',statue:'The Hollis statue',board:'Notice board',bench:'Experiment bench',robot:'Cardboard robot',chalkboard:'Chalkboard',bed:'Your bed',planner:'Room planner',mirror:'Mirror',collection:'Your collection',window:'Window',certificate:'Your certificate',photo:'Group photo',campusboard:'Campus Life board',sundial:'Sundial',fountain:'Fountain',telescope:'Telescope',kiosk:'Poster kiosk',microfilm:'Microfilm reader',exhibit:'Exhibit case',stage:'The stage',mallard:'A very serious mallard','framed-notice':'Framed bus notice',banner:'Market banner',garden:'Community garden',bookshop:'Second Chapter Books',bikeshop:'Spoke & Wheel',mapleapts:'Maple Street Apartments',owl:'The Night Owl',pit:'The inspection pit',parts:'Parts wall'};
const LANDMARK_NOTE:Record<string,string>={planner:'Furniture, display and paint',bench:'Experiments',collection:'Every keepsake you have on display',cafe:'Coffee and chess'};
// Never on the map: keepsakes still to be found, clue spots, and the paving stone that answers the capsule case.
const hidden=(id:string)=>id.startsWith('find:')||id.startsWith('odd:')||id==='stone';
const ORDER:PinKind[]=['way','person','do','place'];

// Where something is from where you stand and face: “9 m, ahead to the left”.
export function bearing(dx:number,dz:number,yaw:number){const dist=Math.hypot(dx,dz);if(dist<1.5)return {dist,dir:'right here'};
 const s=Math.sin(yaw),c=Math.cos(yaw),ahead=-dx*s-dz*c,side=dx*c-dz*s,a=Math.atan2(side,ahead)*180/Math.PI,m=Math.abs(a),hand=a>0?'right':'left';
 const dir=m<14?'straight ahead':m<65?`ahead to the ${hand}`:m<115?`to your ${hand}`:m<155?`behind you to the ${hand}`:'behind you';return {dist,dir};}

function describe(t:MapTarget,s:Save):{kind:PinKind;name:string;note:string}|null{const id=t.id;
 if(id.startsWith('door:')){const to=id.slice(5) as AreaId;return {kind:'way',name:PLACE_NAME[to]??t.label,note:to==='apartment'?'Across the street':'Door'};}
 if(id==='bus')return {kind:'way',name:'Night Bus stop',note:'Rides to the other levels'};
 if(id.startsWith('npc:')){const who=id.slice(4) as NpcId,r=ROLES[who];if(!r)return null;return s.talked.includes(who)?{kind:'person',name:r.name,note:r.role}:{kind:'person',name:'Not met yet',note:r.where.replace(/\.$/,'')};}
 if(id.startsWith('act:')){const key=id.slice(4);
  if((ACT_IDS as readonly string[]).includes(key)){const d=ACTS[key as ActId],a=s.acts[key as ActId];return {kind:'do',name:d.name,note:a.done?`Badge earned: ${d.badge}`:a.plays?'Tried, no badge yet':'Not tried yet'};}
  if((HAND_IDS as readonly string[]).includes(key)){const d=HANDS[key as HandId];return {kind:'do',name:d.name,note:s.keeps.includes(d.keep)?'Keepsake earned':'Not tried yet'};}
  return {kind:'do',name:t.label,note:''};}
 if(id.startsWith('closed-'))return {kind:'place',name:t.label,note:'Closed for the party'};
 return {kind:'place',name:LANDMARK[id]??t.label,note:LANDMARK_NOTE[id]??''};}

// Pins that would sit on top of each other are eased apart a little, so every number can be read.
export function spread(pins:{px:number;pz:number}[],min:number,box:[number,number,number,number]){const [x0,x1,z0,z1]=box;
 for(let k=0;k<24;k++){let moved=false;for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const a=pins[i],b=pins[j];let dx=b.px-a.px,dz=b.pz-a.pz,d=Math.hypot(dx,dz);if(d>=min)continue;if(d<1e-6){dx=1;dz=0;d=1;}const push=(min-d)/2+1e-3;a.px-=dx/d*push;a.pz-=dz/d*push;b.px+=dx/d*push;b.pz+=dz/d*push;moved=true;}
  for(const p of pins){p.px=Math.max(x0,Math.min(x1,p.px));p.pz=Math.max(z0,Math.min(z1,p.pz));}if(!moved)break;}}

// The plan of one place: what is there, numbered, and where you are standing.
export function plan(a:MapArea,s:Save,you:{x:number;z:number;yaw:number}):Plan{
 const raw=a.targets.filter(t=>!hidden(t.id)&&(!t.enabled||t.enabled())).map(t=>({t,d:describe(t,s)})).filter((x):x is {t:MapTarget;d:{kind:PinKind;name:string;note:string}}=>!!x.d);
 raw.sort((p,q)=>ORDER.indexOf(p.d.kind)-ORDER.indexOf(q.d.kind));
 let [x0,x1,z0,z1]=a.bounds;for(const {t} of raw){x0=Math.min(x0,t.pos.x);x1=Math.max(x1,t.pos.x);z0=Math.min(z0,t.pos.z);z1=Math.max(z1,t.pos.z);}
 const w=x1-x0,h=z1-z0,r=Math.max(w,h*1.25)/40,pad=r*1.6,view:[number,number,number,number]=[x0-pad,z0-pad,w+pad*2,h+pad*2];
 const pins:Pin[]=raw.map(({t,d},i)=>{const b=bearing(t.pos.x-you.x,t.pos.z-you.z,you.yaw);return {n:i+1,...d,x:t.pos.x,z:t.pos.z,px:t.pos.x,pz:t.pos.z,dist:b.dist,dir:b.dir};});
 spread(pins,r*2.15,[view[0]+r,view[0]+view[2]-r,view[1]+r,view[1]+view[3]-r]);
 return {area:a.id,view,bounds:a.bounds,obstacles:a.obstacles,circles:a.circles,pins,you,r};}

const f=(v:number)=>(Math.round(v*100)/100).toString();
const PIN_FILL:Record<PinKind,string>={way:'#b8782c',person:'#2c6a59',do:'#6f5a9c',place:'#5f6f63'};
// The plan as a picture. North (the far side of the quad from the bus stop) is at the top.
export function planSVG(p:Plan){const [vx,vz,vw,vh]=p.view,[x0,x1,z0,z1]=p.bounds,r=p.r,{x,z,yaw}=p.you;
 const blocks=p.obstacles.map(([cx,cz,w,d])=>`<rect x="${f(cx-w/2)}" y="${f(cz-d/2)}" width="${f(w)}" height="${f(d)}" rx="${f(Math.min(w,d,r)*.3)}"/>`).join('')+p.circles.map(([cx,cz,cr])=>`<circle cx="${f(cx)}" cy="${f(cz)}" r="${f(cr)}"/>`).join('');
 const pins=p.pins.map(q=>`<g class="pin ${q.kind}">${Math.hypot(q.px-q.x,q.pz-q.z)>r*.6?`<line x1="${f(q.x)}" y1="${f(q.z)}" x2="${f(q.px)}" y2="${f(q.pz)}" stroke="${PIN_FILL[q.kind]}" stroke-width="${f(r*.14)}"/>`:''}<circle cx="${f(q.px)}" cy="${f(q.pz)}" r="${f(r)}" fill="${PIN_FILL[q.kind]}" stroke="#fffaf0" stroke-width="${f(r*.16)}"/><text x="${f(q.px)}" y="${f(q.pz+r*.38)}" font-size="${f(r*1.1)}" text-anchor="middle" fill="#fffaf0" font-weight="700">${q.n}</text></g>`).join('');
 const me=`<g class="you" transform="translate(${f(x)} ${f(z)}) rotate(${f(-yaw*180/Math.PI)})"><path d="M0 ${f(-r*4.2)} L${f(r*2.4)} ${f(-r*1.2)} A${f(r*2.7)} ${f(r*2.7)} 0 0 0 ${f(-r*2.4)} ${f(-r*1.2)} Z" fill="#234942" opacity=".16"/><path d="M0 ${f(-r*1.7)} L${f(r*1.15)} ${f(r*1.15)} L0 ${f(r*.5)} L${f(-r*1.15)} ${f(r*1.15)} Z" fill="#234942" stroke="#fffaf0" stroke-width="${f(r*.2)}" stroke-linejoin="round"/></g>`;
 const north=`<g class="north" transform="translate(${f(vx+vw-r*1.6)} ${f(vz+r*2.4)})"><path d="M0 ${f(-r*1.3)} L${f(r*.6)} ${f(r*.5)} L${f(-r*.6)} ${f(r*.5)} Z" fill="#8a7f5e"/><text x="0" y="${f(r*1.7)}" font-size="${f(r)}" text-anchor="middle" fill="#8a7f5e" font-weight="700">N</text></g>`;
 return `<svg class="plan" viewBox="${f(vx)} ${f(vz)} ${f(vw)} ${f(vh)}" aria-hidden="true" focusable="false"><rect x="${f(vx)}" y="${f(vz)}" width="${f(vw)}" height="${f(vh)}" fill="#e4dcc3"/><rect x="${f(x0)}" y="${f(z0)}" width="${f(x1-x0)}" height="${f(z1-z0)}" rx="${f(r*.5)}" fill="#fbf5e3" stroke="#c9bd98" stroke-width="${f(r*.12)}"/><g fill="#d9cfae">${blocks}</g>${north}${pins}${me}</svg>`;}

// The whole town: every place, what is there for you, and how to reach it from where you are.
export interface Place {id:AreaId;level:Level;name:string;here:boolean;way:string;finds:[number,number];people:{name:string;met:boolean}[];todo:{name:string;done:boolean}[];story:{title:string;state:'not started'|'in progress'|'finished'}|null}
export const PLACES:AreaId[]=['quad','lab','room','commons','apartment','hill','library','party','street','depot'];
// Who you can talk with in each place. Checked against the town itself by the browser tests.
export const PEOPLE_AT:Record<AreaId,NpcId[]>={quad:['theo','rosa'],lab:['gus'],room:[],commons:[],apartment:[],hill:['dev','rosa'],library:['ines','sam'],party:[...CASE3_PEOPLE],street:['rosa','dev','theo','sam'],depot:['lou','noor']};
const STORY:Partial<Record<AreaId,{title:string;flags:(s:Save)=>readonly string[];end:string}>>={quad:{title:'The Goose That Wasn’t',flags:s=>s.case,end:'solved'},hill:{title:'The Hollis Time Capsule',flags:s=>s.case2,end:'solved'},party:{title:'The New Capsule',flags:s=>s.case3,end:'sealed'},street:{title:'The Late Bus',flags:s=>s.case4,end:'solved'}};
export function town(s:Save,here:AreaId):Place[]{return PLACES.map(id=>{const mine=FINDABLES.filter(x=>x.area===id),st=STORY[id];
 const todo=[...ACT_IDS.filter(a=>ACTS[a].area===id).map(a=>({name:ACTS[a].name,done:s.acts[a].done})),...HAND_IDS.filter(h=>HANDS[h].area===id).map(h=>({name:HANDS[h].name,done:s.keeps.includes(HANDS[h].keep)}))];
 return {id,level:LEVEL_OF[id],name:PLACE_NAME[id],here:id===here,way:wayTo(here,id),finds:[mine.filter(x=>s.items.includes(x.id)).length,mine.length],people:PEOPLE_AT[id].map(p=>({name:ROLES[p].name,met:s.talked.includes(p)})),todo,
  story:st?{title:st.title,state:st.flags(s).includes(st.end)?'finished':st.flags(s).length?'in progress':'not started'}:null};});}

// A small route diagram: doors are solid lines, the Night Bus is the dashed one.
const NODE:Record<AreaId,[number,number,string]>={lab:[62,44,'Make Lab'],commons:[180,44,'Student Commons'],room:[298,44,'Room 2B'],apartment:[62,118,'Apt 3B'],quad:[180,118,'Old Quad'],hill:[180,204,'Library Hill'],library:[298,204,'Hollis Library'],party:[180,278,'Centennial Night'],street:[180,352,'Maple Street'],depot:[298,352,'Bus Depot']};
export function townSVG(here:AreaId){const line=(a:AreaId,b:AreaId,bus=false)=>`<line x1="${NODE[a][0]}" y1="${NODE[a][1]}" x2="${NODE[b][0]}" y2="${NODE[b][1]}" stroke="${bus?'#b8782c':'#8fa08f'}" stroke-width="${bus?3:2.5}"${bus?' stroke-dasharray="7 5"':''}/>`;
 const nodes=PLACES.map(id=>{const [x,y,label]=NODE[id],on=id===here;return `<g class="node${on?' on':''}"><rect x="${x-56}" y="${y-16}" width="112" height="32" rx="9" fill="${on?'#234942':'#fffaf0'}" stroke="${on?'#bd863f':'#b9b08e'}" stroke-width="${on?3:1.5}"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11.5" font-weight="${on?700:400}" fill="${on?'#fffaf0':'#24473d'}">${label}</text></g>`;}).join('');
 const lvl=(y:number,t:string)=>`<text x="6" y="${y}" font-size="9.5" letter-spacing="1.2" fill="#7b7353" font-weight="700">${t}</text>`;
 return `<svg class="town" viewBox="0 0 360 378" aria-hidden="true" focusable="false">${lvl(14,'LEVEL 1')}${lvl(176,'LEVEL 2')}${lvl(250,'LEVEL 3')}${lvl(324,'LEVEL 4')}<text x="190" y="320" font-size="9.5" fill="#8f6420" font-weight="700">NIGHT BUS</text><text x="190" y="165" font-size="9.5" fill="#8f6420" font-weight="700">NIGHT BUS</text><text x="190" y="246" font-size="9.5" fill="#8f6420" font-weight="700">NIGHT BUS</text>${line('quad','lab')}${line('quad','commons')}${line('quad','room')}${line('quad','apartment')}${line('hill','library')}${line('quad','hill',true)}${line('hill','party',true)}${line('party','street',true)}${line('street','depot')}${nodes}</svg>`;}
