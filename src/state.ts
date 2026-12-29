import {HANDS,HAND_IDS,KEEP_IDS,FINDABLE_IDS as FIND_IDS,ORDERS,ORDER_IDS,ZINE_KIT,ACTS,ACT_IDS,AREAS,AVATAR,CASE_FLAGS,CASE2_FLAGS,CASE3_PEOPLE,CASE4_FLAGS,DECOR,DECOR_IDS,FINDABLES,FINDABLE_IDS,LEVEL_OF,NPCS,PAINTS,ROOM_CELLS,canMakeLabel,canSeal,chosenItem,type ActId,type HandId,type AreaId,type HairStyle,type GlassesStyle} from './content';
export const DUCK_ID='quad-rubber-duck';
export const PRINT_ID='blue-duck-print';
export interface Settings {fov:number;sensitivity:number;invertY:boolean;snapTurn:boolean;reducedMotion:boolean;textSize:number;volume:number}
export interface Placement {id:string;cell:number;rot:number}
export interface Avatar {skin:number;hair:HairStyle;hairColor:number;top:number;glasses:GlassesStyle}
// Campus Life progress for one activity: times played, best score (0–100), finished, milestones.
export interface ActState {plays:number;best:number;done:boolean;flags:string[]}
export interface Sticker {k:number;x:number;y:number;s:number;r:number}
// A zine cover: template, background, a short title and caption, and up to eight stickers on a 0–100 grid.
export interface Zine {tpl:number;bg:number;title:string;caption:string;stickers:Sticker[]}
export interface Save {schemaVersion:8; player:{area:AreaId;x:number;z:number;yaw:number;pitch:number}; settings:Settings; items:string[]; displayed:string|null; avatar:Avatar; room:{placed:Placement[];printHung:boolean}; case:string[]; case2:string[]; case3:string[]; talked:string[]; acts:Record<ActId,ActState>; corner:{wall:number;display:string[]}; keeps:string[]; hands:Record<HandId,ActState>; zine:Zine|null; cafe:{tray:string[];served:string[]}; case4:string[]}
interface SaveV1 {schemaVersion:1; player:{x:number;z:number;yaw:number;pitch:number}; settings:Omit<Settings,'volume'>; items:string[]; displayed:string|null}
export const freshActs=()=>Object.fromEntries(ACT_IDS.map(id=>[id,{plays:0,best:0,done:false,flags:[]}])) as unknown as Record<ActId,ActState>;
export const freshHands=()=>Object.fromEntries(HAND_IDS.map(id=>[id,{plays:0,best:0,done:false,flags:[]}])) as unknown as Record<HandId,ActState>;
export const fresh=():Save=>({schemaVersion:8,player:{area:'quad',x:0,z:11,yaw:0,pitch:0},settings:{fov:68,sensitivity:1,invertY:false,snapTurn:false,reducedMotion:false,textSize:100,volume:60},items:[],displayed:null,avatar:{skin:2,hair:'curly',hairColor:1,top:0,glasses:'none'},room:{placed:[{id:'rug',cell:4,rot:0},{id:'fern',cell:2,rot:0},{id:'lamp',cell:6,rot:1}],printHung:false},case:[],case2:[],case3:[],talked:[],acts:freshActs(),corner:{wall:0,display:[]},keeps:[],hands:freshHands(),zine:null,cafe:{tray:[],served:[]},case4:[]});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(o:Record<string,unknown>,k:string[])=>Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const num=(v:unknown,a:number,b:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
const int=(v:unknown,a:number,b:number)=>num(v,a,b)&&Number.isInteger(v);
const list=(v:unknown,allowed:readonly string[],max:number):v is string[]=>Array.isArray(v)&&v.length<=max&&v.every(x=>typeof x==='string'&&allowed.includes(x))&&new Set(v).size===v.length;
// The marks of an activity or a try-out. One this version does not know is kept as it is, so a visit from a newer version
// still opens and loses nothing: a newer version can then be taken back safely.
const marks=(v:unknown):v is string[]=>Array.isArray(v)&&v.length<=64&&v.every(x=>typeof x==='string'&&/^[a-z0-9][a-z0-9:-]{0,39}$/i.test(x))&&new Set(v).size===v.length;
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
export function migrate(v:SaveV1):Save{const s=fresh();return {...s,player:{area:'quad',...v.player},settings:{...v.settings,volume:s.settings.volume},items:[...v.items],displayed:v.displayed,corner:{...s.corner,display:[...v.items]}};}
// Player-written zine text: bounded, and no control characters. It is only ever drawn as text.
export const zineText=(t:unknown,max:number):t is string=>typeof t==='string'&&t.length<=max&&!/[\u0000-\u001f\u007f\u2028\u2029]/.test(t);
export function validZine(z:unknown):z is Zine{
 if(!obj(z)||!keys(z,['tpl','bg','title','caption','stickers'])||!int(z.tpl,0,ZINE_KIT.templates.length-1)||!int(z.bg,0,ZINE_KIT.bgs.length-1)||!zineText(z.title,ZINE_KIT.title)||!zineText(z.caption,ZINE_KIT.caption)||!Array.isArray(z.stickers)||z.stickers.length>ZINE_KIT.maxStickers)return false;
 return z.stickers.every(t=>obj(t)&&keys(t,['k','x','y','s','r'])&&int(t.k,0,ZINE_KIT.stickers.length-1)&&int(t.x,0,100)&&int(t.y,0,100)&&int(t.s,1,3)&&int(t.r,0,7));}
const V2_KEYS=['schemaVersion','player','settings','items','displayed','avatar','room','case','talked'];
export function validate(v:unknown):Save {
 if(!obj(v)||![1,2,3,4,5,6,7,8].includes(v.schemaVersion as number))throw Error('Unsupported or malformed backup. This build accepts versions 1 to 8.');
 if(v.schemaVersion===1)return migrate(structuredClone(validateV1(v)));
 // Version 2 (v0.2) is version 3 without Level 2 case notes.
 if(v.schemaVersion===2){const l1=(x:unknown,ok:string[])=>Array.isArray(x)&&x.every(i=>ok.includes(i as string));if(!keys(v,V2_KEYS)||!['quad','lab','room'].includes((v.player as {area?:string})?.area??'')||!l1(v.items,FINDABLES.filter(f=>LEVEL_OF[f.area]===1).map(f=>f.id))||!l1(v.talked,['gus','theo','rosa'])||JSON.stringify(v.room).includes('lantern'))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:3,case2:[]};}
 // Version 3 (v0.3–v0.4) is version 4 without Level 3 notes.
 if(obj(v)&&v.schemaVersion===3){if(!keys(v,[...V2_KEYS,'case2'])||(v.player as {area?:string})?.area==='party'||(Array.isArray(v.items)&&v.items.some((i:unknown)=>!FINDABLES.some(f=>f.id===i&&LEVEL_OF[f.area]<=2))))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:4,case3:[]};}
 // Version 4 (v0.5–v0.6) is version 5 without Campus Life progress or Your Corner choices.
 if(obj(v)&&v.schemaVersion===4){if(!keys(v,[...V2_KEYS,'case2','case3'])||['commons','apartment'].includes((v.player as {area?:string})?.area??'')||(obj(v.room)&&JSON.stringify(v.room.placed).match(/"id":"(career-board|piggy-bank|aid-binder|herb-pot|yoga-mat|globe|chess-set|pennant|wildflowers)"/)))throw Error('Unsupported or malformed backup.');v={...v,schemaVersion:5,acts:freshActs(),corner:{wall:0,display:[]}};}
 // Version 5 (v0.7–v0.9) is version 6 without earned keepsakes, hands-on progress, a zine or a café tray.
 // Its display (up to three picks for the shelf by the door) stays first, and every other find you own
 // joins the display after them, as the old automatic shelves showed them all.
 if(obj(v)&&v.schemaVersion===5){const k=v.corner;if(!keys(v,[...V2_KEYS,'case2','case3','acts','corner'])||!obj(k)||!Array.isArray(k.display)||k.display.length>3||!Array.isArray(v.items))throw Error('Unsupported or malformed backup.');
  const shown=k.display as unknown[];v={...v,schemaVersion:6,corner:{...k,display:[...shown,...(v.items as unknown[]).filter(i=>!shown.includes(i))]},keeps:[],hands:freshHands(),zine:null,cafe:{tray:[],served:[]}};}
 // Version 6 (v0.10–v0.16) is version 7 without Level 4: nothing on Maple Street, in the depot or with Lou and Noor.
 const l4=(x:unknown)=>typeof x==='string'&&(Object.hasOwn(LEVEL_OF,x)?LEVEL_OF[x as AreaId]===4:FINDABLES.some(f=>f.id===x&&LEVEL_OF[f.area]===4)||['lou','noor'].includes(x));
 const noL4=(o:Record<string,unknown>)=>!(l4((o.player as {area?:string})?.area)||(Array.isArray(o.items)&&o.items.some(l4))||(Array.isArray(o.talked)&&o.talked.some(l4)));
 const G_KEYS=[...V2_KEYS,'case2','case3','acts','corner','keeps','hands','zine','cafe'];
 if(obj(v)&&v.schemaVersion===6){
  if(!keys(v,G_KEYS)||!noL4(v))throw Error('Unsupported or malformed backup.');
  v={...v,schemaVersion:7,case4:[]};}
 // Version 7 was used by two lines of the game (joined in v0.19, schema 8, 2026-12-23):
 // - v0.17–v0.18: Level 4, the Late Bus (case4), with the ten original Campus Life acts and three hands-on ones;
 // - the v0.14-draft Section G line (2026-12-18/19): the new Campus Life acts and the four career try-outs, no case4.
 // Either kind becomes version 8: case4 kept (or started empty, with no Level 4 data allowed), and fresh entries
 // for any act or try-out the save has not seen merged UNDER the saved ones, so no play, best, badge or flag is lost.
 if(obj(v)&&v.schemaVersion===7){
  if(!obj(v.acts)||!obj(v.hands))throw Error('Unsupported or malformed backup.');
  const o:Record<string,unknown>=v;
  if(!Object.hasOwn(o,'case4')&&(!keys(o,G_KEYS)||!noL4(o)))throw Error('Unsupported or malformed backup.');
  v={...o,schemaVersion:8,case4:Object.hasOwn(o,'case4')?o.case4:[],acts:{...freshActs(),...(o.acts as Record<string,unknown>)},hands:{...freshHands(),...(o.hands as Record<string,unknown>)}};}
 if(!obj(v)||!keys(v,[...V2_KEYS,'case2','case3','acts','corner','keeps','hands','zine','cafe','case4']))throw Error('Unsupported or malformed backup.');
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
 const c4=v.case4,h4=(f:string)=>(c4 as string[]).includes(f);
 if(!list(c4,CASE4_FLAGS,CASE4_FLAGS.length)||(c4.length&&!h4('started'))||(h4('plot')&&!h4('log'))||((h4('day')||h4('rain'))&&!h4('plot'))||(h4('rain')&&!h4('day'))||((h4('noor')||h4('market'))&&!h4('day'))||(h4('detour')&&!h4('market'))||(h4('source')&&!h4('detour'))||(h4('clear')&&!(h4('source')||h4('revealed')))||(h4('solved')&&!h4('clear')))throw Error('Backup contains inconsistent case notes.');
 const r=v.room;
 if(!obj(r)||!keys(r,['placed','printHung'])||typeof r.printHung!=='boolean'||(r.printHung&&!c.includes('solved'))||!Array.isArray(r.placed)||r.placed.length>DECOR.length)throw Error('Backup contains an invalid room.');
 const acts=v.acts as Record<string,Record<string,unknown>>;
 if(!obj(acts)||!keys(acts,[...ACT_IDS]))throw Error('Backup contains invalid Campus Life progress.');
 for(const id of ACT_IDS){const x=acts[id];if(!obj(x)||!keys(x,['plays','best','done','flags'])||!int(x.plays,0,1e6)||!int(x.best,0,100)||typeof x.done!=='boolean'||!marks(x.flags)||(x.done&&(x.plays as number)<1))throw Error('Backup contains invalid Campus Life progress.');}
 if(!list(v.keeps,KEEP_IDS,KEEP_IDS.length))throw Error('Backup contains invalid keepsakes.');
 const keeps=v.keeps as string[],owned=[...items,...keeps];
 const k=v.corner;
 if(!obj(k)||!keys(k,['wall','display'])||!int(k.wall,0,PAINTS.length-1)||!list(k.display,owned,owned.length))throw Error('Backup contains an invalid room.');
 const hands=v.hands as Record<string,Record<string,unknown>>;
 if(!obj(hands)||!keys(hands,[...HAND_IDS]))throw Error('Backup contains invalid hands-on progress.');
 for(const id of HAND_IDS){const x=hands[id];if(!obj(x)||!keys(x,['plays','best','done','flags'])||!int(x.plays,0,1e6)||!int(x.best,0,100)||typeof x.done!=='boolean'||!marks(x.flags)||(x.done&&(x.plays as number)<1))throw Error('Backup contains invalid hands-on progress.');}
 if(v.zine!==null&&!validZine(v.zine))throw Error('Backup contains an invalid zine cover.');
 if(keeps.includes('framed-zine')&&v.zine===null)throw Error('Backup contains a framed zine without a design.');
 const cf=v.cafe;
 if(!obj(cf)||!keys(cf,['tray','served'])||!list(cf.tray,ORDER_IDS,3)||!list(cf.served,ORDER_IDS,3))throw Error('Backup contains an invalid café round.');
 {const all=[...cf.tray,...cf.served],to=all.map(o=>ORDERS.find(x=>x.id===o)!.to);if(![0,3].includes(all.length)||new Set(all).size!==all.length||new Set(to).size!==to.length)throw Error('Backup contains an invalid café round.');}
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
// A new find joins your collection and, at the end, your room display (you can rearrange it or put it away).
export function collect(s:Save,id=DUCK_ID):Save{return s.items.includes(id)?s:{...s,items:[...s.items,id],corner:{...s.corner,display:s.corner.display.includes(id)?s.corner.display:[...s.corner.display,id]}};}
export function display(s:Save,on:boolean,id=DUCK_ID):Save{return {...s,displayed:on&&s.items.includes(id)?id:null};}
export function flag(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case.includes(x));return add.length?{...s,case:[...s.case,...add]}:s;}
export function flag2(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case2.includes(x));return add.length?{...s,case2:[...s.case2,...add]}:s;}
export function flag4(s:Save,...f:string[]):Save{const add=f.filter(x=>!s.case4.includes(x));return add.length?{...s,case4:[...s.case4,...add]}:s;}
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
// Your Corner display (v0.10): any keepsake you own, in your order. The first three sit on the shelf by
// the door; the rest fill the collection cabinet. Displaying never changes what you own.
export const owns=(s:Save,id:string)=>s.items.includes(id)||s.keeps.includes(id);
const withDisplay=(s:Save,display:string[]):Save=>({...s,corner:{...s.corner,display}});
export function showItem(s:Save,id:string):Save{return owns(s,id)&&!s.corner.display.includes(id)?withDisplay(s,[...s.corner.display,id]):s;}
export function hideItem(s:Save,id:string):Save{return s.corner.display.includes(id)?withDisplay(s,s.corner.display.filter(x=>x!==id)):s;}
export function toggleDisplay(s:Save,id:string):Save{return s.corner.display.includes(id)?hideItem(s,id):showItem(s,id);}
export function moveItem(s:Save,id:string,by:number):Save{const d=[...s.corner.display],i=d.indexOf(id),j=i+by;if(i<0||j<0||j>=d.length)return s;[d[i],d[j]]=[d[j],d[i]];return withDisplay(s,d);}
export function showAll(s:Save):Save{return withDisplay(s,[...s.corner.display,...[...FIND_IDS,...KEEP_IDS].filter(id=>owns(s,id)&&!s.corner.display.includes(id))]);}
export function hideAll(s:Save):Save{return withDisplay(s,[]);}
// Earned keepsakes are given once; a replay never adds a second copy.
export function grantKeep(s:Save,id:string):Save{if(!KEEP_IDS.includes(id)||s.keeps.includes(id)||(id==='framed-zine'&&!s.zine))return s;return {...s,keeps:[...s.keeps,id],corner:{...s.corner,display:[...s.corner.display,id]}};}
export function finishHand(s:Save,id:HandId,score:number,flags:string[]=[],pass=60):Save{const a=s.hands[id],sc=Math.max(0,Math.min(100,Math.round(score)));
 return {...s,hands:{...s.hands,[id]:{plays:Math.min(1e6,a.plays+1),best:Math.max(a.best,sc),done:a.done||sc>=pass,flags:[...a.flags,...[...new Set(flags)].filter(x=>HANDS[id].flags.includes(x)&&!a.flags.includes(x))]}}};}
