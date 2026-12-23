// Campus Life (v0.7): the Student Commons, Apartment 3B on Maple Street, and the new spots on the quad
// (the Commons gate, the crosswalk, the Beanery chess table, the ecology field kit and the pop-up stand).
import * as T from 'three';
import { Builder, Paint, mat, tex, sign } from './gfx';
import { person, planter, findableModel, disposeModel, decorModel, displayModel } from './models';
import { PAINTS, CORE_FINDS, ACT_IDS, keepsakeInfo } from './content';
import { base, addNpc, addExtra, blobShadow, interiorLights, windowGlow, lightShaft, npcLife, V, LOOKS, type Area, type Rect, type Shared, type Target } from './areas';
import { zineTexture, paintZineTexture } from './zineArt';
import type { Save } from './state';
import { BEDS, cellSpot, samples, surveyLeft, onSamples, type PlotId, type Species } from './acts/ecology';

export const ADEYEMI={skin:'#7d4a30',hair:'#2a1d18',style:'bun',top:'#e9e1cf',coat:'#3f5b8f',bottom:'#3a3f4a',shoes:'#2a2a2a',glasses:'round'} as const;

function room(s:T.Scene,b:Builder,walls:Builder,w:number,d:number,h:number,floorColor:string,wallColor:string){
 b.box(w+.4,.1,d+.4,mat('#ffffff',{map:tex.planks(floorColor),outline:false}),0,-.05,0,{tile:3,cast:false});
 const wall=mat('#ffffff',{map:tex.plaster(wallColor)});
 for(const [x,z,ww,dd] of [[0,-d/2-.15,w+.4,.3],[0,d/2+.15,w+.4,.3],[-w/2-.15,0,.3,d+.4],[w/2+.15,0,.3,d+.4]] as Rect[])walls.box(ww,h,dd,wall,x,h/2,z,{tile:2.4,cast:false});
 walls.box(w+.4,.2,d+.4,mat('#ffffff',{map:tex.plaster('#f1e9d8')}),0,h,0,{cast:false});
 return wall;
}
function door(s:T.Scene,b:Builder,z:number,label:string,x=0,tall=3){
 b.box(1.9*tall/3,tall,.12,'#315b50',x,tall/2,z);b.box(1.2,1,.06,mat('#ffffff',{map:tex.glow('#fff6dc','#f5d9a6'),basic:true}),x,tall-.8,z-.07,{cast:false});b.sphere(.06,'#e2b44c',x+.6,1.1,z-.1);
 sign(s,label,1.8,.22,x,tall+.2,z-.08,{bg:'#315b50',fg:'#f5e7c3',size:64,ry:Math.PI});
}

