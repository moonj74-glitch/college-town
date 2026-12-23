import * as T from 'three';
import { Builder, Paint, mat, tex, sign, skyDome, sprite, textTexture } from './gfx';
import { npcLife, Walker, STUDENT, MALLARD, BUSY, STAGE, type Npc, type Kind } from './life';
import { sag, LIMIT, MAX_WASHERS } from './acts/bridge';
export { npcLife };
import { person, duck, mallard, nightBus, findableModel, decorModel, disposeModel, tree, bench, lampPost, planter, glintTexture, SEAT_DROP, type Figure, type Look } from './models';
import { DECOR, FINDABLES, type AreaId } from './content';
import { PRINT_ID, type Save } from './state';
import { campusQuad, roomCorner, showcase, aimBeds } from './areas4';

export type Rect=[number,number,number,number];
export interface Target {id:string;label:string;pos:T.Vector3;reach:number;small?:boolean;enabled?:()=>boolean;object?:T.Object3D}
export interface Area {
 id:AreaId;scene:T.Scene;bounds:[number,number,number,number];obstacles:Rect[];circles:[number,number,number][];targets:Target[];
 spawns:Record<string,[number,number,number]>;surface:'stone'|'wood';npcs:Npc[];
 update(dt:number,t:number,cam:T.Camera,reduced:boolean):void;sync(s:Save):boolean;onBurst?:()=>void;walkers?:Walker[];
}
export interface Shared {owned:Set<string>;flags:Set<string>}
export const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const findGlint=glintTexture();

// Findables share one pattern: a small model, a soft glint and a target that disappears once taken.
export function placeFindable(area:Area,shared:Shared,id:string,x:number,y:number,z:number,ry=0,reach=2){
 const g=findableModel(id);g.position.set(x,y,z);g.rotation.y=ry;area.scene.add(g);
 const f=FINDABLES.find(f=>f.id===id)!;const glint=sprite(findGlint,x,y+.18,z,.32,.32,{opacity:.8});area.scene.add(glint);
 area.targets.push({id:'find:'+id,label:`Pick up the ${f.name.toLowerCase()}`,pos:V(x,y+.05,z),reach,small:true,enabled:()=>!shared.owned.has(id),object:g});
 return {g,glint,id};
}
export function addNpc(area:Area,id:string,fig:Figure,x:number,z:number,ry:number){fig.root.position.set(x,0,z);fig.root.rotation.y=ry;area.scene.add(fig.root);area.npcs.push({id,fig,yaw:ry,kind:area.id==='party'?'party':BUSY[`${area.id}:${id}`]??'idle'});area.circles.push([x,z,.4]);return fig;}
// Students who walk the paths (v0.11). They are scenery with manners: they stop and wave when you are
// close, step aside if you walk into them, and never block what you are trying to use.
const STUDENTS:{look:Parameters<typeof person>[0];pack?:string}[]=[
 {look:{skin:'#e9c4a0',hair:'#3a2a1f',style:'ponytail',top:'#b8473a',bottom:'#3a3f4a',shoes:'#efe6d6'},pack:'#2f6e5c'},
 {look:{skin:'#8d5a3b',hair:'#1f1a17',style:'short',top:'#e9c46a',bottom:'#4a5f7a',shoes:'#2a2a2a'},pack:'#3f5b8f'},
 {look:{skin:'#f0d0b0',hair:'#c9a04a',style:'bun',top:'#6d4f96',bottom:'#5a5446',shoes:'#efe6d6',glasses:'round'}},
 {look:{skin:'#c08a6a',hair:'#2b1d16',style:'curly',top:'#2f6e5c',bottom:'#3a3f4a',shoes:'#efe6d6'},pack:'#c6683f'},
 {look:{skin:'#e2b48f',hair:'#8a3f22',style:'long',top:'#3f5b8f',bottom:'#5a5446',shoes:'#3a2a20'}},
];
export function addWalkers(a:Area,who:number[],spots:[number,number][]){return who.map((i,k)=>{const st=STUDENTS[i],fig=person(st.look,{legs:true,cast:false,far:true});
 if(st.pack){const p=new Paint();p.sphere(.13,st.pack,0,1.1,-.2,{scale:[1.25,1.5,.62]});p.box(.05,.3,.02,st.pack,-.12,1.2,.15);p.box(.05,.3,.02,st.pack,.12,1.2,.15);fig.body.add(p.mesh());}
 blobShadow(fig.root,0,0,.34);a.scene.add(fig.root);return new Walker(fig.root,fig.body,fig.rig,spots,k*3+i+1,STUDENT);});}
// Extras (v0.12): students who sit and stand about indoors, reading, typing, chatting or having a
// drink. They do not speak, never block what you are trying to use, and mind their own business
// until you are right beside them, when they look up and wave.
const EXTRAS:Look[]=[
 {skin:'#d9a37c',hair:'#241a14',style:'short',top:'#7a9e7e',bottom:'#3a3f4a',shoes:'#efe6d6'},
 {skin:'#f1d3b8',hair:'#7a4a2a',style:'long',top:'#c98bc2',bottom:'#4a5f7a',shoes:'#3a2a20',glasses:'square'},
 {skin:'#6f4630',hair:'#15110f',style:'curly',top:'#e6a07a',bottom:'#5a5446',shoes:'#2a2a2a'},
 {skin:'#e6bd98',hair:'#1f1a17',style:'bun',top:'#3f6f8f',bottom:'#3a3f4a',shoes:'#efe6d6'},
 {skin:'#a8704e',hair:'#2b1d16',style:'buzz',top:'#d6a83a',bottom:'#3a3f4a',shoes:'#efe6d6',glasses:'round'},
 {skin:'#f0cfae',hair:'#b5532a',style:'ponytail',top:'#5f8a8a',bottom:'#5a5446',shoes:'#3a2a20'},
 {skin:'#8d5a3b',hair:'#1f1a17',style:'long',top:'#b8473a',bottom:'#4a5f7a',shoes:'#efe6d6'},
 {skin:'#e9c4a0',hair:'#3a2a1f',style:'curly',top:'#8b6fae',bottom:'#3a3f4a',shoes:'#2a2a2a'},
 {skin:'#c08a6a',hair:'#2a1d18',style:'bun',top:'#efe6d6',bottom:'#5a5446',shoes:'#3a2a20',glasses:'round'},
];
export type ExtraProp='book'|'cup'|'none';
export function addExtra(a:Area,i:number,x:number,z:number,ry:number,kind:Kind,o:{seat?:boolean;prop?:ExtraProp;tint?:string}={}){
 const fig=person(EXTRAS[i%EXTRAS.length],{seat:o.seat,cast:false,far:true});fig.root.position.set(x,o.seat?-SEAT_DROP:0,z);fig.root.rotation.y=ry;
 if(o.prop==='book'){const p=new Paint();p.box(.3,.02,.21,o.tint??'#7a2f2f',0,1.03,.33,{rx:-.55});p.box(.27,.012,.19,'#fbf7ee',0,1.04,.332,{rx:-.55});fig.body.add(p.mesh());}
 if(o.prop==='cup'&&fig.rig){const p=new Paint();p.cyl(.036,.09,o.tint??'#f3ead3',.01,-.3,.07,{rx:.5},.042,12);fig.rig.elbowR.add(p.mesh());}
 // Like the passers-by, extras can never hide a keepsake or a neighbor from you.
 fig.root.traverse(m=>{(m as T.Mesh).raycast=()=>{};});
 if(!o.seat)blobShadow(a.scene,x,z,.34);
 a.scene.add(fig.root);a.npcs.push({id:`extra:${a.id}:${a.npcs.length}`,fig,yaw:ry,kind,extra:true});a.circles.push([x,z,.3]);return fig;}
export function addMallard(a:Area,spots:[number,number][]){const root=new T.Group(),m=mallard();m.scale.setScalar(.8);m.traverse(o=>{o.castShadow=false;});root.add(m);blobShadow(root,0,0,.22);a.scene.add(root);return new Walker(root,m,undefined,spots,5,MALLARD);}
export function blobShadow(scene:T.Object3D,x:number,z:number,r:number){const m=new T.Mesh(new T.CircleGeometry(r,20),mat('#000000',{basic:true,transparent:true,opacity:.18}));m.rotation.x=-Math.PI/2;m.position.set(x,.025,z);scene.add(m);return m;}
export function base(id:AreaId,surface:'stone'|'wood'):Area{return {id,scene:new T.Scene(),bounds:[0,0,0,0],obstacles:[],circles:[],targets:[],spawns:{},surface,npcs:[],update(){},sync:()=>false};}

