import * as T from 'three';
import { Builder, mat, tex, type Opts } from './gfx';

export interface Look {skin:string;hair:string;style:'short'|'curly'|'long'|'bun'|'buzz'|'wrap'|'beanie'|'ponytail';top:string;bottom:string;shoes:string;coat?:string;glasses?:'none'|'round'|'square';stone?:boolean;mustache?:boolean;accent?:string}
export interface Figure {root:T.Group;body:T.Group;head:T.Group}
const eye=()=>mat('#1f2a26',{outline:false});
// Stylized figure. The head pivots at the neck so it can turn toward the player.
export function person(l:Look):Figure{
 const root=new T.Group(),body=new T.Group(),head=new T.Group();root.add(body);body.add(head);head.position.y=1.47;
 const c=(k:string)=>l.stone?'#8f9f92':k,b=new Builder(body),h=new Builder(head);
 for(const a of [-1,1]){b.capsule(.085,.5,c(l.bottom),a*.11,.47,0);b.box(.15,.09,.27,c(l.shoes),a*.11,.05,.05);}
 b.capsule(.2,.36,c(l.top),0,1.07,0,{scale:[1,1,.72]});
 if(l.coat){b.capsule(.215,.62,c(l.coat),0,.93,-.005,{scale:[1.04,1,.76]});b.box(.13,.5,.03,c(l.top),0,1.02,.162);}
 if(l.accent)b.box(.42,.08,.05,c(l.accent),0,.86,.15);
 for(const a of [-1,1]){b.capsule(.068,.44,c(l.coat??l.top),a*.27,1.04,0,{rz:a*.12});b.sphere(.07,c(l.skin),a*.31,.75,.01);}
 b.cyl(.07,.12,c(l.skin),0,1.4,0);
 h.sphere(.2,c(l.skin),0,.17,0,{scale:[.9,1.06,.94]});h.sphere(.028,mat(c(l.skin),{outline:false}),0,.14,.19,{scale:[1,1.2,1]});
 if(!l.stone){for(const a of [-1,1]){h.sphere(.03,eye(),a*.075,.2,.168,{cast:false,scale:[1,1.15,.7]});h.box(.07,.014,.02,mat(l.hair,{outline:false}),a*.078,.262,.172,{rz:a*-.12,cast:false});}h.box(.065,.014,.02,mat('#7a3b2e',{outline:false}),0,.075,.178,{cast:false});}
 for(const a of [-1,1])h.sphere(.045,c(l.skin),a*.18,.16,0,{scale:[.5,1,.8]});
 const hair=c(l.hair);
 if(l.style==='beanie'){h.sphere(.21,hair,0,.27,-.01,{scale:[1,.8,1]});h.cyl(.205,.07,hair,0,.23,-.01);h.sphere(.05,hair,0,.42,-.01);}
 else if(l.style==='wrap'){h.sphere(.215,hair,0,.26,-.02,{scale:[1.02,.92,1.04]});h.sphere(.1,hair,0,.36,-.12);}
 else if(l.style!=='buzz'){h.sphere(.205,hair,0,.25,-.025,{scale:[1,.78,1.02]});
  if(l.style==='curly')for(let i=0;i<9;i++){const a=i/9*Math.PI*2;h.sphere(.07,hair,Math.cos(a)*.17,.3+Math.sin(i)*.03,Math.sin(a)*.15-.03);}
  if(l.style==='long')h.box(.36,.42,.12,hair,0,.02,-.13);
  if(l.style==='bun')h.sphere(.09,hair,0,.36,-.15);
  if(l.style==='ponytail'){h.sphere(.07,hair,0,.22,-.2);h.capsule(.05,.22,hair,0,.05,-.24,{rx:.3});}
  if(l.style==='short')h.sphere(.1,hair,.12,.3,-.03);
 }else h.sphere(.203,hair,0,.22,-.02,{scale:[1,.75,1]});
 if(l.mustache)h.box(.12,.03,.03,c(l.hair),0,.09,.19);
 if(l.glasses&&l.glasses!=='none'){const g=mat(l.stone?'#7e8d81':'#24463f',{outline:false});for(const a of [-1,1]){if(l.glasses==='round')h.add(new T.TorusGeometry(.045,.008,6,14),g,a*.075,.2,.185);else h.box(.09,.06,.01,g,a*.075,.2,.185);}h.box(.05,.01,.01,g,0,.21,.19);}
 b.flush();h.flush();return {root,body,head};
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
 b.flush();return g;
}
export function tree(b:Builder,x:number,z:number,kind:'ginkgo'|'maple'|'green',s=1){
 const cs={ginkgo:['#e2b93b','#f0cd56','#cf9f2e'],maple:['#d0672f','#e3893c','#b9502a'],green:['#6f8a4f','#8a9b55','#a7a95d']}[kind];
 b.cyl(.2*s,2.8*s,'#6e5a46',x,1.4*s,z,{},.13*s,8);b.cyl(.06*s,1.1*s,'#6e5a46',x+.35*s,2.5*s,z,{rz:-.6},.04*s,6);
 const blobs:[number,number,number,number][]=[[0,3.5,0,1.35],[-.8,3,.3,.95],[.8,3.2,-.2,1],[.2,4.3,.2,.9],[-.3,3.6,-.7,.85],[.4,3.1,.8,.8]];
 blobs.forEach(([dx,dy,dz,r],i)=>b.blob(r*s,cs[i%3],x+dx*s,dy*s,z+dz*s,{},1));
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
 for(let i=0;i<Math.round(w*4);i++){const fx=x-w/2+.15+i*(w-.3)/Math.max(1,Math.round(w*4)-1);b.blob(.14,i%2?'#6f8f55':'#5f804c',fx,.55,z+(i%2?.1:-.1),{},0);b.sphere(.05,flowers[i%flowers.length],fx,.68,z+(i%2?.12:-.08),{cast:false},[6,4]);}
}
export function glintTexture(){return tex.glow('#fff8dcff','#fff8dc00');}
export type { Opts };