// One big, bright room with five stations around the walls.
export function buildCommons(_shared:Shared):Area{
 const a=base('commons','wood'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-7.4,7.4,-4.4,4.4];a.spawns={quad:[0,3.7,0]};interiorLights(s,[4,10,-14],'#fff3e2','#8f8270');
 room(s,b,walls,15.2,9.2,4.2,'#c49a6c','#efe4cc');
 for(let x=-6;x<=6;x+=3)b.box(.25,.3,9,'#6b4a33',x,3.95,0,{cast:false});
 for(const x of [-4.2,0,4.2]){windowGlow(b,x,2.4,-4.58,2.2,2.2);b.box(2.4,.1,.08,'#f4eee0',x,3.55,-4.55);b.box(.08,2.3,.08,'#f4eee0',x,2.4,-4.55);b.box(2.3,.08,.08,'#f4eee0',x,2.6,-4.55);b.box(2.4,.12,.3,'#efe1be',x,1.25,-4.6);lightShaft(s,x+.3,-3,2,3.2);}
 door(s,b,4.72,'EXIT · BACK TO THE QUAD');a.targets.push({id:'door:quad',label:'Back to the quad',pos:V(0,1.4,4.4),reach:2.4});
 sign(s,'STUDENT COMMONS · EST. 1926',3.6,.42,0,3.55,-4.72,{bg:'#315b50',fg:'#f5e7c3',size:78});
 // Counseling desk (west).
 b.box(2.2,.08,1,'#b98e62',-5.6,.9,-1.6);b.box(2.1,.86,.9,'#8a5f40',-5.6,.45,-1.6);b.box(.5,.35,.04,mat('#9ad1c9',{emissive:'#5fb3a3',emissiveIntensity:.5}),-6,1.15,-1.9);
 for(let i=0;i<5;i++)b.box(.3,.04,.22,['#e9c46a','#c98bc2','#9ac6c5','#e6a07a','#9bbf8a'][i],-5.2,.96+i*.045,-1.5,{ry:i*.15});
 b.box(.06,1.6,2.4,'#c9a46a',-7.42,2,-1.6);for(let i=0;i<8;i++)b.box(.03,.3,.24,['#fff3c8','#d9ecf2','#f6d5c8','#e8f0d4'][i%4],-7.38,1.5+(i%2)*.55,-2.5+Math.floor(i/2)*.5);
 sign(s,'COUNSELING\nCareers & pathways',1.6,.6,-7.38,3,-1.6,{bg:'#3f5b8f',fg:'#f6e7c4',size:72,ry:Math.PI/2});
 const ade=addNpc(a,'adeyemi',person(ADEYEMI),-6.5,-1.6,Math.PI/2);blobShadow(s,-6.5,-1.6,.4);a.obstacles.push([-5.6,-1.6,2.3,1.1],[-6.5,-1.6,.6,.6]);
 a.targets.push({id:'act:counselor',label:'Open the Counselor’s Files',pos:V(-5.6,1.3,-1.6),reach:2.6});
 // Bursar's window (north, left).
 b.box(2.6,1.05,.7,'#6f8d80',-1.8,.52,-4.1);b.box(2.7,.06,.8,'#e9e1cf',-1.8,1.07,-4.1);b.box(2.4,1.2,.04,mat('#cfe6e6',{transparent:true,opacity:.5}),-1.8,1.7,-4.4,{cast:false});
 sign(s,'BURSAR · FINANCIAL AID',2.4,.32,-1.8,2.55,-4.42,{bg:'#2f453d',fg:'#f5e7c3',size:74});sign(s,'Ask about grants first.',1.2,.16,-1.8,1.25,-3.7,{bg:'#efe1be',fg:'#315549',size:60,ry:0});
 a.obstacles.push([-1.8,-4.1,2.8,.9]);a.targets.push({id:'act:aid',label:'Visit the Bursar’s Aid Lab',pos:V(-1.8,1.3,-3.8),reach:2.6});
 // Wellness Center (north, right): a quiet corner.
 b.box(3,.02,2.2,mat('#ffffff',{map:tex.stripes('#9bbf8a','#eef0e4',6),outline:false}),3.6,.01,-3.2,{cast:false});
 for(const x of [2.7,4.5]){b.blob(.42,'#c98bc2',x,.3,-3.4,{scale:[1,.6,1]},2);}b.cyl(.18,.35,'#b7714a',5.6,.17,-3.9);for(let i=0;i<7;i++){const q=i/7*Math.PI*2;b.cone(.06,.5,'#5f8a4f',5.6+Math.cos(q)*.1,.6,-3.9+Math.sin(q)*.1,{rx:Math.sin(q)*.6,rz:-Math.cos(q)*.6});}
 sign(s,'WELLNESS CENTER\nRest · Move · Talk',2,.6,3.6,2.6,-4.72,{bg:'#6f8d80',fg:'#f6f1e2',size:72});
 a.obstacles.push([2.7,-3.4,.9,.9],[4.5,-3.4,.9,.9]);a.targets.push({id:'act:wellness',label:'Step into the Wellness Center',pos:V(3.6,1.2,-3.3),reach:2.8});
 // Section G1 (v0.14-draft): safety peer-educator table + health-resource shelf, same Commons
 // venue, no new building system. Wording DRAFT awaiting Jason's audio review (REVIEW_SHEET.md).
 // Platform builds that omit the sexual-health module must omit its target and registration too.
 b.box(1.2,.75,.7,'#c9a86a',5.4,.37,-2.2);sign(s,'SAFETY\nPeer educators',1.1,.3,5.4,1.0,-2.2,{bg:'#6f8d80',fg:'#f6f1e2',size:60});
 a.obstacles.push([5.4,-2.2,1.4,.9]);a.targets.push({id:'act:safety',label:'Talk to the safety peer educators',pos:V(5.4,1.2,-2.2),reach:2.4});
 b.box(1.0,1.6,.35,'#9bbf8a',2.2,.8,-1.6);sign(s,'HEALTH\nRESOURCES',.9,.3,2.2,1.75,-1.6,{bg:'#6f8d80',fg:'#f6f1e2',size:60});
 a.obstacles.push([2.2,-1.6,1.2,.55]);a.targets.push({id:'act:sexual-health',label:'Browse the health-resource shelf',pos:V(2.2,1.2,-1.6),reach:2.4});
 // Section G2 (v0.14-draft): admissions table, advising board, drinking-law & safety table.
 b.box(1.3,.78,.8,'#b98e62',-3.2,.39,1.4);sign(s,'ADMISSIONS\nApplications & letters',1.2,.3,-3.2,1.05,1.4,{bg:'#3f5b8f',fg:'#f6e7c4',size:60});
 a.obstacles.push([-3.2,1.4,1.5,1.0]);a.targets.push({id:'act:applications',label:'Visit the admissions table',pos:V(-3.2,1.2,1.4),reach:2.4});
 b.box(1.6,1.2,.06,'#2f453d',.4,1.7,4.55);sign(s,'ADVISING\nCampus skills',1.4,.9,.4,1.7,4.5,{bg:'#2f453d',fg:'#eef0e4',size:64,ry:Math.PI});
 a.targets.push({id:'act:campus-skills',label:'Read the advising board',pos:V(.4,1.6,4.3),reach:2.4});
 b.box(1.1,.75,.7,'#c9a86a',3.9,.37,-.8);sign(s,'DRINKING LAW\n& SAFETY',1.0,.3,3.9,1.0,-.8,{bg:'#6f8d80',fg:'#f6f1e2',size:56});
 a.obstacles.push([3.9,-.8,1.3,.9]);a.targets.push({id:'act:drinking-law',label:'Talk about drinking law and safety',pos:V(3.9,1.2,-.8),reach:2.4});
 // Section G3 (v0.14-draft): imaging club table + practice kitchen counter (career try-outs).
 b.box(1.2,.75,.7,'#9aa3a0',-5.8,.37,1.8);sign(s,'IMAGING CLUB\nTry-out',1.0,.3,-5.8,1.0,1.8,{bg:'#3f5b8f',fg:'#f6e7c4',size:56});
 a.obstacles.push([-5.8,1.8,1.4,.9]);a.targets.push({id:'act:career-radiology',label:'Try the imaging tech station',pos:V(-5.8,1.2,1.8),reach:2.4});
 b.box(1.4,.85,.8,'#c9a86a',-1.4,.42,2.4);sign(s,'PRACTICE KITCHEN\nLine cook try-out',1.2,.3,-1.4,1.1,2.4,{bg:'#6f8d80',fg:'#f6f1e2',size:52});
 a.obstacles.push([-1.4,2.4,1.6,1.0]);a.targets.push({id:'act:career-chef',label:'Try a line-cook shift',pos:V(-1.4,1.2,2.4),reach:2.4});
 // Common Kitchen (east).
 b.box(.8,.92,3.6,'#e9e1cf',6.95,.46,-.4);b.box(.86,.06,3.7,'#6f8d80',6.95,.95,-.4);b.box(.7,.04,.5,'#2f2f2f',6.95,.99,-1.4);for(const z of [-1.55,-1.25])b.cyl(.09,.01,'#c6683f',6.95,1.02,z);
 b.box(.4,.15,.5,'#9aa3a0',6.95,1.0,.4);b.box(.8,1.9,.8,'#dfe3e0',6.95,.95,1.9);b.box(.02,1.7,.02,'#9aa3a0',6.54,1,1.65);
 for(let i=0;i<4;i++)b.cyl(.07,.18,['#c6683f','#e9c46a','#9bbf8a','#c98bc2'][i],7.1,1.82,-1.6+i*.35);b.box(.3,.04,3.4,'#8a5f40',7.15,1.7,-.4);
 sign(s,'COMMON KITCHEN',2.2,.34,7.38,2.6,-.4,{bg:'#c6683f',fg:'#fff4dc',size:76,ry:-Math.PI/2});
 a.obstacles.push([6.95,-.4,.9,3.7],[6.95,1.9,.9,.9]);a.targets.push({id:'act:kitchen',label:'Cook in the Common Kitchen',pos:V(6.8,1.2,-.4),reach:2.6});
 // Events office board (south-east) for Courtyard Pop-Ups.
 b.box(2.4,1.5,.06,'#c9a46a',4.8,1.8,4.55);for(let i=0;i<6;i++)b.box(.45,.55,.02,['#fff3c8','#f6d5c8','#d9ecf2','#e8f0d4','#e9c46a','#c98bc2'][i],4+(i%3)*.75,1.5+Math.floor(i/3)*.65,4.5,{rz:(i%2?.05:-.06)});
 sign(s,'EVENTS OFFICE · COURTYARD POP-UPS',2.6,.28,4.8,2.75,4.5,{bg:'#3f5b8f',fg:'#f6e7c4',size:64,ry:Math.PI});
 b.box(1.6,.08,.8,'#b98e62',4.8,.85,3.6);b.box(1.5,.82,.7,'#8a5f40',4.8,.42,3.6);a.obstacles.push([4.8,3.6,1.7,.9]);
 a.targets.push({id:'act:popups',label:'Plan a Courtyard Pop-Up',pos:V(4.8,1.4,4),reach:2.6});
 // Campus Life board by the door (south-west).
 b.box(2,1.4,.06,'#2f453d',-4.6,1.8,4.55);sign(s,'CAMPUS LIFE\nThings to try.\nNone of them are graded.',1.8,1.1,-4.6,1.8,4.5,{bg:'#2f453d',fg:'#eef0e4',size:70,ry:Math.PI});
 a.targets.push({id:'campusboard',label:'Read the Campus Life board',pos:V(-4.6,1.6,4.3),reach:2.6});
 // Posters, plants, a rug and a bookshelf.
 for(const [x,t,c] of [[-6.4,'WRITING CENTER\nany draft, any stage\n— Sam','#d9ecf2'],[1.8,'NIGHT MARKET\nFriday on the quad','#f6d5c8'],[-2.2,'WALK-IN HOURS\nWellness 4–7 pm','#e8f0d4']] as [number,string,string][])sign(s,t,1,.75,x,1.75,4.44,{bg:c,fg:'#315549',size:66,ry:Math.PI});
 for(const [x,z] of [[-7,3.9],[7,3.9],[-7,-4]] as [number,number][]){b.cyl(.22,.4,'#b7714a',x,.2,z,{},.26);for(let i=0;i<9;i++){const q=i/9*Math.PI*2;b.cone(.08,.7,i%2?'#5f8a4f':'#79a05a',x+Math.cos(q)*.14,.75,z+Math.sin(q)*.14,{rx:Math.sin(q)*.6,rz:-Math.cos(q)*.6});}a.circles.push([x,z,.35]);}
 b.box(5,.012,3,mat('#ffffff',{map:tex.stripes('#c6683f','#efe1c4',9),outline:false}),-.4,.006,.8,{cast:false});
 b.box(1.6,1.9,.4,'#8a5f40',2.6,.95,-4.3);for(let r=0;r<3;r++)for(let i=0;i<7;i++)b.box(.14,.42,.28,['#8b4f7a','#3f5b8f','#d6a83a','#2f6e5c','#c6683f'][(i+r)%5],2.05+i*.18,.4+r*.6,-4.25);a.obstacles.push([2.6,-4.3,1.7,.5]);
 // Middle: tables, a couch and lamps.
 for(const [x,z] of [[-2.4,.6],[1.6,1.2]]){b.cyl(.6,.05,'#e9e1cf',x,.76,z,{},.6,18);b.cyl(.05,.74,'#2f453d',x,.37,z);for(const d of [-.85,.85]){b.box(.42,.05,.42,'#2f6e5c',x+d,.45,z);b.box(.05,.5,.42,'#2f6e5c',x+d+(d>0?.2:-.2),.72,z);}a.circles.push([x,z,.75]);}
 b.box(2.2,.45,.9,'#c6683f',-2,.23,3.2);b.box(2.2,.5,.2,'#c6683f',-2,.6,3.6);a.obstacles.push([-2,3.3,2.3,1]);
 for(const x of [-3,3]){b.cyl(.01,.9,'#2f2f2f',x,3.85,0);b.cone(.32,.25,'#2f453d',x,3.3,0,{},12);b.sphere(.1,mat('#fff2c4',{emissive:'#ffe3a0',emissiveIntensity:1.4,outline:false}),x,3.18,0,{cast:false});}
 // v0.12: students about the place. Two study at the west table (a laptop and a book), one has a drink
 // at the east table, one reads on the couch, and two chat in the corner behind the counseling desk.
 addExtra(a,0,-3.25,.6,Math.PI/2,'type',{seat:true});b.box(.34,.02,.24,'#9aa3a0',-2.78,.795,.6);b.box(.02,.22,.34,mat('#cfe6e6',{emissive:'#9ad1c9',emissiveIntensity:.45}),-2.6,.9,.6,{rz:-.2,cast:false});
 addExtra(a,1,-1.55,.6,-Math.PI/2,'read',{seat:true,prop:'book',tint:'#3f5b8f'});
 addExtra(a,2,2.45,1.2,-Math.PI/2,'sip',{seat:true,prop:'cup',tint:'#c6683f'});b.box(.26,.03,.2,'#e9c46a',1.75,.8,1.3,{ry:.4});
 addExtra(a,3,-2.6,3.05,Math.PI,'read',{seat:true,prop:'book',tint:'#2f6e5c'});
 addExtra(a,4,-5.5,-3.55,1.1,'chat');addExtra(a,5,-4.55,-3.2,1.1-Math.PI,'chat',{prop:'cup'});
 b.flush();walls.flush();s.traverse(o=>{if((o as T.Mesh).isMesh&&o.parent===s&&!o.castShadow)o.receiveShadow=true;});
 void ade;a.update=(dt,t,cam,reduced)=>npcLife(a.npcs,cam,t,dt,reduced);
 return a;
}

