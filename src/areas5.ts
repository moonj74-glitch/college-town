// Level 4 (v0.17): Maple Street on a spring morning after rain, and the Night Bus depot workshop.
// The first morning and the first spring in College Town; months after Centennial Night.
import * as T from 'three';
import { Builder, mat, tex, sign, skyDome, sprite } from './gfx';
import { person, bench, lampPost, nightBus } from './models';
import { V, LOOKS, base, placeFindable, npcLife, addWalkers, addNpc, blobShadow, interiorLights, windowGlow, type Area, type Shared } from './areas';
import { NOTICE4_BODY } from './content';
import type { Save } from './state';

const BLOSSOM=['#f2b8c6','#f7d3dd','#e79db1'];
function blossomTree(b:Builder,x:number,z:number,s=1){b.cyl(.18*s,2.4*s,'#5e4a3c',x,1.2*s,z,{},.12*s,8);
 ([[0,3,0,1.2],[-.7,2.6,.3,.85],[.75,2.8,-.2,.9],[.2,3.7,.2,.8],[-.3,3.1,-.6,.75]] as const).forEach(([dx,dy,dz,r],i)=>b.blob(r*s,BLOSSOM[i%3],x+dx*s,dy*s,z+dz*s,{},2));}
// A puddle that holds the morning sky: flat, pale and a little bright, cheap on phones.
const puddleMat=()=>mat('#bcd4e6',{emissive:'#9fc0dc',emissiveIntensity:.45,outline:false});
function puddle(s:T.Scene,x:number,z:number,w:number,d:number,y=.012){const m=new T.Mesh(new T.CircleGeometry(.5,24),puddleMat());m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);m.receiveShadow=false;s.add(m);}
// The printed timetable at the stop, with the riders' notes taped on; the corrected notice once it is posted.
function timetableTexture(posted:boolean){const c=document.createElement('canvas');c.width=420;c.height=560;const x=c.getContext('2d')!;
 x.fillStyle='#f4efe2';x.fillRect(0,0,420,560);x.fillStyle='#31564d';x.fillRect(0,0,420,74);x.fillStyle='#f8e8bf';x.font='bold 30px Georgia';x.textAlign='center';x.fillText('NIGHT BUS',210,34);x.font='18px Georgia';x.fillText('MAPLE STREET STOP',210,60);
 x.fillStyle='#2a3a34';x.font='22px Georgia';['Arrives nightly','9:40 pm','','Old Quad · Library Hill','Maple Street · Home'].forEach((l,i)=>x.fillText(l,210,120+i*34));
 x.font='italic 15px Georgia';x.fillStyle='#6b6b60';x.fillText('Printed spring 2019',210,300);
 const note=(t:string,px:number,py:number,r:number,bg:string)=>{x.save();x.translate(px,py);x.rotate(r);x.fillStyle=bg;x.fillRect(-78,-34,156,68);x.fillStyle='#3a2a2a';x.font='bold 17px sans-serif';t.split('\n').forEach((l,i)=>x.fillText(l,0,-6+i*22));x.restore();};
 if(posted){x.save();x.translate(210,440);x.rotate(-.02);x.fillStyle='#fffdf6';x.fillRect(-190,-100,380,200);x.strokeStyle='#31564d';x.lineWidth=4;x.strokeRect(-190,-100,380,200);x.fillStyle='#31564d';x.font='bold 18px Georgia';x.fillText('THURSDAYS · MARKET NIGHTS',0,-68);x.font='15px Georgia';x.fillStyle='#2a3a34';
  const words=NOTICE4_BODY.split(' ');let line='',y=-38;for(const w of words){if(x.measureText(line+w).width>340){x.fillText(line.trim(),0,y);y+=22;line='';}line+=w+' ';}x.fillText(line.trim(),0,y);x.restore();}
 else{note('ALWAYS\nLATE!!',110,380,-.12,'#f6d58a');note('Waited\nforever Thurs.',300,400,.1,'#c9e0f0');note('Is this timetable\nfiction?',200,490,-.04,'#f6c8c8');}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}

