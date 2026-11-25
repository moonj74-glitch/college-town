// Life (v0.11): what makes the town move. Neighbors keep busy, wave when you walk up and gesture
// while they speak; a few students walk the paths; a mallard waddles around the quad.
// Poses and routes are plain functions so they can be tested without a browser.
import * as T from 'three';
import type { Figure, Rig } from './models';

// What the conversation and the sound engine tell the scene: who you are talking with, whether their
// voice is sounding, how open the mouth is (0–1, set on every voice blip) and a counter of fireworks.
// present: the player is actually in the scene (not the title screen's drifting camera).
// onMallard returns whether the first-meeting notice was shown.
export const STAGE={talking:'',speaking:false,mouth:0,cheer:0,present:true,bench:null as null|{shape:number;span:number;washers:number;broke:boolean},onQuack:()=>{},onMallard:():boolean=>true};

// ---- Poses ----
// fwd: arm raised forward (negative swings back); out: raised sideways; bend: elbow; twist: forearm sideways.
export interface Arm {fwd:number;out:number;bend:number;twist:number}
export interface Pose {l:Arm;r:Arm}
export const LIMITS={fwd:[-.7,2.9],out:[0,2.6],bend:[0,2.5],twist:[-1,1]} as const;
const arm=(fwd=0,out=0,bend=.16,twist=0):Arm=>({fwd,out,bend,twist});
export const REST:Pose={l:arm(),r:arm()};
export type Kind='idle'|'sketch'|'lamp'|'tinker'|'stir'|'sort'|'write'|'type'|'party'|'read'|'chat'|'sip';
// What each neighbor is busy with, by place.
export const BUSY:Record<string,Kind>={'quad:theo':'sketch','quad:rosa':'lamp','lab:gus':'tinker','quad:dev':'stir','hill:dev':'stir','hill:rosa':'idle','library:ines':'sort','library:sam':'write','commons:adeyemi':'type','street:theo':'sketch','street:rosa':'lamp','street:dev':'stir','street:sam':'read','depot:noor':'tinker','depot:lou':'write'};
const {sin,cos,PI}=Math;
export function activity(kind:Kind,t:number,ph=0):Pose{
 switch(kind){
  // Theo draws, and now and then lifts the pencil to think.
  case 'sketch':return (t*.11+ph)%1>.8?{l:arm(.55,0,.95),r:arm(.95,.05,2.1+.03*sin(t*2))}:{l:arm(.55,0,.95),r:arm(.75,0,1.05+.07*sin(t*11),.12*sin(t*7))};
  // Rosa reaches up to her lamp whenever she looks up at it.
  case 'lamp':return lampUp(t,ph)?reach(t):BELT;
  // Gus tinkers with both hands and sometimes scratches his chin.
  case 'tinker':return (t*.09+ph)%1>.82?{l:arm(.6,0,1.1),r:arm(1,.1,2.2)}:{l:arm(.6,0,1.1+.15*sin(t*5)),r:arm(.6,0,1.1+.15*sin(t*5+PI/2))};
  // Dev polishes a mug (or stirs a pot): the left hand holds, the right hand circles.
  case 'stir':return {l:arm(.55,0,1.15),r:arm(.62,.02,1.2+.08*cos(t*4),.22+.16*sin(t*4))};
  case 'sort':return {l:arm(.6,0,1),r:arm(.7,0,1+.25*Math.max(0,sin(t*5.2)))};
  case 'write':return {l:arm(.5,0,1),r:arm(.7,0,1.1+.05*sin(t*12),.08*sin(t*9))};
  case 'type':return {l:arm(.6,0,1.15+.06*sin(t*9)),r:arm(.6,0,1.15+.06*sin(t*9+PI))};
  // Extras (v0.12). Reading: a book held in both hands, and a page turned now and then.
  case 'read':{const turn=(t*.13+ph)%1>.9?sin(((t*.13+ph)%1-.9)*10*PI):0;return {l:arm(.55,0,1.3),r:arm(.55+.12*turn,.02,1.3-.35*turn,-.25*turn)};}
  // Chatting: hands move in spells, as if taking turns.
  case 'chat':{const e=.5+.5*Math.tanh(3*sin(t*.45+ph));return talking(t,e,ph);}
  // A cup held at the chest and lifted for a sip every so often.
  case 'sip':{const k=(t*.1+ph)%1,up=k>.82?sin((k-.82)/.18*PI):0;return {l:arm(.3,0,.9),r:arm(.5+.55*up,.02,1.15+1.05*up,.1*up)};}
  case 'party':return {l:arm(.15,.1,.5+.1*sin(t*2+ph)),r:arm(.15,.1,.5+.1*sin(t*2+ph+1.4))};
  default:return {l:arm(.05*sin(t*1.1+ph)),r:arm(.05*sin(t*1.1+ph+2))};
 }
}
export const lampUp=(t:number,ph:number)=>sin(t*.17+ph)>.55;
// Hands resting at the tool belt, and one arm up at the lamp.
export const BELT:Pose={l:arm(.2,0,.9),r:arm(.2,0,.9)};
export const reach=(t:number):Pose=>({l:arm(.2,0,.9),r:arm(2.55,.1,.3+.08*sin(t*6),.2*sin(t*6))});
const ease=(k:number)=>Math.sqrt(Math.max(0,sin(PI*Math.max(0,Math.min(1,k)))));
// A hello: the right arm goes up and the forearm wags. k runs 0 to 1.
export const wave=(k:number,base:Pose):Pose=>{const e=ease(k);return {l:base.l,r:mixArm(base.r,arm(.15,2.2,.6,.45*sin(k*19)),e)};};
// Both arms up, for fireworks.
export const cheer=(k:number,base:Pose):Pose=>{const e=ease(k),up=arm(2.7,.3,.2);return {l:mixArm(base.l,up,e),r:mixArm(base.r,up,e)};};
// Talking with you: hands come up in front; they move while the voice is sounding (energy 1) and rest while listening (0).
export function talking(t:number,energy:number,ph=0):Pose{const e=Math.max(0,Math.min(1,energy));
 return {l:arm(.35+.2*e*sin(t*2.1+ph),.08*e,1+.3*e*sin(t*3.3+ph)),r:arm(.35+.2*e*sin(t*2.1+ph+2.2),.08*e,1+.3*e*sin(t*2.9+ph+1))};}
