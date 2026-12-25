import * as T from 'three';
import { Builder, Paint, mat, tex, type Opts } from './gfx';
import { KEEP_IDS } from './content';
import { zineTexture } from './zineArt';

export interface Look {skin:string;hair:string;style:'short'|'curly'|'long'|'bun'|'buzz'|'wrap'|'beanie'|'ponytail';top:string;bottom:string;shoes:string;coat?:string;glasses?:'none'|'round'|'square';stone?:boolean;mustache?:boolean;accent?:string}
// rig: the joints a living figure can move. Statues have none.
export interface Rig {armL:T.Group;armR:T.Group;elbowL:T.Group;elbowR:T.Group;legL?:T.Group;legR?:T.Group;eyes:T.Group;smile:T.Mesh;mouth:T.Mesh}
export interface Figure {root:T.Group;body:T.Group;head:T.Group;rig?:Rig}
// Rounded cartoon figure: smooth head and body, a friendly face, rounded shoes and hands.
// The head pivots at the neck so it can turn toward the player. Since v0.11 the arms pivot at the
// shoulder and elbow, the eyes can blink and the mouth can open, and walkers' legs pivot at the hip.
// Each moving part is one painted mesh. Statues keep a plain stone face and no joints.
const tone=(hex:string,f:number)=>{const c=new T.Color(hex);c.offsetHSL(0,0,f);return '#'+c.getHexString();};
const blush=(skin:string)=>'#'+new T.Color(skin).lerp(new T.Color('#ff7f7f'),.42).getHexString();
// How far a seated figure is lowered so it rests on a chair seat about 0.46 m high.
export const SEAT_DROP=.22;
export function person(l:Look,o:{legs?:boolean;cast?:boolean;far?:boolean;seat?:boolean}={}):Figure{
 const root=new T.Group(),body=new T.Group(),head=new T.Group();root.add(body);body.add(head);head.position.y=1.47;
 // Detail chosen to look round at talking distance without costing slower phones; statues are seen from further off.
 // Passers-by (far) are usually seen from a distance and get a lighter build.
 const lite=l.stone||o.far,SMOOTH:[number,number]=l.stone?[14,10]:o.far?[16,11]:[22,16],ROUND:[number,number]=l.stone?[8,6]:o.far?[9,7]:[12,9],cap=lite?[3,8]:[4,12],seg=lite?12:18;
 const c=(k:string)=>l.stone?'#8f9f92':k,sleeve=c(l.coat??l.top),cast=o.cast??true;
 const group=(x:number,y:number,z:number,parent:T.Object3D)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 // legs and rounded shoes: part of the body, or their own hip joints for walkers
 const leg=(p:Paint,a:number,x:number,y:number)=>{p.capsule(.088,.5,c(l.bottom),x,y-.33,0,{},cap);p.sphere(.092,c(l.shoes),x,y-.74,.045,{scale:[.95,.62,1.5]},ROUND);};
 const b=new Paint();let legL:T.Group|undefined,legR:T.Group|undefined;
 if(o.legs&&!l.stone){for(const a of [-1,1]){const g=group(a*.105,.8,0,body),p=new Paint();leg(p,a,0,0);g.add(p.mesh(true,false));if(a>0)legL=g;else legR=g;}}
 // seated (v0.12): thighs forward, shins down. SEAT_DROP lowers the figure onto a seat 0.46 m high.
 else if(o.seat&&!l.stone)for(const a of [-1,1]){b.capsule(.09,.26,c(l.bottom),a*.105,.78,.2,{rx:Math.PI/2},cap);b.capsule(.082,.24,c(l.bottom),a*.105,.57,.41,{},cap);b.sphere(.092,c(l.shoes),a*.105,.34,.455,{scale:[.95,.62,1.5]},ROUND);}
 else for(const a of [-1,1])leg(b,a,a*.105,.8);
 // a smooth, slightly tapered torso
 b.lathe([[0,.74],[.16,.74],[.2,.8],[.205,.98],[.215,1.2],[.2,1.31],[.13,1.38],[0,1.4]],c(l.top),0,0,0,{scale:[1,1,.74]},seg);
 if(l.coat){b.lathe([[0,.6],[.2,.6],[.225,.7],[.225,1.2],[.21,1.32],[.14,1.39],[0,1.41]],c(l.coat),0,0,-.004,{scale:[1.04,1,.78]},seg);b.capsule(.055,.5,c(l.top),0,1.02,.165,{scale:[1.1,1,.4]},cap);}
 if(l.accent)b.cyl(.212,.07,c(l.accent),0,.86,0,{scale:[1,1,.76]},.21,22);
 b.cyl(.07,.12,c(l.skin),0,1.4,0,{},.07,14);
 // arms with round hands: shoulder and elbow joints, or fixed at rest for statues
 const rig:Partial<Rig>={legL,legR};
 for(const a of [-1,1]){
  if(l.stone){b.capsule(.07,.42,sleeve,a*.27,1.05,0,{rz:a*.12},cap);b.sphere(.074,c(l.skin),a*.305,.76,.012,{scale:[.95,1.05,.9]},ROUND);continue;}
  const arm=group(a*.255,1.29,0,body),up=new Paint();arm.rotation.z=a*.12;up.capsule(.07,.13,sleeve,0,-.125,0,{},cap);arm.add(up.mesh());
  const elbow=group(0,-.25,0,arm),fore=new Paint();fore.capsule(.064,.12,sleeve,0,-.11,0,{},cap);fore.sphere(.074,c(l.skin),0,-.27,.012,{scale:[.95,1.05,.9]},ROUND);elbow.add(fore.mesh());
  if(a>0){rig.armL=arm;rig.elbowL=elbow;}else{rig.armR=arm;rig.elbowR=elbow;}
 }
 body.add(b.mesh(true,cast));
 // head, ears and hair
 const h=new Paint(),face=new Paint();
 h.sphere(.2,c(l.skin),0,.17,0,{scale:[.95,1.02,.94]},SMOOTH);
 for(const a of [-1,1])h.sphere(.045,c(l.skin),a*.185,.16,0,{scale:[.5,1,.8]},ROUND);
 face.sphere(.026,c(tone(l.skin||'#8f9f92',-.05)),0,.135,.188,{scale:[1.05,.9,.9]},ROUND);
 const hair=c(l.hair);
 if(l.style==='beanie'){h.sphere(.212,hair,0,.31,-.01,{scale:[1,.8,1]},SMOOTH);h.cyl(.207,.07,hair,0,.29,-.01,{},.207,22);h.sphere(.05,hair,0,.46,-.01,{},ROUND);}
 else if(l.style==='wrap'){h.sphere(.216,hair,0,.31,-.05,{scale:[1.02,.92,1.04]},SMOOTH);h.sphere(.1,hair,0,.41,-.15,{},ROUND);}
 else if(l.style!=='buzz'){h.sphere(.206,hair,0,.25,-.025,{scale:[1,.78,1.02]},SMOOTH);
  if(l.style==='curly')for(let i=0;i<9;i++){const q=i/9*Math.PI*2;h.sphere(.07,hair,Math.cos(q)*.17,.3+Math.sin(i)*.03,Math.sin(q)*.15-.03,{},ROUND);}
  if(l.style==='long')h.capsule(.15,.24,hair,0,.02,-.12,{scale:[1.2,1,.55]},cap);
  if(l.style==='bun')h.sphere(.09,hair,0,.36,-.15,{},ROUND);
  if(l.style==='ponytail'){h.sphere(.07,hair,0,.22,-.2,{},ROUND);h.capsule(.05,.22,hair,0,.05,-.24,{rx:.3},cap);}
  if(l.style==='short')h.sphere(.1,hair,.12,.3,-.03,{},ROUND);
 }else h.sphere(.204,hair,0,.22,-.02,{scale:[1,.75,1]},SMOOTH);
 if(l.mustache)h.capsule(.02,.07,hair,0,.098,.186,{rz:Math.PI/2,scale:[1,1,.6]},[4,10]);
 if(l.glasses&&l.glasses!=='none'){const g=l.stone?'#7e8d81':'#24463f';for(const a of [-1,1]){if(l.glasses==='round')face.torus(.047,.008,g,a*.074,.19,.196,{},Math.PI*2,[8,20]);else{face.box(.095,.008,.01,g,a*.074,.222,.196);face.box(.095,.008,.01,g,a*.074,.16,.196);for(const e of [-1,1])face.box(.008,.07,.01,g,a*.074+e*.044,.19,.196);}}face.box(.05,.008,.008,g,0,.2,.2);}
 head.add(h.mesh(true,cast));
 if(!l.stone){
  // brows and cheeks; eyes that can blink; a smile that can open to speak
  for(const a of [-1,1]){face.capsule(.009,.045,tone(l.hair,-.08),a*.076,.258,.172,{rz:Math.PI/2+a*.14},[3,8]);face.sphere(.032,blush(l.skin),a*.118,.128,.153,{scale:[1.1,.66,.4]},ROUND);}
  const eyes=group(0,.19,0,head),e=new Paint();
  for(const a of [-1,1]){e.sphere(.046,'#fbfaf6',a*.074,0,.164,{scale:[.82,1.08,.45]},ROUND);e.sphere(.031,'#23262f',a*.074,-.004,.176,{scale:[.85,1.1,.45]},ROUND);e.sphere(.009,'#ffffff',a*.074+.011,.01,.19,{},[8,6]);}
  eyes.add(e.mesh(false));rig.eyes=eyes;
  const smile=new T.Mesh(new T.TorusGeometry(.036,.008,6,16,Math.PI),mat('#8a3b33',{outline:false}));smile.position.set(0,.1,.172);smile.rotation.z=Math.PI;head.add(smile);rig.smile=smile;
  const mouth=new T.Mesh(new T.SphereGeometry(.024,10,8),mat('#6a2622',{outline:false}));mouth.position.set(0,.092,.176);mouth.scale.set(1.35,1,.35);mouth.visible=false;head.add(mouth);rig.mouth=mouth;
 }
 head.add(face.mesh(false));
 return {root,body,head,rig:l.stone?undefined:rig as Rig};
}
export function duck(color='#edbc36',curl=false,scale=1,bill='#c46f2a',eyes='#1f2a26'){
 const g=new T.Group(),b=new Builder(g);g.scale.setScalar(scale);
 b.sphere(.22,color,0,.18,0,{scale:[1.2,.85,1.45]});b.sphere(.16,color,0,.4,.16);b.box(.2,.06,.17,bill,0,.36,.32);
 for(const a of [-1,1])b.sphere(.024,mat(eyes,{outline:false}),a*.1,.44,.26,{cast:false});
 b.sphere(.09,color,0,.25,-.3,{scale:[1,1.1,1.5]});
 if(curl)b.add(new T.TorusGeometry(.05,.017,6,12,Math.PI*1.5),mat(color),0,.36,-.36,{ry:Math.PI/2});
 b.flush();return g;
}
// Textured materials are made once; models are rebuilt whenever the room or shelf changes.
let marbleMat:T.Material|undefined,rugMat:T.Material|undefined;
export function disposeModel(g:T.Object3D){g.traverse(o=>{const m=o as T.Mesh;if(m.isMesh)m.geometry.dispose();});g.clear();}
export function findableModel(id:string){
 const g=new T.Group(),b=new Builder(g);
 if(id==='quad-rubber-duck')g.add(duck('#edbc36',false,.8));
 if(id==='brass-bus-token'){b.cyl(.08,.014,'#d3a640',0,.007,0);b.cyl(.05,.016,'#a87b26',0,.008,0);b.cyl(.022,.018,'#f0d27a',0,.009,0);}
 if(id==='ginkgo-leaf'){b.add(new T.CircleGeometry(.13,14,Math.PI*.22,Math.PI*.56),mat('#e9c23c',{side:T.DoubleSide}),0,.012,0,{rx:-Math.PI/2,cast:false});b.box(.012,.006,.1,'#b58a2a',0,.01,.05);}
 if(id==='chess-pawn'){const c='#2c2b2a';b.cyl(.07,.03,c,0,.015,0);b.cyl(.045,.1,c,0,.08,0,{},.028);b.cyl(.045,.015,c,0,.135,0);b.sphere(.04,c,0,.18,0);}
 if(id==='hollis-pin'){b.cyl(.05,.012,'#d9b452',0,.006,0);b.cyl(.04,.014,'#2f5f9f',0,.008,0);b.sphere(.016,'#f2e6c8',0,.016,0,{scale:[1.4,.4,1]});}
 if(id==='paper-crane'){const w=mat('#f3ead3',{side:T.DoubleSide});b.cone(.035,.16,w,0,.06,0,{rz:Math.PI/2},4);for(const a of [-1,1])b.add(new T.PlaneGeometry(.11,.07),w,0,.09,a*.05,{rx:a*-.9,cast:false});b.cone(.012,.07,w,.09,.1,0,{rz:-.5},3);}
 if(id==='fortune-slip'){b.box(.12,.004,.03,'#fbf6ea',0,.003,0,{cast:false});b.box(.08,.005,.006,mat('#b8473a',{outline:false}),0,.004,0,{cast:false});}
 if(id==='lens-cap'){b.cyl(.055,.025,'#c9a04a',0,.0125,0,{},.055,16);b.cyl(.045,.027,'#7c5f2a',0,.013,0,{},.045,16);}
 if(id==='clover-bookmark'){b.box(.05,.004,.13,mat('#fff8e8',{transparent:true,opacity:.75}),0,.003,0,{cast:false});for(let i=0;i<4;i++){const a=i/4*Math.PI*2;b.sphere(.009,mat('#4f8a4a',{outline:false}),Math.cos(a)*.01,.006,.02+Math.sin(a)*.01,{scale:[1,.3,1],cast:false});}}
 if(id==='library-card-1962'){b.box(.13,.06,.18,'#6b2f2f',0,.03,0);b.box(.09,.004,.12,'#efe2c2',0,.07,.02,{rx:-.2,cast:false});for(let i=0;i<3;i++)b.box(.07,.005,.004,mat('#7a5a3a',{outline:false}),0,.073,-.01+i*.025,{rx:-.2,cast:false});}
 if(id==='star-chart'){b.cyl(.075,.006,'#22305f',0,.003,0,{},.075,20);b.cyl(.06,.007,mat('#f0d27a',{outline:false}),.008,.004,0,{},.06,20);for(let i=0;i<6;i++)b.sphere(.005,mat('#22305f',{outline:false}),Math.cos(i)*.035,.009,Math.sin(i*1.7)*.03,{cast:false},[4,3]);}
 if(id==='centennial-button'){b.cyl(.06,.012,'#b8473a',0,.006,0,{},.06,18);b.cyl(.045,.014,'#f3ead3',0,.008,0,{},.045,18);b.box(.05,.004,.012,mat('#b8473a',{outline:false}),0,.016,0,{cast:false});}
 if(id==='confetti-star'){const st=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.03:.07,q=i/10*Math.PI*2;i?st.lineTo(Math.cos(q)*r,Math.sin(q)*r):st.moveTo(r,0);}st.closePath();b.add(new T.ExtrudeGeometry(st,{depth:.006,bevelEnabled:false}),mat('#e9c46a',{emissive:'#8a6a2a',emissiveIntensity:.4}),0,.01,0,{rx:-Math.PI/2,cast:false});}
 if(id==='kazoo'){b.cyl(.025,.16,'#c6683f',0,.025,0,{rz:Math.PI/2},.02,10);b.cone(.03,.05,'#c6683f',.1,.025,0,{rz:-Math.PI/2},10);b.cyl(.014,.02,'#f0c75e',0,.05,0,{},.014,8);}
 if(id==='party-hat'){b.cone(.09,.22,mat('#ffffff',{map:tex.stripes('#3f5b8f','#f0c75e',6)}),0,.11,0,{},16);b.sphere(.025,'#c6683f',0,.23,0,{cast:false},[6,4]);}
 if(id==='ticket-1926'){b.box(.14,.004,.07,'#e9d9b0',0,.003,0,{cast:false});b.box(.12,.005,.01,mat('#7a2f2f',{outline:false}),0,.004,-.018,{cast:false});b.box(.08,.005,.006,mat('#5a4a3a',{outline:false}),0,.004,.012,{cast:false});}
 if(id==='drake-feather'){b.add(new T.TorusGeometry(.035,.009,6,14,Math.PI*1.6),mat('#2f3d36'),0,.04,0,{ry:Math.PI/2});b.box(.006,.07,.006,'#d9d2c4',0,.005,.035,{rx:Math.PI/2,cast:false});}
 if(id==='transfer-slip'){b.box(.13,.004,.06,'#e9d39a',0,.003,0,{cast:false});b.box(.11,.005,.008,mat('#31564d',{outline:false}),0,.004,-.016,{cast:false});for(const x of [-.03,.02])b.cyl(.006,.006,mat('#3a2a1f',{outline:false}),x,.005,.012,{},.006,6);}
 if(id==='seed-packet'){b.box(.09,.012,.13,'#f3ead3',0,.006,0);b.cyl(.028,.004,mat('#e9b23c',{outline:false}),0,.014,-.01,{},.028,12);b.cyl(.012,.005,mat('#5a3a1a',{outline:false}),0,.016,-.01,{},.012,8);b.box(.07,.005,.012,mat('#2f6e5c',{outline:false}),0,.014,.04,{cast:false});}
 if(id==='shop-bookmark'){b.box(.045,.004,.15,'#6b2f2f',0,.003,0,{cast:false});b.box(.032,.005,.1,mat('#f6e7c4',{outline:false}),0,.004,-.005,{cast:false});b.cyl(.006,.03,'#e9c46a',0,.004,.085,{rx:Math.PI/2},.006,6);}
 if(id==='bike-bell'){b.sphere(.04,'#c9ced2',0,.03,0,{scale:[1,.6,1]},[14,8]);b.cyl(.01,.03,'#9aa3a6',0,.015,0);b.box(.03,.008,.012,'#2a2a2a',.045,.012,0);}
 if(id==='streetcar-token'){b.cyl(.055,.01,'#c9a04a',0,.005,0,{},.055,20);b.cyl(.04,.012,'#a87b26',0,.006,0,{},.04,20);b.box(.04,.013,.012,mat('#f0d27a',{outline:false}),0,.007,0,{cast:false});}
 if(id==='pressed-blossom'){b.box(.12,.03,.17,'#2f5f9f',0,.015,0);b.box(.11,.005,.16,mat('#f3ead3',{outline:false}),0,.032,0,{cast:false});for(let i=0;i<5;i++){const q=i/5*Math.PI*2;b.sphere(.014,mat('#f2b8c6',{outline:false}),Math.cos(q)*.018,.036,Math.sin(q)*.018,{scale:[1,.2,1],cast:false},[6,3]);}b.sphere(.006,mat('#e9c46a',{outline:false}),0,.037,0,{cast:false},[5,3]);}
 if(id==='galaxy-marble')b.sphere(.04,marbleMat??=mat('#ffffff',{map:tex.marble(),emissive:'#3b2a6a',emissiveIntensity:.6}),0,.04,0,{},[16,12]);
 b.flush();return g;
}
export function decorModel(id:string){
 const g=new T.Group(),b=new Builder(g);
 if(id==='rug'){b.box(1.5,.012,.95,rugMat??=mat('#ffffff',{map:tex.stripes('#c6683f','#efe1c4',7),outline:false}),0,.006,0,{cast:false});b.box(1.54,.008,.99,mat('#2f6e5c',{outline:false}),0,.004,0,{cast:false});}
 if(id==='fern'){b.cyl(.16,.3,'#b7714a',0,.15,0,{},.2);b.cyl(.19,.04,'#9f5f3c',0,.3,0);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;b.cone(.07,.55,i%2?'#5f8a4f':'#79a05a',Math.cos(a)*.12,.55,Math.sin(a)*.12,{rx:Math.sin(a)*.7,rz:-Math.cos(a)*.7});}}
 if(id==='lamp'){b.cyl(.18,.04,'#2b3a35',0,.02,0);b.cyl(.025,1.5,'#2b3a35',0,.77,0);for(let i=0;i<12;i++){const a=Math.PI-(i+.5)/12*Math.PI;b.cyl(.022,.125,'#2b3a35',.44+Math.cos(a)*.44,1.5+Math.sin(a)*.44,0,{rz:a},.022,8);}b.cone(.17,.22,mat('#e9c46a',{emissive:'#f1c26a',emissiveIntensity:.5}),.88,1.4,0,{},14);b.sphere(.06,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.4,outline:false}),.88,1.29,0,{cast:false});}
 if(id==='books'){const cs=['#8b4f7a','#3f5b8f','#d6a83a','#2f6e5c','#c6683f'];cs.forEach((c,i)=>{b.box(.42-i*.03,.07,.3-i*.01,c,(i%2-.5)*.04,.035+i*.07,0,{ry:(i-2)*.12});b.box(.4-i*.03,.055,.005,'#f3ead3',(i%2-.5)*.04,.035+i*.07,.15-i*.005,{ry:(i-2)*.12,cast:false});});}
 if(id==='beanbag'){b.sphere(.42,'#d6a83a',0,.3,0,{scale:[1.1,.72,1]},[16,10]);b.sphere(.3,'#c99a2e',.05,.48,-.18,{scale:[1.2,.6,.8]});}
 if(id==='side-table'){b.cyl(.3,.04,'#9a6b47',0,.55,0,{},.3,16);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;b.cyl(.025,.55,'#6b4a33',Math.cos(a)*.2,.27,Math.sin(a)*.2);}b.cyl(.055,.11,'#e9e1cf',.1,.63,.05);b.add(new T.TorusGeometry(.035,.01,6,10),mat('#e9e1cf'),.16,.63,.05,{ry:0});b.box(.2,.03,.14,'#3f5b8f',-.1,.585,-.04,{ry:.4});}
 if(id==='lantern'){b.box(.34,.05,.34,'#2f3d36',0,.025,0);for(const [dx,dz] of [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]])b.box(.03,.6,.03,'#2f3d36',dx,.33,dz);b.box(.27,.5,.27,mat('#ffe2a1',{emissive:'#ffc46a',emissiveIntensity:1.1,transparent:true,opacity:.85}),0,.33,0,{cast:false});b.cone(.26,.18,'#2f3d36',0,.72,0,{ry:Math.PI/4},4);b.add(new T.TorusGeometry(.07,.015,6,14),mat('#2f3d36'),0,.86,0);b.box(.2,.06,.005,mat('#c6683f',{outline:false}),0,.2,.137,{cast:false});}
 // Campus Life rewards (v0.7).
 if(id==='career-board'){b.box(.9,.6,.04,'#c9a46a',0,1.1,0);for(const [x,y,c] of [[-.25,1.2,'#fff3c8'],[.05,1.25,'#d9ecf2'],[.28,1.1,'#f6d5c8'],[-.15,.98,'#e8f0d4']] as [number,number,string][])b.box(.18,.14,.01,c,x,y,.025,{rz:(x*3)%.2});b.box(.04,1,.04,'#6b4a33',-.38,.5,0);b.box(.04,1,.04,'#6b4a33',.38,.5,0);b.box(.5,.04,.3,'#6b4a33',0,.02,0);}
 if(id==='piggy-bank'){b.cyl(.18,.45,'#9a6b47',0,.22,0,{},.2,12);b.sphere(.17,'#e9a3b0',0,.62,0,{scale:[1.3,1,1]});b.cyl(.06,.06,'#e9a3b0',.22,.62,0,{rz:Math.PI/2});for(const [x,z] of [[-.1,-.08],[.1,-.08],[-.1,.08],[.1,.08]])b.cyl(.03,.08,'#e9a3b0',x,.48,z);b.box(.08,.01,.02,'#3a2a2a',0,.79,0);}
 if(id==='aid-binder'){b.box(.8,.04,.3,'#8a5f40',0,.5,0);b.box(.8,.04,.3,'#8a5f40',0,.02,0);for(const x of [-.38,.38])b.box(.04,.52,.3,'#8a5f40',x,.26,0);['#3f5b8f','#c6683f','#2f6e5c','#d6a83a','#8b4f7a'].forEach((c,i)=>b.box(.11,.4,.26,c,-.28+i*.14,.25,0));}
 if(id==='herb-pot'){for(let i=0;i<3;i++){const x=(i-1)*.22;b.cyl(.09,.16,'#b7714a',x,.08,0,{},.11);for(let k=0;k<5;k++)b.sphere(.05,'#5f8a4f',x+Math.cos(k)*.05,.2+k%2*.04,Math.sin(k)*.05,{},[6,4]);}b.box(.75,.05,.25,'#8a5f40',0,-.01,0,{cast:false});}
 if(id==='yoga-mat'){b.box(.6,.012,1.6,mat('#ffffff',{map:tex.stripes('#6f8d80','#7f9d90',12),outline:false}),0,.006,0,{cast:false});b.cyl(.06,.6,'#6f8d80',0,.06,-.85,{rz:Math.PI/2});}
 if(id==='globe'){b.cyl(.16,.05,'#6b4a33',0,.02,0);b.cyl(.03,.55,'#6b4a33',0,.3,0);b.sphere(.22,mat('#ffffff',{map:tex.stripes('#5f8fb0','#9bbf8a',5)}),0,.78,0,{rz:.4},[18,12]);b.add(new T.TorusGeometry(.25,.012,6,24),mat('#c9a04a'),0,.78,0,{ry:Math.PI/2,rz:.4});}
 if(id==='chess-set'){b.cyl(.35,.04,'#9a6b47',0,.6,0,{},.35,16);b.cyl(.04,.58,'#6b4a33',0,.3,0);b.box(.36,.02,.36,mat('#ffffff',{map:tex.stripes('#2f2f2f','#f3ead3',8),outline:false}),0,.63,0,{cast:false});for(let i=0;i<6;i++)b.cyl(.016,.06,i%2?'#2f2f2f':'#f3ead3',-.12+i*.05,.67,(i%3-1)*.1);}
 if(id==='pennant'){b.box(.04,1.4,.04,'#2f453d',0,.7,0);b.box(.3,.04,.3,'#2f453d',0,.02,0);['#c6683f','#e9c46a','#2f6e5c'].forEach((c,i)=>b.cone(.1,.42,c,.24,1.3-i*.25,0,{rz:-Math.PI/2},3));}
 if(id==='wildflowers'){b.box(.8,.3,.32,'#9a6b47',0,.15,0);for(let i=0;i<14;i++){const x=-.33+(i*.05),z=((i*7)%5-2)*.05;b.cyl(.006,.3,'#5f8a4f',x,.45,z,{cast:false});b.sphere(.035,['#f0c75e','#c98bc2','#f6f1e2','#e6a07a'][i%4],x,.61,z,{cast:false},[6,4]);}}
 b.flush();return g;
}
// The Night Bus, parked at the curb. Windows glow at night.
export function nightBus(night:boolean){
 const g=new T.Group(),b=new Builder(g);
 b.box(10,2.6,2.5,'#31564d',0,1.75,0);b.box(10.05,.35,2.55,'#efe1be',0,.95,0);b.box(10,.12,2.4,'#24463f',0,3.1,0);
 const win=mat('#ffffff',night?{map:tex.interior('#ffd08a','room'),emissive:'#ffb85a',emissiveIntensity:.5}:{map:tex.glass()});
 for(let i=0;i<6;i++)for(const side of [-1,1])b.box(1.2,.9,.04,win,-3.6+i*1.45,2.2,side*1.27,{cast:false});
 b.box(.04,1.1,2,win,5.02,2.1,0,{cast:false});b.box(.05,.4,1.6,mat('#1f2a26',{emissive:'#f6d58a',emissiveIntensity:night?.6:.1}),5.03,2.95,0,{cast:false});
 for(const side of [-.8,.8])b.sphere(.13,mat('#fff6dc',{emissive:'#fff2c4',emissiveIntensity:night?1.4:.3,outline:false}),5.02,1.05,side,{cast:false});
 for(const x of [-3.2,3.4])for(const side of [-1,1])b.cyl(.48,.35,'#1f2422',x,.48,side*1.15,{rx:Math.PI/2},.48,14);
 b.flush();return g;
}
// The brass duck from the Hollis time capsule.
export function brassDuck(){return duck('#c9a04a',true,1,'#a8802f','#3a2a1a');}
export function tree(b:Builder,x:number,z:number,kind:'ginkgo'|'maple'|'green',s=1){
 const cs={ginkgo:['#e2b93b','#f0cd56','#cf9f2e'],maple:['#d0672f','#e3893c','#b9502a'],green:['#6f8a4f','#8a9b55','#a7a95d']}[kind];
 b.cyl(.2*s,2.8*s,'#6e5a46',x,1.4*s,z,{},.13*s,8);b.cyl(.06*s,1.1*s,'#6e5a46',x+.35*s,2.5*s,z,{rz:-.6},.04*s,6);
 const blobs:[number,number,number,number][]=[[0,3.5,0,1.35],[-.8,3,.3,.95],[.8,3.2,-.2,1],[.2,4.3,.2,.9],[-.3,3.6,-.7,.85],[.4,3.1,.8,.8]];
 blobs.forEach(([dx,dy,dz,r],i)=>b.blob(r*s,cs[i%3],x+dx*s,dy*s,z+dz*s,{},2));
}
export function bench(b:Builder,x:number,z:number,ry=0,w=2.2){
 const o=(dx:number,dy:number,dz:number):[number,number,number]=>[x+Math.cos(ry)*dx+Math.sin(ry)*dz,dy,z-Math.sin(ry)*dx+Math.cos(ry)*dz];
 for(let i=0;i<3;i++)b.box(w,.05,.14,'#9a6b47',...o(0,.48,-.18+i*.17),{ry});
 for(let i=0;i<2;i++)b.box(w,.12,.04,'#9a6b47',...o(0,.72+i*.17,-.29),{ry,rx:-.15});
 for(const a of [-1,1]){b.box(.06,.48,.5,'#30443c',...o(a*(w/2-.15),.24,-.05),{ry});b.box(.06,.45,.06,'#30443c',...o(a*(w/2-.15),.75,-.31),{ry});}
}
export function lampPost(b:Builder,x:number,z:number,h=3.8){
 b.cyl(.16,.3,'#2f453d',x,.15,z);b.cyl(.06,h,'#2f453d',x,h/2,z);b.cyl(.2,.08,'#2f453d',x,h+.02,z);
 b.cyl(.17,.45,mat('#ffe2a1',{emissive:'#ffcf7a',emissiveIntensity:.9}),x,h+.28,z,{},.22,8);b.cone(.3,.25,'#2f453d',x,h+.62,z,{},8);
}
export function planter(b:Builder,x:number,z:number,w=1.2,flowers=['#d9644a','#f0c75e','#c98bc2']){
 b.box(w,.45,.6,'#b7714a',x,.225,z,{tile:1});b.box(w-.1,.05,.5,'#5c4632',x,.45,z);
 for(let i=0;i<Math.round(w*4);i++){const fx=x-w/2+.15+i*(w-.3)/Math.max(1,Math.round(w*4)-1);b.blob(.14,i%2?'#6f8f55':'#5f804c',fx,.55,z+(i%2?.1:-.1),{},1);b.sphere(.05,flowers[i%flowers.length],fx,.68,z+(i%2?.12:-.08),{cast:false},[6,4]);}
}
export function glintTexture(){return tex.glow('#fff8dcff','#fff8dc00');}
export type { Opts };

