import * as T from 'three';
import { Builder, mat, tex, sign, skyDome, sprite } from './gfx';
import { person, tree, bench, lampPost, planter, findableModel, brassDuck, nightBus, type Figure } from './models';
import { V, LOOKS, base, placeFindable, npcLife, addWalkers, addNpc, addExtra, blobShadow, type Area, type Shared } from './areas';
import type { Save } from './state';

// Warm light pools under lamps: additive decals instead of real lights, cheap on phones.
const poolTex=tex.glow('#ffcf8a88','#ffcf8a00');
export function glowPool(s:T.Scene,x:number,z:number,r:number,opacity=1){const m=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({map:poolTex,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));m.material.userData.outlineParameters={visible:false};m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);m.renderOrder=2;s.add(m);return m;}
export function nightLamp(b:Builder,s:T.Scene,x:number,z:number){lampPost(b,x,z);const glow=sprite(tex.glow('#ffe2a8cc','#ffd08a00'),x,4.1,z,1.8,1.8,{fog:true});s.add(glow);return {glow,pool:glowPool(s,x,z,3.2)};}
export function stars(s:T.Scene,count:number){const g=new T.BufferGeometry(),p=new Float32Array(count*3);let seed=11;const r=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
 for(let i=0;i<count;i++){const az=r()*Math.PI*2,el=.12+r()*1.3;p.set([Math.cos(az)*Math.cos(el)*130,Math.sin(el)*130,Math.sin(az)*Math.cos(el)*130],i*3);}
 g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:'#fff6e0',size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.9,depthWrite:false}));m.renderOrder=11;s.add(m);}
export function stringLights(b:Builder,from:[number,number,number],to:[number,number,number],n=14){const bulb=mat('#fff0c4',{emissive:'#ffd27a',emissiveIntensity:1.4,outline:false});for(let i=0;i<=n;i++){const t=i/n,x=from[0]+(to[0]-from[0])*t,z=from[2]+(to[2]-from[2])*t,y=from[1]+(to[1]-from[1])*t-Math.sin(t*Math.PI)*.6;b.sphere(.06,bulb,x,y,z,{cast:false},[6,4]);}}

