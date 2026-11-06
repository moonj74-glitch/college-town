import {ACTS,ACT_IDS,AREAS,AVATAR,CASE_FLAGS,CASE2_FLAGS,CASE3_PEOPLE,DECOR,DECOR_IDS,FINDABLES,FINDABLE_IDS,LEVEL_OF,NPCS,PAINTS,ROOM_CELLS,canMakeLabel,canSeal,chosenItem,type ActId,type AreaId,type HairStyle,type GlassesStyle} from './content';
export const DUCK_ID='quad-rubber-duck';
export const PRINT_ID='blue-duck-print';
export interface Settings {fov:number;sensitivity:number;invertY:boolean;snapTurn:boolean;reducedMotion:boolean;textSize:number;volume:number}
export interface Placement {id:string;cell:number;rot:number}
export interface Avatar {skin:number;hair:HairStyle;hairColor:number;top:number;glasses:GlassesStyle}
// Campus Life progress for one activity: times played, best score (0–100), finished, milestones.
export interface ActState {plays:number;best:number;done:boolean;flags:string[]}
export interface Save {schemaVersion:5; player:{area:AreaId;x:number;z:number;yaw:number;pitch:number}; settings:Settings; items:string[]; displayed:string|null; avatar:Avatar; room:{placed:Placement[];printHung:boolean}; case:string[]; case2:string[]; case3:string[]; talked:string[]; acts:Record<ActId,ActState>; corner:{wall:number;display:string[]}}
interface SaveV1 {schemaVersion:1; player:{x:number;z:number;yaw:number;pitch:number}; settings:Omit<Settings,'volume'>; items:string[]; displayed:string|null}
export const freshActs=()=>Object.fromEntries(ACT_IDS.map(id=>[id,{plays:0,best:0,done:false,flags:[]}])) as unknown as Record<ActId,ActState>;
export const fresh=():Save=>({schemaVersion:5,player:{area:'quad',x:0,z:11,yaw:0,pitch:0},settings:{fov:68,sensitivity:1,invertY:false,snapTurn:false,reducedMotion:false,textSize:100,volume:60},items:[],displayed:null,avatar:{skin:2,hair:'curly',hairColor:1,top:0,glasses:'none'},room:{placed:[{id:'rug',cell:4,rot:0},{id:'fern',cell:2,rot:0},{id:'lamp',cell:6,rot:1}],printHung:false},case:[],case2:[],case3:[],talked:[],acts:freshActs(),corner:{wall:0,display:[]}});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(o:Record<string,unknown>,k:string[])=>Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const num=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
const int=(v:unknown,a:number,b:number)=>num(v,a,b)&&Number.isInteger(v);
const list=(v:unknown,allowed:readonly string[],max:number):v is string[]=>Array.isArray(v)&&v.length<=max&&v.every(x=>typeof x==='string'&&allowed.includes(x))&&new Set(v).size===v.length;
const SETTING_KEYS=['fov','sensitivity','invertY','snapTurn','reducedMotion','textSize'];
function checkSettings(s:unknown,withVolume:boolean):asserts s is Settings{
 if(!obj(s)||!keys(s,withVolume?[...SETTING_KEYS,'volume']:SETTING_KEYS)||!num(s.fov,45,95)||!num(s.sensitivity,.25,2.5)||!num(s.textSize,85,150)||(withVolume&&!int(s.volume,0,100))||!['invertY','snapTurn','reducedMotion'].every(k=>typeof s[k]==='boolean'))throw Error('Backup contains invalid settings.');
}
// Version 1 backups (v0.1) are still accepted and upgraded.
function validateV1(v:Record<string,unknown>):SaveV1{
 if(!keys(v,['schemaVersion','player','settings','items','displayed']))throw Error('Unsupported or malformed backup.');
 const p=v.player;
 if(!obj(p)||!keys(p,['x','z','yaw','pitch'])||!num(p.x,-13.5,13.5)||!num(p.z,-11.5,11.5)||!num(p.yaw,-Math.PI,Math.PI)||!num(p.pitch,-1.2,1.2))throw Error('Backup contains an invalid player position.');
 checkSettings(v.settings,false);
 if(!Array.isArray(v.items)||v.items.length>1||v.items.some(x=>x!==DUCK_ID)||(v.displayed!==null&&v.displayed!==DUCK_ID)||(v.displayed===DUCK_ID&&!v.items.includes(DUCK_ID)))throw Error('Backup contains invalid collectible data.');
 return v as unknown as SaveV1;
}
export function migrate(v:SaveV1):Save{const s=fresh();return {...s,player:{area:'quad',...v.player},settings:{...v.settings,volume:s.settings.volume},items:[...v.items],displayed:v.displayed};}
const V2_KEYS=['schemaVersion','player','settings','items','displayed','avatar','room','case','talked'];
export function validate(v:unknown):Save {
 if(!obj(v)||![1,2,3,4,5].includes(v.schemaVersion as number))throw Error('Unsupported or malformed backup. This build accepts versions 1 to 5.');
 if(v.schemaVersion===1)return migrate(structuredClone(validateV1(v)));
 // Version 2 (v0.2) is version 3 without Level 2 case notes.
 if(v.schemaVersion===2){const l1=(x:unknown,ok:string[])=>Array.isArray(x)&&x.every(i=>ok.includes(i as string));if(!keys(v,V2_KEYS)||!['quad','lab','room'].includes((v.player as {area?:string})?.area??'')||!l1(v.items,FINDABLES.filter(f=>LEVEL_OF[f.area]===1).map(f=>f.id))||!l1(v.talked,['gus','theo','rosa'])||JSON.stringify(v.room).includes('lantern'))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:3,case2:[]};}
 // Version 3 (v0.3–v0.4) is version 4 without Level 3 notes.
 if(obj(v)&&v.schemaVersion===3){if(!keys(v,[...V2_KEYS,'case2'])||(v.player as {area?:string})?.area==='party'||(Array.isArray(v.items)&&v.items.some((i:unknown)=>!FINDABLES.some(f=>f.id===i&&LEVEL_OF[f.area]<=2))))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:4,case3:[]};}
 // Version 4 (v0.5–v0.6) is version 5 without Campus Life progress or Your Corner choices.
 if(obj(v)&&v.schemaVersion===4){if(!keys(v,[...V2_KEYS,'case2','case3'])||['commons','apartment'].includes((v.player as {area?:string})?.area??'')||(obj(v.room)&&JSON.stringify(v.room.placed).match(/"id":"(career-board|piggy-bank|aid-binder|herb-pot|yoga-mat|globe|chess-set|pennant|wildflowers)"/)))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:5,acts:freshActs(),corner:{wall:0,display:[]}};}
 if(!obj(v)||!keys(v,[...V2_KEYS,'case2','case3','acts','corner']))throw Error('Unsupported or malformed backup.');
 const p=v.player;
 if(!obj(p)||!keys(p,['area','x','z','yaw','pitch'])||!Object.hasOwn(AREAS,p.area as string)||!num(p.x,-20,20)||!num(p.z,-20,20)||!num(p.yaw,-Math.PI,Math.PI)||!num(p.pitch,-1.2,1.2))throw Error('Backup contains an invalid player position.');
 checkSettings(v.settings,true);
 if(!list(v.items,FINDABLE_IDS,FINDABLE_IDS.length)||(v.displayed!==null&&(typeof v.displayed!=='string'||!v.items.includes(v.displayed))))throw Error('Backup contains invalid collectible data.');
 const a=v.avatar;
 if(!obj(a)||!keys(a,['skin','hair','hairColor','top','glasses'])||!int(a.skin,0,AVATAR.skin.length-1)||!AVATAR.hair.includes(a.hair as HairStyle)||!int(a.hairColor,0,AVATAR.hairColor.length-1)||!int(a.top,0,AVATAR.top.length-1)||!AVATAR.glasses.includes(a.glasses as GlassesStyle))throw Error('Backup contains an invalid avatar.');
 const c=v.case;
 if(!list(c,CASE_FLAGS,CASE_FLAGS.length)||(c.length&&!c.includes('started'))||(c.includes('tested')&&!(c.includes('refs')&&c.includes('sample')))||(c.includes('solved')&&!canMakeLabel(c)))throw Error('Backup contains inconsistent case notes.');
 const c2=v.case2;
 if(!list(c2,CASE2_FLAGS,CASE2_FLAGS.length)||(c2.length&&!c2.includes('started'))||(c2.includes('spot')&&!(c2.includes('log')||c2.includes('revealed')))||(c2.includes('found')&&!c2.includes('spot'))||(c2.includes('solved')&&!c2.includes('found')))throw Error('Backup contains inconsistent case notes.');
 const c3=v.case3,items=v.items as string[],okFlag=(f:unknown)=>typeof f==='string'&&(['started','sealed',...CASE3_PEOPLE].includes(f)||(f.startsWith('item:')&&(f==='item:note'||items.includes(f.slice(5)))));
 if(!Array.isArray(c3)||c3.length>10||!c3.every(okFlag)||new Set(c3).size!==c3.length||(c3.length&&!c3.includes('started'))||c3.filter(f=>(f as string).startsWith('item:')).length>1||(c3.includes('sealed')&&!canSeal(c3 as string[])))throw Error('Backup contains inconsistent capsule notes.');
 if(!list(v.talked,NPCS,NPCS.length))throw Error('Backup contains invalid conversation data.');
 const r=v.room;
 if(!obj(r)||!keys(r,['placed','printHung'])||typeof r.printHung!=='boolean'||(r.printHung&&!c.includes('solved'))||!Array.isArray(r.placed)||r.placed.length>DECOR.length)throw Error('Backup contains an invalid room.');
 const acts=v.acts as Record<string,Record<string,unknown>>;
 if(!obj(acts)||!keys(acts,[...ACT_IDS]))throw Error('Backup contains invalid Campus Life progress.');
 for(const id of ACT_IDS){const x=acts[id];if(!obj(x)||!keys(x,['plays','best','done','flags'])||!int(x.plays,0,1e6)||!int(x.best,0,100)||typeof x.done!=='boolean'||!list(x.flags,ACTS[id].flags,ACTS[id].flags.length)||(x.done&&(x.plays as number)<1))throw Error('Backup contains invalid Campus Life progress.');}
 const k=v.corner;
 if(!obj(k)||!keys(k,['wall','display'])||!int(k.wall,0,PAINTS.length-1)||!list(k.display,items,3))throw Error('Backup contains an invalid room.');
 const used=new Set<string>();
 for(const x of r.placed){
  if(!obj(x)||!keys(x,['id','cell','rot'])||typeof x.id!=='string'||!DECOR_IDS.includes(x.id)||!int(x.cell,0,ROOM_CELLS-1)||!int(x.rot,0,3))throw Error('Backup contains an invalid room.');
  const layer=DECOR.find(d=>d.id===x.id)!.layer,slot=`${layer}:${x.cell}`;
  if(used.has(x.id)||used.has(slot))throw Error('Backup contains overlapping room decorations.');
  const dd=DECOR.find(d=>d.id===x.id)!;if((dd.reward&&!c2.includes('solved'))||(dd.unlock&&!(acts[dd.unlock]?.done)))throw Error('Backup contains a decoration that has not been earned.');
  used.add(x.id);used.add(slot);
 }
 return structuredClone(v) as unknown as Save;
}
export function collect(s:Save,id=DUCK_ID):Save{return s.items.includes(id)?s:{...s,items:[...s.items,id]};}
export function display(s:Save,on:boolean,id=DUCK_ID):Save{return {...s,displayed:on&&s.items.includes(id)?id:null};}
export function flag(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case.includes(x));return add.length?{...s,case:[...s.case,...add]}:s;}
export function flag2(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case2.includes(x));return add.length?{...s,case2:[...s.case2,...add]}:s;}
export function flag3(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case3.includes(x));return add.length?{...s,case3:[...s.case3,...add]}:s;}
export function chooseItem(s:Save,id:string):Save{if(!s.case3.includes('started')||s.case3.includes('sealed')||(id!=='note'&&!s.items.includes(id)))return s;return {...s,case3:[...s.case3.filter(f=>!f.startsWith('item:')),'item:'+id]};}
export { chosenItem };
// Campus Life: a finished round counts as a play; the best score is kept; passing marks it done.
export function finishAct(s:Save,id:ActId,score:number,pass=60,flags:string[]=[]):Save{const a=s.acts[id],sc=Math.max(0,Math.min(100,Math.round(score)));
 const f=[...a.flags,...flags.filter(x=>ACTS[id].flags.includes(x)&&!a.flags.includes(x))];
 return {...s,acts:{...s.acts,[id]:{plays:Math.min(1e6,a.plays+1),best:Math.max(a.best,sc),done:a.done||sc>=pass,flags:f}}};}