export function buildStreet(shared:Shared):Area{
 const a=base('street','stone'),s=a.scene,b=new Builder(s);
 a.bounds=[-15,15,-4.6,10.4];
 const arrive:[number,number,number]=[-3.4,4.4,-1.25];a.spawns={quad:arrive,hill:arrive,party:arrive,depot:[13,-3.4,Math.PI]};
 // A bright, cool morning: low sun from the east, a washed sky, a few soft clouds.
 s.fog=new T.Fog('#dfe9ee',40,140);skyDome(s,'#78acd8','#c4dcec','#f1efe2','#a7b8a0');
 const sun=new T.DirectionalLight('#fff3dc',2.6);sun.position.set(22,12,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:20,bottom:-20,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;s.add(sun);
 s.add(new T.HemisphereLight('#e8f1ff','#8d9b7c',1.8));const fill=new T.DirectionalLight('#cfe0f2',.5);fill.position.set(-12,6,-10);s.add(fill);
 s.add(sprite(tex.glow('#fffbeeff','#fff2c800'),80,20,24,26,26));
 const cloud=tex.cloud();const clouds=[[-50,40,-90,36],[40,46,-100,42],[95,34,-20,30],[-70,38,70,34]].map(([x,y,z,w])=>{const c=sprite(cloud,x,y,z,w,w/2,{opacity:.9});s.add(c);return c;});
 // Ground: the road (this is the block that closes on market nights), sidewalks, curbs, grass to the south.
 const walk=mat('#ffffff',{map:tex.paving('#cfc9bb','#aaa496'),outline:false}),grass=mat('#ffffff',{map:tex.grass('#7fa266'),outline:false});
 b.box(200,.1,90,grass,0,-.08,52,{tile:4,cast:false});b.box(200,.1,90,grass,0,-.08,-55,{tile:4,cast:false});
 b.box(60,.1,7,mat('#ffffff',{map:tex.asphalt(),outline:false}),0,-.05,0,{tile:3,cast:false});for(let x=-24;x<=24;x+=4)b.box(1.8,.02,.16,'#ebe3c8',x,.01,0,{cast:false});
 b.box(60,.12,2.4,walk,0,-.02,-4.7,{tile:2,cast:false});b.box(60,.12,2.6,walk,0,-.02,4.8,{tile:2,cast:false});
 for(const z of [-3.5,3.5])b.box(60,.18,.22,'#c4bcaa',0,0,z,{cast:false});
 // North side: the apartments, the bookstore, the bike shop and the depot at the east end.
 const glass=mat('#ffffff',{map:tex.glass()}),shop=mat('#ffffff',{map:tex.interior('#ffe3b5','cafe'),emissive:'#ffcf8a',emissiveIntensity:.18});
 b.box(8,9,6,mat('#ffffff',{map:tex.brick('#b5715a','#d8c7b4')}),-10,4.5,-9,{tile:3});for(let i=0;i<4;i++)for(const y of [2.3,4.9,7.4])b.box(1.1,1.4,.1,glass,-13+i*2,y,-5.95,{cast:false});
 b.box(1.6,2.4,.12,'#3f5b8f',-10,1.2,-5.94);sign(s,'MAPLE STREET APARTMENTS',3.6,.36,-10,2.8,-5.9,{bg:'#efe1be',fg:'#315549',size:64});
 a.targets.push({id:'mapleapts',label:'Look at the Maple Street Apartments',pos:V(-10,1.5,-5.7),reach:2.8});
 b.box(7,6,6,mat('#ffffff',{map:tex.plaster('#efe4c8')}),-1.5,3,-9,{tile:2});b.box(5.6,2.2,.1,shop,-1.5,1.6,-5.95,{cast:false});b.box(1.1,2.4,.12,'#6b2f2f',1.2,1.2,-5.94);
 b.box(6.4,.08,1.3,mat('#ffffff',{map:tex.stripes('#6b2f2f','#efe4c8',9)}),-1.5,3.1,-5.4,{rx:.3});sign(s,'SECOND CHAPTER BOOKS',4.2,.5,-1.5,3.9,-5.94,{bg:'#6b2f2f',fg:'#f6e7c4',size:72});
 a.targets.push({id:'bookshop',label:'Look in the bookstore window',pos:V(-2.6,1.6,-5.8),reach:2.6});
 b.box(6,5.5,6,mat('#ffffff',{map:tex.plaster('#9cc0b8')}),5.5,2.75,-9,{tile:2});b.box(4,2,.1,glass,4.8,1.5,-5.95,{cast:false});b.box(1,2.3,.12,'#2f453d',7.6,1.15,-5.94);
 sign(s,'SPOKE & WHEEL\nbikes · repairs',3.4,.8,5.5,3.6,-5.94,{bg:'#2f453d',fg:'#f6e7c4',size:70});
 a.targets.push({id:'bikeshop',label:'Look in the bike shop window',pos:V(4.8,1.5,-5.8),reach:2.6});
 const corr=mat('#ffffff',{map:tex.stripes('#8fa29a','#7c8f87',18)});b.box(7,6.5,7,corr,13.5,3.25,-9.4,{tile:1});b.box(4.4,4,.12,'#5a6660',13,2,-5.88);for(let i=0;i<8;i++)b.box(4.3,.04,.02,'#4a5550',13,.4+i*.48,-5.8,{cast:false});
 sign(s,'NIGHT BUS DEPOT',4,.5,13,4.6,-5.86,{bg:'#31564d',fg:'#f8e8bf',size:76});
 a.targets.push({id:'door:depot',label:'Go into the Night Bus depot',pos:V(13,1.6,-5.7),reach:3});
 // The bookstore's sidewalk cart and bench (someone left a library book), the bike rack.
 b.box(1,.06,.55,'#8a5f40',-3.4,.8,-4.3);b.box(.06,.8,.5,'#6b4a33',-3.85,.4,-4.3);b.box(.06,.8,.5,'#6b4a33',-2.95,.4,-4.3);for(let i=0;i<5;i++)b.box(.16,.24,.22,['#3f5b8f','#c6683f','#2f6e5c','#e9c46a','#8b4f7a'][i],-3.75+i*.18,.95,-4.3,{rz:(i-2)*.06});
 a.obstacles.push([-3.4,-4.3,1.1,.6]);
 bench(b,1,-4.3,0,2);a.obstacles.push([1,-4.3,2.1,.8]);b.box(.24,.04,.32,'#2f5f9f',1.55,.53,-4.25,{ry:.3});
 for(let i=0;i<4;i++){b.add(new T.TorusGeometry(.38,.03,6,16,Math.PI),mat('#9aa3a6'),5.6+i*.7,0,-4.3,{});}a.obstacles.push([6.65,-4.3,3,.4]);
 {const fr='#c6683f';b.cyl(.34,.04,'#2a2a2a',5.85,.34,-4.0,{rx:Math.PI/2},.34,16);b.cyl(.34,.04,'#2a2a2a',6.95,.34,-4.0,{rx:Math.PI/2},.34,16);b.box(1.1,.05,.05,fr,6.4,.62,-4.0,{rz:.2});b.box(.05,.5,.05,fr,6.2,.6,-4.0);b.box(.32,.05,.06,'#2a2a2a',6.2,.88,-4.0);}
 b.box(.5,.36,.4,'#a77a55',8.4,.18,-4.1);a.obstacles.push([8.4,-4.1,.6,.5]);
 // The market banner over the road, and the small sign at its post.
 for(const z of [-3.7,3.7]){b.cyl(.07,4.4,'#2f453d',1,2.2,z);a.circles.push([1,z,.15]);}
 for(const ry of [0,Math.PI])sign(s,'MAPLE ST. FARMERS’ MARKET · THURSDAYS 5–10 PM\nTHIS BLOCK CLOSED TO TRAFFIC',7,.9,1,3.7,ry?-.01:.01,{bg:'#e9c46a',fg:'#3a2a1f',size:60,ry});
 sign(s,'MARKET\nThursdays\nsince 2023',.5,.6,1,1.6,3.8,{bg:'#e9c46a',fg:'#3a2a1f',size:56});
 a.targets.push({id:'banner',label:'Read the market sign',pos:V(1,1.6,3.85),reach:2.6});
 // The power post Rosa is testing.
 b.box(.4,1,.3,'#5a6660',-1.6,.5,5.5);b.box(.3,.2,.04,'#e5c33a',-1.6,.8,5.34,{cast:false});a.obstacles.push([-1.6,5.5,.5,.4]);
 // The bus stop: shelter, bench, the timetable board and the Night Bus at the curb.
 b.box(3.6,.1,1.4,'#2f453d',-6.5,2.6,6.3);for(const x of [-8.2,-4.8])b.box(.08,2.6,.08,'#2f453d',x,1.3,6.9);b.box(3.4,1.7,.04,mat('#9fb4c8',{transparent:true,opacity:.35}),-6.5,1.5,7);
 bench(b,-6.5,6.5,Math.PI,2.2);a.obstacles.push([-6.5,6.6,3.6,1]);
 b.cyl(.05,3.3,'#31564d',-9,1.65,5.2);a.circles.push([-9,5.2,.12]);sign(s,'NIGHT BUS\nMAPLE ST. · HOME',1.6,.75,-9,2.9,5.13,{bg:'#31564d',fg:'#f8e8bf',size:78,ry:Math.PI});
 b.box(.9,1.2,.08,'#31564d',-3.8,1.5,5.25);b.cyl(.04,1,'#31564d',-3.8,.5,5.25);a.circles.push([-3.8,5.25,.15]);
 const board=new T.Mesh(new T.PlaneGeometry(.78,1.04),mat('#ffffff',{map:timetableTexture(false),basic:true}));board.position.set(-3.8,1.5,5.2);board.rotation.y=Math.PI;s.add(board);let posted=false;
 a.targets.push({id:'act:timetable',label:'Read the timetable at the stop',pos:V(-3.8,1.5,5.15),reach:2.6});
 const bus=nightBus(false);bus.position.set(-7.2,0,1.9);s.add(bus);a.obstacles.push([-7.2,1.9,10.2,2.7]);
 a.targets.push({id:'bus',label:'Wait for the Night Bus',pos:V(-6.5,1.4,5.6),reach:2.8});
 // The community garden at the west end: raised beds behind a low fence.
 b.box(6,.12,4.4,grass,-11.8,0,8.2,{tile:2,cast:false});
 for(const [x,z] of [[-13.4,7.4],[-10.2,7.4],[-11.8,9.4]] as [number,number][]){b.box(2.2,.4,1,'#8a5f40',x,.2,z);b.box(2.05,.06,.85,'#4f3a2a',x,.41,z,{cast:false});for(let i=0;i<6;i++)b.cone(.07,.25,'#6f9a4f',x-.8+i*.32,.55,z+(i%2?.18:-.18),{},5);a.obstacles.push([x,z,2.3,1.1]);}
 for(const [x,z,w,d] of [[-11.8,5.95,4,.06],[-14.85,8.2,.06,4.4]] as [number,number,number,number][]){b.box(w,.5,d,'#efe4c8',x,.25,z,{cast:false});a.obstacles.push([x,z,w+.04,d+.04]);}
 sign(s,'MAPLE ST. COMMUNITY GARDEN\ntake a seed, plant a seed',2.6,.55,-11.8,.85,5.9,{bg:'#2f6e5c',fg:'#f6e7c4',size:58,ry:Math.PI});
 a.targets.push({id:'garden',label:'Look at the community garden',pos:V(-11.8,.8,6.1),reach:2.6});
 // Dev's Night Owl, parked for the morning.
 b.box(5,2.4,2.4,'#2f6e5c',10.5,1.65,8);b.box(5.02,.25,2.42,'#f3ead3',10.5,1.2,8);b.box(2.6,1.1,.06,mat('#ffffff',{map:tex.interior('#ffcf8a','cafe'),emissive:'#ffb85a',emissiveIntensity:.25}),10.5,2,6.78,{cast:false});b.box(2.8,.06,.5,'#c9a46a',10.5,1.35,6.6);
 b.box(3,.06,1.2,mat('#ffffff',{map:tex.stripes('#c6683f','#f3ead3',8)}),10.5,3.05,6.4,{rx:-.35});for(const x of [8.7,12.3])for(const z of [6.85,9.15])b.cyl(.42,.3,'#1f2422',x,.42,z,{rx:Math.PI/2},.42,14);
 sign(s,'THE NIGHT OWL\nmorning tea · steamed buns',2.6,.7,10.5,3.4,6.75,{bg:'#1f2a26',fg:'#f6d58a',size:72});a.obstacles.push([10.5,8,5.2,2.6]);
 a.targets.push({id:'owl',label:'Look at the Night Owl’s morning menu',pos:V(10.5,1.6,6.6),reach:2.8});
 // Blossom, lamps, puddles and fallen petals.
 for(const [x,z] of [[-2.6,8.8],[3.2,8.9],[6.8,9.6],[-14.2,-4.9]] as [number,number][]){blossomTree(b,x,z,.95);a.circles.push([x,z,.4]);}
 for(const [x,z] of [[-4.9,4.2],[6,4.2],[-6.4,-4.2],[3.4,-4.2]] as [number,number][]){lampPost(b,x,z);a.circles.push([x,z,.25]);}
 for(const [x,z,w,d] of [[-1.2,1.3,2.4,1.1],[5.6,-.9,1.7,.9],[-11,-2.2,2,1],[8.4,4.6,1.3,.7],[2.2,-4.5,1,.5],[-4.6,-1.6,1.4,.7]] as [number,number,number,number][])puddle(s,x,z,w,d,z>3.4||z<-3.4?.05:.012);
 {const pink=mat('#f4c4d0',{outline:false});for(let i=0;i<70;i++){const q=i*2.39996,r=(i*37%23)/23*4,cx=[-2.6,3.2,6.8][i%3],cz=[8.8,8.9,9.6][i%3];b.box(.07,.005,.05,pink,cx+Math.cos(q)*r,.07,Math.max(4.1,cz+Math.sin(q)*r*.7-1.5),{ry:q,cast:false});}}
 for(let i=0;i<16;i++){const x=-34+i*4.6,h=5+(i*7%6);b.box(4,h,4,mat(['#c9b9a0','#b9a58c','#d6c8ad'][i%3],{outline:false}),x,h/2,-18,{cast:false,receive:false});b.box(4,h-1,4,mat(['#b7c4bc','#c9b9a0'][i%2],{outline:false}),x+2,(h-1)/2,22,{cast:false,receive:false});}
 b.flush();
 // Petals drifting down from the trees.
 const petalCount=40,petalGeo=new T.BufferGeometry(),petalPos=new Float32Array(petalCount*3),seeds:number[][]=[];
 for(let i=0;i<petalCount;i++){const k=i%3;seeds.push([[-2.6,3.2,6.8][k]+(Math.random()-.5)*3,[8.8,8.9,9.6][k]+(Math.random()-.5)*2.4,Math.random()*10,.2+Math.random()*.25]);petalPos.set([seeds[i][0],3,seeds[i][1]],i*3);}
 petalGeo.setAttribute('position',new T.BufferAttribute(petalPos,3));const petals=new T.Points(petalGeo,new T.PointsMaterial({color:'#f7cbd6',size:.07,transparent:true,depthWrite:false}));s.add(petals);
 // Findables and people.
 const finds=[placeFindable(a,shared,'transfer-slip',-5.1,.05,5.6,.5,2.2),placeFindable(a,shared,'seed-packet',-10.2,.45,7.05,.2,2.2),placeFindable(a,shared,'shop-bookmark',-3.05,.84,-4.15,.1,2),
  placeFindable(a,shared,'bike-bell',8.4,.37,-4.1,0,2),placeFindable(a,shared,'pressed-blossom',1.55,.56,-4.25,.3,2)];
 addNpc(a,'rosa',person(LOOKS.rosa),-1.6,4.75,0);a.targets.push({id:'npc:rosa',label:'Talk with Rosa',pos:V(-1.6,1.5,4.75),reach:3});
 addNpc(a,'theo',person(LOOKS.theo),4.4,4.7,.15);a.targets.push({id:'npc:theo',label:'Talk with Theo',pos:V(4.4,1.5,4.7),reach:3});
 addNpc(a,'dev',person(LOOKS.dev),8.2,6.1,-.5);a.targets.push({id:'npc:dev',label:'Talk with Dev',pos:V(8.2,1.5,6.1),reach:3});
 addNpc(a,'sam',person(LOOKS.sam),-.6,-3.9,Math.PI-.4);a.targets.push({id:'npc:sam',label:'Talk with Sam',pos:V(-.6,1.5,-3.9),reach:3});
 for(const n of a.npcs)blobShadow(s,n.fig.root.position.x,n.fig.root.position.z,.4);
 a.sync=(save:Save)=>{let changed=false;for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}
  const p=save.case4.includes('solved');if(p!==posted){posted=p;const m=board.material as T.MeshBasicMaterial;m.map?.dispose();board.material=new T.MeshBasicMaterial({map:timetableTexture(p)});changed=true;}return changed;};
 const walkers=addWalkers(a,[0,2],[[-12,-4.2],[-5,-4.6],[2.8,-4.6],[10,-4.2],[9,4.4],[2,4.6],[-6,4.3],[-12,4.4]]);a.walkers=walkers;
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);for(const w of walkers)w.update(a,cam,dt,t,reduced,walkers);for(const f of finds)if(f.glint.visible)f.glint.material.opacity=reduced?.7:.7+.3*Math.sin(t*3+f.g.position.x);
  if(reduced)return;clouds.forEach((c,i)=>{c.position.x+=dt*(.25+i*.05);if(c.position.x>140)c.position.x=-140;});
  for(let i=0;i<petalCount;i++){const p=seeds[i],fall=((t*p[3]+p[2])%10)/10;petalPos[i*3]=p[0]+Math.sin(t*.8+p[2])*.4;petalPos[i*3+1]=3.2-fall*3.1;petalPos[i*3+2]=p[1]-fall*1.2;}petalGeo.attributes.position.needsUpdate=true;};
 return a;
}