// A walking step: arms swing against the legs. phase advances with distance.
export const stride=(phase:number,amount=1):{pose:Pose;leg:number}=>({pose:{l:arm(-.42*sin(phase)*amount,0,.25),r:arm(.42*sin(phase)*amount,0,.25)},leg:.5*sin(phase)*amount});
export const mixArm=(a:Arm,b:Arm,k:number):Arm=>({fwd:a.fwd+(b.fwd-a.fwd)*k,out:a.out+(b.out-a.out)*k,bend:a.bend+(b.bend-a.bend)*k,twist:a.twist+(b.twist-a.twist)*k});
export const mixPose=(a:Pose,b:Pose,k:number):Pose=>({l:mixArm(a.l,b.l,k),r:mixArm(a.r,b.r,k)});
export function applyPose(rig:Rig,p:Pose){
 const set=(g:T.Group,e:T.Group,side:number,a:Arm)=>{g.rotation.x=-a.fwd;g.rotation.z=side*(.12+a.out);e.rotation.x=-a.bend;e.rotation.z=side*a.twist;};
 set(rig.armL,rig.elbowL,1,p.l);set(rig.armR,rig.elbowR,-1,p.r);
}
// Blinks, and a mouth that opens with the voice.
function face(rig:Rig,st:{blink:number},t:number,speaking:boolean,mouth:number,reduced:boolean){
 if(!reduced){if(t>st.blink+.12)st.blink=t+2.4+((st.blink*7.3)%1+1)*1.9;rig.eyes.scale.y=t>st.blink?.1:1;}else rig.eyes.scale.y=1;
 const open=speaking&&mouth>.12;rig.smile.visible=!open;rig.mouth.visible=open;if(open)rig.mouth.scale.y=.45+mouth*.9;
}

