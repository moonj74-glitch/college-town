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