export const LOOKS={
 gus:{skin:'#c08a6a',hair:'#d9d8c6',style:'short',top:'#c48f3c',coat:'#efe8d4',bottom:'#3d625b',shoes:'#293d37',glasses:'round',mustache:true} as const,
 theo:{skin:'#e2b48f',hair:'#c6683f',style:'beanie',top:'#3f5b8f',bottom:'#4a5f7a',shoes:'#efe6d6',accent:'#e9c46a'} as const,
 rosa:{skin:'#a86b47',hair:'#2b1d16',style:'ponytail',top:'#2f4a66',bottom:'#5a5446',shoes:'#3a2a20',accent:'#e5c33a'} as const,
 ines:{skin:'#6f4430',hair:'#7a3f6b',style:'wrap',top:'#c9a46a',coat:'#5a3a5a',bottom:'#3a3f4a',shoes:'#2a2a2a',glasses:'square'} as const,
 sam:{skin:'#f0c9a8',hair:'#8a3f22',style:'curly',top:'#6f8d80',bottom:'#4a5f7a',shoes:'#6b4a33',glasses:'round'} as const,
 dev:{skin:'#b07a52',hair:'#1f1a17',style:'short',top:'#2f3d36',bottom:'#3a3f4a',shoes:'#efe6d6',accent:'#c6683f'} as const,
 lou:{skin:'#c99a78',hair:'#a3a29a',style:'buzz',top:'#e9e1cf',coat:'#31564d',bottom:'#3a3f4a',shoes:'#2a2a2a',glasses:'square'} as const,
 noor:{skin:'#c58c62',hair:'#2a1d17',style:'bun',top:'#3f5b8f',bottom:'#3f5b8f',shoes:'#3a2a20',accent:'#e5c33a'} as const,
};