// ---- Neighbors ----
export interface Npc {id:string;fig:Figure;yaw:number;extra?:boolean;kind?:Kind;cur?:Pose;waveT?:number;cool?:number;near?:boolean;cheerT?:number;seen?:number;blink?:number}
export function npcLife(npcs:Npc[],cam:T.Camera,t:number,dt:number,reduced:boolean){
 for(const n of npcs){
  const p=n.fig.root.position,dx=cam.position.x-p.x,dz=cam.position.z-p.z,d=Math.hypot(dx,dz),ph=p.x*1.7+p.z,chatting=STAGE.talking===n.id,speaking=chatting&&STAGE.speaking;
  // The head follows you nearby; far off, people glance around (Rosa looks up at her lamp).
  // Extras mind their own business until you are right beside them.
  const busy=n.kind==='read'||n.kind==='type'||n.kind==='write',reachOf=n.extra?2.3:6;
  let want=0,tilt=0;if(d<reachOf||chatting){want=Math.atan2(dx,dz)-n.fig.root.rotation.y;want=Math.atan2(sin(want),cos(want));want=Math.max(-1.1,Math.min(1.1,want));}
  else if(!reduced){want=sin(t*.23+ph)*.55*(sin(t*.11+ph)>0?1:.2)*(n.extra?.3:1);if(n.id==='rosa'&&lampUp(t,ph))tilt=-.45;if(n.extra&&busy)tilt=.3;}
  else if(n.extra&&busy)tilt=.3;
  if(speaking&&!reduced)tilt+=.05*sin(t*7);
  n.fig.head.rotation.y+=(want-n.fig.head.rotation.y)*.06;n.fig.head.rotation.x+=(tilt-n.fig.head.rotation.x)*.05;
  if(!reduced)n.fig.body.scale.y=1+sin(t*1.7+p.x)*.008;
  const rig=n.fig.rig;if(!rig)continue;
  const kind=n.kind??'idle';n.cool=Math.max(0,(n.cool??0)-dt);
  // A wave the first time you walk up (and again after a while away).
  const close=d<(n.extra?2.3:4.2);if(close&&!n.near&&!n.cool&&!reduced&&!chatting){n.waveT=1.5;n.cool=25;}if(close)n.near=true;else if(d>6.5)n.near=false;
  if(kind==='party'&&STAGE.cheer!==n.seen){n.seen=STAGE.cheer;if(!reduced&&(STAGE.cheer*7+Math.round(ph*3))%3===0)n.cheerT=1.3;}
  let target:Pose;
  if(chatting){target=talking(t,speaking&&!reduced?1:0,ph);n.waveT=0;}
  else if(reduced)target=n.extra?activity(kind,0,ph):REST;
  else{target=kind==='lamp'?(d>=6&&lampUp(t,ph)?reach(t):BELT):activity(kind,t,ph);
   if(n.cheerT&&n.cheerT>0){target=cheer(1-n.cheerT/1.3,target);n.cheerT-=dt;}
   else if(n.waveT&&n.waveT>0){target=wave(1-n.waveT/1.5,target);n.waveT-=dt;}}
  n.cur=mixPose(n.cur??target,target,reduced?1:1-Math.exp(-dt*10));applyPose(rig,n.cur);
  n.fig.body.rotation.z=kind==='party'&&!reduced?.035*sin(t*2.2+ph):0;
  const st=n as {blink:number};st.blink??=t+1+(Math.abs(ph)%3);face(rig,st,t,speaking,STAGE.mouth,reduced);
 }
}

// ---- Routes ----
// Anything with walkable bounds, box obstacles and round obstacles (an Area is one).
export interface Space {bounds:[number,number,number,number];obstacles:[number,number,number,number][];circles:[number,number,number][]}
export function clear(a:Space,x:number,z:number,m=.45){const [x0,x1,z0,z1]=a.bounds;if(!(x>x0+m&&x<x1-m&&z>z0+m&&z<z1-m))return false;
 for(const [cx,cz,w,d] of a.obstacles)if(Math.abs(x-cx)<w/2+m&&Math.abs(z-cz)<d/2+m)return false;
 for(const [cx,cz,r] of a.circles)if(Math.hypot(x-cx,z-cz)<r+m)return false;return true;}
