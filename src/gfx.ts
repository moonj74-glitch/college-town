import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Three-step cel shading shared by every lit surface.
export const gradient=(()=>{const t=new T.DataTexture(new Uint8Array([88,150,205,255]),4,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;})();
const materials=new Map<string,T.Material>();
export interface MatOptions {map?:T.Texture;outline?:boolean;emissive?:string;emissiveIntensity?:number;transparent?:boolean;opacity?:number;side?:T.Side;basic?:boolean;fog?:boolean}
export function mat(color:string,o:MatOptions={}):T.Material{
 const key=[color,o.map?.uuid,o.outline,o.emissive,o.emissiveIntensity,o.transparent,o.opacity,o.side,o.basic,o.fog].join('|');
 let m=materials.get(key);if(m)return m;
 m=o.basic?new T.MeshBasicMaterial({color,map:o.map??null,transparent:o.transparent??false,opacity:o.opacity??1,side:o.side??T.FrontSide,fog:o.fog??true}):new T.MeshToonMaterial({color,map:o.map??null,gradientMap:gradient,emissive:o.emissive??'#000000',emissiveIntensity:o.emissiveIntensity??1,transparent:o.transparent??false,opacity:o.opacity??1,side:o.side??T.FrontSide,fog:o.fog??true});
 if(o.outline===false||o.basic)m.userData.outlineParameters={visible:false};
 materials.set(key,m);return m;
}

// Canvas-painted textures. A seeded random keeps every visit identical.
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
function canvas(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void,repeat=true){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d')!);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
const shade=(hex:string,f:number)=>{const c=new T.Color(hex);c.offsetHSL(0,0,f);return '#'+c.getHexString();};
export const tex={
 brick:(base:string,mortar:string)=>canvas(256,256,c=>{c.fillStyle=mortar;c.fillRect(0,0,256,256);const rows=8,bw=64,bh=256/rows;for(let r=0;r<rows;r++)for(let i=-1;i<5;i++){const x=i*bw+(r%2?bw/2:0);c.fillStyle=shade(base,(rnd()-.5)*.09);c.fillRect(x+2,r*bh+2,bw-4,bh-4);c.fillStyle='#ffffff14';c.fillRect(x+2,r*bh+2,bw-4,3);}}),
 paving:(base:string,line:string)=>canvas(256,256,c=>{c.fillStyle=line;c.fillRect(0,0,256,256);for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.fillStyle=shade(base,(rnd()-.5)*.06);c.fillRect(x*128+3,y*128+3,122,122);for(let i=0;i<40;i++){c.fillStyle=rnd()>.5?'#ffffff10':'#0000000c';c.fillRect(x*128+3+rnd()*118,y*128+3+rnd()*118,2+rnd()*5,2+rnd()*5);}}}),
 grass:(base:string)=>canvas(256,256,c=>{c.fillStyle=base;c.fillRect(0,0,256,256);for(let i=0;i<1400;i++){c.fillStyle=shade(base,(rnd()-.45)*.14);c.fillRect(rnd()*256,rnd()*256,2,3+rnd()*4);}}),
 planks:(base:string)=>canvas(256,256,c=>{for(let r=0;r<8;r++){const off=rnd()*256;c.fillStyle=shade(base,(rnd()-.5)*.08);c.fillRect(0,r*32,256,32);c.fillStyle='#00000026';c.fillRect(0,r*32,256,2);c.fillRect(off,r*32,2,32);for(let i=0;i<5;i++){c.fillStyle='#0000000d';c.fillRect(0,r*32+5+rnd()*22,256,1);}}}),
 plaster:(base:string)=>canvas(128,128,c=>{c.fillStyle=base;c.fillRect(0,0,128,128);for(let i=0;i<300;i++){c.fillStyle=rnd()>.5?'#ffffff0c':'#00000008';c.fillRect(rnd()*128,rnd()*128,3,3);}}),
 asphalt:()=>canvas(128,128,c=>{c.fillStyle='#6c6a66';c.fillRect(0,0,128,128);for(let i=0;i<500;i++){c.fillStyle=rnd()>.5?'#ffffff12':'#00000012';c.fillRect(rnd()*128,rnd()*128,2,2);}}),
 stripes:(a:string,b:string,n=6)=>canvas(128,128,c=>{for(let i=0;i<n;i++){c.fillStyle=i%2?a:b;c.fillRect(i*128/n,0,128/n+1,128);}}),
 glass:()=>canvas(64,128,c=>{const g=c.createLinearGradient(0,0,64,128);g.addColorStop(0,'#cfe6e8');g.addColorStop(.45,'#7fa7aa');g.addColorStop(.5,'#a9c8c6');g.addColorStop(1,'#4f6f6f');c.fillStyle=g;c.fillRect(0,0,64,128);c.fillStyle='#ffffff40';c.beginPath();c.moveTo(8,0);c.lineTo(22,0);c.lineTo(2,40);c.lineTo(2,20);c.fill();},false),
 glow:(inner:string,outer:string)=>canvas(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,inner);g.addColorStop(1,outer);c.fillStyle=g;c.fillRect(0,0,128,128);},false),
 cloud:()=>canvas(256,128,c=>{for(let i=0;i<14;i++){const x=40+rnd()*176,y=50+rnd()*40,r=18+rnd()*30;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff8eecc');g.addColorStop(1,'#fff8ee00');c.fillStyle=g;c.fillRect(0,0,256,128);}},false),
 interior:(glow:string,kind:'cafe'|'room')=>canvas(128,128,c=>{const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,glow);g.addColorStop(1,shade(glow,-.18));c.fillStyle=g;c.fillRect(0,0,128,128);c.fillStyle='#00000022';if(kind==='cafe'){c.fillRect(0,70,128,6);for(let i=0;i<6;i++){c.fillStyle=['#c6683f','#2f6e5c','#e9e1cf'][i%3]+'cc';c.fillRect(10+i*19,58,9,12);}c.fillStyle='#fff6dccc';for(const x of [30,90]){c.beginPath();c.arc(x,22,9,0,7);c.fill();}c.fillStyle='#5a3a2a55';c.fillRect(0,100,128,28);}else{c.fillStyle='#ffffff30';c.fillRect(0,0,28,128);c.fillRect(100,0,28,128);c.fillStyle='#00000018';c.fillRect(40,80,50,48);}},false),
 ashlar:(base:string,line:string)=>canvas(256,256,c=>{c.fillStyle=line;c.fillRect(0,0,256,256);for(let r=0;r<4;r++)for(let i=-1;i<3;i++){const x=i*128+(r%2?64:0);c.fillStyle=shade(base,(rnd()-.5)*.06);c.fillRect(x+2,r*64+2,124,60);for(let k=0;k<30;k++){c.fillStyle=rnd()>.5?'#ffffff0c':'#0000000a';c.fillRect(x+4+rnd()*118,r*64+4+rnd()*54,3,3);}}}),
 spines:()=>canvas(256,256,c=>{c.fillStyle='#3a2a1f';c.fillRect(0,0,256,256);const cs=['#7a2f2f','#2f4a66','#2f6e5c','#8a6a2f','#5a3a6a','#a4553a','#3f5b8f','#6b4a33','#c9a46a','#2a3a30'];for(let r=0;r<4;r++){let x=2;while(x<254){const w=6+rnd()*9,h=44+rnd()*16;c.fillStyle=cs[Math.floor(rnd()*cs.length)];c.fillRect(x,r*64+62-h,w,h);c.fillStyle='#e9c46a55';c.fillRect(x+1,r*64+62-h+6,w-2,2);c.fillRect(x+1,r*64+58,w-2,2);x+=w+1;}c.fillStyle='#5a4030';c.fillRect(0,r*64+62,256,2);}}),
 nightWindow:()=>canvas(64,128,c=>{const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#1b2a52');g.addColorStop(1,'#46557f');c.fillStyle=g;c.fillRect(0,0,64,128);for(let i=0;i<14;i++){c.fillStyle='#ffffffcc';c.fillRect(rnd()*64,rnd()*80,1.5,1.5);}},false),
 ring:(base:string)=>canvas(128,128,c=>{c.fillStyle=base;c.fillRect(0,0,128,128);c.strokeStyle='#00000030';c.lineWidth=7;c.beginPath();c.arc(64,64,40,0,7);c.stroke();c.strokeStyle='#ffffff18';c.lineWidth=2;c.beginPath();c.arc(64,64,46,0,7);c.stroke();c.strokeStyle='#00000040';c.lineWidth=3;c.strokeRect(2,2,124,124);},false),
 water:()=>canvas(128,128,c=>{c.fillStyle='#4f7f96';c.fillRect(0,0,128,128);for(let i=0;i<40;i++){c.strokeStyle=rnd()>.5?'#a9d2e244':'#2a4f6244';c.lineWidth=1.5;c.beginPath();const x=rnd()*128,y=rnd()*128;c.arc(x,y,4+rnd()*12,0,Math.PI);c.stroke();}}),
 dial:()=>canvas(128,128,c=>{c.fillStyle='#b08a4a';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#6b4f24';c.lineWidth=2;c.beginPath();c.arc(64,64,52,0,7);c.stroke();for(let i=0;i<12;i++){const a=Math.PI+i/11*Math.PI;c.beginPath();c.moveTo(64+Math.cos(a)*40,64+Math.sin(a)*40);c.lineTo(64+Math.cos(a)*52,64+Math.sin(a)*52);c.stroke();}},false),
 marble:()=>canvas(128,128,c=>{const g=c.createLinearGradient(0,0,128,128);g.addColorStop(0,'#22305f');g.addColorStop(.5,'#5b3f8f');g.addColorStop(1,'#1d5f7a');c.fillStyle=g;c.fillRect(0,0,128,128);for(let i=0;i<90;i++){c.fillStyle=rnd()>.3?'#ffffffcc':'#ffd27acc';c.fillRect(rnd()*128,rnd()*128,1.5,1.5);}c.strokeStyle='#f0c6ff66';c.lineWidth=5;c.beginPath();c.arc(64,64,30,0,4.5);c.stroke();}),
};

// Text panels: signs, posters and labels.
export function textTexture(text:string,w:number,h:number,o:{bg?:string;fg?:string;size?:number;font?:string;border?:boolean;align?:CanvasTextAlign}={}){
 const bg=o.bg??'#244b41',fg=o.fg??'#fff0ce',size=o.size??60;
 return canvas(1024,Math.round(1024*h/w),c=>{const H=c.canvas.height;if(bg!=='transparent'){c.fillStyle=bg;c.fillRect(0,0,1024,H);}if(o.border!==false){c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(14,14,1024-28,H-28);}c.fillStyle=fg;c.font=o.font??`${size}px Georgia, serif`;c.textAlign=o.align??'center';c.textBaseline='middle';const x=o.align==='left'?60:512;text.split('\n').forEach((line,i,ls)=>c.fillText(line,x,H/2+(i-(ls.length-1)/2)*size*1.3,960));},false);
}

// Boxes whose UVs follow world size, so a texture keeps one density on every wall.
export function boxGeo(w:number,h:number,d:number,tile=0){
 const g=new T.BoxGeometry(w,h,d);if(!tile)return g;
 const uv=g.attributes.uv as T.BufferAttribute,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/tile,uv.getY(i)*dims[f][1]/tile);}
 return g;
}
export interface Opts {rx?:number;ry?:number;rz?:number;scale?:[number,number,number];cast?:boolean;receive?:boolean;tile?:number}
// Collects static parts per material and merges them into one mesh each, cutting draw calls.
export class Builder {
 private batches=new Map<string,{m:T.Material;geos:T.BufferGeometry[];cast:boolean;receive:boolean}>();
 constructor(public root:T.Object3D){}
 add(geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,o:Opts={}){
  const q=new T.Quaternion().setFromEuler(new T.Euler(o.rx??0,o.ry??0,o.rz??0));
  geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(...(o.scale??[1,1,1]))));
  const cast=o.cast??true,receive=o.receive??true,key=m.uuid+cast+receive;
  const b=this.batches.get(key)??{m,geos:[],cast,receive};b.geos.push(geo);this.batches.set(key,b);return geo;
 }
 box(w:number,h:number,d:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={}){return this.add(boxGeo(w,h,d,o.tile),typeof c==='string'?mat(c):c,x,y,z,o);}
 sphere(r:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={},detail=[12,8]){return this.add(new T.SphereGeometry(r,detail[0],detail[1]),typeof c==='string'?mat(c):c,x,y,z,o);}
 blob(r:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={},detail=1){return this.add(new T.IcosahedronGeometry(r,detail),typeof c==='string'?mat(c):c,x,y,z,o);}
 cyl(r:number,h:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={},top=r,seg=12){return this.add(new T.CylinderGeometry(top,r,h,seg),typeof c==='string'?mat(c):c,x,y,z,o);}
 cone(r:number,h:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={},seg=10){return this.add(new T.ConeGeometry(r,h,seg),typeof c==='string'?mat(c):c,x,y,z,o);}
 capsule(r:number,h:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={},seg=[4,10]){return this.add(new T.CapsuleGeometry(r,h,seg[0],seg[1]),typeof c==='string'?mat(c):c,x,y,z,o);}
 lathe(pts:[number,number][],c:string|T.Material,x:number,y:number,z:number,o:Opts={},seg=20){return this.add(new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),seg),typeof c==='string'?mat(c):c,x,y,z,o);}
 plane(w:number,h:number,c:string|T.Material,x:number,y:number,z:number,o:Opts={}){return this.add(new T.PlaneGeometry(w,h),typeof c==='string'?mat(c):c,x,y,z,{cast:false,...o});}
 flush(){
  for(const b of this.batches.values()){
   const indexed=b.geos.filter(g=>g.index),plain=b.geos.filter(g=>!g.index);
   for(const set of [indexed,plain]){if(!set.length)continue;
    const merged=set.length===1?set[0]:mergeGeometries(set.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g;}));
    const parts=merged?[merged]:set;
    for(const g of parts){const mesh=new T.Mesh(g,b.m);mesh.castShadow=b.cast;mesh.receiveShadow=b.receive;this.root.add(mesh);}
   }
  }
  this.batches.clear();return this.root;
 }
}
// A flat sign or label that never casts an outline.
export function sign(parent:T.Object3D,text:string,w:number,h:number,x:number,y:number,z:number,o:Parameters<typeof textTexture>[3]&{ry?:number;lit?:boolean}={}){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat('#ffffff',{map:textTexture(text,w,h,o),outline:false,basic:o.lit===false}));
 m.position.set(x,y,z);m.rotation.y=o.ry??0;m.receiveShadow=true;parent.add(m);return m;
}
// Sky dome with a golden-hour gradient; no fog, no outline.
export function skyDome(scene:T.Scene,top:string,mid:string,horizon:string,ground:string){
 const g=new T.SphereGeometry(140,24,16),pos=g.attributes.position,col=new Float32Array(pos.count*3);const ct=new T.Color(top),cm=new T.Color(mid),ch=new T.Color(horizon),cg=new T.Color(ground),c=new T.Color();
 for(let i=0;i<pos.count;i++){const y=pos.getY(i)/140;if(y>.25)c.lerpColors(cm,ct,Math.min(1,(y-.25)/.6));else if(y>0)c.lerpColors(ch,cm,y/.25);else c.lerpColors(ch,cg,Math.min(1,-y*6));col.set([c.r,c.g,c.b],i*3);}
 g.setAttribute('color',new T.BufferAttribute(col,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));m.material.userData.outlineParameters={visible:false};m.renderOrder=10;m.frustumCulled=false;scene.add(m);return m;
}
export function sprite(texture:T.Texture,x:number,y:number,z:number,sx:number,sy:number,o:{fog?:boolean;opacity?:number;depthWrite?:boolean}={}){
 const s=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,fog:o.fog??false,opacity:o.opacity??1,depthWrite:o.depthWrite??false}));s.position.set(x,y,z);s.scale.set(sx,sy,1);return s;
}