// The Old Quad. Passing a night setup builds the same square for Centennial Night (Level 3).
export function buildQuad(shared:Shared,night?:(s:T.Scene)=>void):Area{
 const a=base(night?'party':'quad','stone'),s=a.scene,b=new Builder(s);
 a.bounds=[-15,15,-7.2,13];a.spawns=night?{quad:[9.4,11.4,0],hill:[9.4,11.4,0]}:{start:[0,11,0],lab:[-8,-6.2,Math.PI],room:[8.5,-6.2,Math.PI],hill:[9.4,11.4,0],party:[9.4,11.4,0]};
 let clouds:T.Sprite[]=[];const cloud=tex.cloud();
 if(night)night(s);else{
 s.fog=new T.Fog('#efd6b0',38,120);
 skyDome(s,'#7fa6c4','#bcd1d6','#f6dcb3','#c9b48f');
 const sun=new T.DirectionalLight('#ffd8a8',2.75);sun.position.set(-14,13,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:24,bottom:-24,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;s.add(sun);
 s.add(new T.HemisphereLight('#ffe9c8','#7d8a68',1.7));const fill=new T.DirectionalLight('#a9c1dc',.55);fill.position.set(10,6,-12);s.add(fill);
 s.add(sprite(tex.glow('#fff4d6ff','#ffd28a00'),-55,31,70,24,24));s.add(sprite(tex.glow('#ffffffff','#fff2c800'),-55,31,70,8,8));
clouds=[[-40,38,-90,34],[30,45,-100,40],[90,36,-30,36],[-60,42,80,34]].map(([x,y,z,w])=>{const c=sprite(cloud,x,y,z,w,w/2,{opacity:.85});s.add(c);return c;});
 }
 const nightLit=mat('#ffffff',{map:tex.interior('#f6dca6','room'),emissive:'#ffb85a',emissiveIntensity:.45}),nightGlass=mat('#ffffff',{map:tex.nightWindow()});
 // Ground: grass beyond, warm paving inside the square, two lawn beds.
 const paving=mat('#ffffff',{map:tex.paving('#d6c8ad','#b4a58b'),outline:false}),light=mat('#ffffff',{map:tex.paving('#e2d6bf','#c4b597'),outline:false}),grass=mat('#ffffff',{map:tex.grass('#8fa66f'),outline:false});
 for(const [x,z,w,d] of [[0,-55.5,200,93],[0,64.5,200,101],[-58.25,2.3,83.5,23.4],[58.25,2.3,83.5,23.4]])b.box(w,.1,d,grass,x,-.08,z,{tile:4,cast:false});b.box(33,.1,23.4,paving,0,-.03,2.3,{tile:2,cast:false});
 b.box(3,.1,14,light,.5,-.02,6.5,{tile:2,cast:false});b.box(31,.1,2.2,light,0,-.02,3,{tile:2,cast:false});
 b.cyl(3.6,.1,light,.5,-.015,-1.5,{cast:false},3.6,40);
 for(const [x,z,w,d] of [[-12,10,6,6],[13,8.2,4,6]]){b.box(w,.14,d,grass,x,0,z,{tile:4,cast:false});b.box(w+.3,.18,.18,'#cdbf9f',x,.02,z-d/2,{cast:false});b.box(w+.3,.18,.18,'#cdbf9f',x,.02,z+d/2,{cast:false});b.box(.18,.18,d,'#cdbf9f',x-w/2,.02,z,{cast:false});b.box(.18,.18,d,'#cdbf9f',x+w/2,.02,z,{cast:false});}
 // Street and far side, so the square sits in a town.
 b.box(60,.1,8,mat('#ffffff',{map:tex.asphalt(),outline:false}),0,-.05,18.4,{tile:3,cast:false});b.box(60,.2,.5,'#c9bfa8',0,0,14.3,{cast:false});b.box(60,.2,3,light,0,0,23.8,{tile:2,cast:false});
 for(let x=-24;x<=24;x+=4)b.box(1.8,.02,.16,'#efe6c8',x,.01,18.4,{cast:false});
 const rowColors=['#c98f6a','#d8b48a','#a9775c','#e0c9a0','#b8846a','#cfa77f'];
 for(let i=0;i<9;i++){const x=-26+i*6.5,h=5+(i*37%5),c=rowColors[i%6];b.box(6.2,h,4,mat('#ffffff',{map:tex.brick(c,'#d9cbb0')}),x,h/2,28,{tile:2.4});b.box(6.4,.3,4.2,'#efe1be',x,h,28);for(let k=0;k<2;k++)for(let y=1.6;y<h-1;y+=2.4)b.box(1,1.3,.1,'#6f8d88',x-1.5+k*3,y,25.95,{cast:false});}
 // Make Lab.
 const brick=mat('#ffffff',{map:tex.brick('#b8704f','#d7b394')}),cream='#efe1be',green='#315b50',glass=mat('#ffffff',{map:tex.glass()});
 b.box(14,6.4,6,brick,-8,3.2,-11,{tile:2.4});b.box(14.25,.55,6.25,'#d7c7a3',-8,.27,-11);b.box(14.4,.35,6.4,cream,-8,6.35,-11);b.box(14.1,.5,.3,'#b26d4f',-8,6.75,-8.2);b.box(13.9,.12,5.8,'#5d6b60',-8,6.55,-11);
 for(const [x,y] of [[-13,1.95],[-10.6,1.95],[-5.4,1.95],[-3,1.95],[-13,4.65],[-10.6,4.65],[-5.4,4.65],[-3,4.65]]){b.box(1.9,2.1,.2,cream,x,y,-7.92);b.box(1.6,1.8,.08,night?nightGlass:glass,x,y,-7.8,{cast:false});b.box(.07,1.8,.06,green,x,y,-7.74);b.box(1.6,.07,.06,green,x,y+.1,-7.74);b.box(2.1,.12,.35,cream,x,y-1.07,-7.75);}
 b.box(2.9,3.6,.3,'#ecd8b1',-8,1.8,-7.9);b.box(2.3,3.1,.12,green,-8,1.6,-7.72);b.box(1.7,1.3,.06,glass,-8,2.3,-7.64,{cast:false});b.box(.06,3,.08,'#24463f',-8,1.6,-7.64);b.sphere(.07,'#e2b44c',-7.55,1.25,-7.6);b.box(3.4,.18,1,'#d7c7a3',-8,.09,-7.4);
 sign(s,'THE MAKE LAB',5,.7,-8,4.15,-7.84,{size:72});sign(s,'Curiosity welcome.\nPerfect answers optional.',2.1,.75,-10,.95,-7.77,{bg:'#315b50',fg:'#f5e7c3',size:70});
 sign(s,'CHESS CLUB\nWe are losing.\nCome help.',1.1,1.3,-14.1,1.9,-7.8,{bg:'#e9c967',fg:'#3f5445',size:92});
 planter(b,-12,-7.3,2.2);planter(b,-4,-7.3,2.2);a.obstacles.push([-12,-7.3,2.2,.6],[-4,-7.3,2.2,.6]);
 a.targets.push(night?{id:'closed-lab',label:'The Make Lab',pos:V(-8,1.4,-7.7),reach:2.6}:{id:'door:lab',label:'Enter the Make Lab',pos:V(-8,1.4,-7.7),reach:2.6});
 // Clock tower behind the Make Lab.
 b.box(4,22,4,mat('#ffffff',{map:tex.brick('#a9694c','#c9a88a')}),-8,11,-21,{tile:2.4});b.box(4.6,.5,4.6,cream,-8,22.2,-21);b.cone(3.4,4,'#4f6b5f',-8,24.4,-21,{ry:Math.PI/4},4);
 const face=new T.Mesh(new T.CircleGeometry(1.3,32),mat('#ffffff',{map:clockTexture(),outline:false}));face.position.set(-8,18.5,-18.95);s.add(face);
 // Halvard Hall.
 const brick2=mat('#ffffff',{map:tex.brick('#c98a62','#dfc3a3')});
 b.box(13,10.5,7,brick2,8.5,5.25,-11.5,{tile:2.4});b.box(13.25,.55,7.25,'#d7c7a3',8.5,.27,-11.5);for(const y of [3.5,7])b.box(13.2,.18,7.2,cream,8.5,y,-11.5);b.box(13.5,.4,7.5,cream,8.5,10.6,-11.5);b.box(13.2,.12,7,'#5d6b60',8.5,10.85,-11.5);
 const lit=mat('#ffffff',{map:tex.interior('#f6dca6','room'),emissive:'#ffb85a',emissiveIntensity:.12}),cafeGlass=mat('#ffffff',{map:tex.interior('#ffd08a','cafe'),emissive:'#ffb85a',emissiveIntensity:.3});
 const hw:[number,number][]=[[3.8,1.9],[6,1.9],[11,1.9],[13.2,1.9]];for(const y of [5.2,8.6])for(const x of [3.8,6,8.5,11,13.2])hw.push([x,y]);
 hw.forEach(([x,y],i)=>{b.box(1.45,1.85,.16,cream,x,y,-7.92);b.box(1.2,1.6,.08,i%5===2||i%7===3||(night&&i===9)?(night?nightLit:lit):(night?nightGlass:glass),x,y,-7.82,{cast:false});b.box(.06,1.6,.06,'#3d5249',x,y,-7.76);b.box(1.6,.1,.3,cream,x,y-.95,-7.78);});
 b.box(2.6,3.3,.3,cream,8.5,1.65,-7.9);b.box(.95,2.5,.1,'#6b4a33',8.02,1.4,-7.74);b.box(.95,2.5,.1,'#6b4a33',8.98,1.4,-7.74);b.box(1.9,.5,.06,glass,8.5,2.95,-7.7,{cast:false});for(const x of [7.9,9.1])b.sphere(.05,'#e2b44c',x+(x<8.5?.45:-.45),1.35,-7.66);
 b.box(3.4,.16,1.2,'#d7c7a3',8.5,.08,-7.35);b.box(3,.16,.8,'#d7c7a3',8.5,.24,-7.55);
 sign(s,'HALVARD HALL',3.2,.55,8.5,3.85,-7.73,{size:76});sign(s,'Residents & guests',1.2,.25,10.4,1.6,-7.73,{bg:'#efe1be',fg:'#315549',size:70});
 a.targets.push(night?{id:'closed-room',label:'Halvard Hall',pos:V(8.5,1.4,-7.7),reach:2.6}:{id:'door:room',label:'Go up to Room 2B',pos:V(8.5,1.4,-7.7),reach:2.6});
 for(let i=0;i<5;i++){b.add(new T.TorusGeometry(.32,.03,6,14,Math.PI),mat('#3c4f47'),3.6+i*.5,0,-6.9,{ry:Math.PI/2});}a.obstacles.push([4.6,-6.9,2.6,.5]);
 // Gate between buildings.
 for(let x=-.9;x<=1.9;x+=.2)b.box(.04,1.8,.04,'#2f453d',x,.9,-8);b.box(2.9,.06,.06,'#2f453d',.5,1.75,-8);b.box(2.9,.06,.06,'#2f453d',.5,.3,-8);
 // The Beanery: decorative café front on the west side, with tables outside.
 const plaster=mat('#ffffff',{map:tex.plaster('#eadcc0')});
 b.box(4,5.2,12.5,plaster,-18,2.6,-.4,{tile:2});b.box(4.3,.5,12.8,'#7e5b45',-18,5.3,-.4);
 b.box(1.8,.08,11.6,mat('#ffffff',{map:tex.stripes('#2f6e5c','#f3ead3',10)}),-15.3,3.25,-.4,{rz:-.35});
 b.box(.2,.8,12.5,'#7e5b45',-15.95,.4,-.4,{cast:false});for(const z of [-4.2,-1.4,2.8]){b.box(.1,2,2.3,cafeGlass,-15.95,1.8,z,{cast:false,ry:Math.PI/2*0});b.box(.16,2.2,.1,'#2f453d',-15.9,1.8,z-1.15);b.box(.16,2.2,.1,'#2f453d',-15.9,1.8,z+1.15);b.box(.16,.1,2.4,'#2f453d',-15.9,2.85,z);b.box(.16,.1,2.4,'#2f453d',-15.9,.8,z);b.box(.4,.25,2.2,'#7e5b45',-15.7,.92,z);for(let i=0;i<5;i++)b.sphere(.12,i%2?'#d9644a':'#f0c75e',-15.65,1.12,z-.8+i*.4,{},[6,4]);}b.box(.14,2.6,1.3,'#2f453d',-15.95,1.3,.7);b.box(.1,1.4,.8,cafeGlass,-15.88,1.65,.7,{cast:false});b.sphere(.05,'#e2b44c',-15.82,1.25,1.05);b.cyl(.04,.4,'#2f453d',-15.75,3,.7,{rz:Math.PI/2});b.sphere(.14,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.2,outline:false}),-15.55,2.85,.7);
 sign(s,'THE BEANERY',3.6,.6,-15.9,4.25,-.4,{bg:'#7e5b45',fg:'#f6e7c4',size:78,ry:Math.PI/2});
 for(const [x,z] of [[-13.2,-3],[-13.2,1.3]]){b.cyl(.48,.05,'#e9e1cf',x,.76,z,{},.48,18);b.cyl(.04,.74,'#2f453d',x,.37,z);b.cyl(.25,.04,'#2f453d',x,.02,z);for(const dz of [-.7,.7]){b.box(.42,.05,.42,'#2f6e5c',x,.45,z+dz);b.box(.42,.5,.05,'#2f6e5c',x,.72,z+dz+(dz>0?.2:-.2));for(const lx of [-.17,.17])b.box(.04,.45,.04,'#2f453d',x+lx,.22,z+dz);}a.circles.push([x,z,.6]);}
 b.cyl(.04,2.3,'#2f453d',-13.2,1.9,-3);b.cone(1.5,.6,mat('#ffffff',{map:tex.stripes('#c6683f','#f3ead3',8)}),-13.2,2.9,-3,{},16);
 b.box(.5,1,.06,'#3a3a36',-14.4,.55,4.6,{rx:.18});b.box(.5,1,.06,'#3a3a36',-14.4,.55,4.85,{rx:-.18});sign(s,'TODAY\nOat latte\nCinnamon roll',.42,.6,-14.4,.62,4.48,{bg:'#3a3a36',fg:'#f3ead3',size:110,border:false,ry:0});
 a.targets.push({id:'cafe',label:'Peek into the Beanery',pos:V(-15.6,1.5,-.4),reach:2.8});
 // Found & Favored shelf.
 b.box(2.1,1.5,.06,'#8a5f40',-10,.75,1.06);for(const dx of [-1.02,1.02])b.box(.06,1.5,.55,'#8a5f40',-10+dx,.75,1.3);for(const y of [.06,.4,.92])b.box(1.98,.05,.5,'#a77a55',-10,y,1.32);b.box(2.3,.1,.66,'#6f4b33',-10,1.52,1.3);
 b.box(.06,.62,.06,'#6f4b33',-10.85,1.86,1.08);b.box(.06,.62,.06,'#6f4b33',-9.15,1.86,1.08);sign(s,'FOUND & FAVORED',1.8,.3,-10,2.02,1.12,{bg:'#eee1c2',fg:'#315549',size:85});sign(s,'A little space for your discoveries.',1.8,.18,-10,1.77,1.12,{bg:'#eee1c2',fg:'#315549',size:58,border:false});
 a.obstacles.push([-10,1.3,2.2,.7]);a.targets.push({id:'shelf',label:'Your discovery shelf',pos:V(-10,1.1,1.6),reach:2.6});
 const shelfSlot=new T.Group();shelfSlot.position.set(-10,.95,1.38);s.add(shelfSlot);
 // Statue of Prof. Hollis and a very serious bird.
 const stone='#a9b7a6';b.box(2.4,.35,2.4,'#8e9c8d',.5,.17,-1.5);b.box(1.5,1.45,1.5,stone,.5,1.07,-1.5);b.box(1.7,.16,1.7,'#c2ccbc',.5,1.86,-1.5);
 const statue=person({skin:'',hair:'',style:'short',top:'',bottom:'',shoes:'',coat:'x',glasses:'round',stone:true});statue.root.position.set(.5,1.94,-1.6);statue.root.scale.setScalar(1.12);s.add(statue.root);
 statue.root.traverse(o=>{if((o as T.Mesh).isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const bird=duck('#93a395',true,.9,'#879887','#5f6f62');bird.position.set(.86,3.07,-1.38);bird.rotation.y=.5;s.add(bird);
 const book=new Builder(s);book.box(.3,.4,.08,'#8f9f92',.12,2.98,-1.36,{rz:.2});book.flush();
 sign(s,'PROF. HOLLIS\n& A VERY SERIOUS BIRD',1.15,.5,.5,1.25,-.745,{bg:'#496658',fg:'#eadfc3',size:75});
 sign(s,'Founder of the Make Lab · “Notice first.” · Dedicated 1971',1.15,.14,.5,.88,-.745,{bg:'#496658',fg:'#eadfc3',size:46,border:false});
 const goose=sign(s,'HOLLIS’S GOOSE\n(honk!)',.62,.42,.62,.55,-.735,{bg:'#fbf6ea',fg:'#6d4f96',size:120,border:false,font:'italic bold 120px "Comic Sans MS", "Marker Felt", cursive'});goose.rotation.z=-.07;goose.name='goose-label';
 const dean=sign(s,'& DEAN, A VERY SERIOUS DUCK · 1962\nadded by Facilities',1,.2,.5,.19,-.29,{bg:'#c9a04a',fg:'#3a2a1a',size:58,border:true});dean.name='dean-plaque';dean.visible=false;
 a.obstacles.push([.5,-1.5,2.4,2.4]);a.targets.push({id:'statue',label:'Look at the statue',pos:V(.5,1.8,-.8),reach:3.4});
 // Pigeons that clearly run the place.
 const pigeons=(night?[]:[[2.6,1.4],[3.2,2.1],[-1.8,1.9]]).map(([x,z],i)=>{const g=new T.Group(),pb=new Builder(g);pb.sphere(.13,'#8a8f95',0,.14,0,{scale:[1,.85,1.4]});pb.sphere(.05,'#5d6a73',0,.14,-.17,{scale:[1,1,1.3]});const head=new T.Group();head.position.set(0,.26,.13);g.add(head);const hb=new Builder(head);hb.sphere(.07,'#6f7a85',0,0,0);hb.cone(.025,.07,'#c9a46a',0,-.01,.08,{rx:Math.PI/2});hb.sphere(.012,mat('#c65a2e',{outline:false}),.04,.02,.04);hb.flush();pb.flush();g.position.set(x,0,z);g.rotation.y=i*2.1;s.add(g);return {g,head,phase:i*1.3};});
 // Duck bench, other benches, lamps, trees and planters.
 bench(b,6.4,1.1,0,2.4);a.obstacles.push([6.4,1,2.5,.8]);bench(b,-4,9.6,Math.PI,2.2);a.obstacles.push([-4,9.6,2.3,.8]);bench(b,-3.6,-1.4,Math.PI/2,2.2);a.obstacles.push([-3.6,-1.4,.8,2.3]);
 for(const [x,z] of [[-6,6],[7,6],[-5,-5.6],[6,-5.6]]){lampPost(b,x,z);a.circles.push([x,z,.25]);}
 tree(b,-12.3,10.2,'ginkgo');tree(b,13.2,8.4,'maple',.95);tree(b,13.4,-5.3,'green',.9);tree(b,-3,13.2,'maple',.8);tree(b,-14.6,-6.2,'green',.75);
 for(const [x,z,r] of [[-12.3,10.2,.45],[13.2,8.4,.45],[13.4,-5.3,.4],[-3,13.2,.35],[-14.6,-6.2,.35]])a.circles.push([x,z,r]);
 planter(b,3.8,6.2,1.6,['#f0c75e','#e98a4f']);planter(b,-2.6,6.2,1.6,['#c98bc2','#f0c75e']);a.obstacles.push([3.8,6.2,1.6,.6],[-2.6,6.2,1.6,.6]);
 // East edge: low wall and hedge, notice board and art club table.
 b.box(.5,.75,21,mat('#ffffff',{map:tex.brick('#b8704f','#d7b394')}),15.6,.37,3,{tile:2.4});b.box(.6,.1,21.1,cream,15.6,.78,3);
 for(let z=-7;z<=13;z+=1.25)b.blob(.75,z%2.5?'#5f7f4f':'#6c8b55',16.2,1.25,z,{},2);
 b.box(.12,2.2,.12,'#5b4532',14.6,1.1,1.6);b.box(.12,2.2,.12,'#5b4532',14.6,1.1,3.4);b.box(.12,1.3,2.1,'#b98a5c',14.6,1.55,2.5);b.box(.16,.12,2.3,'#5b4532',14.6,2.25,2.5);
 for(const [z,y,c,t] of [[1.85,1.8,'#fff3c8','CHESS CLUB\nseeks pawn.\nAnswers to “Pawn.”'],[2.6,1.85,'#d9ecf2','BIRD WALK\nSat · 8am\n— Rosa'],[3.15,1.45,'#f6d5c8','ZINE SWAP\nArt Club table'],[2.2,1.3,'#e8f0d4','Lost: one glove.\nFound: many gloves.']] as [number,number,string,string][])sign(s,t,.48,.42,14.53,y,z,{bg:c,fg:'#3d4a44',size:96,border:false,ry:-Math.PI/2});
 b.cyl(.012,.5,'#2f2f2f',14.5,1.95,3.45);b.cyl(.025,.13,'#6d4f96',14.5,1.66,3.45);
 const fixedLabel=sign(s,'PROF. HOLLIS & A VERY SERIOUS BIRD\nmost likely a mallard drake.\nLook for the curled tail!\n(Sculptors take liberties.) — Art Club',.62,.46,14.52,1.3,3.1,{bg:'#fbf6ea',fg:'#2e5f8f',size:62,border:true,ry:-Math.PI/2});
 fixedLabel.name='fixed-label';a.obstacles.push([14.6,2.5,.5,2.2]);a.targets.push({id:'board',label:'Read the notice board',pos:V(14.5,1.6,2.5),reach:2.8});
 b.box(.8,.06,1.9,'#e9e1cf',12.1,.76,3.4);for(const [dx,dz] of [[-.35,-.85],[.35,-.85],[-.35,.85],[.35,.85]])b.box(.05,.74,.05,'#2f453d',12.1+dx,.37,3.4+dz);
 ['#c6683f','#2f6e5c','#d6a83a','#8b4f7a','#3f5b8f'].forEach((c,i)=>b.box(.22,.02,.3,c,12+(i%2)*.25,.8+Math.floor(i/2)*.02,2.7+i*.32,{ry:(i-2)*.2}));
 sign(s,'ART CLUB · FREE ZINES',1.8,.32,11.68,.55,3.4,{bg:'#3f5b8f',fg:'#f6e7c4',size:86,ry:-Math.PI/2});a.obstacles.push([12.1,3.4,.9,2]);
 // Bus stop on the south edge.
 b.box(3.4,.1,1.3,'#2f453d',9,2.55,13.5);for(const x of [7.5,10.5])b.box(.08,2.5,.08,'#2f453d',x,1.27,13.95);b.box(3,1.6,.04,mat('#bcd3d1',{transparent:true,opacity:.45}),9,1.6,14);b.box(2.2,.06,.4,'#9a6b47',9,.5,13.75);
 b.cyl(.05,3.3,'#31564d',11.2,1.65,13.4);sign(s,'NIGHT BUS\nHOME · ANY TIME',1.6,.75,11.2,2.9,13.33,{bg:'#31564d',fg:'#f8e8bf',size:78});
 a.targets.push({id:'bus',label:'Wait for the Night Bus',pos:V(9,1.4,13.2),reach:2.8});
 // South railing.
 for(let x=-15.5;x<=15.5;x+=1){if(x>6.6&&x<11.4)continue;b.box(.07,.9,.07,'#2f453d',x,.45,13.75);}b.box(23,.06,.06,'#2f453d',-4.5,.88,13.75);b.box(4.2,.06,.06,'#2f453d',13.5,.88,13.75);
 // Distant hills and town haze, beyond walking range.
 for(let i=0;i<22;i++){const ang=i/22*Math.PI*2,r=70+(i*13%20),h=8+(i*29%14);if(Math.abs(Math.sin(ang))<.25&&Math.cos(ang)>0)continue;b.box(8+(i%3)*3,h,6,mat('#b9b6c6',{outline:false}),Math.sin(ang)*r,h/2-1,Math.cos(ang)*r,{ry:ang,cast:false,receive:false});}
 for(let i=0;i<7;i++){const ang=i/7*Math.PI*2+.3;b.sphere(30,mat('#a3b48d',{outline:false}),Math.sin(ang)*105,-14,Math.cos(ang)*105,{scale:[1.6,.7,1],cast:false,receive:false},[12,8]);}
 const campusSync=campusQuad(a,s,b,!!night);b.flush();
 const bus=nightBus(!!night);bus.position.set(9,0,16);s.add(bus);
 const birds=(night?[]:[0,1,2]).map(i=>{const g=new T.Group(),bb=new Builder(g);for(const side of [-1,1])bb.box(.9,.05,.25,'#3a3f4a',side*.42,0,0,{rz:side*.35,cast:false});bb.flush();g.position.set(0,22+i*1.5,0);s.add(g);return g;});
 // Falling leaves near the trees.
 const leafCount=40,leaves=new T.InstancedMesh(new T.PlaneGeometry(.14,.1),mat('#e2a43a',{side:T.DoubleSide,outline:false}),leafCount);leaves.castShadow=false;s.add(leaves);
 const trees=[[-12.3,10.2],[13.2,8.4],[-3,13.2]];const leafState=Array.from({length:leafCount},(_,i)=>({x:0,y:-1,z:0,vx:0,phase:i,rest:0,tree:trees[i%3]}));
 const colors=['#e2b93b','#e3893c','#d0672f','#f0cd56'];for(let i=0;i<leafCount;i++)leaves.setColorAt(i,new T.Color(colors[i%4]));
 const dummy=new T.Object3D();
 const respawn=(l:typeof leafState[0],y?:number)=>{l.x=l.tree[0]+(Math.random()-.5)*3;l.z=l.tree[1]+(Math.random()-.5)*3;l.y=y??3+Math.random()*1.5;l.vx=(Math.random()-.3)*.3;l.rest=0;};
 leafState.forEach(l=>respawn(l,Math.random()*4));
 // Findables.
 const finds=night?[]:[placeFindable(a,shared,'quad-rubber-duck',6.4,0,1.75,.3),placeFindable(a,shared,'brass-bus-token',10.3,0,12.4,0),placeFindable(a,shared,'ginkgo-leaf',-11.2,.08,11.2,.6),placeFindable(a,shared,'chess-pawn',-13,0,1.55,0,2.1),placeFindable(a,shared,'hollis-pin',.85,.36,-2.62,0,1.7)];
 // People.
 if(!night){const theo=addNpc(a,'theo',person(LOOKS.theo),13.15,3.3,-Math.PI/2);a.targets.push({id:'npc:theo',label:'Talk with Theo',pos:V(13.15,1.5,3.3),reach:3.2});
 const rosa=addNpc(a,'rosa',person(LOOKS.rosa),-5.2,6.7,Math.PI*.75);a.targets.push({id:'npc:rosa',label:'Talk with Rosa',pos:V(-5.2,1.5,6.7),reach:3});
 const rb=new Builder(rosa.body);rb.box(.44,.08,.3,'#5a4632',0,.9,0);rb.cyl(.035,.1,'#2a2a2a',-.045,1.24,.17,{rx:Math.PI/2});rb.cyl(.035,.1,'#2a2a2a',.045,1.24,.17,{rx:Math.PI/2});for(const a2 of [-1,1])rb.box(.06,.5,.02,'#e5c33a',a2*.1,1.08,.15);rb.flush();
 const tb=new Builder(theo.body);for(const [x,y,c] of [[.08,1.0,'#e98a4f'],[-.1,.85,'#d6a83a'],[.05,1.2,'#2f6e5c']] as [number,number,string][])tb.sphere(.022,mat(c,{outline:false}),x,y,.15,{scale:[1.4,1,.3],cast:false});tb.flush();
 const ladder=new Builder(s);for(const dx of [-.25,.25])ladder.box(.05,1.6,.06,'#c9c4b6',-6.8+dx,.8,6.6,{rx:.12});for(let y=.35;y<1.6;y+=.4)ladder.box(.55,.04,.12,'#c9c4b6',-6.8,y,6.6-y*.1);ladder.box(.5,.25,.3,'#c6683f',-5.6,.12,5.7);ladder.flush();a.obstacles.push([-6.8,6.6,.8,.5],[-5.6,5.7,.6,.4]);
 for(const n of a.npcs)blobShadow(s,n.fig.root.position.x,n.fig.root.position.z,.4);}
 // v0.11: students on the paths and the campus mallard, by day.
 const walkers=night?[]:[...addWalkers(a,[0,1,2],[[-10,-4.6],[10.6,-4.4],[2.6,-4.6],[-12,-1.2],[11.5,.2],[6.8,10.6],[-3.6,11.6],[0,8],[12,7.2],[-12,4.2]]),addMallard(a,[[.5,3.2],[-2.5,4.6],[3.5,4.6],[-7,9.6],[3,10.6],[-10,7.2],[2,-4.4]])];
 // (Rest spots are kept well away from where you arrive by door, bus or crosswalk.)
 a.walkers=walkers;
 let shelfKey='?';
 a.sync=(save)=>{let changed=campusSync(save);
  for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}
  const key=save.displayed??'';if(key!==shelfKey){shelfKey=key;disposeModel(shelfSlot);if(key){const m=findableModel(key);m.scale.setScalar(key==='quad-rubber-duck'?1:2.2);shelfSlot.add(m);}changed=true;}
  const g=!save.case.includes('sample');if(goose.visible!==g){goose.visible=g;changed=true;}
  const fl=save.case.includes('solved');if(fixedLabel.visible!==fl){fixedLabel.visible=fl;changed=true;}
  const dv=save.case2.includes('solved');if(dean.visible!==dv){dean.visible=dv;changed=true;}
  return changed;};
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);aimBeds(cam);for(const w of walkers)w.update(a,cam,dt,t,reduced,walkers);
  for(const f of finds)if(f.glint.visible){const k=.7+.3*Math.sin(t*3+f.g.position.x);f.glint.material.opacity=reduced?.7:k;f.glint.scale.setScalar(reduced?.3:.22+.12*k);}
  if(!reduced){clouds.forEach((c,i)=>{c.position.x=((c.position.x+120+dt*(.6+i*.15))%240+240)%240-120;});const loop=(t*.025)%1;birds.forEach((g,i)=>{const q=loop*Math.PI*2+i*.18;g.position.set(Math.cos(q)*55,22+i*1.5+Math.sin(t+i)*.3,Math.sin(q)*45-10);g.rotation.y=-q;g.children.forEach(m=>m.scale.y=1+Math.sin(t*9+i)*.6);});}
  if(!reduced)for(const p of pigeons){const c=(t+p.phase)%3;p.head.rotation.x=c<.6?Math.sin(c/.6*Math.PI)*.9:0;}
  if(reduced)return;
  for(let i=0;i<leafCount;i++){const l=leafState[i];if(l.y<=.02){l.y=.02;l.rest+=dt;if(l.rest>6)respawn(l);}else{l.y-=dt*.45;l.x+=Math.sin(t*1.3+l.phase)*dt*.4+l.vx*dt;l.z+=Math.cos(t*.9+l.phase)*dt*.25;}
   dummy.position.set(l.x,l.y,l.z);dummy.rotation.set(l.y>.02?t*2+l.phase:-Math.PI/2,l.phase,l.y>.02?Math.sin(t*3+l.phase):0);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);}
  leaves.instanceMatrix.needsUpdate=true;};
 a.update(0,0,new T.PerspectiveCamera(),false);
 return a;
}
function clockTexture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;x.fillStyle='#f4ecd6';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#2f453d';x.lineWidth=8;x.stroke();for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.fillStyle='#2f453d';x.fillRect(128+Math.sin(a)*100-4,128-Math.cos(a)*100-4,8,8);}x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(4.9)*60,128-Math.cos(4.9)*60);x.moveTo(128,128);x.lineTo(128+Math.sin(0)*90,128-Math.cos(0)*90);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}