// A straight line is walkable if every 20 cm of it is.
export function sight(a:Space,from:[number,number],to:[number,number],m=.45){const d=Math.hypot(to[0]-from[0],to[1]-from[1]),n=Math.max(1,Math.ceil(d/.2));for(let i=0;i<=n;i++){const k=i/n;if(!clear(a,from[0]+(to[0]-from[0])*k,from[1]+(to[1]-from[1])*k,m))return false;}return true;}
// A* over a half-metre grid, then straightened where there is a clear line. Returns the points to walk through, or null.
export function route(a:Space,from:[number,number],to:[number,number],m=.45,cell=.5):[number,number][]|null{
 const [x0,x1,z0,z1]=a.bounds,W=Math.floor((x1-x0)/cell)+1,H=Math.floor((z1-z0)/cell)+1,free=new Uint8Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)free[j*W+i]=clear(a,x0+i*cell,z0+j*cell,m)?1:0;
 const snap=([x,z]:[number,number])=>{const ci=Math.round((x-x0)/cell),cj=Math.round((z-z0)/cell);for(let r=0;r<5;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=ci+di,j=cj+dj;if(Math.max(Math.abs(di),Math.abs(dj))===r&&i>=0&&j>=0&&i<W&&j<H&&free[j*W+i])return j*W+i;}return -1;};
 const s=snap(from),g=snap(to);if(s<0||g<0)return null;
 const cost=new Float32Array(W*H).fill(Infinity),prev=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H),open:number[]=[s];cost[s]=0;
 const hx=g%W,hz=Math.floor(g/W),h=(n:number)=>{const dx=Math.abs(n%W-hx),dz=Math.abs(Math.floor(n/W)-hz);return Math.max(dx,dz)+.414*Math.min(dx,dz);};
 while(open.length){let bi=0;for(let k=1;k<open.length;k++)if(cost[open[k]]+h(open[k])<cost[open[bi]]+h(open[bi]))bi=k;const n=open.splice(bi,1)[0];if(n===g)break;if(done[n])continue;done[n]=1;
  const i=n%W,j=Math.floor(n/W);for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const q=nj*W+ni;if(!free[q]||done[q])continue;
   if(di&&dj&&(!free[j*W+ni]||!free[nj*W+i]))continue;const c=cost[n]+(di&&dj?1.414:1);if(c<cost[q]){cost[q]=c;prev[q]=n;open.push(q);}}}
 if(prev[g]<0&&g!==s)return null;
 const cells:[number,number][]=[];for(let n=g;n>=0;n=prev[n])cells.unshift([x0+(n%W)*cell,z0+Math.floor(n/W)*cell]);
 // Straighten: from each kept point, jump to the farthest later point in clear sight.
 const out:[number,number][]=[cells[0]];let k=0;while(k<cells.length-1){let j=cells.length-1;while(j>k+1&&!sight(a,cells[k],cells[j],m))j--;out.push(cells[j]);k=j;}
 return out;
}

// The nearest clear point to (x,z), looking outwards in rings; null if there is none within 3 m.
export function nearestClear(a:Space,x:number,z:number,m=.3):[number,number]|null{if(clear(a,x,z,m))return [x,z];
 for(let r=.25;r<=3;r+=.25)for(let k=0;k<16;k++){const q=k/16*PI*2,nx=x+cos(q)*r,nz=z+sin(q)*r;if(clear(a,nx,nz,m))return [nx,nz];}return null;}