export function flagHand(s:Save,id:HandId,...flags:string[]):Save{const a=s.hands[id],add=[...new Set(flags)].filter(x=>HANDS[id].flags.includes(x)&&!a.flags.includes(x));return add.length?{...s,hands:{...s.hands,[id]:{...a,flags:[...a.flags,...add]}}}:s;}
export function setZine(s:Save,z:Zine):Save{return validZine(z)?{...s,zine:structuredClone(z)}:s;}
// Dev's round: three orders on the tray, one each for Theo, Rosa and Gus.
export function startRound(s:Save,orders:string[]):Save{if(s.cafe.tray.length||s.cafe.served.length)return s;return {...s,cafe:{tray:[...orders],served:[]}};}
export function serve(s:Save,npc:string,order:string):{s:Save;ok:boolean}{const o=ORDERS.find(x=>x.id===order);if(!o||!s.cafe.tray.includes(order))return {s,ok:false};if(o.to!==npc)return {s,ok:false};
 return {s:{...s,cafe:{tray:s.cafe.tray.filter(x=>x!==order),served:[...s.cafe.served,order]}},ok:true};}
export function endRound(s:Save):Save{return {...s,cafe:{tray:[],served:[]}};}
export function paint(s:Save,i:number):Save{return Number.isInteger(i)&&i>=0&&i<PAINTS.length?{...s,corner:{...s.corner,wall:i}}:s;}
export function place(s:Save,id:string,cell:number,rot=0):Save{
 const d=DECOR.find(d=>d.id===id),layer=d?.layer;if(!layer||!earned(s,id))return s;const r=((rot%4)+4)%4,cur=s.room.placed.find(p=>p.id===id);
 if(cur&&cur.cell===cell&&cur.rot===r)return s;
 const placed=s.room.placed.filter(p=>p.id===id||!(p.cell===cell&&DECOR.find(d=>d.id===p.id)!.layer===layer)).map(p=>p.id===id?{id,cell,rot:r}:p);
 return {...s,room:{...s.room,placed:cur?placed:[...placed,{id,cell,rot:r}]}};
}
export function rotate(s:Save,id:string):Save{return {...s,room:{...s.room,placed:s.room.placed.map(p=>p.id===id?{...p,rot:(p.rot+1)%4}:p)}};}
export function unplace(s:Save,id:string):Save{return {...s,room:{...s.room,placed:s.room.placed.filter(p=>p.id!==id)}};}
// swap/readCopy (optional, GREV P5): one spare copy of the visit, kept just before a restore so it can be undone.
// It sits beside the save under its own key; the save itself and its format are unchanged. The copy and the restored visit
// are stored in ONE step: either both are kept or neither is. If the stored visit could not be read at the start
// (`unread`), the visit on the screen is only a temporary one, so what is really stored is kept instead: as the copy when it
// can be read after all, and otherwise as it is, under a name of its own.
export interface Swap {current:Save;unread:boolean;played:boolean;force:boolean}
export interface StorageBackend {read():Promise<unknown>;write(s:Save):Promise<void>;swap?(next:Save,o:Swap):Promise<void>;readCopy?():Promise<unknown>}
export class StillUnread extends Error {}
export class IndexedStore implements StorageBackend {
 private connection?:Promise<IDBDatabase>;
 constructor(public name='college-town-v01'){}
 private db(){return this.connection??=new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(this.name,1);r.onupgradeneeded=()=>r.result.createObjectStore('progress');r.onsuccess=()=>{const db=r.result,forget=()=>{this.connection=undefined;};db.onversionchange=()=>{db.close();forget();};db.onclose=forget;resolve(db)};r.onerror=()=>{this.connection=undefined;reject(r.error)};r.onblocked=()=>{this.connection=undefined;reject(Error('Storage is blocked by another tab. Close other College Town tabs.'))};});}
 // Phones, iPhones above all, can drop the database connection while the page is in the background. A dropped
 // connection refuses every later save, so it is opened again once.
 private async tx(mode:IDBTransactionMode){try{return (await this.db()).transaction('progress',mode);}catch(e){if((e as DOMException|undefined)?.name!=='InvalidStateError')throw e;this.connection=undefined;return (await this.db()).transaction('progress',mode);}}
 async read(){const tx=await this.tx('readonly');return new Promise<unknown>((resolve,reject)=>{const r=tx.objectStore('progress').get('save');let value:unknown;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>resolve(value);tx.onerror=tx.onabort=()=>reject(tx.error??Error('Could not read storage'));});}
 // commit() at once: a page that is being left no longer waits for the reply to put(), which used to drop the last change.
 private async put(s:Save,key:string){const tx=await this.tx('readwrite');return new Promise<void>((resolve,reject)=>{tx.objectStore('progress').put(s,key);tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error??Error('Save aborted'));tx.commit?.();});}
 async write(s:Save){return this.put(s,'save');}
 async swap(next:Save,o:Swap){const tx=await this.tx('readwrite');return new Promise<void>((resolve,reject)=>{const st=tx.objectStore('progress');let why:unknown;const stop=(e:unknown)=>{why=e;tx.abort();};
  tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(why??tx.error??Error('Save aborted'));
  if(!o.unread){try{st.put(o.current,'before-restore');st.put(next,'save');}catch(e){stop(e);}return;}
  const spare=(raw:unknown)=>{const q=st.getAllKeys();q.onsuccess=()=>{const keys=q.result.map(String);if(raw!==undefined){let ok=true;try{validate(raw);}catch{ok=false;}
    if(ok)st.put(raw,'before-restore');else{let n=1;while(keys.includes('unreadable-'+n))n++;st.put(raw,'unreadable-'+n);if(o.played&&!keys.includes('before-restore'))st.put(o.current,'before-restore');}}
   else if(o.played&&!keys.includes('before-restore'))st.put(o.current,'before-restore');st.put(next,'save');};};
  const r=st.get('save');r.onsuccess=()=>spare(r.result);
  r.onerror=e=>{e.preventDefault();e.stopPropagation();if(o.force)spare(undefined);else stop(new StillUnread('The stored visit still can’t be read, so it was not replaced. Close other College Town tabs and reload to try again. If you confirm once more, this backup takes its place.'));};});}
 async readCopy(){const tx=await this.tx('readonly');return new Promise<unknown>((resolve,reject)=>{const r=tx.objectStore('progress').get('before-restore');let value:unknown;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>resolve(value);tx.onerror=tx.onabort=()=>reject(tx.error??Error('Could not read storage'));});}
}
export class Progress {
 state=fresh(); revision=0; committed=0; status='Ready'; error=''; protectedSave=false; migrated=false; blocked='';
 private tail:Promise<unknown>=Promise.resolve(); private scheduled=-1; private force=false; private restoring=0; private left:{rev:number;state:Save}|undefined;
 onChange=()=>{};
 constructor(public backend:StorageBackend){}
 async init(){try{const raw=await this.backend.read();if(raw!==undefined){this.state=validate(raw);this.migrated=obj(raw)&&raw.schemaVersion===1;}this.status=raw===undefined?'New visit':'Saved';}catch(e){this.protectedSave=true;this.error=`Existing storage could not be read; it has been left untouched. Temporary session. ${String(e)}`;this.status='Temporary session';}this.onChange();}
 update(fn:(s:Save)=>Save){const next=validate(fn(structuredClone(this.state)));if(JSON.stringify(next)===JSON.stringify(this.state))return;this.state=next;this.revision++;this.status='Unsaved changes';this.onChange();}
 save():Promise<void>{
  if(this.blocked){this.status=this.blocked;this.onChange();return this.tail.then(()=>{});}
  if(this.protectedSave){this.status='Temporary session';this.onChange();return Promise.resolve();}
  if(this.revision===this.committed||this.scheduled===this.revision)return this.tail.then(()=>{});
  const snapshot=structuredClone(this.state),rev=this.revision;this.scheduled=rev;this.status='Saving…';this.onChange();
  const task=this.tail.then(async()=>{try{await this.backend.write(this.left&&this.left.rev>rev?this.left.state:snapshot);this.committed=rev;this.error='';this.status=this.blocked||(this.revision===rev?'Saved':'Unsaved changes');}catch(e){this.error=`Couldn't save — your current progress can still be backed up. ${String(e)}`;this.status='Couldn’t save';}finally{if(this.scheduled===rev)this.scheduled=-1;this.onChange();}});
  this.tail=task.catch(()=>{});return task;
 }
 // The page is being left or hidden: the newest change is sent off now, not after the reply to an earlier save. A save already
 // waiting in the queue then sends this newest state too, never an older one. During a restore nothing is sent: the restore
 // keeps a copy of this visit itself, and the visit must not land on top of the restored one.
 leave(){
  if(this.blocked||this.protectedSave||this.restoring||this.revision===this.committed)return;
  const rev=this.revision,state=structuredClone(this.state);void this.save().catch(()=>{});if(this.left?.rev===rev)return;
  this.left={rev,state};void this.backend.write(state).catch(()=>{}); // the queued save reports what happened
 }
 // Stop writing at once (another tab has the visit now). Writes already queued still finish; the promise settles when they have.
 block(reason:string){this.blocked=reason;this.status=reason;this.onChange();return this.tail.then(()=>{});}
 export(){return JSON.stringify(this.state,null,2);}
 // The visit as it was just before the last restore, checked like any backup; undefined if there is none.
 async copy():Promise<Save|undefined>{if(!this.backend.readCopy)return undefined;const raw=await this.backend.readCopy();return raw===undefined?undefined:validate(raw);}
 async restore(raw:unknown){if(this.blocked)throw Error(this.blocked);const candidate=validate(raw);const expected=this.revision;this.restoring++;const task=this.tail.then(async()=>{if(this.revision!==expected)throw Error('Progress changed while importing. Preview the backup again.');if(this.backend.swap)try{await this.backend.swap(candidate,{current:structuredClone(this.state),unread:this.protectedSave,played:this.revision>0,force:this.force});}catch(e){if(e instanceof StillUnread)this.force=true;throw e;}else await this.backend.write(candidate);this.state=candidate;this.revision++;this.committed=this.revision;this.error='';this.protectedSave=false;this.status='Saved';this.left=undefined;this.onChange();});this.tail=task.catch(()=>{}).then(()=>{this.restoring--;});return task;}
}
