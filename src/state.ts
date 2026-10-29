export const DUCK_ID='quad-rubber-duck';
export interface Save {schemaVersion:1; player:{x:number;z:number;yaw:number;pitch:number}; settings:{fov:number;sensitivity:number;invertY:boolean;snapTurn:boolean;reducedMotion:boolean;textSize:number}; items:string[]; displayed:string|null}
export const fresh=():Save=>({schemaVersion:1,player:{x:0,z:9,yaw:0,pitch:0},settings:{fov:68,sensitivity:1,invertY:false,snapTurn:false,reducedMotion:false,textSize:100},items:[],displayed:null});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(o:Record<string,unknown>,k:string[])=>Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const num=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
export function validate(v:unknown):Save {
 if(!obj(v)||!keys(v,['schemaVersion','player','settings','items','displayed'])||v.schemaVersion!==1)throw Error('Unsupported or malformed backup. This build accepts version 1 only.');
 const p=v.player,s=v.settings;
 if(!obj(p)||!keys(p,['x','z','yaw','pitch'])||!num(p.x,-13.5,13.5)||!num(p.z,-11.5,11.5)||!num(p.yaw,-Math.PI,Math.PI)||!num(p.pitch,-1.2,1.2))throw Error('Backup contains an invalid player position.');
 if(!obj(s)||!keys(s,['fov','sensitivity','invertY','snapTurn','reducedMotion','textSize'])||!num(s.fov,45,95)||!num(s.sensitivity,.25,2.5)||!num(s.textSize,85,150)||!['invertY','snapTurn','reducedMotion'].every(k=>typeof s[k]==='boolean'))throw Error('Backup contains invalid settings.');
 if(!Array.isArray(v.items)||v.items.length>1||v.items.some(x=>x!==DUCK_ID)||(v.displayed!==null&&v.displayed!==DUCK_ID)||(v.displayed===DUCK_ID&&!v.items.includes(DUCK_ID)))throw Error('Backup contains invalid collectible data.');
 return structuredClone(v) as unknown as Save;
}
export function collect(s:Save):Save{return {...s,items:[DUCK_ID]};}
export function display(s:Save,on:boolean):Save{return {...s,displayed:on&&s.items.includes(DUCK_ID)?DUCK_ID:null};}
export interface StorageBackend {read():Promise<unknown>;write(s:Save):Promise<void>}
export class IndexedStore implements StorageBackend {
 private connection?:Promise<IDBDatabase>;
 constructor(public name='college-town-v01'){}
 private db(){return this.connection??=new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(this.name,1);r.onupgradeneeded=()=>r.result.createObjectStore('progress');r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();resolve(r.result)};r.onerror=()=>{this.connection=undefined;reject(r.error)};r.onblocked=()=>{this.connection=undefined;reject(Error('Storage is blocked by another tab. Close other College Town tabs.'))};});}
 async read(){const db=await this.db();return new Promise<unknown>((resolve,reject)=>{const tx=db.transaction('progress','readonly');const r=tx.objectStore('progress').get('save');let value:unknown;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>resolve(value);tx.onerror=tx.onabort=()=>reject(tx.error??Error('Could not read storage'));});}
 async write(s:Save){const db=await this.db();return new Promise<void>((resolve,reject)=>{const tx=db.transaction('progress','readwrite');tx.objectStore('progress').put(s,'save');tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error??Error('Save aborted'));});}
}
export class Progress {
 state=fresh(); revision=0; committed=0; status='Ready'; error=''; protectedSave=false;
 private tail:Promise<unknown>=Promise.resolve(); private scheduled=-1;
 onChange=()=>{};
 constructor(public backend:StorageBackend){}
 async init(){try{const raw=await this.backend.read();if(raw!==undefined)this.state=validate(raw);this.status=raw===undefined?'New visit':'Saved';}catch(e){this.protectedSave=true;this.error=`Existing storage could not be read; it has been left untouched. Temporary session. ${String(e)}`;this.status='Temporary session';}this.onChange();}
 update(fn:(s:Save)=>Save){const next=validate(fn(structuredClone(this.state)));if(JSON.stringify(next)===JSON.stringify(this.state))return;this.state=next;this.revision++;this.status='Unsaved changes';this.onChange();}
 save():Promise<void>{
  if(this.protectedSave){this.status='Temporary session';this.onChange();return Promise.resolve();}
  if(this.revision===this.committed||this.scheduled===this.revision)return this.tail.then(()=>{});
  const snapshot=structuredClone(this.state),rev=this.revision;this.scheduled=rev;this.status='Saving…';this.onChange();
  const task=this.tail.then(async()=>{try{await this.backend.write(snapshot);this.committed=rev;this.error='';this.status=this.revision===rev?'Saved':'Unsaved changes';}catch(e){this.error=`Couldn't save — your current progress can still be backed up. ${String(e)}`;this.status='Couldn’t save';}finally{if(this.scheduled===rev)this.scheduled=-1;this.onChange();}});
  this.tail=task.catch(()=>{});return task;
 }
 export(){return JSON.stringify(this.state,null,2);}
 async restore(raw:unknown){const candidate=validate(raw);const expected=this.revision;const task=this.tail.then(async()=>{if(this.revision!==expected)throw Error('Progress changed while importing. Preview the backup again.');await this.backend.write(candidate);this.state=candidate;this.revision++;this.committed=this.revision;this.error='';this.protectedSave=false;this.status='Saved';this.onChange();});this.tail=task.catch(()=>{});return task;}
}