// ---- Walkers: students on the paths, and the mallard ----
const turnTo=(from:number,to:number,k:number)=>{const d=Math.atan2(sin(to-from),cos(to-from));return from+d*Math.min(1,k);};
export interface WalkerLook {speed:number;near:number;push:number;pause:[number,number];duck?:boolean}
export const STUDENT:WalkerLook={speed:1.15,near:1.15,push:.62,pause:[2,6]},MALLARD:WalkerLook={speed:.5,near:1.4,push:.8,pause:[3,9],duck:true};
export class Walker {
 x:number;z:number;heading=0;phase=0;path:[number,number][]=[];wait:number;moving=0;held=0;stood=0;waveT=0;cool=0;quackCool=0;met=false;cur:Pose=REST;blink=3;private seed:number;
 constructor(public root:T.Group,public inner:T.Object3D,public rig:Rig|undefined,public spots:[number,number][],seed:number,public look:WalkerLook=STUDENT){
  this.seed=seed*9301+49297;const s=spots[seed%spots.length];this.x=s[0];this.z=s[1];this.wait=.5+this.rand()*3;this.heading=this.rand()*PI*2;root.position.set(this.x,0,this.z);root.rotation.y=this.heading;
  // Passers-by never block what you are trying to pick up or look at.
  root.traverse(o=>{(o as T.Mesh).raycast=()=>{};});
 }
 rand(){this.seed=(this.seed*16807)%2147483647;return (this.seed%100000)/100000;}
 update(space:Space,cam:T.Camera,dt:number,t:number,reduced:boolean,others:Walker[]=[]){
  const L=this.look,px=cam.position.x-this.x,pz=cam.position.z-this.z,d=STAGE.present?Math.hypot(px,pz):99;let step=0;this.cool=Math.max(0,this.cool-dt);this.quackCool=Math.max(0,this.quackCool-dt);
  // Something new is in the way where this walker stands (a pop-up stand appeared): walk out of it first.
  const out=reduced||clear(space,this.x,this.z,.3)?null:nearestClear(space,this.x,this.z);
  // Standing politely for someone has a limit: after a few seconds (or while they are busy talking) carry on.
  const lingering=this.stood>4||!!STAGE.talking;if(d>L.near+.8)this.stood=0;
  if(reduced){this.moving=0;}
  else if(out){const dx=out[0]-this.x,dz=out[1]-this.z,dist=Math.hypot(dx,dz)||1,s2=Math.min(dist,L.speed*dt);this.x+=dx/dist*s2;this.z+=dz/dist*s2;step=s2;this.path=[];this.heading=turnTo(this.heading,Math.atan2(dx,dz),dt*7);}
  else if(d<L.push||(d<L.near&&!lingering)){
   // Someone is right here: stop, turn to them, say hello; step out of the way if they come closer.
   this.held=.7;this.stood+=dt;if(d>.01)this.heading=turnTo(this.heading,Math.atan2(px,pz),dt*5);
   if(L.duck){if(!this.quackCool){this.quackCool=9+this.rand()*6;STAGE.onQuack();if(!this.met)this.met=STAGE.onMallard();}}
   else if(!this.cool){this.cool=18;this.waveT=1.5;}
   // Standing on the very same spot (you just arrived there): step off along the way it was facing.
   if(d<L.push){const ux=d>.01?-px/d:sin(this.heading),uz=d>.01?-pz/d:cos(this.heading),nx=this.x+ux*dt*1.6,nz=this.z+uz*dt*1.6;if(clear(space,nx,nz,.3)){this.x=nx;this.z=nz;step=dt*1.6;this.path=[];}}
  }else if(this.held>0)this.held-=dt;
  else if(this.wait>0){this.wait-=dt;if(this.wait<=0){const to=this.spots[Math.floor(this.rand()*this.spots.length)];this.path=Math.hypot(to[0]-this.x,to[1]-this.z)>1?route(space,[this.x,this.z],to)??[]:[];if(!this.path.length)this.wait=1+this.rand()*2;}}
  else if(!this.path.length)this.wait=L.pause[0]+this.rand()*(L.pause[1]-L.pause[0]);
  else{
   const [tx,tz]=this.path[0],dx=tx-this.x,dz=tz-this.z,dist=Math.hypot(dx,dz);
   if(dist<.12)this.path.shift();
   else{let s2=Math.min(dist,L.speed*dt),nx=this.x+dx/dist*s2,nz=this.z+dz/dist*s2;
    // Two walkers meeting each lean a little to one side, so they pass and never walk through each other.
    for(const o of others){if(o===this)continue;const ox=this.x-o.x,oz=this.z-o.z,od=Math.hypot(ox,oz);if(od<.9&&od>.01){const k=(.9-od)*2.2*dt;nx+=(ox/od+dz/dist*.6)*k;nz+=(oz/od-dx/dist*.6)*k;}}
    // The way ahead can change (a pop-up stand appears): find a new way round.
    if(!clear(space,nx,nz,.3)){nx=this.x+dx/dist*s2;nz=this.z+dz/dist*s2;if(!clear(space,nx,nz,.3)){this.path=[];this.wait=.3;s2=0;}}
    if(s2>0){this.x=nx;this.z=nz;step=s2;this.heading=turnTo(this.heading,Math.atan2(dx,dz),dt*7);}}
  }
  this.moving+=((step>0?1:0)-this.moving)*Math.min(1,dt*8);this.phase+=step*(L.duck?11:5.2);
  this.root.position.set(this.x,0,this.z);this.root.rotation.y=this.heading;
  if(L.duck){this.inner.rotation.z=.16*sin(this.phase)*this.moving;this.inner.position.y=.012*Math.abs(sin(this.phase))*this.moving;return;}
  this.inner.position.y=.014*Math.abs(sin(this.phase))*this.moving;
  const rig=this.rig;if(!rig)return;const w=stride(this.phase,this.moving);let target=reduced?REST:mixPose(activity('idle',t,this.seed%7),w.pose,this.moving);
  if(this.waveT>0){target=wave(1-this.waveT/1.5,target);this.waveT-=dt;}
  this.cur=mixPose(this.cur,target,reduced?1:1-Math.exp(-dt*12));applyPose(rig,this.cur);
  if(rig.legL&&rig.legR){rig.legL.rotation.x=w.leg;rig.legR.rotation.x=-w.leg;}
  face(rig,this,t,false,0,reduced);
 }
}