export function flagAct(s:Save,id:ActId,...flags:string[]):Save{const a=s.acts[id],add=flags.filter(x=>ACTS[id].flags.includes(x)&&!a.flags.includes(x));return add.length?{...s,acts:{...s.acts,[id]:{...a,flags:[...a.flags,...add]}}}:s;}
export const actsDone=(s:Save)=>ACT_IDS.filter(id=>s.acts[id].done).length;
export function met(s:Save,npc:string):Save{return s.talked.includes(npc)?s:{...s,talked:[...s.talked,npc]};}
// Moving a decoration onto an occupied slot of the same layer swaps it out to storage.
// A decoration you can use: starters always; the lantern after the Hollis capsule; Campus Life ones once that activity is done.
export function earned(s:Save,id:string){const d=DECOR.find(x=>x.id===id);return !!d&&(!d.reward||s.case2.includes('solved'))&&(!d.unlock||s.acts[d.unlock].done);}
// Your Corner: up to three keepsakes you own on the display shelf, and a wall paint.
export function toggleDisplay(s:Save,id:string):Save{const d=s.corner.display;if(d.includes(id))return {...s,corner:{...s.corner,display:d.filter(x=>x!==id)}};if(!s.items.includes(id)||d.length>=3)return s;return {...s,corner:{...s.corner,display:[...d,id]}};}
export function paint(s:Save,i:number):Save{return Number.isInteger(i)&&i>=0&&i<PAINTS.length?{...s,corner:{...s.corner,wall:i}}:s;}
export function place(s:Save,id:string,cell:number,rot=0):Save{
 const d=DECOR.find(d=>d.id===id),layer=d?.layer;if(!layer||!earned(s,id))return s;const r=((rot%4)+4)%4,cur=s.room.placed.find(p=>p.id===id);
 if(cur&&cur.cell===cell&&cur.rot===r)return s;
 const placed=s.room.placed.filter(p=>p.id===id||!(p.cell===cell&&DECOR.find(d=>d.id===p.id)!.layer===layer)).map(p=>p.id===id?{id,cell,rot:r}:p);
 return {...s,room:{...s.room,placed:cur?placed:[...placed,{id,cell,rot:r}]}};
}
export function rotate(s:Save,id:string):Save{return {...s,room:{...s.room,placed:s.room.placed.map(p=>p.id===id?{...p,rot:(p.rot+1)%4}:p)}};}
export function unplace(s:Save,id:string):Save{return {...s,room:{...s.room,placed:s.room.placed.filter(p=>p.id!==id)}};}
export interface StorageBackend {read():Promise<unknown>;write(s:Save):Promise<void>}
export class IndexedStore implements StorageBackend {
 private connection?:Promise<IDBDatabase>;
 constructor(public name='college-town-v01'){}
 private db(){return this.connection??=new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(this.name,1);r.onupgradeneeded=()=>r.result.createObjectStore('progress');r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result)};r.onerror=()=>{this.connection=undefined;reject(r.error)};r.onblocked=()=>{this.connection=undefined;reject(Error('Storage is blocked by another tab. Close other College Town tabs.'))};});}
 async read(){const db=await this.db();return new Promise<unknown>((resolve,reject)=>{const tx=db.transaction('progress','readonly');const r=tx.objectStore('progress').get('save');let value:unknown;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>resolve(value);tx.onerror=tx.onabort=()=>reject(tx.error??Error('Could not read storage'));});}
 async write(s:Save){const db=await this.db();return new Promise<void>((resolve,reject)=>{const tx=db.transaction('progress','readwrite');tx.objectStore('progress').put(s,'save');tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error??Error('Save aborted'));});}
}
export class Progress {
 state=fresh(); revision=0; committed=0; status='Ready'; error=''; protectedSave=false; migrated=false; blocked='';
 private tail:Promise<unknown>=Promise.resolve(); private scheduled=-1;
 onChange=()=>{};
 constructor(public backend:StorageBackend){}
 async init(){try{const raw=await this.backend.read();if(raw!==undefined){this.state=validate(raw);this.migrated=obj(raw)&&raw.schemaVersion===1;}this.status=raw===undefined?'New visit':'Saved';}catch(e){this.protectedSave=true;this.error=`Existing storage could not be read; it has been left untouched. Temporary session. ${String(e)}`;this.status='Temporary session';}this.onChange();}
 update(fn:(s:Save)=>Save){const next=validate(fn(structuredClone(this.state)));if(JSON.stringify(next)===JSON.stringify(this.state))return;this.state=next;this.revision++;this.status='Unsaved changes';this.onChange();}
 save():Promise<void>{
  if(this.blocked){this.status=this.blocked;this.onChange();return this.tail.then(()=>{});}
  if(this.protectedSave){this.status='Temporary session';this.onChange();return Promise.resolve();}
  if(this.revision===this.committed||this.scheduled===this.revision)return this.tail.then(()=>{});
  const snapshot=structuredClone(this.state),rev=this.revision;this.scheduled=rev;this.status='Saving…';this.onChange();
  const task=this.tail.then(async()=>{try{await this.backend.write(snapshot);this.committed=rev;this.error='';this.status=this.blocked||(this.revision===rev?'Saved':'Unsaved changes');}catch(e){this.error=`Couldn't save — your current progress can still be backed up. ${String(e)}`;this.status='Couldn’t save';}finally{if(this.scheduled===rev)this.scheduled=-1;this.onChange();}});
  this.tail=task.catch(()=>{});return task;
 }
 // Stop writing at once (another tab has the visit now). Writes already queued still finish; the promise settles when they have.
 block(reason:string){this.blocked=reason;this.status=reason;this.onChange();return this.tail.then(()=>{});}
 export(){return JSON.stringify(this.state,null,2);}
 async restore(raw:unknown){if(this.blocked)throw Error(this.blocked);const candidate=validate(raw);const expected=this.revision;const task=this.tail.then(async()=>{if(this.revision!==expected)throw Error('Progress changed while importing. Preview the backup again.');await this.backend.write(candidate);this.state=candidate;this.revision++;this.committed=this.revision;this.error='';this.protectedSave=false;this.status='Saved';this.onChange();});this.tail=task.catch(()=>{});return task;}
}