// A small first apartment: kitchenette, couch, a table with this month's bills.
export function buildApartment(_shared:Shared):Area{
 const a=base('apartment','wood'),s=a.scene,b=new Builder(s),walls=new Builder(s);
 a.bounds=[-3.15,3.15,-2.45,2.45];a.spawns={quad:[1.6,2,0]};interiorLights(s,[-2,9,-12],'#fff0dc','#8a7a66');
 room(s,b,walls,6.6,5.2,2.9,'#a7825e','#e6dcc4');
 windowGlow(b,-.6,1.7,-2.58,1.6,1.3);b.box(.06,1.3,.06,'#f4eee0',-.6,1.7,-2.55);b.box(1.8,.08,.12,'#f4eee0',-.6,2.4,-2.66);lightShaft(s,-.6,-1.4,1.4,2.4);
 door(s,b,2.72,'MAPLE ST. · TO THE QUAD',1.6,2.3);a.targets.push({id:'door:quad',label:'Back across the street to the quad',pos:V(1.6,1.3,2.5),reach:2.2});
 // Kitchenette.
 b.box(2.2,.9,.6,'#e9e1cf',-2.1,.45,-2.1);b.box(2.25,.05,.65,'#6f8d80',-2.1,.92,-2.1);b.box(.5,.03,.4,'#2f2f2f',-2.6,.96,-2.1);b.box(.6,1.6,.6,'#dfe3e0',-2.85,.8,-1.2);a.obstacles.push([-2.1,-2.1,2.3,.7],[-2.85,-1.2,.7,.7]);
 // Couch and bed.
 b.box(1.8,.42,.8,'#3f5b8f',2.3,.21,-1.9);b.box(1.8,.45,.2,'#3f5b8f',2.3,.6,-2.25);a.obstacles.push([2.3,-1.9,1.9,.9]);
 b.box(1.1,.35,2,'#9a6b47',-2.5,.18,1.3);b.box(1,.15,1.9,'#f3ecdc',-2.5,.42,1.3);b.box(1,.1,1.2,'#c6683f',-2.5,.52,1.6);a.obstacles.push([-2.5,1.3,1.2,2.1]);
 // Table with bills.
 b.cyl(.5,.05,'#b98e62',.3,.74,-.2,{},.5,16);b.cyl(.05,.72,'#6b4a33',.3,.36,-.2);for(let i=0;i<4;i++)b.box(.22,.005,.3,['#fff8e3','#f6d5c8','#e8f0d4','#fff3c8'][i],.15+i*.1,.78+i*.003,-.2,{ry:i*.4-.6});
 for(const d of [-.75,.75]){b.box(.4,.05,.4,'#2f6e5c',.3+d,.45,-.2);}a.circles.push([.3,-.2,.65]);
 // Making it a home: a rug, a lamp, a plant, books and a picture.
 b.box(2.2,.012,1.4,mat('#ffffff',{map:tex.stripes('#3f5b8f','#efe1c4',8),outline:false}),.4,.006,-.3,{cast:false});
 for(const [id,x,z,ry] of [['lamp',2.9,-.9,Math.PI],['fern',-1.1,-2.15,0],['books',2.9,.6,.4]] as [string,number,number,number][]){const m=decorModel(id);m.position.set(x,0,z);m.rotation.y=ry;s.add(m);a.circles.push([x,z,.3]);}
 b.box(.9,.65,.04,'#6b4a33',2.3,1.65,-2.57);b.box(.8,.55,.02,mat('#ffffff',{map:tex.stripes('#e9c46a','#9bbf8a',3),outline:false}),2.3,1.65,-2.55,{cast:false});
 for(const x of [1.9,2.7])b.box(.35,.25,.15,x<2?'#e9c46a':'#c6683f',x,.55,-1.75,{rx:-.3});
 sign(s,'RENT DUE ON THE 1ST\n— Mgmt.',.9,.4,-2.9,1.6,.2,{bg:'#fff8e3',fg:'#7a3a2a',size:70,ry:Math.PI/2,border:false});
 a.targets.push({id:'act:apartment',label:'Sit down with this month’s bills',pos:V(.3,1,-.2),reach:2.4});
 b.flush();walls.flush();s.traverse(o=>{if((o as T.Mesh).isMesh&&o.parent===s&&!o.castShadow)o.receiveShadow=true;});
 return a;
}