// Painted parts (v0.11): every piece carries its colour in its vertices and shares one toon material,
// so a whole limb, head or body is a single mesh. That lets figures have joints (one mesh per
// moving part) while drawing fewer meshes than one-material-per-colour did.
const paintMats=new Map<string,T.Material>();
function paintMat(outline:boolean){const k=String(outline);let m=paintMats.get(k);if(!m){m=new T.MeshToonMaterial({vertexColors:true,gradientMap:gradient});if(!outline)m.userData.outlineParameters={visible:false};paintMats.set(k,m);}return m;}
export class Paint {
 private geos:T.BufferGeometry[]=[];
 add(geo:T.BufferGeometry,color:string,x=0,y=0,z=0,o:Opts={}){
  const g=geo.index?geo.toNonIndexed():geo;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx??0,o.ry??0,o.rz??0)),new T.Vector3(...(o.scale??[1,1,1]))));
  const c=new T.Color(color),n=g.attributes.position.count,col=new Float32Array(n*3);for(let i=0;i<n;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  g.setAttribute('color',new T.BufferAttribute(col,3));this.geos.push(g);return this;}
 sphere(r:number,c:string,x:number,y:number,z:number,o:Opts={},detail=[12,9]){return this.add(new T.SphereGeometry(r,detail[0],detail[1]),c,x,y,z,o);}
 capsule(r:number,h:number,c:string,x:number,y:number,z:number,o:Opts={},seg=[4,12]){return this.add(new T.CapsuleGeometry(r,h,seg[0],seg[1]),c,x,y,z,o);}
 cyl(r:number,h:number,c:string,x:number,y:number,z:number,o:Opts={},top=r,seg=12){return this.add(new T.CylinderGeometry(top,r,h,seg),c,x,y,z,o);}
 box(w:number,h:number,d:number,c:string,x:number,y:number,z:number,o:Opts={}){return this.add(new T.BoxGeometry(w,h,d),c,x,y,z,o);}
 lathe(pts:[number,number][],c:string,x:number,y:number,z:number,o:Opts={},seg=18){return this.add(new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),seg),c,x,y,z,o);}
 torus(r:number,tube:number,c:string,x:number,y:number,z:number,o:Opts={},arc=Math.PI*2,seg=[6,16]){return this.add(new T.TorusGeometry(r,tube,seg[0],seg[1],arc),c,x,y,z,o);}
 get empty(){return !this.geos.length;}
 // One mesh for everything added so far. Moving parts don't cast into the baked shadow map.
 mesh(outline=true,cast=false){const g=this.geos.length===1?this.geos[0]:mergeGeometries(this.geos)!;this.geos=[];const m=new T.Mesh(g,paintMat(outline));m.castShadow=cast;m.receiveShadow=false;return m;}
}