export function buildDepot(shared:Shared):Area{
 const a=base('depot','stone'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-6,6,-4.4,4.4];a.spawns={street:[-3.4,3.5,-.9]};interiorLights(s,[6,10,9],'#eef3f6','#7c7a70');
 const W=12.4,D=9.2,H=5;
 b.box(W+.4,.1,D+.4,mat('#ffffff',{map:tex.paving('#a9a8a0','#93928a'),outline:false}),0,-.05,0,{tile:3,cast:false});
 const wall=mat('#ffffff',{map:tex.plaster('#d9ddd6')});
 for(const [x,z,w,d] of [[0,-D/2-.15,W+.4,.3],[0,D/2+.15,W+.4,.3],[-W/2-.15,0,.3,D+.4],[W/2+.15,0,.3,D+.4]] as [number,number,number,number][])walls.box(w,H,d,wall,x,H/2,z,{tile:2.4,cast:false});
 walls.box(W+.4,.2,D+.4,mat('#ffffff',{map:tex.plaster('#eef0ea')}),0,H,0,{cast:false});
 for(const x of [-4,0,4])windowGlow(b,x,4,-4.58,2.4,.8);
 // The bay: Bus 7 over the inspection pit, with its yellow-and-black edges.
 const pit='#2a2a2a',edge=mat('#ffffff',{map:tex.stripes('#e5c33a','#2a2a2a',14),outline:false});
 b.box(8,.02,1.3,pit,-1,.005,-.6,{cast:false});for(const z of [-1.33,.13])b.box(8,.03,.16,edge,-1,.015,z,{cast:false});
 const bus=nightBus(false);bus.position.set(-1,0,-.6);s.add(bus);a.obstacles.push([-1,-.6,10.2,2.8]);
 sign(s,'BUS 7',.9,.4,4.03,2.95,-.6,{bg:'#1f2a26',fg:'#f6d58a',size:80,ry:Math.PI/2});
 // The parts wall, and the shelf above it where an old token turned up.
 b.box(7,2.4,.06,mat('#ffffff',{map:tex.stripes('#c9b48f','#bba57f',40)}),-1.5,1.5,-4.55,{cast:false});
 for(const y of [.9,1.5])b.box(6.6,.05,.4,'#8a7a66',-1.5,y,-4.35);b.box(4,.06,.35,'#8a7a66',2.4,2.05,-4.38);
 for(let i=0;i<10;i++)b.box(.4,.3,.3,['#c6683f','#3f5b8f','#e9c46a','#6f8d80'][i%4],-4.4+i*.62,i%2?1.69:1.09,-4.35);
 for(let i=0;i<3;i++)b.cyl(.45,.3,'#1f2422',-5.3,.15+i*.3,-3.6,{},.45,16);a.circles.push([-5.3,-3.6,.5]);a.obstacles.push([-1.5,-4.35,6.7,.45]);
 a.targets.push({id:'parts',label:'Look at the parts wall',pos:V(-1.5,1.3,-4.2),reach:2.6});
 // The workbench on the west wall.
 b.box(.8,.9,2.6,'#8a5f40',-5.6,.45,2.2);b.box(.04,1.2,2.4,'#5a6660',-5.98,1.7,2.2);for(let i=0;i<6;i++)b.box(.03,.35,.06,'#9aa3a6',-5.94,1.6+(i%2)*.4,1.4+i*.3);a.obstacles.push([-5.6,2.2,.9,2.7]);
 sign(s,'DAYS SINCE A SKIPPED CHECKLIST\n412',1.6,.6,-3,3.3,4.58,{bg:'#fffdf6',fg:'#31564d',size:64,ry:Math.PI});
 // The dispatcher's window on the east wall, the counter with Lou's log, and the departures board.
 b.box(.1,1.4,2.2,mat('#cfe0ea',{transparent:true,opacity:.45}),6.12,1.8,1.8,{cast:false});b.box(.14,.1,2.4,'#31564d',6.1,2.55,1.8);b.box(.14,.1,2.4,'#31564d',6.1,1.05,1.8);
 sign(s,'DISPATCH',1,.25,6.08,2.8,1.8,{bg:'#31564d',fg:'#f8e8bf',size:70,ry:-Math.PI/2});
 b.box(.8,1,2.4,'#6f8d80',5.6,.5,1.8);b.box(.86,.05,2.46,'#c9a46a',5.6,1.02,1.8);a.obstacles.push([5.6,1.8,.9,2.5]);
 b.box(.34,.04,.46,'#3a2a1f',5.55,1.06,1.4,{ry:.2});b.box(.3,.01,.42,'#f4efe2',5.55,1.085,1.4,{ry:.2,cast:false});b.cyl(.05,.11,'#e9e1cf',5.6,1.1,2.3);
 a.targets.push({id:'act:latelog',label:'Read Lou’s departure log',pos:V(5.55,1.1,1.4),reach:2.4});
 sign(s,'DEPARTURES\n9:40 pm · nightly\nOLD QUAD · LIBRARY HILL\nMAPLE ST. · HOME',1.4,1,6.08,2,-1.6,{bg:'#1f2a26',fg:'#f6d58a',size:56,ry:-Math.PI/2});
 const posted=sign(s,'THURSDAYS · MARKET NIGHTS\nBus comes round by Birch St.\nMaple St. stop about 9:52',1.2,.6,6.07,1.75,.25,{bg:'#fffdf6',fg:'#31564d',size:52,ry:-Math.PI/2});posted.visible=false;
 // The door back out to Maple Street.
 b.box(2.6,3,.12,'#5a6660',-3.4,1.5,4.58);b.box(1.6,.9,.06,mat('#ffffff',{map:tex.glow('#fff6dc','#f5d9a6'),basic:true}),-3.4,2.3,4.5,{cast:false});
 sign(s,'TO MAPLE STREET',1.6,.22,-3.4,3.2,4.5,{bg:'#31564d',fg:'#f5e7c3',size:64,ry:Math.PI});
 a.targets.push({id:'door:street',label:'Back out to Maple Street',pos:V(-3.4,1.4,4.4),reach:2.4});
 b.flush();walls.flush();s.traverse(o=>{if((o as T.Mesh).isMesh&&o.parent===s&&!o.castShadow)o.receiveShadow=true;});
 const finds=[placeFindable(a,shared,'streetcar-token',2.8,2.09,-4.3,.4,2.4)];
 addNpc(a,'lou',person(LOOKS.lou),4.6,2.6,Math.PI/2+.5);a.targets.push({id:'npc:lou',label:'Talk with Lou',pos:V(4.6,1.5,2.6),reach:3});
 const noor=addNpc(a,'noor',person(LOOKS.noor),2.2,1.5,Math.PI-.3);a.targets.push({id:'npc:noor',label:'Talk with Noor',pos:V(2.2,1.5,1.5),reach:3});
 {const nb=new Builder(noor.body);nb.box(.3,.4,.03,'#8a5f40',0,.95,.16);nb.box(.26,.34,.01,'#f4efe2',0,.96,.18,{cast:false});nb.flush();}
 b.box(.6,.35,.35,'#b8473a',3.1,.18,2.2);b.flush();a.obstacles.push([3.1,2.2,.7,.45]);
 for(const n of a.npcs)blobShadow(s,n.fig.root.position.x,n.fig.root.position.z,.4);
 a.sync=(save:Save)=>{let changed=false;for(const f of finds){const vis=!shared.owned.has(f.id);if(f.g.visible!==vis){f.g.visible=vis;f.glint.visible=vis;changed=true;}}
  const p=save.case4.includes('solved');if(posted.visible!==p){posted.visible=p;changed=true;}return changed;};
 a.update=(dt,t,cam,reduced)=>{npcLife(a.npcs,cam,t,dt,reduced);for(const f of finds)if(f.glint.visible)f.glint.material.opacity=reduced?.7:.7+.3*Math.sin(t*3);};
 return a;
}