export function buildHill(shared:Shared):Area{
 const a=base('hill','stone'),s=a.scene,b=new Builder(s);
 a.bounds=[-14,14,-7.6,12.4];a.spawns={quad:[-6.5,10.2,.25],library:[0,-6.6,Math.PI],party:[-6.5,10.2,.25]};
 s.fog=new T.Fog('#2c3456',26,95);
 skyDome(s,'#141c38','#33416f','#d98d63','#1d1f2c');stars(s,420);
 s.add(sprite(tex.glow('#f5f1ffff','#cfd8ff00'),60,48,-70,12,12));s.add(sprite(tex.glow('#ffffffff','#e8ecff00'),60,48,-70,4.2,4.2));
 s.add(sprite(tex.glow('#ff9a5c99','#ff9a5c00'),-110,8,30,90,40));
 s.add(new T.HemisphereLight('#8193cc','#2e2a24',1.15));
 const moon=new T.DirectionalLight('#b7c8ff',1.05);moon.position.set(14,16,10);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-24,right:24,top:22,bottom:-22,far:70});moon.shadow.bias=-.0006;moon.shadow.normalBias=.02;s.add(moon);
 for(const [x,y,z,c,i] of [[8.2,2.3,1.6,'#ffb86b',10],[0,3.2,-8.4,'#ffd59a',9]] as [number,number,number,string,number][]){const l=new T.PointLight(c,i,11,1.6);l.position.set(x,y,z);s.add(l);}
 const paving=mat('#ffffff',{map:tex.paving('#c2b8a4','#9d937f'),outline:false}),light=mat('#ffffff',{map:tex.paving('#d4cab5','#aea28a'),outline:false}),grass=mat('#ffffff',{map:tex.grass('#5d7a55'),outline:false});
 for(const [x,z,w,d] of [[0,-55,200,90],[0,62,200,96],[-58,2,84,24],[58,2,84,24]])b.box(w,.1,d,grass,x,-.08,z,{tile:4,cast:false});
 b.box(32,.1,24,paving,0,-.03,2,{tile:2,cast:false});b.box(3,.1,20,light,0,-.02,2.4,{tile:2,cast:false});b.cyl(2.6,.1,light,0,-.015,-2,{cast:false},2.6,36);
 for(const [x,z,w,d] of [[-11.5,-4,5,5],[11.5,8.5,5,6]]){b.box(w,.14,d,grass,x,0,z,{tile:4,cast:false});b.box(w+.3,.18,.18,'#a99d85',x,.02,z-d/2,{cast:false});b.box(w+.3,.18,.18,'#a99d85',x,.02,z+d/2,{cast:false});}
 // Hollis Library: a limestone front with a columned portico.
 const stone=mat('#ffffff',{map:tex.ashlar('#e2d5b8','#c7b998')}),trim='#efe4c8',glow=mat('#ffffff',{map:tex.interior('#ffd08a','room'),emissive:'#ffb85a',emissiveIntensity:.55});
 b.box(24,10,8,stone,0,5,-14.5,{tile:3});b.box(24.6,.5,8.6,trim,0,10.1,-14.5);b.box(24.2,.25,8.2,'#4c5a56',0,10.45,-14.5);
 b.box(20,.45,2.4,'#d9ccb0',0,.22,-9.5);for(let i=0;i<3;i++)b.box(14-i*.6,.15,.45,'#cfc2a4',0,.075+i*.15,-8.1-i*.45,{cast:false});
 for(const x of [-8,-4.8,-1.6,1.6,4.8,8]){b.cyl(.36,5.6,trim,x,3.25,-9.4,{},.32,16);b.box(.95,.3,.95,trim,x,.6,-9.4);b.box(.95,.3,.95,trim,x,6.2,-9.4);}
 b.box(18.4,1.1,2.4,trim,0,6.9,-9.6);sign(s,'HOLLIS LIBRARY',8,.8,0,6.9,-8.38,{bg:'#e9dec4',fg:'#4c5a56',size:96,border:false});
 const ped=new T.Shape();ped.moveTo(-9.4,0);ped.lineTo(9.4,0);ped.lineTo(0,2.2);ped.closePath();b.add(new T.ExtrudeGeometry(ped,{depth:2.3,bevelEnabled:false}),mat(trim),0,7.45,-10.8);
 for(const x of [-6.4,-3.2,3.2,6.4]){b.box(1.4,3.2,.1,glow,x,2.6,-10.45,{cast:false});b.add(new T.CircleGeometry(.7,16,0,Math.PI),glow,x,4.2,-10.44,{cast:false});b.box(1.6,.12,.25,trim,x,.95,-10.38);}
 b.box(2.4,3.6,.2,'#5a3a2a',0,1.8,-10.45);b.box(2.1,3.3,.12,glow,0,1.75,-10.35,{cast:false});b.box(.06,3.3,.1,'#3a2a1f',0,1.75,-10.3);
 for(const x of [-10.2,-7.6,7.6,10.2])for(const y of [2.2,5.6,8.4]){b.box(1.2,1.6,.1,y<3?glow:mat('#ffffff',{map:tex.nightWindow()}),x,y,-10.45,{cast:false});b.box(1.4,.12,.22,trim,x,y-.9,-10.38);}
 for(const x of [-3.2,3.2]){sign(s,'CENTENNIAL\n1926 · 2026',1,2.2,x,4.6,-9.0,{bg:'#7a2f2f',fg:'#f6e7c4',size:120,border:true});b.box(1.2,.06,.06,'#2f3d36',x,5.74,-9.0);}
 for(const x of [-1.9,1.9]){b.box(.3,.5,.3,'#2f3d36',x,2.6,-9.95);b.box(.24,.36,.24,mat('#ffe2a1',{emissive:'#ffc46a',emissiveIntensity:1.2}),x,2.6,-9.95,{cast:false});s.add(sprite(tex.glow('#ffe2a8cc','#ffd08a00'),x,2.6,-9.8,1.4,1.4,{fog:true}));}
 a.obstacles.push([0,-9.5,20,1.6]);a.targets.push({id:'door:library',label:'Enter the Hollis Library',pos:V(0,1.6,-9.4),reach:3.4});
 // Sundial, and the ringed paving stone where it used to stand.
 b.cyl(.7,.2,'#a99d85',0,.1,-2,{},.75,24);b.cyl(.42,.75,'#bdb197',0,.55,-2,{},.5,20);b.cyl(.7,.08,'#cfc4aa',0,.96,-2,{},.66,24);b.cyl(.64,.04,mat('#ffffff',{map:tex.dial(),emissive:'#3a2a10',emissiveIntensity:.3}),0,1.02,-2,{},.64,32);
 const gn=new T.Shape();gn.moveTo(0,0);gn.lineTo(.6,0);gn.lineTo(0,.45);gn.closePath();b.add(new T.ExtrudeGeometry(gn,{depth:.04,bevelEnabled:false}),mat('#c9a04a',{emissive:'#5a3a10',emissiveIntensity:.3}),-.02,1.04,-1.7,{ry:Math.PI/2});
 sign(s,'SUNDIAL\nMoved here 1988',.62,.3,0,.6,-1.47,{bg:'#4c5a56',fg:'#efe4c8',size:84,ry:0});
 a.circles.push([0,-2,.75]);a.targets.push({id:'sundial',label:'Look at the sundial',pos:V(0,1.05,-2),reach:2.6});
 b.box(1.2,.03,1.2,mat('#ffffff',{map:tex.ring('#bdb3a0'),outline:false}),0,.025,4.1,{cast:false});
 a.targets.push({id:'stone',label:'Look closely at the paving',pos:V(0,.05,4.1),reach:2});
 // Fountain with moving water.
 const rimStone=mat('#b3a88f',{side:T.DoubleSide});b.add(new T.CylinderGeometry(2,2.05,.55,32,1,true),rimStone,-7.5,.27,3);b.add(new T.CylinderGeometry(1.82,1.82,.55,32,1,true),rimStone,-7.5,.27,3);b.add(new T.RingGeometry(1.8,2.02,32),rimStone,-7.5,.55,3,{rx:-Math.PI/2,cast:false});b.cyl(1.85,.05,'#6f8c96',-7.5,.03,3,{cast:false},1.85,28);b.cyl(.55,1.1,'#b3a88f',-7.5,.55,3,{},.45,16);b.cyl(.9,.12,'#b3a88f',-7.5,1.1,3,{},.9,20);b.cyl(.3,.6,'#b3a88f',-7.5,1.4,3,{},.22,12);
 const waterTex=tex.water();const water=new T.Mesh(new T.CircleGeometry(1.85,32),mat('#9cc4d6',{map:waterTex,emissive:'#1f3a4a',emissiveIntensity:.5,outline:false}));water.rotation.x=-Math.PI/2;water.position.set(-7.5,.44,3);s.add(water);
 const spout=new T.Mesh(new T.CylinderGeometry(.04,.2,.9,10,1,true),mat('#cfe6f0',{transparent:true,opacity:.22,outline:false}));spout.position.set(-7.5,1.95,3);s.add(spout);
 a.circles.push([-7.5,3,2.05]);a.targets.push({id:'fountain',label:'Look into the fountain',pos:V(-7.5,.8,3),reach:3.4});
 // The Night Owl noodle truck.
 b.box(2.4,2.4,5.2,'#2f6e5c',9.5,1.65,1.8);b.box(2.42,.25,5.22,'#f3ead3',9.5,1.2,1.8);b.box(2.3,1.9,1.5,'#2f6e5c',9.5,1.35,-1.5);b.box(2.2,.8,.06,mat('#ffffff',{map:tex.nightWindow()}),9.5,1.9,-2.27,{cast:false});
 for(const [z] of [[-1.1],[3.6]])for(const x of [8.3,10.7])b.cyl(.42,.3,'#1f2422',x,.42,z,{rz:Math.PI/2},.42,14);
 b.box(.06,1.1,2.8,mat('#ffffff',{map:tex.interior('#ffcf8a','cafe'),emissive:'#ffb85a',emissiveIntensity:.32}),8.27,2,1.8,{cast:false});b.box(.5,.06,3,'#c9a46a',8.05,1.35,1.8);
 b.box(1.4,.06,3.4,mat('#ffffff',{map:tex.stripes('#c6683f','#f3ead3',8)}),7.7,3.05,1.8,{rz:.35});
 sign(s,'THE NIGHT OWL\nnoodles · tea · open late',2.6,.8,8.26,3.6,1.8,{bg:'#1f2a26',fg:'#f6d58a',size:84,ry:-Math.PI/2});
 stringLights(b,[7.1,2.75,.2],[7.1,2.75,3.4],10);
 for(const z of [1,2.6]){b.cyl(.2,.05,'#c6683f',7.2,.72,z,{},.2,12);b.cyl(.03,.7,'#2f3d36',7.2,.36,z);}
 a.obstacles.push([9.5,1.2,2.6,7]);a.circles.push([7.2,1,.25],[7.2,2.6,.25]);
 // Telescope terrace.
 b.box(4,.2,3,'#7a5a40',8.6,.1,-5.4,{tile:2});a.obstacles.push([6.65,-5.4,.1,3],[10.55,-5.4,.1,3],[8.6,-6.85,4,.1]);for(const x of [6.65,10.55])b.box(.08,.9,3,'#5a4030',x,.65,-5.4);b.box(4,.08,.08,'#5a4030',8.6,1.1,-6.85);
 for(let i=0;i<3;i++){const q=i/3*Math.PI*2;b.cyl(.025,1.4,'#2f3d36',8.6+Math.cos(q)*.28,.85,-5.6+Math.sin(q)*.28,{rx:Math.sin(q)*.2,rz:-Math.cos(q)*.2},.025,6);}
 b.cyl(.13,1.5,'#c9a04a',8.75,1.85,-5.8,{rx:-.7,rz:-.3},.1,16);b.cyl(.15,.12,'#2f3d36',8.6,1.55,-5.6,{rx:-.7});b.box(.7,.42,.45,'#6b4a33',9.9,.41,-4.6);
 a.circles.push([8.6,-5.6,.5]);a.obstacles.push([9.9,-4.6,.75,.5]);a.targets.push({id:'telescope',label:'Look through the telescope',pos:V(8.6,1.6,-5.6),reach:2.6});
 // Kiosk with the centennial poster and Theo's zines.
 b.cyl(.72,2.6,mat('#ffffff',{map:posterTexture()}),-6,1.4,-4.5,{},.72,24);b.cyl(.85,.12,'#2f3d36',-6,2.76,-4.5,{},.8,24);b.add(new T.SphereGeometry(.6,16,8,0,Math.PI*2,0,Math.PI/2),mat('#2f3d36'),-6,2.8,-4.5);b.box(.6,.5,.25,'#3f5b8f',-6,.9,-3.68);
 a.circles.push([-6,-4.5,.78]);a.targets.push({id:'kiosk',label:'Read the kiosk',pos:V(-6,1.5,-3.8),reach:2.8});
 // Bus stop, lamps, trees, benches, hedges, string lights.
 b.box(60,.1,7,mat('#ffffff',{map:tex.asphalt(),outline:false}),0,-.05,17.2,{tile:3,cast:false});b.box(60,.2,.5,'#9d937f',0,0,13.6,{cast:false});for(let x=-24;x<=24;x+=4)b.box(1.8,.02,.16,'#d9d2bf',x,.01,17.2,{cast:false});
 const bus=nightBus(true);bus.position.set(-8.5,0,15.2);s.add(bus);s.add(sprite(tex.glow('#ffe2a888','#ffd08a00'),-3.4,1.05,15.2,2.6,1.4,{fog:true}));
 b.box(3.4,.1,1.3,'#2f453d',-8.5,2.55,12.3);for(const x of [-10,-7])b.box(.08,2.5,.08,'#2f453d',x,1.27,12.75);b.box(3,1.6,.04,mat('#9fb4c8',{transparent:true,opacity:.4}),-8.5,1.6,12.8);b.box(2.2,.06,.4,'#9a6b47',-8.5,.5,12.55);
 a.circles.push([-6.4,12.1,.1]);b.cyl(.05,3.3,'#31564d',-6.4,1.65,12.1);sign(s,'NIGHT BUS\nOLD QUAD · HOME',1.6,.75,-6.4,2.9,12.03,{bg:'#31564d',fg:'#f8e8bf',size:78});
 a.targets.push({id:'bus',label:'Wait for the Night Bus',pos:V(-8.5,1.4,12),reach:2.8});
 const lamps=([[-3.5,-6],[3.5,-6],[-11,1],[4,6.5],[-4,7],[11.5,-1.5]] as [number,number][]).map(([x,z])=>{a.circles.push([x,z,.25]);return nightLamp(b,s,x,z);});
 const fussy=lamps[1];// the lamp Rosa is wrangling flickers now and then
 for(const [x,z,k] of [[-12.4,-4.4,'green'],[12.5,8.6,'green'],[-12.5,9,'green'],[4.6,11.2,'green']] as [number,number,'green'][]){tree(b,x,z,k,.95);a.circles.push([x,z,.42]);}
 bench(b,-2.6,1.4,Math.PI/2,2);a.obstacles.push([-2.6,1.4,.8,2.1]);bench(b,2.6,1.4,-Math.PI/2,2);a.obstacles.push([2.6,1.4,.8,2.1]);bench(b,-7.5,6.1,Math.PI,2.2);a.obstacles.push([-7.5,6.1,2.3,.8]);
 planter(b,-3.2,-7,1.6,['#c98bc2','#f0c75e']);planter(b,3.2,-7,1.6,['#f0c75e','#e98a4f']);a.obstacles.push([-3.2,-7,1.6,.6],[3.2,-7,1.6,.6]);
 for(let z=-7;z<=12;z+=1.3){b.blob(.75,'#3f5a44',-14.8,1.1,z,{},2);b.blob(.75,'#3f5a44',14.8,1.1,z,{},2);}
 stringLights(b,[-3.5,3.9,-6],[3.5,3.9,-6],16);stringLights(b,[-4,3.9,7],[4,3.9,6.5],16);
 for(let i=0;i<20;i++){const ang=i/20*Math.PI*2,r=62+(i*17%14),h=6+(i*31%12);if(Math.cos(ang)<-.2&&Math.abs(Math.sin(ang))<.5)continue;b.box(7,h,5,mat('#2b3150',{outline:false}),Math.sin(ang)*r,h/2-1,Math.cos(ang)*r,{ry:ang,cast:false,receive:false});for(let k=0;k<3;k++)b.box(.8,.9,.1,mat('#ffd08a',{emissive:'#ffb85a',emissiveIntensity:.8,outline:false}),Math.sin(ang)*(r-2.6)+Math.cos(ang)*(k-1)*2,2+(k%2)*2.4,Math.cos(ang)*(r-2.6)-Math.sin(ang)*(k-1)*2,{ry:ang,cast:false,receive:false});}
 b.flush();
 // Autumn moths circling the lamp heads.
 const lampHeads=[[-3.5,-6],[3.5,-6],[-11,1],[4,6.5],[-4,7],[11.5,-1.5]],flyCount=30,flyGeo=new T.BufferGeometry(),flyPos=new Float32Array(flyCount*3),home:number[][]=[];
 for(let i=0;i<flyCount;i++){const [lx,lz]=lampHeads[i%lampHeads.length];home.push([lx,4.05+(Math.random()-.5)*.5,lz,Math.random()*6,.35+Math.random()*.35]);flyPos.set([lx,4.05,lz],i*3);}
 flyGeo.setAttribute('position',new T.BufferAttribute(flyPos,3));const flies=new T.Points(flyGeo,new T.PointsMaterial({color:'#f3ead3',size:.05,map:tex.glow('#ffffffff','#ffffff00'),transparent:true,depthWrite:false}));s.add(flies);
 // Findables and people.
 const finds=[placeFindable(a,shared,'paper-crane',-5.62,.55,3.5,.6,2.2),placeFindable(a,shared,'fortune-slip',8.05,1.38,2.75,.2,2),placeFindable(a,shared,'lens-cap',7.2,.2,-4.3,0,2),placeFindable(a,shared,'star-chart',9.9,.62,-4.6,.3,2)];
 const dev=addNpc(a,'dev',person(LOOKS.dev),7.3,.0,-Math.PI/2+.3);a.targets.push({id:'npc:dev',label:'Talk with Dev',pos:V(7.3,1.5,0),reach:3});
 {const db=new Builder(dev.body);db.box(.38,.62,.04,'#e9e1cf',0,.92,.15);db.box(.38,.04,.05,'#c6683f',0,1.2,.16);db.flush();}
 const rosa=addNpc(a,'rosa',person(LOOKS.rosa),1.6,-3.3,Math.PI*.85);a.targets.push({id:'npc:rosa',label:'Talk with Rosa',pos:V(1.6,1.5,-3.3),reach:3});
 {const rb=new Builder(rosa.body);rb.box(.44,.08,.3,'#5a4632',0,.9,0);for(const x of [-.1,.1])rb.box(.06,.5,.02,'#e5c33a',x,1.08,.15);rb.box(.22,.3,.04,'#efe2c2',-.3,.95,.12,{rz:.3});rb.flush();}
 const kit=new Builder(s);kit.box(.5,.25,.3,'#c6683f',2.3,.12,-3.9);kit.flush();a.obstacles.push([2.3,-3.9,.6,.4]);
 for(const n of a.npcs)blobShadow(s,n.fig.root.position.x,n.fig.root.position.z,.4);
 a.sync=()=>{let changed=false;for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}return changed;};
 const walkers=addWalkers(a,[3,4],[[0,-4.2],[-9,8],[9.5,7.2],[0,10.4],[12.4,-2.6],[-4,-2.8],[-12,-1],[5,9]]);
 a.walkers=walkers;
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);for(const w of walkers)w.update(a,cam,dt,t,reduced,walkers);for(const f of finds)if(f.glint.visible){const k=.7+.3*Math.sin(t*3+f.g.position.x);f.glint.material.opacity=reduced?.7:k;}
  if(reduced)return;{const f=Math.sin(t*13)*Math.sin(t*2.1)>.82?.25:1;fussy.glow.material.opacity=f;(fussy.pool.material as T.MeshBasicMaterial).opacity=f;}waterTex.offset.set(Math.sin(t*.3)*.05,t*.03);spout.scale.y=1+Math.sin(t*6)*.04;
  for(let i=0;i<flyCount;i++){const h=home[i],q=t*(2.4+h[3]*.3)+h[3];flyPos[i*3]=h[0]+Math.cos(q)*h[4];flyPos[i*3+1]=h[1]+Math.sin(q*2.3)*.18;flyPos[i*3+2]=h[2]+Math.sin(q)*h[4];}flyGeo.attributes.position.needsUpdate=true;};
 return a;
}
function posterTexture(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d')!;x.fillStyle='#e9dec4';x.fillRect(0,0,512,256);const posters:[string,string,string][]=[['#7a2f2f','#f6e7c4','100 YEARS\n1926–2026\nWhat did\nHollis leave?'],['#f6d58a','#3a2a1f','STAR NIGHT\nterrace\nscope open'],['#3f5b8f','#f6e7c4','ZINES\n“Stone Faces”\nby Art Club'],['#2f6e5c','#f6e7c4','WRITING\nCENTER\ndrop in']];
 posters.forEach(([bg,fg,t],i)=>{x.save();x.translate(i*128+6,10);x.fillStyle=bg;x.fillRect(0,0,116,236);x.fillStyle=fg;x.font='bold 17px Georgia';x.textAlign='center';t.split('\n').forEach((l,k)=>x.fillText(l,58,44+k*28));x.restore();});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t;}