// Additions to the quad. Returns a sync function for the pieces that appear as you play.
export function campusQuad(a:Area,s:T.Scene,b:Builder,night:boolean){
 // The gate between the Make Lab and Halvard Hall leads to the Student Commons.
 sign(s,night?'STUDENT COMMONS · closed for the party':'STUDENT COMMONS →',2.8,.32,.5,2.25,-8.06,{bg:'#315b50',fg:'#f5e7c3',size:70});
 a.targets.push(night?{id:'closed-commons',label:'The Student Commons',pos:V(.5,1.2,-7.8),reach:2.6}:{id:'door:commons',label:'Go through to the Student Commons',pos:V(.5,1.2,-7.8),reach:2.6});
 if(!night){a.spawns.commons=[.5,-6.4,Math.PI];a.spawns.apartment=[-6,12,0];}
 // Crosswalk to Maple Street Apartments.
 b.cyl(.05,2.6,'#31564d',-6,1.3,13.45);sign(s,'MAPLE ST. APARTMENTS\nacross the street',1.4,.5,-6,2.35,13.4,{bg:'#efe1be',fg:'#315549',size:66,ry:Math.PI});
 for(let i=0;i<6;i++)b.box(.5,.02,3.2,'#f3efe2',-7.5+i*.6,.01,16.2,{cast:false});
 if(!night)a.targets.push({id:'door:apartment',label:'Cross to your apartment on Maple Street',pos:V(-6,1.2,13.2),reach:2.4});
 // The Beanery chess table (Oddities Trail).
 b.box(.4,.02,.4,mat('#ffffff',{map:tex.stripes('#2f2f2f','#f3ead3',8),outline:false}),-13.2,.8,1.3,{cast:false});
 for(const [dx,dz,c] of [[-.1,-.12,'#f3ead3'],[.06,-.05,'#f3ead3'],[-.04,.1,'#2f2f2f'],[.12,.12,'#2f2f2f'],[.1,-.14,'#f3ead3']] as [number,number,string][])b.cyl(.018,.06,c,-13.2+dx,.84,1.3+dz);
 b.box(.06,.004,.08,'#fff8e3',-12.85,.785,1.55,{ry:.4,cast:false});
 if(!night){a.targets.push({id:'act:oddities',label:'Look at the chess game',pos:V(-13.2,.9,1.3),reach:2.4});
  a.targets.push({id:'odd:receipts',label:'Ask at the Beanery counter',pos:V(-15.5,1.4,2.8),reach:2.6});}
 // Ecology field kit by the ginkgo.
 b.box(.8,.06,.5,'#b98e62',-10.6,.7,9.2);for(const [dx,dz] of [[-.35,-.2],[.35,-.2],[-.35,.2],[.35,.2]])b.box(.04,.68,.04,'#6b4a33',-10.6+dx,.34,9.2+dz);
 b.box(.3,.02,.4,'#fff8e3',-10.75,.74,9.2,{ry:.2});b.box(.25,.25,.25,mat('#ffffff',{map:tex.stripes('#e9e1cf','#c9c4b6',4),outline:false}),-10.35,.86,9.2);b.cyl(.01,.8,'#6b4a33',-10.2,.9,9.45,{rz:.6});
 sign(s,'FIELD KIT · CAMPUS ECOLOGY',1,.16,-10.6,.62,8.94,{bg:'#5f8a4f',fg:'#f6f1e2',size:54});a.obstacles.push([-10.6,9.2,.9,.6]);
 if(!night)a.targets.push({id:'act:ecology',label:'Open the ecology field kit',pos:V(-10.6,.9,9.2),reach:2.4});
 if(!night)ecoBeds(a,s);
 // Things that appear: a pollinator strip and a pop-up stand.
 const strip=new T.Group();strip.name='pollinator-strip';strip.visible=false;s.add(strip);{const sb=new Builder(strip);sb.box(3.4,.06,.9,mat('#ffffff',{map:tex.grass('#7f9a5c'),outline:false}),-8.6,.02,11.6,{cast:false});
  for(let i=0;i<26;i++){const x=-10.1+(i*.13)%3,z=11.25+(i*.37)%.7;sb.cyl(.008,.25,'#5f8a4f',x,.15,z,{cast:false});sb.sphere(.04,['#f0c75e','#c98bc2','#f6f1e2','#e6a07a'][i%4],x,.28,z,{cast:false},[6,4]);}
  sign(strip,'NO-MOW POLLINATOR STRIP',1.1,.15,-8.6,.4,11.1,{bg:'#5f8a4f',fg:'#f6f1e2',size:50});sb.flush();}
 const stand=new T.Group();stand.name='popup-stand';stand.visible=false;s.add(stand);{const pb=new Builder(stand);pb.box(1.8,.9,.7,'#3f5b8f',5.2,.45,9.2);pb.box(1.9,.06,.8,'#e9e1cf',5.2,.92,9.2);for(const dx of [-.85,.85])pb.cyl(.03,2.1,'#2f453d',5.2+dx,1.05,8.9);
  pb.cone(1.3,.45,mat('#ffffff',{map:tex.stripes('#e9c46a','#f3ead3',8)}),5.2,2.3,9.1,{},4);for(let i=0;i<5;i++)pb.box(.2,.25,.02,['#c6683f','#e9c46a','#2f6e5c','#c98bc2','#3f5b8f'][i],4.5+i*.35,1.75,8.88,{rz:Math.PI});
  sign(stand,'POP-UP TODAY · all welcome',1.6,.22,5.2,.6,8.84,{bg:'#e9c46a',fg:'#315549',size:56,ry:Math.PI});pb.flush();}
 const standRect:Rect=[5.2,9.2,1.9,.8];
 // v0.10 hands-on: your zine cover pinned to the notice board, Theo's cover kit, and Dev at the Beanery window.
 const poster=new T.Group();poster.name='zine-poster';poster.visible=false;s.add(poster);{const pm=new T.Mesh(new T.PlaneGeometry(.3,.4),mat('#ffffff',{map:zineTexture(),basic:true}));pm.position.set(14.515,1.3,1.68);pm.rotation.y=-Math.PI/2;poster.add(pm);const pb=new Builder(poster);pb.sphere(.018,'#c6683f',14.5,1.48,1.68,{cast:false},[8,6]);pb.flush();}
 if(!night){sign(s,'MAKE A COVER',.4,.12,11.79,.9,2.62,{bg:'#e9c46a',fg:'#315549',size:80,ry:-Math.PI/2});a.targets.push({id:'act:zine',label:'Make a zine cover at the art table',pos:V(11.9,.95,2.7),reach:2.4});
  const dev=addNpc(a,'dev',person(LOOKS.dev),-15.25,-1.4,Math.PI/2);blobShadow(s,-15.25,-1.4,.4);
  // A mug in his left hand, a cloth in his right.
  if(dev.rig){const mug=new Paint();mug.cyl(.04,.085,'#2f6e5c',.01,-.3,.07,{rx:.5},.045,14);dev.rig.elbowL.add(mug.mesh());const cloth=new Paint();cloth.sphere(.05,'#f3ead3',0,-.31,.06,{scale:[1.2,.5,1]});dev.rig.elbowR.add(cloth.mesh());}a.targets.push({id:'act:cafe',label:'Help Dev at the Beanery window',pos:V(-15.25,1.5,-1.4),reach:2.8});
  b.box(.5,.9,.05,'#3a3a36',-14.55,.5,-2.55,{rz:.15,ry:Math.PI/2});b.box(.5,.9,.05,'#3a3a36',-14.75,.5,-2.55,{rz:-.15,ry:Math.PI/2});sign(s,'HELP WANTED\nOne round,\nno rush. — Dev',.42,.55,-14.5,.6,-2.55,{bg:'#3a3a36',fg:'#f3ead3',size:96,border:false,ry:Math.PI/2});a.obstacles.push([-14.65,-2.55,.4,.6]);}
 planter(b,-8.6,12.6,1.2);
 let k='';
 return (save:Save)=>{paintZineTexture(save.zine);const pinned=!night&&!!save.zine&&save.hands.zine.flags.includes('pinned');const sk=String(!night&&save.acts.ecology.flags.includes('strip'))+String(!night&&save.acts.popups.flags.includes('stand'))+pinned;if(sk===k)return false;k=sk;poster.visible=pinned;
  strip.visible=!night&&save.acts.ecology.flags.includes('strip');const on=!night&&save.acts.popups.flags.includes('stand');stand.visible=on;
  const i=a.obstacles.indexOf(standRect);if(on&&i<0)a.obstacles.push(standRect);if(!on&&i>=0)a.obstacles.splice(i,1);return true;};
}

