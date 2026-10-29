import * as T from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
export type Target='professor'|'lab'|'duck'|'shelf'|'bus';
export const positions:Record<Target,[number,number]>={professor:[-3.7,-.5],lab:[-7.7,-4.8],duck:[6.4,1.5],shelf:[-10,1.5],bus:[9,7.8]};
export const obstacles=[[-7.7,-5.3,2.4,1.2],[3,-1.7,2.6,2.6],[-10,1,2,1],[-3.7,-.5,.65,.65],[6.4,1.1,2.6,.7]];
export function walkable(x:number,z:number){return x>-13.5&&x<13.5&&z>-7&&z<11.5&&!obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.28&&Math.abs(z-b)<d/2+.28);}
export class World {
 scene=new T.Scene();camera=new T.PerspectiveCamera(68,1,.1,100); renderer:T.WebGLRenderer;effect:OutlineEffect;
 duck=new T.Group();displayDuck=new T.Group(); interaction:Target|null=null;
 private targets=new Map<Target,T.Vector3>();private ray=new T.Raycaster();
 private frameCost=0;private frameCount=0;private quality=1;
 constructor(public canvas:HTMLCanvasElement){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
  this.effect=new OutlineEffect(this.renderer,{defaultThickness:.0023,defaultColor:[.13,.19,.17],defaultAlpha:.65});this.scene.background=new T.Color('#d8e8dc');this.scene.fog=new T.Fog('#d8e8dc',30,70);
  this.scene.add(new T.HemisphereLight('#fff6d7','#788d78',2.5));const sun=new T.DirectionalLight('#ffe6b4',3);sun.position.set(-9,16,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;sun.shadow.bias=-.001;this.scene.add(sun);
  this.ground();this.facade();this.people();this.props();this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;
  this.camera.position.set(0,1.65,9);this.resize();
  Object.entries(positions).forEach(([k,[x,z]])=>this.targets.set(k as Target,new T.Vector3(x,1.1,z)));
 }
 mat(c:string){return new T.MeshToonMaterial({color:c});}
 box(w:number,h:number,d:number,c:string,x:number,y:number,z:number,parent:T.Object3D=this.scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),this.mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 sphere(r:number,c:string,x:number,y:number,z:number,parent:T.Object3D=this.scene,s:[number,number,number]=[1,1,1]){const m=new T.Mesh(new T.SphereGeometry(r,12,8),this.mat(c));m.position.set(x,y,z);m.scale.set(...s);m.castShadow=true;parent.add(m);return m;}
 cyl(r:number,h:number,c:string,x:number,y:number,z:number,parent:T.Object3D=this.scene,top=r){const m=new T.Mesh(new T.CylinderGeometry(top,r,h,12),this.mat(c));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
 sign(text:string,w:number,h:number,x:number,y:number,z:number,bg='#244b41',fg='#fff0ce',size=60){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const ctx=c.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(14,14,c.width-28,c.height-28);ctx.fillStyle=fg;ctx.font=`${size}px Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';text.split('\n').forEach((line,i,ls)=>ctx.fillText(line,512,c.height/2+(i-(ls.length-1)/2)*size*1.35,970));const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));m.position.set(x,y,z);this.scene.add(m);return m;}
 ground(){this.box(60,.2,60,'#91a486',0,-.2,0);this.box(27,.1,20,'#d8c9ab',0,-.05,2);for(let x=-12;x<=12;x+=2){for(let z=-6;z<=10;z+=2){const tone=(x+z)%4===0?'#d4c3a2':'#e3d5bb';this.box(1.96,.02,1.96,tone,x,.012,z);}}this.box(3,.025,20,'#b4b29b',0,.028,2);this.box(27,.03,2,'#b4b29b',0,.03,3);}
 facade(){
  this.box(19,6,2,'#b57353',-2,3,-9);this.box(19.6,.3,2.6,'#efe1be',-2,.25,-8.8);this.box(19.6,.35,2.5,'#32584d',-2,6,-8.8);this.box(19.2,.2,2.3,'#e5c497',-2,5.7,-8.8);
  // Brick mortar, deliberately sparse and low geometry.
  for(let y=.75;y<5.7;y+=.55){this.box(18.8,.025,.025,'#c38a69',-2,y,-7.985);for(let x=-11+(Math.round(y*2)%2)*.7;x<7;x+=1.4)this.box(.025,.52,.025,'#c38a69',x,y+.27,-7.98);}
  for(const x of [-9,-5,1,5]){this.box(2.25,3,.2,'#eed9ae',x,2.6,-7.8);this.box(1.95,2.7,.16,'#3a6862',x,2.6,-7.65);this.box(1.7,2.4,.05,'#d4ba76',x,2.6,-7.54);this.box(.09,2.6,.08,'#284e48',x,2.6,-7.48);this.box(1.95,.09,.08,'#284e48',x,2.6,-7.48);this.box(2.5,.18,.5,'#ead7ad',x,1.1,-7.5);}
  this.box(2.8,3.7,.25,'#ecd8b1',-2,1.85,-7.7);this.box(2.4,3.4,.15,'#315b50',-2,1.7,-7.51);this.box(1.8,1.65,.08,'#a9c6ad',-2,2.25,-7.39);this.box(.08,1.65,.1,'#24463f',-2,2.25,-7.32);this.sphere(.07,'#e2b44c',-1.2,1.2,-7.3);
  this.sign('THE MAKE LAB',7,.8,-2,4.85,-7.68);this.sign('Curiosity welcome.\nPerfect answers optional.',2.1,.75,-2,.9,-7.3,'#315b50','#f5e7c3',70);
  // Low neighboring silhouettes; no additional enterable interiors.
  this.box(6,9,4,'#ceab83',12,4.5,-12);this.box(6.6,.35,4.4,'#536b5b',12,9,-12);this.sign('HALVARD',3,.7,12,7,-9.96);
  for(let y=3;y<8;y+=2)this.box(1.5,1.2,.08,'#63867c',12,y,-9.95);
 }
 makeDuck(parent:T.Object3D,x:number,y:number,z:number,scale=1,color='#edbc36'){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);this.sphere(.22,color,0,.18,0,g,[1.2,.85,1.45]);this.sphere(.17,color,0,.39,.15,g);this.box(.22,.07,.18,'#b96829',0,.35,.32,g);for(const a of [-.12,.12])this.sphere(.025,'#253e37',a,.43,.25,g);this.sphere(.1,color,0,.23,-.28,g,[1,1.1,1.5]);parent.add(g);return g;}
 person(x:number,z:number,statue=false){const g=new T.Group();g.position.set(x,0,z);const skin=statue?'#84988a':'#bf886b',coat=statue?'#84988a':'#ece5ce',hair=statue?'#84988a':'#d9d8c6';
  this.box(.45,.65,.28,coat,0,1.03,0,g);this.box(.33,.47,.2,statue?'#84988a':'#c48f3c',0,1.08,.16,g);this.sphere(.22,skin,0,1.58,0,g,[.85,1.1,.9]);this.sphere(.225,hair,0,1.72,-.03,g,[1,.65,1]);this.sphere(.095,hair,.18,1.69,-.1,g);
  for(const a of [-1,1]){this.box(.16,.65,.2,statue?'#84988a':'#3d625b',a*.13,.4,0,g);this.box(.2,.12,.34,statue?'#84988a':'#293d37',a*.13,.1,.08,g);const arm=this.box(.14,.57,.17,coat,a*.31,1.03,0,g);arm.rotation.z=a*.15;this.sphere(.08,skin,a*.36,.73,0,g);if(!statue){this.box(.14,.09,.035,'#24463f',a*.1,1.61,.19,g);this.sphere(.022,'#f6f0da',a*.1,1.61,.215,g);}}
  if(!statue){this.box(.08,.025,.04,'#24463f',0,1.61,.2,g);this.box(.09,.025,.02,'#754e3e',0,1.48,.2,g);this.box(.2,.28,.05,'#9b563b',-.34,.77,.12,g);}
  this.scene.add(g);return g;
 }
 people(){this.person(-3.7,-.5);this.sign('GUS ALBRIGHT',1.4,.23,-3.7,2.12,-.5,'#f4e6c7','#284d43',90);
  this.box(2.3,.35,2.3,'#889b8c',3,.2,-1.7);this.box(1.45,1.4,1.4,'#adbaa6',3,1,-1.7);const p=this.person(3,-1.7,true);p.position.y=1.7;p.scale.setScalar(1.12);this.makeDuck(this.scene,3.6,1.7,-1.25,.85,'#84988a');this.sign('PROF. HOLLIS\n& A VERY SERIOUS BIRD',1.15,.5,3,1.1,-.985,'#496658','#eadfc3',75);
 }
 tree(x:number,z:number,s=1){this.cyl(.16,2.6,'#756049',x,1.2,z);this.sphere(1.2,'#668467',x,3*s,z,this.scene,[1,1.2,1]);this.sphere(.85,'#83965e',x-.65,2.6*s,z+.25);this.sphere(.9,'#9da66c',x+.5,3.5*s,z);this.cyl(.8,.5,'#b17752',x,.25,z,this.scene,.93);}
 props(){
  for(const [x,z] of [[-12,6],[12,1],[9,-6],[-12,-5]])this.tree(x,z);
  // Bench, collectible, lab table, collection shelf.
  for(const [x,z,w] of [[6.4,1.1,2.6],[-7.7,-5.3,2.4],[-10,1,2]]){this.box(w,.15,.75,'#926849',x,.85,z);for(const a of [-1,1])this.box(.13,.8,.6,'#344e43',x+a*(w/2-.2),.4,z);}
  this.box(2.6,.4,.12,'#a27952',6.4,1.25,.83);this.makeDuck(this.duck,6.4,.13,1.5,.8);this.scene.add(this.duck);this.makeDuck(this.displayDuck,-10,.95,1,.8);this.scene.add(this.displayDuck);
  this.sign('FOUND & FAVORED',1.8,.3,-10,1.65,1.02,'#eee1c2','#315549',85);this.sign('A little space for your discoveries.',1.8,.2,-10,1.34,1.03,'#eee1c2','#315549',58);
  this.box(.45,.7,.1,'#f8efd5',-7.7,1.25,-5.4);this.box(.7,.08,.35,'#46766a',-8.3,.98,-5.2);this.cyl(.18,.35,'#91b8ad',-7.1,1.1,-5.2);this.sign('TRY SOMETHING',2,.35,-7.7,1.85,-5.3,'#eee0c1','#315549',78);
  this.cyl(.055,3.4,'#31564d',9,1.7,7.8);this.sign('NIGHT BUS\nHOME · ANY TIME',2,.9,9,2.7,7.83,'#31564d','#f8e8bf',75);
  for(const x of [-6,7]){this.cyl(.055,3.7,'#38534b',x,1.85,6);this.box(.42,.58,.42,'#edc96c',x,3.6,6);this.box(.55,.08,.55,'#38534b',x,3.93,6);}
  // A modest poster and planted borders.
  this.sign('CHESS CLUB\nWe are losing.\nCome help.',1.2,1.4,-11.55,2,-7.5,'#e9c967','#3f5445',90);
  for(let i=0;i<6;i++){this.cyl(.23,.4,'#b67a55',-5+i*.75,.2,-6.9);this.sphere(.32,i%2?'#8e9c63':'#648b6a',-5+i*.75,.65,-6.9,this.scene,[.8,1.3,.8]);}
 }
 resize(){const w=innerWidth,h=innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.effect.setSize(w,h);}
 adjustQuality(seconds:number){this.frameCost+=seconds;this.frameCount++;if(this.frameCount<180)return;const budget=matchMedia('(pointer:coarse)').matches?.032:.022;if(this.frameCost/this.frameCount>budget&&this.quality>.7){this.quality=Math.max(.7,this.quality-.15);this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*this.quality);this.resize();}this.frameCost=0;this.frameCount=0;}
 sync(owned:boolean,displayed:boolean){if(this.duck.visible!==!owned||this.displayDuck.visible!==displayed)this.renderer.shadowMap.needsUpdate=true;this.duck.visible=!owned;this.displayDuck.visible=displayed;}
 pick(){const origin=this.camera.position;const forward=this.camera.getWorldDirection(new T.Vector3());let closest=99;this.interaction=null;for(const [id,p] of this.targets){if(id==='duck'&&!this.duck.visible)continue;const delta=p.clone().sub(origin);const dist=delta.length();if(dist<3.4&&dist<closest&&forward.dot(delta.normalize())>.55){this.interaction=id;closest=dist;}}return this.interaction;}
 render(){this.effect.render(this.scene,this.camera);}
}