export function buildLibrary(shared:Shared):Area{
 const a=base('library','wood'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-7.3,7.3,-5.3,5.6];a.spawns={hill:[0,4.8,0]};
 s.add(new T.HemisphereLight('#ffe7c4','#4a3a2a',1.35));const moon=new T.DirectionalLight('#a9bdf0',.8);moon.position.set(-3,10,-12);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:40});moon.shadow.bias=-.0008;s.add(moon);s.background=new T.Color('#1f1a16');
 for(const x of [-2.6,2.6]){const l=new T.PointLight('#ffd59a',6,9,1.6);l.position.set(x,2.2,0);s.add(l);}
 b.box(16.4,.1,12.4,mat('#ffffff',{map:tex.planks('#7a5a40'),outline:false}),0,-.05,0,{tile:3,cast:false});b.box(2,.012,10,mat('#ffffff',{map:tex.stripes('#7a2f2f','#9a4a3a',4),outline:false}),0,.006,0,{cast:false});
 const plaster=mat('#ffffff',{map:tex.plaster('#e8dcc4')}),wood='#5a3a2a';
 for(const [x,z,w,d] of [[0,-6.2,16.4,.3],[0,6.2,16.4,.3],[-8.2,0,.3,12.4],[8.2,0,.3,12.4]] as [number,number,number,number][]){walls.box(w,7,d,plaster,x,3.5,z,{tile:2,cast:false});walls.box(w+.02,1.2,d+.06,wood,x,.6,z,{cast:false});}
 walls.box(16.4,.3,12.4,mat('#ffffff',{map:tex.plaster('#efe6d2')}),0,7,0,{cast:false});for(let x=-6;x<=6;x+=3)b.box(.3,.4,12,'#5a3a2a',x,6.75,0,{cast:false});for(let z=-4.5;z<=4.5;z+=3)b.box(16,.4,.3,'#5a3a2a',0,6.75,z,{cast:false});
 for(const x of [-4.5,0,4.5]){b.add(new T.CircleGeometry(.95,16,0,Math.PI),mat('#ffffff',{map:tex.nightWindow(),basic:true}),x,5.3,-6.02,{cast:false,receive:false});b.box(1.9,3.4,.04,mat('#ffffff',{map:tex.nightWindow(),basic:true}),x,3.6,-6.02,{cast:false,receive:false});b.box(.08,3.4,.06,'#3a2a1f',x,3.6,-6);b.box(2.1,.12,.3,'#efe4c8',x,1.88,-5.95);}
 const spines=mat('#ffffff',{map:tex.spines()});
 for(const side of [-1,1])for(const z of [-3.6,-.6,2.4]){b.box(.5,3.2,2.8,spines,side*7.75,1.6,z,{tile:1.6});b.box(.55,.12,2.9,wood,side*7.75,3.26,z);}
 for(let i=0;i<3;i++){const x=(i-1)*4.5;b.cyl(.02,1.6,'#2f2f2f',x,6.1,1);for(let k=0;k<8;k++){const q=k/8*Math.PI*2;b.sphere(.08,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.4,outline:false}),x+Math.cos(q)*.45,5.2,1+Math.sin(q)*.45,{cast:false},[6,4]);}b.add(new T.TorusGeometry(.45,.03,6,20),mat('#c9a04a'),x,5.25,1,{rx:Math.PI/2});}
 // Reading tables with green lamps.
 for(const x of [-2.6,2.6]){b.box(1.3,.08,4.4,'#7a5236',x,.78,0);for(const [dx,dz] of [[-.55,-2],[.55,-2],[-.55,2],[.55,2]])b.box(.08,.76,.08,'#4a3022',x+dx,.38,dz);
  for(const z of [-1.2,1.2]){b.box(.2,.04,.12,'#c9a04a',x,.84,z);b.cyl(.015,.3,'#c9a04a',x,.98,z);b.cyl(.06,.1,mat('#2f6e4a',{emissive:'#2f6e4a',emissiveIntensity:.5}),x,1.16,z,{rx:Math.PI/2},.06,10);b.sphere(.03,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.6,outline:false}),x,1.12,z,{cast:false});}
  for(const z of [-1.6,0,1.6])for(const side of [-1,1]){b.box(.42,.05,.42,'#5a3a2a',x+side*.95,.46,z);b.box(.05,.5,.42,'#5a3a2a',x+side*1.15,.72,z);}
  a.obstacles.push([x,0,1.5,4.6]);}
 // v0.12: three readers at the long tables, away from anything you might want to pick up.
 addExtra(a,6,-3.55,-1.6,Math.PI/2,'read',{seat:true,prop:'book',tint:'#5a3a6a'});addExtra(a,7,-1.65,1.6,-Math.PI/2,'write',{seat:true});b.box(.3,.012,.22,'#fbf7ee',-2.15,.826,1.6,{ry:.08});
 addExtra(a,8,3.55,-1.6,-Math.PI/2,'read',{seat:true,prop:'book',tint:'#8a6a2f'});
 b.box(.3,.06,.22,'#3f5b8f',-2.4,.84,.4,{ry:.3});b.box(.28,.05,.2,'#7a2f2f',-2.75,.83,-.5,{ry:-.2});b.box(.3,.04,.22,'#f3ead3',2.8,.83,.9,{ry:.1});
 // Archive corner: Ines's desk and the microfilm reader.
 b.box(2.2,.85,.8,wood,-5.2,.43,-4.1);b.box(2.3,.06,.9,'#7a5236',-5.2,.88,-4.1);b.box(.5,.35,.4,'#efe2c2',-4.6,1.08,-4.15);b.box(.6,.04,.4,'#f3ead3',-5.6,.92,-4.0,{ry:.2});
 sign(s,'ARCHIVE · PLEASE ASK',2,.3,-5.2,2.4,-6.03,{bg:'#5a3a2a',fg:'#f6e7c4',size:80});
 b.box(.9,.8,.7,'#3a3f4a',-7.1,.4,-1.9);b.box(.8,.7,.6,'#5f6b66',-7.15,1.15,-1.9);b.box(.04,.5,.5,mat('#cfe8d0',{emissive:'#9fd8b0',emissiveIntensity:.9}),-6.74,1.2,-1.9,{cast:false});b.box(.3,.3,.08,'#2f2f2f',-6.9,1.6,-1.9);
 // Campus Time Machine (v0.7): a box of mixed-up objects on the archive desk.
 b.box(.5,.26,.36,'#9a6b47',-5.95,1.04,-3.95);b.box(.52,.03,.38,'#6b4a33',-5.95,1.18,-3.95);b.box(.08,.12,.08,'#c9a04a',-5.75,1.25,-3.9);b.cyl(.04,.14,'#d9d2bf',-6.1,1.26,-3.95,{rz:1.2});sign(s,'TIME MACHINE · 1926–2026',.5,.08,-5.95,1.05,-3.76,{bg:'#5a3a2a',fg:'#f6e7c4',size:50,border:false});
 a.targets.push({id:'act:timemachine',label:'Open Ines’s Campus Time Machine box',pos:V(-5.95,1.1,-3.85),reach:2.6});
 a.obstacles.push([-5.2,-4.1,2.3,.9],[-7.1,-1.9,1,.8]);a.targets.push({id:'microfilm',label:'Use the microfilm reader',pos:V(-6.9,1.2,-1.9),reach:2.6});
 // Section G2 (v0.14-draft): money & GPA workshop table, college-history display, study-skills shelf.
 b.box(1.3,.78,.8,'#7a5236',5.6,.39,-1.0);sign(s,'MONEY & GPA LAB',1.2,.26,5.6,1.05,-1.0,{bg:'#5a3a2a',fg:'#f6e7c4',size:56});
 a.obstacles.push([5.6,-1.0,1.5,1.0]);a.targets.push({id:'act:money',label:'Visit the Money & GPA Lab',pos:V(5.6,1.2,-1.0),reach:2.4});
 b.box(1.2,1.1,.5,'#5a3a2a',-3.4,.55,-4.6);b.box(1.0,.7,.04,'#efe2c2',-3.4,.95,-4.33);sign(s,'COLLEGE HISTORY',1.1,.24,-3.4,1.35,-4.6,{bg:'#5a3a2a',fg:'#f6e7c4',size:56});
 a.obstacles.push([-3.4,-4.6,1.4,.7]);a.targets.push({id:'act:college-history',label:'Study the college-history display',pos:V(-3.4,1.2,-4.3),reach:2.4});
 b.box(1.0,1.7,.35,'#5a3a2a',4.6,.85,3.2);sign(s,'STUDY SKILLS\nTest prep',.9,.3,4.6,1.85,3.2,{bg:'#5a3a2a',fg:'#f6e7c4',size:56});
 a.obstacles.push([4.6,3.2,1.2,.55]);a.targets.push({id:'act:test-prep',label:'Browse the study-skills shelf',pos:V(4.6,1.2,3.2),reach:2.4});
 // Section G3 (v0.14-draft): coding club corner (career try-out).
 // v0.19: moved east (it was at x .6, partly inside the exhibit case at x 0).
 b.box(1.2,.75,.7,'#5a3a2a',2.2,.37,4.0);sign(s,'CODING CLUB\nDeveloper try-out',1.1,.3,2.2,1.05,4.0,{bg:'#5a3a2a',fg:'#f6e7c4',size:52});
 a.obstacles.push([2.2,4.0,1.4,.9]);a.targets.push({id:'act:career-coding',label:'Try a developer ticket',pos:V(2.2,1.2,4.0),reach:2.4});
 const ines=addNpc(a,'ines',person(LOOKS.ines),-5.2,-5,.05);a.targets.push({id:'npc:ines',label:'Talk with Ines',pos:V(-5.2,1.5,-5),reach:3.4});
 {const ib=new Builder(ines.body);ib.box(.02,.3,.02,'#c9a04a',0,1.22,.17);ib.box(.08,.1,.01,'#efe2c2',0,1.06,.18);ib.flush();}
 // Writing Center corner.
 b.cyl(.6,.05,'#7a5236',5,.76,-3.6,{},.6,20);b.cyl(.06,.74,'#4a3022',5,.37,-3.6);for(const [dx,dz] of [[-.9,.2],[.8,.5]]){b.box(.42,.05,.42,'#2f6e5c',5+dx,.46,-3.6+dz);b.box(.42,.5,.05,'#2f6e5c',5+dx,.72,-3.6+dz+.22);}
 b.box(.3,.04,.22,'#f3ead3',5.1,.8,-3.7,{ry:.4});b.box(.02,.02,.16,'#c6683f',4.9,.81,-3.5,{ry:.4});
 sign(s,'WRITING CENTER · DROP IN',2.2,.3,5,2.4,-6.03,{bg:'#2f6e5c',fg:'#f6e7c4',size:80});
 // Study Hall (v0.16): Sam's practice questions at the round table.
 sign(s,'STUDY HALL',.34,.09,4.7,.86,-3.25,{bg:'#2f6e5c',fg:'#f6e7c4',size:40,border:false,ry:-.3});a.targets.push({id:'act:study',label:'Sit down for Sam’s practice questions',pos:V(5,.95,-3.6),reach:2.6});a.circles.push([5,-3.6,.7],[4.1,-3.4,.25],[5.8,-3.1,.25]);
 const sam=addNpc(a,'sam',person(LOOKS.sam),6.1,-4.4,-.7);a.targets.push({id:'npc:sam',label:'Talk with Sam',pos:V(6.1,1.5,-4.4),reach:3.2});
 // Returns cart and the exhibit case.
 b.box(1.2,.06,.55,'#6b4a33',-4.8,.75,3.2);b.box(1.2,.06,.55,'#6b4a33',-4.8,.35,3.2);for(const [dx,dz] of [[-.55,-.22],[.55,-.22],[-.55,.22],[.55,.22]]){b.box(.04,.75,.04,'#3a2a1f',-4.8+dx,.42,3.2+dz);b.sphere(.05,'#2f2f2f',-4.8+dx,.05,3.2+dz);}
 ['#7a2f2f','#2f4a66','#2f6e5c','#8a6a2f','#5a3a6a'].forEach((c,i)=>b.box(.09,.28,.22,c,-5.3+i*.13,.92,3.2,{rz:(i-2)*.05}));
 a.obstacles.push([-4.8,3.2,1.3,.7]);
 b.box(1.1,.9,1.1,wood,0,.45,3.2);b.box(1.2,.08,1.2,'#7a5236',0,.94,3.2);const glassCase=new T.Mesh(new T.BoxGeometry(1,.7,1),mat('#d8eef0',{transparent:true,opacity:.22,outline:false}));glassCase.position.set(0,1.33,3.2);s.add(glassCase);
 const comingSoon=sign(s,'CENTENNIAL EXHIBIT\ncoming soon',.6,.3,0,1.2,3.71,{bg:'#efe2c2',fg:'#5a3a2a',size:90});
 const exhibit=new T.Group();exhibit.position.set(0,.98,3.2);exhibit.visible=false;exhibit.name='exhibit-items';comingSoon.name='coming-soon';s.add(exhibit);
 {const eb=new Builder(exhibit);eb.cyl(.09,.38,'#b87333',-.25,.19,-.1,{rz:Math.PI/2},.09,16);eb.box(.32,.01,.06,'#e9e1cf',.18,.01,.25,{ry:.3});eb.box(.18,.005,.24,'#efe2c2',.25,.01,-.18,{ry:-.3});eb.flush();const d=brassDuck();d.scale.setScalar(.35);d.position.set(.05,0,.05);exhibit.add(d);}
 a.obstacles.push([0,3.2,1.2,1.2]);a.targets.push({id:'exhibit',label:'Look at the exhibit case',pos:V(0,1.3,3.2),reach:2.6});
 b.box(2.2,3,.12,'#5a3a2a',0,1.5,6.05);b.box(1.8,1.2,.06,mat('#ffffff',{map:tex.nightWindow(),basic:true}),0,2.2,5.99,{cast:false});sign(s,'EXIT · LIBRARY HILL',1.6,.22,0,3.25,5.98,{bg:'#5a3a2a',fg:'#f6e7c4',size:64,ry:Math.PI});
 a.targets.push({id:'door:hill',label:'Back out to Library Hill',pos:V(0,1.4,5.8),reach:2.4});
 b.flush();walls.flush();
 const finds=[placeFindable(a,shared,'clover-bookmark',2.85,.86,.95,.4,2.2),placeFindable(a,shared,'library-card-1962',-4.75,.98,3.2,0,2)];
 for(const n of a.npcs)if(!n.extra)blobShadow(s,n.fig.root.position.x,n.fig.root.position.z,.4);
 a.sync=(save:Save)=>{let changed=false;for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}
  const done=save.case2.includes('solved');if(exhibit.visible!==done||comingSoon.visible===done){exhibit.visible=done;comingSoon.visible=!done;changed=true;}return changed;};
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);for(const f of finds)if(f.glint.visible)f.glint.material.opacity=reduced?.7:.7+.3*Math.sin(t*3+f.g.position.x);};
 return a;
}
export type { Figure };
export { findableModel };