export function interiorLights(s:T.Scene,sunPos:[number,number,number],sky='#fff1dc',ground='#8a7a66'){
 s.add(new T.HemisphereLight(sky,ground,1.7));const sun=new T.DirectionalLight('#ffd9a6',2.6);sun.position.set(...sunPos);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,far:40});sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;s.add(sun);
 s.background=new T.Color('#2d2a26');
}
export function windowGlow(b:Builder,x:number,y:number,z:number,w:number,h:number,ry=0){
 const view=mat('#ffffff',{map:tex.glow('#fff6dc','#f5d9a6'),basic:true});b.box(w,h,.04,view,x,y,z,{ry,cast:false,receive:false});
}
export function lightShaft(s:T.Scene,x:number,z:number,w:number,len:number,ry=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,len),new T.MeshBasicMaterial({map:tex.glow('#fff1c866','#fff1c800'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
 m.material.userData.outlineParameters={visible:false};m.position.set(x,1.2,z);m.rotation.set(-.9,ry,0);s.add(m);return m;
}

export function buildLab(shared:Shared):Area{
 const a=base('lab','wood'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-5.6,5.6,-4.1,4.1];a.spawns={quad:[0,3.4,0]};interiorLights(s,[3,10,-14]);
 const brick=mat('#ffffff',{map:tex.brick('#e6dcc6','#d2c6ab')}),floor=mat('#ffffff',{map:tex.planks('#b98e62'),outline:false});
 b.box(12.4,.1,9.4,floor,0,-.05,0,{tile:3,cast:false});
 for(const [x,z,w,d] of [[0,-4.7,12.4,.3],[0,4.7,12.4,.3],[-6.1,0,.3,9.4],[6.1,0,.3,9.4]] as Rect[])walls.box(w,4.4,d,brick,x,2.2,z,{tile:2.4,cast:false});
 walls.box(12.4,.2,9.4,mat('#ffffff',{map:tex.plaster('#efe6d2')}),0,4.4,0,{cast:false});
 for(let x=-5;x<=5;x+=2.5)b.box(.25,.3,9.2,'#6b4a33',x,4.15,0,{cast:false});
 for(const x of [-3.6,0,3.6]){windowGlow(b,x,2.3,-4.53,2.3,2.4);b.box(2.5,.12,.35,'#efe1be',x,1.05,-4.38);b.box(.08,2.4,.08,'#315b50',x,2.3,-4.5);b.box(2.3,.08,.08,'#315b50',x,2.6,-4.5);b.box(2.5,.12,.12,'#315b50',x,3.53,-4.5);lightShaft(s,x+.4,-2.6,2.2,3.6);}
 // Door back to the quad.
 b.box(1.9,3,.12,'#315b50',0,1.5,4.52);b.box(1.2,1,.06,mat('#ffffff',{map:tex.glow('#fff6dc','#f5d9a6'),basic:true}),0,2.2,4.45,{cast:false});b.sphere(.06,'#e2b44c',.6,1.2,4.42);
 sign(s,'EXIT · BACK TO THE QUAD',1.6,.22,0,3.25,4.44,{bg:'#315b50',fg:'#f5e7c3',size:64,ry:Math.PI});
 a.targets.push({id:'door:quad',label:'Back to the quad',pos:V(0,1.4,4.3),reach:2.4});
 // Chromatography bench.
 b.box(3,.08,1,'#e9e1cf',-2.8,.94,-1.4);b.box(2.9,.86,.9,'#6f8d80',-2.8,.47,-1.4);b.box(2.9,.04,.92,'#2f453d',-2.8,.9,-1.4);
 const glassMat=mat('#cfe6e6',{transparent:true,opacity:.55});
 for(const [x,h] of [[-3.9,.32],[-3.5,.24],[-1.8,.36]] as [number,number][]){b.cyl(.12,h,glassMat,x,.98+h/2,-1.5);b.cyl(.11,h*.35,'#9ac6c5',x,.98+h*.18,-1.5,{cast:false});}
 for(let i=0;i<4;i++){b.box(.08,.4,.01,'#fff8e3',-2.9+i*.18,1.22,-1.62);b.box(.08,.02,.012,['#6d4f96','#376e98','#ba851c','#af4438'][i],-2.9+i*.18,1.1,-1.615);}b.box(.85,.04,.12,'#6b4a33',-2.62,1.44,-1.62);
 b.box(.5,.03,.35,'#f3ead3',-2,1,-1.2,{ry:.3});b.box(.22,.012,.012,'#e2b44c',-1.85,1.02,-1.05,{ry:.8});
 sign(s,'EXPERIMENTS 01 · 02',1.1,.2,-2.8,1.75,-1.96,{bg:'#315b50',fg:'#f5e7c3',size:70});b.box(.04,.9,.04,'#2f453d',-3.3,1.4,-1.95);b.box(.04,.9,.04,'#2f453d',-2.3,1.4,-1.95);
 a.obstacles.push([-2.8,-1.4,3.1,1.1]);a.targets.push({id:'bench',label:'Use the experiment bench',pos:V(-2.8,1.2,-1.1),reach:2.6});
 for(const x of [-3.6,-2]){b.cyl(.2,.06,'#c6683f',x,.66,-.5,{},.2,14);for(let i=0;i<4;i++){const q=i/4*Math.PI*2+.4;b.cyl(.022,.64,'#2f453d',x+Math.cos(q)*.13,.32,-.5+Math.sin(q)*.13,{rx:Math.sin(q)*.12,rz:-Math.cos(q)*.12},.022,6);}b.add(new (T.TorusGeometry)(.15,.015,6,16),mat('#2f453d'),x,.25,-.5,{rx:Math.PI/2});}
 // Worktable with a cardboard robot in progress.
 b.box(2.8,.08,1.5,'#b07f57',2.6,.9,.6);for(const [dx,dz] of [[-1.25,-.6],[1.25,-.6],[-1.25,.6],[1.25,.6]])b.box(.08,.88,.08,'#6b4a33',2.6+dx,.44,.6+dz);
 b.box(.5,.55,.35,'#c9a46a',2.2,1.22,.5);b.box(.36,.32,.3,'#c9a46a',2.2,1.66,.5);for(const dx of [-.08,.08])b.sphere(.04,mat('#2f6e5c',{emissive:'#4fc3a1',emissiveIntensity:.8}),2.2+dx,1.7,.66);b.box(.1,.4,.1,'#c9a46a',1.88,1.25,.5,{rz:.6});b.box(.1,.4,.1,'#c9a46a',2.52,1.25,.5,{rz:-.6});
 b.box(.5,.2,.25,'#c6683f',3.2,1.04,.9);b.box(.04,.02,.35,'#9aa3a0',3.1,.95,.25,{ry:.5});b.box(.6,.01,.05,'#d6a83a',2.9,.95,1.1,{ry:-.2});
 a.obstacles.push([2.6,.6,2.9,1.6]);
 a.targets.push({id:'robot',label:'Look at the cardboard robot',pos:V(2.2,1.4,.5),reach:2.4});
 // Pegboard, chalkboard, shelves of jars, sink, printer.
 b.box(.06,1.6,3,'#c9a46a',-5.92,2,1.6);for(let i=0;i<9;i++)b.box(.04,.35+(i%3)*.12,.08,['#c6683f','#2f453d','#3f5b8f'][i%3],-5.86,1.7+(i%2)*.6,.4+i*.3);
 b.box(.08,1.6,2.6,'#2f3d36',-5.9,2.3,-2.4);sign(s,'WHAT HAPPENS IF…?\n· ice + salt\n· paper + water\n· a duck + a ramp',2.4,1.45,-5.84,2.3,-2.4,{bg:'#2f3d36',fg:'#eef0e4',size:84,border:false,ry:Math.PI/2,align:'left',font:'84px "Comic Sans MS", "Marker Felt", cursive'});
 a.targets.push({id:'chalkboard',label:'Read the chalkboard',pos:V(-5.6,2,-2.4),reach:2.6});
 for(const y of [1.2,1.8,2.4]){b.box(.45,.05,3.4,'#8a5f40',5.75,y,-1.6);for(let i=0;i<6;i++){const c=['#9ac6c5','#e9c46a','#c98bc2','#9bbf8a','#e6a07a','#c9d6e8'][(i+y*3|0)%6];b.cyl(.1,.25,mat(c,{transparent:true,opacity:.8}),5.72,y+.15,-3+i*.55);b.cyl(.105,.05,'#6b4a33',5.72,y+.3,-3+i*.55);}}
 a.obstacles.push([5.75,-1.6,.6,3.5]);
 b.box(1.6,.9,.7,'#6f8d80',4.9,.45,3.2);b.box(1.62,.05,.72,'#e9e1cf',4.9,.92,3.2);b.box(.6,.55,.5,'#2f453d',4.6,1.22,3.2);b.box(.45,.4,.06,mat('#9ad1c9',{emissive:'#5fb3a3',emissiveIntensity:.6}),4.6,1.25,2.94);a.obstacles.push([4.9,3.2,1.7,.8]);
 b.box(1.2,.9,.6,'#c9c4b6',-4.8,.45,3.6);b.box(.6,.12,.4,'#9aa3a0',-4.8,.86,3.6);b.cyl(.03,.35,'#9aa3a0',-4.8,1.1,3.4,{rx:.5});a.obstacles.push([-4.8,3.6,1.3,.7]);
 sign(s,'THE MAKE LAB · EST. 1962',3,.4,0,3.7,-4.53,{bg:'#315b50',fg:'#f5e7c3',size:80});
 for(const x of [-2.6,2.6]){b.cyl(.01,.9,'#2f2f2f',x,3.85,-1);b.cone(.3,.25,'#2f453d',x,3.3,-1,{},12);b.sphere(.1,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.5,outline:false}),x,3.18,-1,{cast:false});}
 // v0.10: Gus's paper bridge table, by the pegboard.
 b.box(1.6,.06,.8,'#b07f57',-3.6,.86,2);for(const [dx,dz] of [[-.72,-.32],[.72,-.32],[-.72,.32],[.72,.32]])b.box(.06,.84,.06,'#6b4a33',-3.6+dx,.42,2+dz);
 // v0.14: the book stacks are their own meshes, so they can move with the gap you choose.
 const books=['#3f5b8f','#b8473a'].map((c,i)=>{const m=new Paint().box(.24,.16,.3,c,0,0,0).mesh();m.position.set(i?-3.18:-4.02,.97,2);s.add(m);return m;});
 b.cyl(.06,.08,'#9aa3a0',-2.98,.93,2.25,{},.06,12);for(let i=0;i<3;i++)b.cyl(.03,.008,'#c9c4b6',-2.98,.98+i*.01,2.25,{},.03,10);b.box(.3,.004,.4,'#fbf7ee',-4.2,.9,2.2,{ry:.3});
 sign(s,'PAPER BRIDGE · TRY IT',1.1,.18,-3.6,.62,2.41,{bg:'#315b50',fg:'#f5e7c3',size:70});
 a.obstacles.push([-3.6,2,1.7,.9]);a.targets.push({id:'act:bridge',label:'Try Gus’s paper bridge',pos:V(-3.6,1.1,2),reach:2.4});
 // Section G3 (v0.14-draft): mechanic training bench (career try-out), same Make Lab.
 b.box(1.4,.8,.8,'#6b4a33',2.4,.4,3.2);b.box(.3,.2,.2,'#9aa3a0',2.4,.9,3.2);sign(s,'TRAINING BENCH\nMechanic try-out',1.2,.3,2.4,1.15,3.2,{bg:'#315b50',fg:'#f5e7c3',size:52});
 a.obstacles.push([2.4,3.2,1.6,1.0]);a.targets.push({id:'act:career-mechanic',label:'Try the mechanic training bench',pos:V(2.4,1.2,3.2),reach:2.4});
 const gus=addNpc(a,'gus',person(LOOKS.gus),-1.1,-2.5,.15);a.targets.push({id:'npc:gus',label:'Talk with Gus',pos:V(-1.1,1.5,-2.5),reach:3});
 const gb=new Builder(gus.body);gb.box(.08,.14,.02,'#3f5b8f',.11,1.2,.17);gb.cyl(.01,.12,'#c6683f',.09,1.27,.18);gb.cyl(.01,.12,'#2f453d',.13,1.27,.18);gb.flush();blobShadow(s,-1.1,-2.5,.4);
 b.flush();walls.flush();s.traverse(o=>{if((o as T.Mesh).isMesh&&o.parent===s&&!o.castShadow)o.receiveShadow=true;});
 const marble=placeFindable(a,shared,'galaxy-marble',4.25,1.11,-4.3,0,2.2);
 // v0.12: the sheet across the books shows the best bridge you have built: flat and sagging at first,
 // folded once the first or second brief is met (4 or 6 washers), folded and braced after the third (10).
 const sheets=[0,4,6,10].map((washers,k)=>{const p=new Paint();
  if(!k){p.box(.46,.006,.22,'#fbf7ee',-.23,0,0,{rz:-.04});p.box(.46,.006,.22,'#fbf7ee',.23,0,0,{rz:.04});}
  else{for(let i=0;i<6;i++)p.box(.92,.005,.054,'#fbf7ee',0,.02,-.09+i*.036,{rx:(i%2?1:-1)*.72});
   if(k===3)for(const x of [-.2,0,.2])p.cyl(.03,.2,'#efe2c2',x,-.012,0,{rx:Math.PI/2,rz:Math.PI/6},.03,3);
   for(let i=0;i<washers;i++)p.cyl(.03,.008,i%2?'#b9b4a6':'#d6d1c3',0,.044+i*.008,0,{},.03,10);}
  const m=p.mesh();m.name='bridge-sheet:'+k;m.position.set(-3.6,1.05,2);m.visible=!k;s.add(m);return m;});
 let sheet=0;
 // v0.14: while you experiment at the table it shows your bridge, live: the books move with the gap,
 // the sheet takes the shape you chose, the washers stack up, and it sags or folds as the panel's
 // model says (the sag is drawn about 3 cm per model centimetre, so it reads from where you stand).
 const live=new T.Group();live.name='bridge-live';live.position.set(-3.6,1.05,2);live.visible=false;s.add(live);
 const liveSheets=[0,1,2].map(k=>{const p=new Paint();
  if(!k)p.add(new T.BoxGeometry(.9,.004,.24,36,1,1),'#fbf7ee');
  else{for(let i=0;i<6;i++)p.add(new T.BoxGeometry(.9,.005,.054,36,1,1),'#fbf7ee',0,.02,-.09+i*.036,{rx:(i%2?1:-1)*.72});
   if(k===2)for(const x of [-.2,0,.2])p.cyl(.03,.2,'#efe2c2',x,-.012,0,{rx:Math.PI/2,rz:Math.PI/6},.03,3);}
  const m=p.mesh();m.name='bridge-live:'+k;live.add(m);return {m,base:Float32Array.from(m.geometry.attributes.position.array)};});
 const washerGeo=new T.CylinderGeometry(.035,.035,.01,14),washers=Array.from({length:MAX_WASHERS},(_,i)=>{const w=new T.Mesh(washerGeo,mat(i%2?'#b9b4a6':'#d6d1c3'));w.visible=false;live.add(w);return w;});
 let shape=-1,depth=0;
 const bend=(dt:number,reduced:boolean)=>{const b=STAGE.bench,on=!!b;
  if(live.visible!==on){live.visible=on;sheets[sheet].visible=!on;}
  const gap=b?b.span*.035:.6;books[0].position.x=-3.6-gap/2-.12;books[1].position.x=-3.6+gap/2+.12;
  if(!b)return;
  if(shape!==b.shape){liveSheets.forEach((x,i)=>x.m.visible=i===b.shape);shape=b.shape;}
  const want=b.broke?.15:Math.min(LIMIT*1.25,sag(b.shape,b.span,b.washers))*.03;
  depth=reduced?want:depth+(want-depth)*(1-Math.exp(-dt*(b.broke?14:6)));
  const {m,base}=liveSheets[b.shape],pos=m.geometry.attributes.position as T.BufferAttribute,h=gap/2;
  for(let i=0;i<pos.count;i++){const x=base[i*3],k=Math.abs(x)>=h?0:b.broke?1-Math.abs(x)/h:Math.cos(Math.PI*x/(2*h));pos.setY(i,base[i*3+1]-depth*k);}
  pos.needsUpdate=true;m.geometry.computeVertexNormals();
  const top=b.shape?.036:.007;washers.forEach((w,i)=>{w.visible=i<b.washers;if(b.broke)w.position.set(((i%3)-1)*.07,-.155,(i/3|0)%2?.05:-.05);else w.position.set(0,top-depth+.005+i*.01,0);});};
 a.sync=(sv:Save)=>{const f=sv.hands.bridge.flags,want=f.includes('brief3')?3:f.includes('brief2')?2:f.includes('brief1')?1:0;let changed=false;
  if(want!==sheet){sheets[sheet].visible=false;sheets[want].visible=!live.visible;sheet=want;changed=true;}
  const vis=!shared.owned.has('galaxy-marble');if(marble.g.visible!==vis){marble.g.visible=vis;marble.glint.visible=vis;changed=true;}return changed;};
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);bend(dt,reduced);if(marble.glint.visible){const k=.7+.3*Math.sin(t*3);marble.glint.material.opacity=reduced?.7:k;}};
 return a;
}