// v0.15 Campus Ecology outdoors: the survey plots are the two lawn beds. Look at the grass on one and throw the frame;
// a frame (and what was inside it) stays on every square you have sampled until the survey ends. Never saved.
const CRIT:Record<Species,(b:Builder)=>void>={grass:()=>{},
 clover:b=>{for(const [dx,dz] of [[0,-.03],[.026,.015],[-.026,.015]])b.cyl(.03,.008,'#4f7f3f',dx,.02,dz,{cast:false});b.sphere(.025,'#f6f1e2',.06,.05,.05,{cast:false},[8,6]);},
 dandelion:b=>{b.cyl(.006,.12,'#5f8a4f',0,.06,0,{cast:false});b.sphere(.04,'#f0c75e',0,.13,0,{cast:false},[8,6]);},
 violet:b=>{b.cyl(.005,.08,'#5f8a4f',0,.04,0,{cast:false});b.sphere(.03,'#8a5fb8',0,.09,0,{cast:false},[8,6]);},
 bee:b=>{b.capsule(.025,.04,'#e9b93a',0,.07,0,{rz:Math.PI/2,cast:false});b.box(.012,.055,.055,'#2f2f2f',0,.07,0,{cast:false});b.sphere(.02,'#dfe8f0',0,.1,.02,{cast:false,scale:[1,.4,1.4]},[6,4]);},
 beetle:b=>{b.sphere(.035,'#2f4a3a',0,.02,0,{cast:false,scale:[1,.55,1.4]},[8,6]);},
 ant:b=>{for(const dz of [-.03,0,.03])b.sphere(.012,'#2f2a26',0,.012,dz,{cast:false},[6,4]);},
 spider:b=>{b.sphere(.025,'#3a3330',0,.025,0,{cast:false},[8,6]);for(const s of [-1,1])for(const k of [-1,0,1])b.box(.06,.005,.005,'#3a3330',s*.035,.02,k*.015,{ry:k*.4*s,cast:false});},
 moth:b=>{b.cone(.05,.06,'#a8987a',0,.02,0,{rx:Math.PI/2,scale:[1,1,.3],cast:false},3);},
};
const bedAims:{a:Area;t:Target;id:PlotId}[]=[];
function ecoBeds(a:Area,s:T.Scene){
 const frames=new T.Group();frames.name='eco-frames';s.add(frames);
 onSamples(()=>{disposeModel(frames);for(const q of samples()){const f=new T.Group(),fb=new Builder(f),{x,z}=cellSpot(q.plot,q.cell);
  for(const [w,d,dx,dz] of [[.5,.03,0,-.235],[.5,.03,0,.235],[.03,.5,-.235,0],[.03,.5,.235,0]])fb.box(w,.025,d,'#f6f1e2',dx,.085,dz,{cast:false});fb.flush();
  const c=new T.Group(),cb=new Builder(c);CRIT[q.species](cb);cb.flush();c.position.y=.075;c.scale.setScalar(1.6);f.add(c);
  f.name=`eco-frame:${q.plot}:${q.cell}`;f.position.set(x,0,z);f.rotation.y=(q.cell*.37)%.6-.3;f.traverse(o=>{(o as T.Mesh).raycast=()=>{};});frames.add(f);}});
 for(const id of ['wild','mowed'] as PlotId[]){const b=BEDS[id],t:Target={id:'eco:'+id,get label(){return `Throw the quadrat frame here (${8-surveyLeft(id)} of 8 done)`;},pos:V(b.x,.1,b.z),reach:3,enabled:()=>surveyLeft(id)>0};a.targets.push(t);bedAims.push({a,t,id});}
}
// Each frame, the throw spot follows your gaze across the bed, so you aim at the grass rather than at one point.
// Where the gaze meets something else you can use (a keepsake in the grass, the field kit), the throw stays out of its way.
const gaze=new T.Vector3();
export function aimBeds(cam:T.Camera){for(const {a,t,id} of bedAims){if(!surveyLeft(id))continue;const b=BEDS[id],o=cam.position,f=cam.getWorldDirection(gaze);
 let x=b.x,z=b.z;if(f.y<-.05){const k=(o.y-.07)/-f.y;x=o.x+f.x*k;z=o.z+f.z*k;}
 x=Math.max(b.x-b.w/2+.3,Math.min(b.x+b.w/2-.3,x));z=Math.max(b.z-b.d/2+.3,Math.min(b.z+b.d/2-.3,z));
 const busy=a.targets.some(u=>u!==t&&!u.id.startsWith('eco:')&&(!u.enabled||u.enabled())&&Math.hypot(u.pos.x-x,u.pos.z-z)<.6);t.pos.set(x,busy?-50:.1,z);}}

