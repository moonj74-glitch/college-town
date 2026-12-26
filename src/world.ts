import * as T from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { buildQuad, buildLab, buildRoom, type Area, type Target, type Shared } from './areas';
import { buildHill, buildLibrary } from './areas2';
import { buildParty } from './areas3';
import { buildCommons, buildApartment } from './areas4';
import { buildStreet, buildDepot } from './areas5';
import type { AreaId } from './content';
import type { Save } from './state';
import { orderModel, trayModel, movingBoxModel, displayModel, findableModel, disposeModel } from './models';
import { mat } from './gfx';
import { STAGE } from './life';
import { ORDER_IDS, ORDER_SLOT } from './content';
export type { Target };
export class World {
 camera=new T.PerspectiveCamera(68,1,.1,320);renderer:T.WebGLRenderer;effect:OutlineEffect;
 shared:Shared={owned:new Set(),flags:new Set()};areas:Partial<Record<AreaId,Area>>;area:Area;private last?:Save;
 // Level 2 areas are built the first time someone travels there, keeping startup quick.
 private builders:Record<AreaId,()=>Area>={quad:()=>buildQuad(this.shared),lab:()=>buildLab(this.shared),room:()=>buildRoom(this.shared),hill:()=>buildHill(this.shared),library:()=>buildLibrary(this.shared),party:()=>buildParty(this.shared),commons:()=>buildCommons(this.shared),apartment:()=>buildApartment(this.shared),street:()=>buildStreet(this.shared),depot:()=>buildDepot(this.shared)};interaction:Target|null=null;
 onBurst?:()=>void;private ray=new T.Raycaster();private tray=new T.Group();private trayItems=new Map<string,T.Object3D>();carrying=false;boxing=false;private box=new T.Group();beacon=new T.Group();private beaconAt:{x:number;y:number;z:number}|null=null;private frameCost=0;private frameCount=0;quality=1;
 constructor(public canvas:HTMLCanvasElement){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;this.renderer.shadowMap.autoUpdate=false;
  this.effect=new OutlineEffect(this.renderer,{defaultThickness:.0028,defaultColor:[.16,.2,.18],defaultAlpha:.7});
  this.areas={};for(const id of ['quad','lab','room'] as AreaId[])this.get(id);this.area=this.get('quad');
  // The tray you carry on Dev's round rides with the camera, low in the view. It can't be picked or block picking.
  this.tray.add(trayModel());for(const id of ORDER_IDS){const m=orderModel(id);m.position.set(ORDER_SLOT[id]*.14,.008,0);m.visible=false;this.tray.add(m);this.trayItems.set(id,m);}
  this.tray.rotation.x=.42;this.tray.visible=false;this.tray.traverse(o=>{(o as T.Mesh).raycast=()=>{};});this.camera.add(this.tray);this.box.add(movingBoxModel());this.box.rotation.x=.12;this.box.visible=false;this.box.traverse(o=>{(o as T.Mesh).raycast=()=>{};});this.camera.add(this.box);this.shown.visible=false;this.camera.add(this.shown);this.area.scene.add(this.camera);
  // v0.13 "Show me the way": a gold arrow over the next door or the thing itself, and a ring on the ground below it.
  const arrow=new T.Mesh(new T.ConeGeometry(.22,.46,4),mat('#f2b53a',{emissive:'#f2b53a',emissiveIntensity:.9}));arrow.rotation.x=Math.PI;arrow.name='way-arrow';
  const ring=new T.Mesh(new T.RingGeometry(.42,.55,32),mat('#f2b53a',{basic:true,transparent:true,opacity:.55,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.name='way-ring';
  // A soft column of light so the way reads from across the quad; it fades out near the ground.
  const beam=new T.Mesh(new T.CylinderGeometry(.05,.11,1,10,1,true),mat('#ffd77a',{basic:true,transparent:true,opacity:.28,side:T.DoubleSide,fog:false}));beam.name='way-beam';(beam.material as T.Material).depthWrite=false;
  this.beacon.add(arrow,ring,beam);this.beacon.visible=false;this.beacon.traverse(o=>{(o as T.Mesh).raycast=()=>{};o.castShadow=false;});this.area.scene.add(this.beacon);
  this.camera.position.set(0,1.65,11);this.camera.rotation.order='YXZ';this.resize();this.renderer.shadowMap.needsUpdate=true;
 }
 get(id:AreaId):Area{let a=this.areas[id];if(!a){a=this.areas[id]=this.builders[id]();a.onBurst=()=>this.onBurst?.();if(this.last)a.sync(this.last);}return a;}
 enter(id:AreaId){if(this.area.id!==id){this.area=this.get(id);this.renderer.shadowMap.needsUpdate=true;}if(this.camera.parent!==this.area.scene)this.area.scene.add(this.camera);if(this.beacon.parent!==this.area.scene)this.area.scene.add(this.beacon);}
 walkable(x:number,z:number){return this.inBounds(x,z)&&this.overlap(x,z)===0;}
 inBounds(x:number,z:number){const [x0,x1,z0,z1]=this.area.bounds;return x>x0&&x<x1&&z>z0&&z<z1;}
 // How far a point sits inside obstacles. A decoration placed where you stand must never trap you.
 overlap(x:number,z:number){let o=0;for(const [cx,cz,w,d] of this.area.obstacles){const ox=w/2+.28-Math.abs(x-cx),oz=d/2+.28-Math.abs(z-cz);if(ox>0&&oz>0)o+=Math.min(ox,oz);}for(const [cx,cz,r] of this.area.circles){const oc=r+.28-Math.hypot(x-cx,z-cz);if(oc>0)o+=oc;}return o;}
 canMove(fx:number,fz:number,tx:number,tz:number){if(!this.inBounds(tx,tz))return false;const to=this.overlap(tx,tz);return to===0||to<this.overlap(fx,fz)-1e-6;}
 // Walking straight into the side of a bench: which way round is shorter, 1 or -1 (0: no way round within a step or two).
 wayRound(x:number,z:number,ux:number,uz:number){const px=-uz,pz=ux,open=[1,-1];for(let d=.15;d<=1.65;d+=.15)for(let i=0;i<2;i++){const s=open[i];if(!s)continue;const sx=x+px*s*d,sz=z+pz*s*d;
   if(!this.walkable(sx,sz)){open[i]=0;continue;}if(this.walkable(sx+ux*.35,sz+uz*.35)&&this.walkable(sx+ux*.8,sz+uz*.8))return s;}return 0;}
 // Held against the side of a bench or a planter with nothing there to use: step round it. Called after each frame's own move
 // from (ox,oz) toward (wx,wz) metres a second; true while it is stepping. One step round is one decision: the side is chosen
 // once, and it goes on until the way ahead is clear by half a metre. Asked again every frame it shook the view (found by the
 // PC seat on 0.19.4). If there is no way round after all, it waits until you let go or turn.
 private round={push:0,side:0,gone:0,over:false,ux:0,uz:0};
 goRound(ox:number,oz:number,wx:number,wz:number,dt:number,usable:boolean){const c=this.camera.position,r=this.round,push=Math.hypot(wx,wz),ux=wx/(push||1),uz=wz/(push||1);
  if(push<=1||usable||ux*r.ux+uz*r.uz<.94){r.push=r.side=r.gone=0;r.over=false;r.ux=ux;r.uz=uz;if(push<=1||usable)return false;}
  if(!r.side){if((c.x-ox)*ux+(c.z-oz)*uz>=push*dt*.25){r.push=0;r.over=false;return false;}
   r.push+=dt;if(r.over||r.push<=.2)return false;r.side=this.wayRound(ox,oz,ux,uz);r.gone=0;if(!r.side)return false;}
  const clear=[.15,.35,.55].every(d=>this.walkable(ox+ux*d,oz+uz*d)),sx=ox-uz*r.side*1.6*dt,sz=oz+ux*r.side*1.6*dt;r.gone+=1.6*dt;
  if(clear||r.gone>2||!this.canMove(ox,oz,sx,sz)){r.over=!clear;r.push=r.side=0;return false;}
  c.x=sx;c.z=sz;return true;}
 // The closest usable thing within a few steps, for someone who pressed "use" with nothing in reach. Keepsakes stay a surprise.
 nearest(){const c=this.camera.position,f=this.camera.getWorldDirection(new T.Vector3());let best=Infinity,hit:Target|null=null;for(const t of this.area.targets){if(t.small||/^(find|eco):/.test(t.id)||(t.enabled&&!t.enabled()))continue;const d=Math.hypot(t.pos.x-c.x,t.pos.z-c.z);if(d>5.5)continue;
   // What is in front of you is what you meant, unless something behind is much closer.
   const score=d-2*((t.pos.x-c.x)*f.x+(t.pos.z-c.z)*f.z)/(d||1);if(score<best){best=score;hit=t;}}return hit;}
 // Interaction favors what you are looking at most directly, then what is closest.
 // Score every usable target first, then check sight lines best-first, so a shelf full of small
 // keepsakes costs one or two raycasts a frame instead of one per keepsake.
 pick(){const origin=this.camera.position,forward=this.camera.getWorldDirection(new T.Vector3()),cands:[number,Target][]=[];this.interaction=null;
  for(const t of this.area.targets){if(t.enabled&&!t.enabled())continue;const delta=t.pos.clone().sub(origin);const flat=Math.hypot(delta.x,delta.z);if(flat>t.reach)continue;const dot=forward.dot(delta.clone().normalize());if(dot<(t.small?.62:.75))continue;cands.push([dot-flat*.04,t]);}
  cands.sort((x,y)=>y[0]-x[0]);for(const [,t] of cands)if(!t.small||this.canSee(t)){this.interaction=t;break;}
  return this.interaction;}
 // What a tap or click at a screen point means: the nearest usable thing drawn close to that point.
 // What a tap or click at a screen point means. The tolerance is set in metres, so tapping a
 // person's face or shoes, or anywhere on a door, works up close as well as from a few steps away.
 pickAt(cx:number,cy:number){const cam=this.camera,origin=cam.position,w=innerWidth,h=innerHeight,top=new T.Vector3(),bottom=new T.Vector3();let best=Infinity,hit:Target|null=null;
  const toScreen=(v:T.Vector3)=>{v.project(cam);return {x:(v.x+1)/2*w,y:(1-v.y)/2*h,ok:v.z>-1&&v.z<1};};
  for(const t of this.area.targets){if(t.enabled&&!t.enabled())continue;const flat=Math.hypot(t.pos.x-origin.x,t.pos.z-origin.z);if(flat>t.reach)continue;
   const dist=Math.max(.3,t.pos.distanceTo(origin)),pxPerM=h/(2*Math.tan(cam.fov*Math.PI/360)*dist);
   // Small finds answer around their point; everything else along an upright span from near the floor to just above the point.
   const a=toScreen(top.copy(t.pos).setY(t.small?t.pos.y:t.pos.y+.3)),b=toScreen(bottom.copy(t.pos).setY(t.small?t.pos.y:Math.max(.05,t.pos.y-1.3)));if(!a.ok&&!b.ok)continue;
   const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy,k=len2?Math.max(0,Math.min(1,((cx-a.x)*dx+(cy-a.y)*dy)/len2)):0,d=Math.hypot(cx-(a.x+dx*k),cy-(a.y+dy*k));
   const slop=t.small?Math.max(36,.16*pxPerM):Math.max(46,.32*pxPerM);if(d>slop)continue;
   const score=d/slop+flat*.05;if(score<best&&(!t.small||this.canSee(t))){best=score;hit=t;}}
  return hit;}
 sync(s:Save){this.last=s;this.shared.owned=new Set(s.items);this.shared.flags=new Set(s.case);this.carrying=s.cafe.tray.length>0;for(const [id,m] of this.trayItems)m.visible=s.cafe.tray.includes(id);let changed=false;for(const a of Object.values(this.areas))changed=a!.sync(s)||changed;if(changed)this.renderer.shadowMap.needsUpdate=true;}
 update(dt:number,t:number,reduced:boolean){this.area.update(dt,t,this.camera,reduced);this.placeTray();this.placeBox();this.placeShown(t,reduced);this.placeBeacon(t,reduced);const now=performance.now();for(const g of this.gifts)if(now>g.until){g.obj.removeFromParent();disposeModel(g.obj);}this.gifts=this.gifts.filter(g=>now<=g.until);}
 // Dev's round (v0.14): the order you hold out rides up off the tray; a neighbor who takes one holds it up for a few seconds and cheers.
 holding:string|null=null;
 // v0.14: a keepsake you have just been given, held up in view for a moment, turning slowly. It can't be picked.
 private shown=new T.Group();
 showKeep(id:string|null){disposeModel(this.shown);if(!id)return;const m=displayModel(id,findableModel);m.traverse(o=>{(o as T.Mesh).raycast=()=>{};o.castShadow=false;});m.name='shown:'+id;this.shown.add(m);}// not 'keepsake:', which names what is on the shelves
 get showing(){return (this.shown.children[0]?.name??'').replace('shown:','');}
 shownOn=true;// only while you are walking about, not behind a panel or a conversation
 private placeShown(t:number,reduced:boolean){const m=this.shown.children[0],on=!!m&&STAGE.present&&this.shownOn;this.shown.visible=on;if(!on)return;const d=.5,h=Math.tan(this.camera.fov*Math.PI/360)*d,w=h*this.camera.aspect;this.shown.position.set(Math.min(w*.55,.2),-h*.35,-d);m.rotation.y=reduced?-.5:t*1.1;}private gifts:{obj:T.Object3D;until:number}[]=[];
 give(npc:string,order:string,reduced:boolean){const n=this.area.npcs.find(x=>x.id===npc);if(!n?.fig.rig)return;const m=orderModel(order);m.traverse(o=>{(o as T.Mesh).raycast=()=>{};o.castShadow=false;});m.position.set(0,-.4,.04);m.scale.setScalar(2.3);n.fig.rig.elbowR.add(m);this.gifts.push({obj:m,until:performance.now()+5000});/* real time: a slow renderer’s frame clock runs behind */if(!reduced)n.cheerT=1.3;n.waveT=0;}
 get handing(){return this.gifts.length;}
 // The way marker: set to a spot (a target's position) or null. It never casts a shadow or blocks picking.
 setBeacon(p:{x:number;y:number;z:number}|null){this.beaconAt=p;}
 private placeBeacon(t:number,reduced:boolean){const p=this.beaconAt,on=!!p&&STAGE.present;this.beacon.visible=on;if(!on||!p)return;
  const [arrow,ring,beam]=this.beacon.children,top=Math.max(2.2,p.y+1);this.beacon.position.set(p.x,0,p.z);
  // The arrow grows with distance (up to three times) so it stays easy to spot; close up it is its own size.
  const far=Math.min(3,Math.max(1,Math.hypot(this.camera.position.x-p.x,this.camera.position.z-p.z)/7));arrow.scale.setScalar(far);
  arrow.position.y=top+.2*far+(reduced?0:Math.sin(t*2.6)*.12*far);arrow.rotation.y=reduced?0:t*1.2;ring.position.y=.03;beam.scale.set(far,top,far);beam.position.y=top/2;}
 // Keep the tray at the bottom of the picture whatever the field of view or the shape of the screen.
 private placeTray(){const on=this.carrying&&STAGE.present;this.tray.visible=on;if(!on)return;const d=.3,h=Math.tan(this.camera.fov*Math.PI/360)*d,k=Math.max(.6,Math.min(1,this.camera.aspect/1.3))*d/.62*.66;this.tray.position.set(0,-h*.84,-d);this.tray.scale.setScalar(k);for(const [id,m] of this.trayItems){const up=id===this.holding;m.position.y=up?.05:.008;m.scale.setScalar(up?1.35:1);}}
 // Move-in day: the box sits low in the view like the tray (the tray wins if you somehow hold both).
 private placeBox(){const on=this.boxing&&!this.carrying&&STAGE.present;this.box.visible=on;if(!on)return;const d=.42,h=Math.tan(this.camera.fov*Math.PI/360)*d,k=Math.max(.6,Math.min(1,this.camera.aspect/1.3))*d/.62*.66;this.box.position.set(0,-h*.9,-d);this.box.scale.setScalar(k*.6);}
 resize(){const w=innerWidth,h=innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.effect.setSize(w,h);this.applyShift();}
 // While a conversation panel is docked along the bottom (or the side, on a wide short screen), the
 // picture's centre moves into the space that is left, so the person you are talking with stays in view.
 shift={x:0,y:0};private shifted={x:0,y:0};
 easeShift(dt:number,instant:boolean){const k=instant?1:1-Math.exp(-dt*9),dx=this.shift.x-this.shifted.x,dy=this.shift.y-this.shifted.y;if(Math.abs(dx)+Math.abs(dy)<.0005){if(dx||dy){this.shifted={...this.shift};this.applyShift();}return;}this.shifted.x+=dx*k;this.shifted.y+=dy*k;this.applyShift();}
 private applyShift(){const w=innerWidth,h=innerHeight,{x,y}=this.shifted;if(Math.abs(x)+Math.abs(y)<.0005)this.camera.clearViewOffset();else this.camera.setViewOffset(w,h,Math.round(x*w),Math.round(y*h),w,h);}
 // GREV Vibe: quality also steps back up after a long calm spell (five windows in a row well inside the budget, about ten
 // seconds), so one busy moment doesn't leave the picture soft for the rest of the visit. A step up that is followed by a
 // step down within three windows becomes the ceiling, so it can't see-saw. Simple shadows stay once chosen (switching
 // back would recompile every material).
 // The touch budget is a little over 1/30 s: Low Power Mode on an iPhone holds every page at 30 frames, and a softer picture
 // can't change that.
 private calm=0;private sinceUp=Infinity;private ceiling=1;
 adjustQuality(seconds:number){if(seconds>.25)return;this.frameCost+=seconds;this.frameCount++;if(this.frameCount<120)return;const budget=matchMedia('(pointer:coarse)').matches?.035:.022,avg=this.frameCost/this.frameCount;this.sinceUp++;
  if(avg>budget&&this.quality>.55){if(this.sinceUp<=3)this.ceiling=Math.max(.55,this.quality-.15);this.calm=0;this.setQuality(Math.max(.55,this.quality-.15));if(this.quality<=.7)this.simpleShadows();}
  else if(avg<budget*.8&&this.quality<this.ceiling-.001){if(++this.calm>=5){this.calm=0;this.sinceUp=0;this.setQuality(Math.min(this.ceiling,this.quality+.15));}}
  else this.calm=0;
  this.frameCost=0;this.frameCount=0;}
 private setQuality(q:number){this.quality=Math.round(q*100)/100;this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*this.quality);this.resize();}
 // Struggling devices trade soft shadow edges (five filtered samples per pixel) for one sample.
 simpleShadows(){if(this.renderer.shadowMap.type===T.BasicShadowMap)return;this.renderer.shadowMap.type=T.BasicShadowMap;for(const a of Object.values(this.areas))a!.scene.traverse(o=>{const m=(o as T.Mesh).material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true);});this.renderer.shadowMap.needsUpdate=true;}
 // Small finds must be visible to pick up, so nothing is taken through a tabletop or plinth.
 canSee(t:Target){const o=this.camera.position,d=t.pos.clone().sub(o),len=d.length();this.ray.set(o,d.normalize());this.ray.camera=this.camera;this.ray.far=len-.3;this.ray.near=.05;const own=(o:T.Object3D|null):boolean=>!!o&&(o===t.object||own(o.parent));return !this.ray.intersectObjects(this.area.scene.children,true).some(h=>(h.object as T.Mesh).isMesh&&h.object.visible&&!((h.object as T.Mesh).material as T.Material).transparent&&!own(h.object));}
 render(){this.effect.render(this.area.scene,this.camera);}
}