export const CELL=(i:number):[number,number]=>[-.9+(i%3),-.8+Math.floor(i/3)];
export function buildRoom(_shared:Shared):Area{
 const a=base('room','wood'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-2.75,2.75,-2.25,2.25];a.spawns={quad:[1.5,1.95,0]};interiorLights(s,[1,9,-12],'#fff3e2','#9a8a74');
 b.box(6.2,.1,5.2,mat('#ffffff',{map:tex.planks('#c9a27a'),outline:false}),0,-.05,0,{tile:2,cast:false});
 const wall=mat('#ffffff',{map:tex.plaster('#ece2cc')}),accent=mat('#ffffff',{map:tex.plaster('#a9bfa8')});
 walls.box(6.2,3,.2,accent,0,1.5,-2.6,{tile:2,cast:false});walls.box(6.2,3,.2,wall,0,1.5,2.6,{tile:2,cast:false});walls.box(.2,3,5.2,wall,-3.1,1.5,0,{tile:2,cast:false});walls.box(.2,3,5.2,wall,3.1,1.5,0,{tile:2,cast:false});walls.box(6.2,.15,5.2,mat('#ffffff',{map:tex.plaster('#f4eee0')}),0,3,0,{cast:false});
 for(const [x,z,w,d] of [[0,-2.48,6,.04],[0,2.48,6,.04],[-2.98,0,.04,5],[2.98,0,.04,5]] as Rect[])b.box(w,.12,d,'#f4eee0',x,.06,z,{cast:false});
 // Window with a view of the quad, curtains and sunlight.
 const view=document.createElement('canvas');view.width=256;view.height=256;{const c=view.getContext('2d')!;const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#9fbcd0');g.addColorStop(.6,'#f6dcb3');g.addColorStop(1,'#efc994');c.fillStyle=g;c.fillRect(0,0,256,256);c.fillStyle='#b8704f';c.fillRect(20,150,90,110);c.fillStyle='#c98a62';c.fillRect(140,130,110,130);c.fillStyle='#e2b93b';c.beginPath();c.arc(190,150,40,0,7);c.fill();c.fillStyle='#4f6b5f';c.beginPath();c.moveTo(40,150);c.lineTo(65,95);c.lineTo(90,150);c.fill();for(let i=0;i<6;i++){c.fillStyle='#f6e2b0';c.fillRect(30+(i%3)*25,170+Math.floor(i/3)*35,12,16);}}
 const vt=new T.CanvasTexture(view);vt.colorSpace=T.SRGBColorSpace;b.box(1.4,1.3,.04,mat('#ffffff',{map:vt,basic:true}),0,1.65,-2.49,{cast:false,receive:false});
 b.box(1.6,.08,.12,'#f4eee0',0,2.34,-2.44);b.box(1.6,.1,.25,'#f4eee0',0,.97,-2.4);b.box(.06,1.3,.05,'#f4eee0',0,1.65,-2.45);
 b.box(.4,1.7,.08,'#c6683f',-.95,1.5,-2.38);b.box(.4,1.7,.08,'#c6683f',.95,1.5,-2.38);b.cyl(.02,2.4,'#6b4a33',0,2.42,-2.36,{rz:Math.PI/2});lightShaft(s,0,-1.2,1.3,2.4);
 // Bed, desk, chair, wardrobe.
 b.box(1.1,.32,2.1,'#9a6b47',-2.4,.16,.1);b.box(1.02,.2,2,'#f3ecdc',-2.4,.42,.1);b.box(1.06,.12,1.4,'#3f5b8f',-2.4,.55,.42);b.box(.7,.14,.4,'#fbf6ea',-2.4,.6,-.65);b.box(1.1,.9,.08,'#9a6b47',-2.4,.6,-.96);a.obstacles.push([-2.4,.1,1.2,2.2]);
 a.targets.push({id:'bed',label:'Flop onto the bed',pos:V(-2.4,.7,.3),reach:2.2});
 b.box(1.5,.06,.7,'#b98e62',1.6,.75,-2.1);for(const [dx,dz] of [[-.68,-.3],[.68,-.3],[-.68,.3],[.68,.3]])b.box(.05,.74,.05,'#6b4a33',1.6+dx,.37,-2.1+dz);
 b.box(.42,.04,.42,'#2f6e5c',1.6,.46,-1.4);b.box(.42,.5,.04,'#2f6e5c',1.6,.72,-1.2);for(const [dx,dz] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])b.box(.03,.44,.03,'#2f453d',1.6+dx,.22,-1.4+dz);
 b.box(.45,.03,.32,'#3f5b8f',1.4,.8,-2.1,{ry:.15});b.box(.42,.01,.29,'#f3ead3',1.4,.82,-2.1,{ry:.15});b.cyl(.04,.12,'#e9e1cf',2.05,.84,-2.25);b.box(.15,.02,.15,'#2f453d',2.2,.79,-1.95);b.cyl(.01,.3,'#2f453d',2.2,.94,-1.95);b.cone(.09,.12,mat('#e9c46a',{emissive:'#f1c26a',emissiveIntensity:.6}),2.2,1.1,-1.95,{},10);
 a.obstacles.push([1.6,-2.1,1.6,.8],[1.6,-1.35,.55,.55]);a.targets.push({id:'planner',label:'Arrange your room',pos:V(1.4,.9,-2),reach:2.2});
 b.box(.55,2.1,1.1,'#9a6b47',2.72,1.05,-.95);b.box(.02,1.9,.01,'#6b4a33',2.44,1.05,-.95);for(const z of [-1.05,-.85])b.sphere(.03,'#e2b44c',2.43,1.1,z);a.obstacles.push([2.72,-.95,.6,1.2]);
 // Mirror shows your portrait.
 b.box(.06,1.3,.75,'#9a6b47',2.95,1.45,.7);const mirrorCanvas=document.createElement('canvas');mirrorCanvas.width=220;mirrorCanvas.height=240;const mirrorTex=new T.CanvasTexture(mirrorCanvas);mirrorTex.colorSpace=T.SRGBColorSpace;
 const mirror=new T.Mesh(new T.PlaneGeometry(.62,1.15),mat('#ffffff',{map:mirrorTex,basic:true}));mirror.position.set(2.91,1.45,.7);mirror.rotation.y=-Math.PI/2;s.add(mirror);
 a.targets.push({id:'mirror',label:'Change your look',pos:V(2.85,1.5,.7),reach:2.4});
 // Collection shelves and the print wall.
 const showcaseSync=showcase(a,s,b);
 const print=new T.Group();print.position.set(1.6,1.85,-2.46);s.add(print);{const pb=new Builder(print);pb.box(.78,.62,.04,'#2f453d',0,0,0,{cast:false});pb.flush();const pm=new T.Mesh(new T.PlaneGeometry(.66,.5),mat('#ffffff',{map:printTexture(),basic:true}));pm.position.z=.025;print.add(pm);}
 b.box(1,.06,1,'#f4eee0',0,2.92,0,{cast:false});b.cyl(.35,.06,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:.9,outline:false}),0,2.88,0,{cast:false},.35,20);
 b.box(.95,2.15,.08,'#9a6b47',1.5,1.08,2.48);b.sphere(.04,'#e2b44c',1.1,1.05,2.42);sign(s,'2B',.25,.18,1.5,1.85,2.43,{bg:'#efe1be',fg:'#315549',size:110,ry:Math.PI});
 a.targets.push({id:'door:quad',label:'Back to the quad',pos:V(1.5,1.3,2.35),reach:2.2});
 a.targets.push({id:'window',label:'Look out the window',pos:V(0,1.65,-2.4),reach:2.4});
 const cornerSync=roomCorner(a,s,b);
 b.flush();walls.flush();
 const photoCanvas=document.createElement('canvas');photoCanvas.width=640;photoCanvas.height=360;const photoTex=new T.CanvasTexture(photoCanvas);photoTex.colorSpace=T.SRGBColorSpace;
 const photo=new T.Group();photo.name='group-photo';photo.position.set(-2.97,1.95,.1);photo.rotation.y=Math.PI/2;photo.visible=false;s.add(photo);a.targets.push({id:'photo',label:'Look at the group photo',pos:V(-2.95,1.95,.1),reach:2.6,enabled:()=>photo.visible});{const pb=new Builder(photo);pb.box(1.06,.62,.04,'#3a2a1f',0,0,0,{cast:false});pb.flush();const pm=new T.Mesh(new T.PlaneGeometry(.96,.54),mat('#ffffff',{map:photoTex,basic:true}));pm.position.z=.025;photo.add(pm);}
 const decor=new T.Group();s.add(decor);let decorKey='',mirrorKey='',photoKey='';
 a.sync=(save)=>{let changed=false;
  const dk=JSON.stringify(save.room.placed);if(dk!==decorKey){decorKey=dk;disposeModel(decor);a.circles=[];for(const p of save.room.placed){const m=decorModel(p.id);const [x,z]=CELL(p.cell);m.position.set(x,0,z);m.rotation.y=p.rot*Math.PI/2;m.traverse(o=>{if((o as T.Mesh).isMesh){o.castShadow=true;o.receiveShadow=true;}});decor.add(m);if(DECOR.find(d=>d.id===p.id)?.layer!=='floor')a.circles.push([x,z,.36]);}changed=true;}
  if(showcaseSync(save))changed=true;
  if(print.visible!==save.room.printHung){print.visible=save.room.printHung;changed=true;}
  const sealed=save.case3.includes('sealed'),pk=sealed?JSON.stringify(save.avatar):'';if(pk!==photoKey){photoKey=pk;if(photo.visible!==sealed){photo.visible=sealed;changed=true;}if(sealed){const tk=++photoToken;drawSVG(photoCanvas,groupFn(save),()=>tk===photoToken).then(()=>{photoTex.needsUpdate=true;});}}
  if(cornerSync(save))changed=true;
  const mk=JSON.stringify(save.avatar);if(mk!==mirrorKey){mirrorKey=mk;drawMirror(mirrorCanvas,save).then(()=>{mirrorTex.needsUpdate=true;});}
  return changed;};
 a.update=()=>{};
 return a;
}
function printTexture(){const c=document.createElement('canvas');c.width=330;c.height=250;const x=c.getContext('2d')!;x.fillStyle='#f4ecd8';x.fillRect(0,0,330,250);x.fillStyle='#2e5f8f';x.beginPath();x.ellipse(170,150,82,50,0,0,7);x.fill();x.beginPath();x.arc(225,92,36,0,7);x.fill();x.fillStyle='#e2a43a';x.beginPath();x.moveTo(255,92);x.lineTo(292,100);x.lineTo(256,108);x.fill();x.fillStyle='#f4ecd8';x.beginPath();x.arc(234,84,6,0,7);x.fill();x.strokeStyle='#2e5f8f';x.lineWidth=8;x.beginPath();x.arc(92,128,14,Math.PI*.2,Math.PI*1.7);x.stroke();x.fillStyle='#2e5f8f';x.font='bold 20px Georgia';x.fillText('BLUE DUCK · ART CLUB',60,232);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
let portraitFn:(s:Save)=>string=()=>'';
let groupFn:(s:Save)=>string=()=>'';
export function setGroupPhoto(fn:(s:Save)=>string){groupFn=fn;}
let photoToken=0;
function drawSVG(c:HTMLCanvasElement,svg:string,token:()=>boolean){return new Promise<void>(resolve=>{if(!svg){resolve();return;}const img=new Image();img.onload=()=>{if(!token()){resolve();return;}c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);resolve();};img.onerror=()=>resolve();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});}
export function setPortrait(fn:(s:Save)=>string){portraitFn=fn;}
let mirrorToken=0;
function drawMirror(c:HTMLCanvasElement,s:Save){
 const token=++mirrorToken;return new Promise<void>(resolve=>{const img=new Image();img.onload=()=>{if(token!==mirrorToken){resolve();return;}const x=c.getContext('2d')!;const g=x.createLinearGradient(0,0,220,240);g.addColorStop(0,'#dfe9e6');g.addColorStop(1,'#b9cbc8');x.fillStyle=g;x.fillRect(0,0,220,240);x.drawImage(img,10,20,200,200);x.fillStyle='#ffffff55';x.beginPath();x.moveTo(20,0);x.lineTo(70,0);x.lineTo(0,90);x.lineTo(0,40);x.fill();resolve();};img.onerror=()=>resolve();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portraitFn(s));});
}
export { PRINT_ID, textTexture };
