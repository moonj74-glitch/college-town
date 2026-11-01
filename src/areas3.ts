import * as T from 'three';
import { Builder, mat, tex, sign, skyDome, sprite } from './gfx';
import { person, duck } from './models';
import { V, LOOKS, buildQuad, placeFindable, addNpc, blobShadow, type Area, type Shared } from './areas';
import { stars, glowPool, stringLights } from './areas2';

// Centennial Night: the Old Quad after dark, dressed for the hundredth birthday.
function nightSetup(s:T.Scene){
 s.fog=new T.Fog('#26304f',30,110);skyDome(s,'#0d1430','#24315c','#4f4470','#191b27');stars(s,520);
 s.add(sprite(tex.glow('#f5f1ffff','#cfd8ff00'),-50,52,-60,11,11));s.add(sprite(tex.glow('#ffffffff','#e8ecff00'),-50,52,-60,3.8,3.8));
 s.add(new T.HemisphereLight('#8a97cc','#2e2a24',1.2));
 const moon=new T.DirectionalLight('#b7c8ff',.95);moon.position.set(-12,16,14);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-26,right:26,top:24,bottom:-24,far:80});moon.shadow.bias=-.0006;moon.shadow.normalBias=.02;s.add(moon);
}
function bunting(b:Builder,from:[number,number,number],to:[number,number,number],n=16){
 const cs=['#c6683f','#f0c75e','#2f6e5c','#3f5b8f','#c98bc2','#efe1be'];
 for(let i=0;i<=n;i++){const t=i/n,x=from[0]+(to[0]-from[0])*t,z=from[2]+(to[2]-from[2])*t,y=from[1]+(to[1]-from[1])*t-Math.sin(t*Math.PI)*.7,ang=Math.atan2(to[0]-from[0],to[2]-from[2]);b.cone(.13,.28,mat(cs[i%cs.length],{outline:false,side:T.DoubleSide}),x,y-.14,z,{rx:Math.PI,ry:ang,scale:[1,1,.15],cast:false},3);}
}
function mallard(){const g=new T.Group(),b=new Builder(g);b.sphere(.22,'#8a7f72',0,.2,0,{scale:[1.1,.8,1.5]});b.sphere(.19,'#d9d2c4',0,.17,.02,{scale:[1,.6,1.3]});b.sphere(.13,'#2f6e4a',0,.42,.24);b.add(new T.TorusGeometry(.085,.012,6,14),mat('#f3ead3',{outline:false}),0,.33,.22,{rx:Math.PI/2});b.box(.1,.04,.14,'#d9b23a',0,.4,.38);for(const a of [-1,1])b.sphere(.018,mat('#1f2a26',{outline:false}),a*.07,.46,.31,{cast:false});b.add(new T.TorusGeometry(.04,.013,6,12,Math.PI*1.5),mat('#2f3d36'),0,.32,-.3,{ry:Math.PI/2});b.box(.05,.03,.08,'#d9b23a',.06,.02,0);b.box(.05,.03,.08,'#d9b23a',-.06,.02,0);b.flush();return g;}

