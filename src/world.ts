import * as T from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { buildQuad, buildLab, buildRoom, type Area, type Target, type Shared } from './areas';
import type { AreaId } from './content';
import type { Save } from './state';
export type { Target };
export class World {
 camera=new T.PerspectiveCamera(68,1,.1,320);renderer:T.WebGLRenderer;effect:OutlineEffect;
 shared:Shared={owned:new Set(),flags:new Set()};areas:Record<AreaId,Area>;area:Area;interaction:Target|null=null;
 private frameCost=0;private frameCount=0;quality=1;
 constructor(public canvas:HTMLCanvasElement){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;this.renderer.shadowMap.autoUpdate=false;
  this.effect=new OutlineEffect(this.renderer,{defaultThickness:.0028,defaultColor:[.16,.2,.18],defaultAlpha:.7});
  this.areas={quad:buildQuad(this.shared),lab:buildLab(this.shared),room:buildRoom(this.shared)};this.area=this.areas.quad;
  this.camera.position.set(0,1.65,11);this.camera.rotation.order='YXZ';this.resize();this.renderer.shadowMap.needsUpdate=true;
 }
 enter(id:AreaId){if(this.area.id!==id){this.area=this.areas[id];this.renderer.shadowMap.needsUpdate=true;}}
 walkable(x:number,z:number){const a=this.area,[x0,x1,z0,z1]=a.bounds;return x>x0&&x<x1&&z>z0&&z<z1&&!a.obstacles.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+.28&&Math.abs(z-cz)<d/2+.28)&&!a.circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+.28);}
 // Interaction favors what you are looking at most directly, then what is closest.
 pick(){const origin=this.camera.position,forward=this.camera.getWorldDirection(new T.Vector3());let best=-1;this.interaction=null;
  for(const t of this.area.targets){if(t.enabled&&!t.enabled())continue;const delta=t.pos.clone().sub(origin);const flat=Math.hypot(delta.x,delta.z);if(flat>t.reach)continue;const dot=forward.dot(delta.normalize());if(dot<(t.small?.62:.75))continue;const score=dot-flat*.04;if(score>best){best=score;this.interaction=t;}}
  return this.interaction;}
 sync(s:Save){this.shared.owned=new Set(s.items);this.shared.flags=new Set(s.case);let changed=false;for(const a of Object.values(this.areas))changed=a.sync(s)||changed;if(changed)this.renderer.shadowMap.needsUpdate=true;}
 update(dt:number,t:number,reduced:boolean){this.area.update(dt,t,this.camera,reduced);}
 resize(){const w=innerWidth,h=innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.effect.setSize(w,h);}
 adjustQuality(seconds:number){this.frameCost+=seconds;this.frameCount++;if(this.frameCount<120)return;const budget=matchMedia('(pointer:coarse)').matches?.032:.022;if(this.frameCost/this.frameCount>budget&&this.quality>.55){this.quality=Math.max(.55,this.quality-.15);this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*this.quality);this.resize();if(this.quality<=.7)this.simpleShadows();}this.frameCost=0;this.frameCount=0;}
 // Struggling devices trade soft shadow edges (five filtered samples per pixel) for one sample.
 simpleShadows(){if(this.renderer.shadowMap.type===T.BasicShadowMap)return;this.renderer.shadowMap.type=T.BasicShadowMap;for(const a of Object.values(this.areas))a.scene.traverse(o=>{const m=(o as T.Mesh).material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true);});this.renderer.shadowMap.needsUpdate=true;}
 render(){this.effect.render(this.area.scene,this.camera);}
}