// Room 2B (Your Corner): a paint panel over the window wall and a keepsake display shelf by the door.
export function roomCorner(a:Area,s:T.Scene,b:Builder){
 const paint=new T.Mesh(new T.PlaneGeometry(6,3),mat('#ffffff'));paint.position.set(0,1.5,-2.497);paint.visible=false;paint.name='paint-wall';s.add(paint);
 b.box(1.3,.05,.26,'#8a5f40',-1.2,1.3,2.37);for(const x of [-1.8,-.6])b.box(.04,.2,.2,'#6b4a33',x,1.2,2.42);
 sign(s,'ON DISPLAY',.5,.08,-1.2,1.23,2.245,{bg:'#efe1be',fg:'#315549',size:46,border:false,ry:Math.PI});
 // With honors: a framed certificate appears once everything in College Town is done.
 const cert=new T.Group();cert.name='certificate';cert.visible=false;s.add(cert);{const cb=new Builder(cert);cb.box(.62,.46,.04,'#c9a04a',-1.2,2.05,2.46,{cast:false});cb.flush();sign(cert,'WITH HONORS\nCollege Town · 1926–2026',.52,.36,-1.2,2.05,2.435,{bg:'#fffdf6',fg:'#315549',size:60,ry:Math.PI});}
 a.targets.push({id:'certificate',label:'Read your certificate',pos:V(-1.2,2.05,2.4),reach:2.6,enabled:()=>cert.visible});
 // The Late Bus (v0.17): the first copy of the corrected notice, framed by the door once the case is closed.
 const framed=new T.Group();framed.name='framed-notice';framed.visible=false;s.add(framed);{const fb=new Builder(framed);fb.box(.04,.5,.66,'#31564d',2.98,1.7,1.1,{cast:false});fb.flush();sign(framed,'THURSDAYS · MARKET NIGHTS\nNight Bus via Birch St.\nabout 9:52, not 9:40\nOther nights: no change',.58,.42,2.955,1.7,1.1,{bg:'#fffdf6',fg:'#31564d',size:52,ry:-Math.PI/2});}
 a.targets.push({id:'framed-notice',label:'Read the framed bus notice',pos:V(2.95,1.7,1.1),reach:2.6,enabled:()=>framed.visible});
 let key='';
 return (save:Save)=>{const solved4=save.case4.includes('solved');if(framed.visible!==solved4){framed.visible=solved4;key='';}const done=CORE_FINDS.every(f=>save.items.includes(f.id))&&save.case.includes('solved')&&save.case2.includes('solved')&&save.case3.includes('sealed')&&ACT_IDS.every(id=>save.acts[id].done);const k=JSON.stringify(save.corner)+done;if(k===key)return false;key=k;cert.visible=done;
  const w=save.corner.wall;paint.visible=w>0;if(w>0)paint.material=mat('#ffffff',{map:tex.plaster(PAINTS[w][1]),outline:false});
  return true;};
}