export function buildParty(shared:Shared):Area{
 const a=buildQuad(shared,nightSetup),s=a.scene,b=new Builder(s);
 a.targets=a.targets.filter(t=>!t.id.startsWith('find:'));
 // One real light on the stage; elsewhere warmth comes from cheap glow sprites and pools.
 for(const [x,y,z,c,i] of [[.5,3.6,8.2,'#ffcf8a',9]] as [number,number,number,string,number][]){const l=new T.PointLight(c,i,12,1.6);l.position.set(x,y,z);s.add(l);}
 for(const [x,z] of [[-6,6],[7,6],[-5,-5.6],[6,-5.6]]){s.add(sprite(tex.glow('#ffe2a8cc','#ffd08a00'),x,4.1,z,1.8,1.8,{fog:true}));glowPool(s,x,z,3.2);}
 // Bunting and string lights criss-crossing the square.
 bunting(b,[-6,3.9,6],[7,3.9,6]);bunting(b,[-5,3.9,-5.6],[6,3.9,-5.6]);bunting(b,[-6,3.9,6],[6,3.9,-5.6],22);bunting(b,[7,3.9,6],[-5,3.9,-5.6],22);
 stringLights(b,[-6,3.7,6],[-5,3.7,-5.6],18);stringLights(b,[7,3.7,6],[6,3.7,-5.6],18);
 const lanternCols=['#ffb86b','#ffd27a','#f08a6a','#ffe2a8'];[[-2.5,3.2,.3],[3.4,3.1,.2],[.5,3.0,4.2],[.5,3.1,-4.4],[-3.6,3,-2.6],[4.6,3,-2.8]].forEach(([x,y,z],i)=>{b.cyl(.005,.5,'#2f2f2f',x,y+.45,z);b.sphere(.24,mat(lanternCols[i%4],{emissive:lanternCols[i%4],emissiveIntensity:.9,outline:false}),x,y,z,{scale:[1,1.15,1],cast:false},[10,8]);});
 // The stage.
 b.box(4.6,.45,2.6,'#6b4a33',.5,.22,9.4,{tile:2});b.box(4.8,.06,2.8,'#8a5f40',.5,.47,9.4);for(let i=0;i<2;i++)b.box(1.4,.15+i*.15,.35,'#6b4a33',.5,.075+i*.075,7.65+i*.3);
 b.box(4.8,2.6,.12,'#24315c',.5,1.75,10.65);sign(s,'100 YEARS · COLLEGE TOWN\n1926 – 2026',4.2,1,.5,2.2,10.58,{bg:'#7a2f2f',fg:'#f6e7c4',size:96,ry:Math.PI});
 sign(s,'100 YEARS · COLLEGE TOWN\n1926 – 2026',4.2,1,.5,2.2,10.73,{bg:'#7a2f2f',fg:'#f6e7c4',size:96});stringLights(b,[-1.8,3.1,10.6],[2.8,3.1,10.6],14);
 b.cyl(.015,1.3,'#2f2f2f',.5,1.1,9.2);b.sphere(.05,'#2f2f2f',.5,1.78,9.2);for(const x of [-1.4,2.4])b.box(.5,.8,.4,'#1f2422',x,.85,9.9);
 a.obstacles.push([.5,9.4,4.6,2.6]);a.targets.push({id:'stage',label:'The New Capsule',pos:V(.5,1.2,8.2),reach:3.2});
 b.box(.7,.75,.5,'#7a5236',4.7,.37,7.9);b.cyl(.09,.42,'#b87333',4.7,.96,7.9,{rz:Math.PI/2},.09,16);b.box(.25,.02,.32,'#efe2c2',4.95,.76,7.75,{ry:.3});a.obstacles.push([4.7,7.9,.7,.5]);
 // Dev's pop-up stall by the Beanery.
 b.box(.6,1,2,'#2f6e5c',-11.4,.5,5.2);b.box(.7,.06,2.1,'#c9a46a',-11.4,1.03,5.2);for(const z of [4.25,6.15])b.box(.06,2.2,.06,'#2f3d36',-11.2,1.1,z);b.box(1.2,.06,2.3,mat('#ffffff',{map:tex.stripes('#c6683f','#f3ead3',8)}),-11.6,2.25,5.2,{rz:-.25});
 sign(s,'NIGHT OWL POP-UP',1.8,.32,-11.08,1.55,5.2,{bg:'#1f2a26',fg:'#f6d58a',size:84,ry:Math.PI/2});stringLights(b,[-11.15,2.1,4.2],[-11.15,2.1,6.2],8);
 for(let i=0;i<3;i++){b.cyl(.09,.08,'#e9e1cf',-11.3,1.1,4.7+i*.5);b.cyl(.012,.18,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.2,outline:false}),-11.3,1.22,4.7+i*.5);}
 a.obstacles.push([-11.4,5.2,.8,2.2]);
 // A very serious mallard has come to the party.
 const drake=mallard();drake.position.set(-1,0,.6);drake.rotation.y=.4;s.add(drake);a.circles.push([-1,.6,.25]);a.targets.push({id:'mallard',label:'Look at the mallard',pos:V(-1,.35,.6),reach:2.6});
 b.flush();
 // People.
 const spots:[keyof typeof LOOKS,number,number,number][]=[['gus',-7.2,-5,.5],['theo',13.15,3.3,-Math.PI/2],['rosa',-3.4,7.4,Math.PI*.8],['ines',3.4,7.5,-Math.PI*.8],['sam',2.6,1.2,-.6],['dev',-12.3,5.2,Math.PI/2]];
 for(const [id,x,z,ry] of spots){const f=addNpc(a,id,person(LOOKS[id]),x,z,ry);a.targets.push({id:'npc:'+id,label:`Talk with ${id[0].toUpperCase()+id.slice(1)}`,pos:V(x,1.5,z),reach:3.2});blobShadow(s,x,z,.4);
  const hat=new Builder(f.head);hat.cone(.12,.3,mat(['#c6683f','#2f6e5c','#3f5b8f'][spots.findIndex(p=>p[0]===id)%3],{outline:false}),.04,.48,-.02,{rz:-.15});hat.flush();}
 // Party keepsakes.
 const finds=[placeFindable(a,shared,'centennial-button',-2.2,0,7.7,0,2.1),placeFindable(a,shared,'confetti-star',1.4,.36,-.45,.3,2),placeFindable(a,shared,'kazoo',-13,.8,-2.8,.6,2.1),placeFindable(a,shared,'party-hat',5.7,.53,1.25,0,2),placeFindable(a,shared,'ticket-1926',14.95,.05,3.2,1.2,2),placeFindable(a,shared,'drake-feather',-1.4,.02,1.1,.8,2)];
 // Fireworks over the Make Lab and Halvard Hall.
 const palette=['#ff8a6a','#ffd27a','#8ad0ff','#c98bff','#9cf0a8','#fff2c4'].map(c=>new T.Color(c)),bursts=[0,1,2].map(()=>{const g=new T.BufferGeometry(),n=70,pos=new Float32Array(n*3),vel=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,q=Math.random()*Math.PI*2,r=Math.sqrt(1-u*u),sp=5+Math.random()*1.5;vel.set([r*Math.cos(q)*sp,u*sp,r*Math.sin(q)*sp],i*3);}g.setAttribute('position',new T.BufferAttribute(pos,3));const m=new T.PointsMaterial({color:'#ffffff',size:.5,map:tex.glow('#ffffffff','#ffffff00'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});const p=new T.Points(g,m);p.visible=false;p.frustumCulled=false;s.add(p);return {p,pos,vel,age:9,origin:new T.Vector3()};});
 let nextBurst=1.5,which=0;
 const baseSync=a.sync,baseUpdate=a.update;
 a.sync=save=>{let changed=baseSync(save);for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}return changed;};
 a.update=(dt,t,cam,reduced)=>{baseUpdate(dt,t,cam,reduced);for(const f of finds)if(f.glint.visible)f.glint.material.opacity=reduced?.7:.7+.3*Math.sin(t*3+f.g.position.x);
  if(reduced){for(const k of bursts)k.p.visible=false;return;}
  drake.position.y=Math.abs(Math.sin(t*1.3))*.02;drake.rotation.y=.4+Math.sin(t*.4)*.5;
  nextBurst-=dt;if(nextBurst<=0){nextBurst=2.5+Math.random()*3;const k=bursts[which++%3];k.age=0;k.origin.set((Math.random()-.5)*26,24+Math.random()*8,-14-Math.random()*10);(k.p.material as T.PointsMaterial).color.copy(palette[Math.floor(Math.random()*palette.length)]);k.p.visible=true;a.onBurst?.();}
  for(const k of bursts){if(!k.p.visible)continue;k.age+=dt;const n=k.pos.length/3;for(let i=0;i<n;i++){const ag=k.age;k.pos[i*3]=k.origin.x+k.vel[i*3]*ag;k.pos[i*3+1]=k.origin.y+k.vel[i*3+1]*ag-2.2*ag*ag;k.pos[i*3+2]=k.origin.z+k.vel[i*3+2]*ag;}k.p.geometry.attributes.position.needsUpdate=true;(k.p.material as T.PointsMaterial).opacity=Math.max(0,1-k.age/2.4);if(k.age>2.4)k.p.visible=false;}};
 return a;
}
export { duck };