// Keepsakes earned by doing (v0.10).
export function keepModel(id:string){const g=new T.Group(),b=new Builder(g);
 if(id==='paper-bridge'){b.box(.11,.1,.1,'#3f5b8f',-.17,.05,0);b.box(.11,.1,.1,'#b8473a',.17,.05,0);for(let i=0;i<8;i++)b.box(.032,.004,.1,'#f6f2e6',-.105+i*.03,.115,0,{rz:i%2?.7:-.7});b.box(.34,.004,.1,'#fbf7ee',0,.135,0);b.box(.05,.004,.03,'#c6683f',.12,.138,.02,{cast:false});}
 if(id==='beanery-mug'){b.cyl(.06,.11,'#2f6e5c',0,.055,0,{},.066,18);b.cyl(.054,.006,'#4a2f20',0,.108,0,{},.054,18);b.add(new T.TorusGeometry(.034,.011,8,16),mat('#2f6e5c'),.072,.058,0);b.sphere(.012,'#f3ead3',0,.062,.064,{scale:[1,1.4,.5],cast:false});}
 if(id==='framed-zine'){b.box(.27,.35,.02,'#c9a04a',0,.175,0);b.box(.27,.02,.09,'#9a7a3a',0,.01,-.02);const art=new T.Mesh(new T.PlaneGeometry(.235,.31),mat('#ffffff',{map:zineTexture(),basic:true}));art.position.set(0,.175,.011);g.add(art);}
 // The four career try-out keepsakes. They had words but no model, so nothing was held up or stood on the shelf.
 if(id==='rad-pin'){const gold='#c9a04a',blue='#3f5b8f';for(const [w,h,z,c] of [[.15,.17,0,gold],[.13,.15,.01,blue]] as [number,number,number,string][]){b.box(w,h,.014,c,0,.105,z);for(const x of [-1,1])b.box(w*.27,.07,.014,c,x*w*.36,.105+h/2+.024,z);}
  b.box(.13,.016,.006,'#f3ead3',0,.1,.02,{cast:false});b.box(.03,.026,.006,gold,0,.1,.024,{cast:false});b.box(.045,.04,.006,'#2f4470',-.028,.055,.02,{cast:false});b.box(.1,.02,.05,gold,0,.01,-.012);}
 if(id==='mech-wrench'){const steel='#a9b3b6',dark='#7f8a8e';b.box(.03,.2,.014,steel,0,.16,0);b.box(.012,.15,.004,dark,0,.16,.008,{cast:false});b.add(new T.TorusGeometry(.031,.013,8,20),mat(steel),0,.285,0);
  b.box(.075,.03,.016,steel,0,.056,0);for(const x of [-1,1])b.box(.024,.05,.016,steel,x*.028,.026,0);b.box(.075,.045,.004,'#f3ead3',.062,.2,.014,{rz:-.18,cast:false});b.box(.045,.006,.002,'#5a4a3a',.064,.204,.018,{rz:-.18,cast:false});b.box(.05,.004,.004,'#b8473a',.02,.222,.012,{rz:-.4,cast:false});}
 if(id==='code-sticker'){b.box(.25,.25,.01,'#fffdf6',0,.13,0);b.box(.225,.225,.006,'#cfe3d3',0,.13,.006,{cast:false});b.sphere(.05,'#2f453d',0,.12,.012,{scale:[.8,1.05,.35],cast:false});b.sphere(.027,'#2f453d',0,.182,.012,{scale:[1,.9,.5],cast:false});b.box(.004,.085,.004,'#cfe3d3',0,.118,.03,{cast:false});
  for(const x of [-1,1]){for(const [y,r] of [[.155,.5],[.12,0],[.085,-.5]])b.box(.045,.008,.006,'#2f453d',x*.057,y,.012,{rz:x*r,cast:false});b.box(.006,.03,.006,'#2f453d',x*.016,.213,.012,{rz:-x*.4,cast:false});}
  b.box(.27,.02,.006,'#b8473a',0,.13,.036,{rz:.785,cast:false});}
 if(id==='chef-towel'){b.cyl(.011,.3,'#8a5f40',0,.25,0,{rz:Math.PI/2},.011,12);for(const [z,h] of [[.016,.2],[-.016,.16]])b.box(.22,h,.014,'#fbf6ea',0,.25-h/2,z);b.cyl(.022,.22,'#fbf6ea',0,.25,0,{rz:Math.PI/2},.022,14);
  for(const y of [.075,.098])b.box(.222,.009,.016,'#3f6f9a',0,y,.016,{cast:false});for(const [w,h,x,y] of [[.008,.03,-.014,.182],[.03,.008,-.003,.168],[.008,.056,.008,.17]])b.box(w,h,.004,'#b8473a',x,y,.025,{cast:false});for(const x of [-.14,.14])b.box(.014,.25,.03,'#6b4a33',x,.125,0);b.box(.3,.014,.08,'#6b4a33',0,.007,0);}
 b.flush();return g;}