// Room 2B display (v0.10). Your display order decides where things go: the first three sit on the
// shelf by the door, the rest fill the collection cabinet on the window wall, six to a shelf (top first).
const CAB={x:-2.11,z:-2.33,rows:[2.05,1.65,1.25,.85],cols:6,gap:.28};
export const DISPLAY_SLOTS=3+CAB.rows.length*CAB.cols;
export function slotOf(i:number){if(i<3)return {x:-1.6+i*.4,y:1.325,z:2.36,ry:Math.PI,where:'on the shelf by the door'};const k=i-3,row=Math.floor(k/CAB.cols);
 return {x:CAB.x+(k%CAB.cols-2.5)*CAB.gap,y:CAB.rows[row]+.025,z:CAB.z,ry:0,where:`in the collection cabinet, shelf ${row+1} of ${CAB.rows.length}`};}
export function showcase(a:Area,s:T.Scene,b:Builder){
 const wood='#8a5f40';b.box(1.84,1.78,.04,'#6f4b33',CAB.x,1.6,-2.47,{cast:false});for(const dx of [-.92,.92])b.box(.05,1.78,.32,wood,CAB.x+dx,1.6,-2.33);
 for(const y of CAB.rows)b.box(1.8,.05,.3,'#a77a55',CAB.x,y,-2.33);b.box(1.92,.06,.36,'#6f4b33',CAB.x,2.5,-2.33);
 sign(s,'MY COLLECTION',.9,.16,CAB.x,2.66,-2.44,{bg:'#efe1be',fg:'#315549',size:70});
 a.obstacles.push([CAB.x,-2.33,1.86,.34]);a.targets.push({id:'collection',label:'Look at your collection',pos:V(CAB.x,1.5,-2.2),reach:2.4});
 const door=new T.Group();door.name='display-shelf';const cab=new T.Group();cab.name='collection-shelf';s.add(door,cab);let key='';
 return (save:Save)=>{const k=save.corner.display.join();if(k===key)return false;key=k;disposeModel(door);disposeModel(cab);a.targets=a.targets.filter(t=>!t.id.startsWith('look:'));
  // Each keepsake stands on a small block so low, flat pieces clear the shelf's front edge.
  const stands=new Builder(cab);
  save.corner.display.slice(0,DISPLAY_SLOTS).forEach((id,i)=>{const m=displayModel(id,findableModel),p=slotOf(i);if(i>=3)stands.box(.2,.04,.14,'#c9a46a',p.x,p.y+.02,p.z+.02);m.position.set(p.x,p.y+(i>=3?.04:0),p.z);m.rotation.y=p.ry;(i<3?door:cab).add(m);
   const info=keepsakeInfo(id);a.targets.push({id:'look:'+id,label:`Look at: ${info?.name??id}`,pos:V(p.x,p.y+(i>=3?.14:.1),p.z+(i<3?-.05:.05)),reach:2.4,small:true,object:m});});
  stands.flush();return true;};
}