// Any keepsake, sized to read on a shelf (about the same size, never microscopic), long things turned
// sideways and flat things stood up to face you. The group's origin sits on the shelf, centered.
export function displayModel(id:string,findable:(id:string)=>T.Group){
 const inner=KEEP_IDS.includes(id)?keepModel(id):findable(id),tilt=new T.Group(),g=new T.Group();tilt.add(inner);g.add(tilt);
 const size=()=>{tilt.updateMatrixWorld(true);return new T.Box3().setFromObject(tilt);};
 let box=size();const d0=box.getSize(new T.Vector3());if(d0.z>1.5*d0.x){inner.rotation.y=Math.PI/2;box=size();}
 const d=box.getSize(new T.Vector3());if(d.y<.35*Math.max(d.x,d.z))tilt.rotation.x=Math.PI/2.6;
 box=size();const d2=box.getSize(new T.Vector3()),want=id==='framed-zine'?.27:id==='party-hat'?.17:.2;tilt.scale.setScalar(Math.min(4,want/Math.max(d2.x,d2.y,d2.z)));
 box=size();const c=box.getCenter(new T.Vector3());tilt.position.set(-c.x,-box.min.y,-c.z);g.name='keepsake:'+id;return g;}
// The campus mallard: a drake with a green head, a white collar and one curled tail feather.
// Dev's round (v0.12): the tray you carry, and one small model for each of the six orders.
export function orderModel(id:string){const p=new Paint();
 switch(id){
  case 't-cortado':p.cyl(.03,.065,'#8a5a3c',0,.033,0,{},.034,12);p.cyl(.033,.012,'#f6efe0',0,.071,0,{},.033,12);break;
  case 't-bun':p.sphere(.05,'#c98a4a',0,.03,0,{scale:[1,.62,1]});p.torus(.026,.008,'#f3e6c8',0,.058,0,{rx:Math.PI/2});break;
  case 'r-tea':p.cyl(.03,.12,'#d9a441',0,.06,0,{},.036,12);p.cyl(.004,.15,'#b8473a',.012,.11,0,{rz:-.18},.004,6);p.sphere(.016,'#f2d64b',-.012,.122,.008,{scale:[1,.4,1]});p.sphere(.016,'#f2d64b',.004,.124,-.014,{scale:[1,.4,1]});break;
  case 'r-soup':p.cyl(.04,.06,'#efe6d6',0,.03,0,{},.05,14);p.cyl(.053,.012,'#5f8a4f',0,.066,0,{},.05,14);break;
  case 'g-coffee':p.cyl(.036,.15,'#f3ead3',0,.075,0,{},.046,14);p.cyl(.042,.05,'#6b4a33',0,.08,0,{},.045,14);p.cyl(.048,.014,'#2f2f2f',0,.157,0,{},.044,14);break;
  default:p.cyl(.056,.034,'#d9b98a',0,.017,0,{ry:.5},.05,3);for(const [x,z] of [[.012,.008],[-.016,.004],[0,-.02]])p.sphere(.008,'#3f4f8f',x,.036,z);
 }
 return p.mesh();}
// Move-in day (v0.18): the moving box you carry on your first day, cardboard with a strip of tape and a label.
export function movingBoxModel(){const p=new Paint();p.box(.4,.26,.3,'#c89b66',0,0,0);p.box(.4,.004,.06,'#e6d6aa',0,.132,0);p.box(.13,.07,.004,'#f3ead3',.08,.02,.152);p.box(.08,.012,.002,'#5a4a3a',.08,.03,.155);p.box(.06,.012,.002,'#5a4a3a',.07,.005,.155);return p.mesh();}
export function trayModel(){const p=new Paint();p.box(.46,.014,.27,'#b07f57',0,0,0);for(const z of [-.135,.135])p.box(.46,.022,.012,'#8a5f40',0,.012,z);for(const x of [-.23,.23])p.box(.012,.022,.27,'#8a5f40',x,.012,0);p.box(.3,.004,.16,'#f3ead3',0,.009,0,{ry:.04});return p.mesh();}
export function mallard(){const g=new T.Group(),b=new Builder(g);b.sphere(.22,'#8a7f72',0,.2,0,{scale:[1.1,.8,1.5]});b.sphere(.19,'#d9d2c4',0,.17,.02,{scale:[1,.6,1.3]});b.sphere(.13,'#2f6e4a',0,.42,.24);b.add(new T.TorusGeometry(.085,.012,6,14),mat('#f3ead3',{outline:false}),0,.33,.22,{rx:Math.PI/2});b.box(.1,.04,.14,'#d9b23a',0,.4,.38);for(const a of [-1,1])b.sphere(.018,mat('#1f2a26',{outline:false}),a*.07,.46,.31,{cast:false});b.add(new T.TorusGeometry(.04,.013,6,12,Math.PI*1.5),mat('#2f3d36'),0,.32,-.3,{ry:Math.PI/2});b.box(.05,.03,.08,'#d9b23a',.06,.02,0);b.box(.05,.03,.08,'#d9b23a',-.06,.02,0);b.flush();return g;}
