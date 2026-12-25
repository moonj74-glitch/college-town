// v0.11 browser checks: living neighbors, walking students, the mallard, sound-voices with typed
// captions, music per place, and the conversation view that keeps the speaker in sight.
// Headless Chromium with SwiftShader; phone checks are touch emulation. Audio is checked by what was
// scheduled and by measured levels (rendered offline), never by ear.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5178},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];let current=null;
const check=async(name,fn)=>{try{if(current&&await current.locator('#panel[open] #resume').isVisible())await resume(current);await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5178/?test=1';
async function boot(context,enter=true){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL);await page.waitForSelector('#enter',{timeout:120000});if(enter){await page.click('#enter');await page.waitForTimeout(400);}return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(500);}
const stand=(page,x,z,yaw=0,pitch=0)=>page.evaluate(([x,z,yaw,pitch])=>{window.__CT.teleport(x,z,yaw);window.__CT.look(pitch);},[x,z,yaw,pitch]);
// Stand at (x,z) facing a neighbor and press E.
async function talkTo(page,id,x,z,touch=false){
 if(await page.locator('#panel[open] #resume').isVisible())await resume(page);
 await page.evaluate(([id,x,z])=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id==='npc:'+id);if(!t)throw Error(`Neighbor ${id} is absent in ${W.area.id}`);const dx=t.pos.x-x,dz=t.pos.z-z;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));},[id,x,z]);
 await page.waitForFunction(id=>{const {world,input}=window.__CT;return input.active&&performance.now()>input.cooldown&&world.interaction?.id==='npc:'+id;},id,{timeout:8000});
 if(touch)await page.locator('#action').tap();else await page.keyboard.press('KeyE');
 await page.locator('#panel[open] #line').waitFor({state:'visible',timeout:8000});
}
const resume=async page=>{await page.locator('#panel[open] #resume').click();await page.waitForFunction(()=>window.__CT.input.active&&performance.now()>window.__CT.input.cooldown,null,{timeout:8000});};
const joints=(page,id)=>page.evaluate(id=>{const r=window.__CT.world.area.npcs.find(n=>n.id===id).fig.rig;return [r.armL.rotation.x,r.armL.rotation.z,r.elbowL.rotation.x,r.armR.rotation.x,r.armR.rotation.z,r.elbowR.rotation.x,r.elbowR.rotation.z].map(v=>+v.toFixed(3));},id);
const line=page=>page.evaluate(()=>({said:document.querySelector('#line .said').textContent.length,full:[...document.querySelector('#line').dataset.full].length,text:document.querySelector('#line').textContent,sr:document.querySelector('#panel .sr-only').textContent,skipOff:document.querySelector('#say-skip').disabled}));
const sound=page=>page.evaluate(()=>{const s=window.__CT.sound;return {blips:s.stats.blips,quacks:s.stats.quacks,notes:s.music.scheduled,tune:s.music.tune,running:s.running};});
// Where a neighbor's face is drawn, and where the panel is.
const framing=(page,id)=>page.evaluate(id=>{const W=window.__CT.world,n=W.area.npcs.find(n=>n.id===id),v=n.fig.head.getWorldPosition(new n.fig.head.position.constructor());v.y+=.17;W.camera.updateMatrixWorld();v.project(W.camera);const r=document.querySelector('#panel').getBoundingClientRect();
 return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,top:r.top,left:r.left,bottom:r.bottom,right:r.right,w:innerWidth,h:innerHeight};},id);

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);current=page;

await check('Neighbors keep busy: Theo’s drawing arm moves, and with reduced motion he holds still',async()=>{await stand(page,0,11);
 const a=await joints(page,'theo');await page.waitForTimeout(700);const b=await joints(page,'theo');assert.notDeepEqual(a,b,'arms move');assert(Math.abs(b[3])>.4,'drawing arm is raised forward');
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}})));await page.waitForTimeout(600);const c=await joints(page,'theo');await page.waitForTimeout(500);assert.deepEqual(await joints(page,'theo'),c,'still');assert(Math.abs(c[3])<.01);
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));});

await check('A neighbor waves when you walk up, and blinks',async()=>{await stand(page,0,11);await page.waitForTimeout(400);await stand(page,-3.6,8.1,-2.4);
 await page.waitForFunction(()=>Math.abs(window.__CT.world.area.npcs.find(n=>n.id==='rosa').fig.rig.armR.rotation.z)>1.4,null,{timeout:8000});
 await page.waitForFunction(()=>window.__CT.world.area.npcs.find(n=>n.id==='rosa').fig.rig.eyes.scale.y<.5,null,{timeout:15000});
 await page.waitForFunction(()=>Math.abs(window.__CT.world.area.npcs.find(n=>n.id==='rosa').fig.rig.armR.rotation.z)<.6,null,{timeout:8000});});

await check('Talking: the panel docks low, the speaker stays in view above it, and the whole line is in the page from the start',async()=>{
 await talkTo(page,'theo',10.6,3.3);const first=await line(page);assert.equal(await page.textContent('#panel-title'),'Theo Park');
 assert(first.text.includes('art club president'),'caption text is complete at once');await page.waitForFunction(()=>document.querySelector('#panel .sr-only').textContent===document.querySelector('#line').textContent,null,{timeout:3000}); /* screen readers get the whole line, as a change to a kept live region */
 assert.equal(await page.evaluate(()=>document.querySelector('#panel .sr-only').getAttribute('aria-live')),'polite');assert(first.said<first.full,'letters are still appearing');
 await page.waitForTimeout(900);const f=await framing(page,'theo');assert(f.bottom>=f.h-1&&f.top>f.h*.35,'docked along the bottom');assert(f.y>10&&f.y<f.top-20&&f.x>f.left&&f.x<f.right,`face is in view above the panel (${Math.round(f.x)},${Math.round(f.y)})`);
 await page.screenshot({path:out+'/alive-talk.png'});});

await check('The voice: letters appear as it sounds, the mouth opens, hands move; skip and say-again work',async()=>{
 await talkTo(page,'theo',10.6,3.3);await page.waitForTimeout(500);const a=await line(page),s0=await sound(page);assert(s0.blips>0,'voice blips were played');
 // From the start of the line, so a slow computer doesn't begin to look when he has finished (PC seat's finding).
 await page.click('#say-again');await page.waitForFunction(()=>window.__CT.world.area.npcs.find(n=>n.id==='theo').fig.rig.mouth.visible,null,{timeout:8000});
 await page.click('[data-topic="path"]');await page.waitForTimeout(350);const b=await line(page);assert(b.said>0&&b.said<b.full,'a new line starts typing');assert.equal(b.skipOff,false);
 const j1=await joints(page,'theo');await page.waitForTimeout(400);assert.notDeepEqual(await joints(page,'theo'),j1,'gesturing while speaking');
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.topic),'path','keyboard focus stays on the topic you chose');
 await page.focus('#say-skip');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement?.id),'say-again','focus moves on when Skip switches off');const c=await line(page);assert.equal(c.said,c.full,'skip shows the whole line');assert.equal(c.skipOff,true);const n=(await sound(page)).blips;await page.waitForTimeout(700);assert.equal((await sound(page)).blips,n,'and the voice stops');
 assert.equal(await page.evaluate(()=>window.__CT.world.area.npcs.find(n=>n.id==='theo').fig.rig.smile.visible),true,'mouth closes into a smile');
 await page.click('#say-again');await page.waitForTimeout(300);const d=await line(page);assert(d.said<d.full,'say it again restarts the line');assert((await sound(page)).blips>n);
 await page.click('#line');assert.equal((await line(page)).said,d.full,'tapping the line skips too');void a;await resume(page);
 await page.waitForFunction(()=>!(window.__CT.world.camera.view?.enabled),null,{timeout:2500}); // the view glides back to normal within a moment
});

await check('Each neighbor speaks in their own voice, on every level',async()=>{const heard={};
 const listen=async(id,x,z)=>{const n=(await sound(page)).blips;await talkTo(page,id,x,z);await page.waitForTimeout(900);heard[id]=(await sound(page)).blips-n;const f=await framing(page,id);assert(f.y>0&&f.y<f.top,`${id} is in view`);await resume(page);};
 await listen('rosa',-3.7,7.6);await travel(page,'lab');await listen('gus',-.3,-1.4);await travel(page,'hill');await listen('dev',5.8,.2);await travel(page,'library');await listen('ines',-5.2,-2.9);await listen('sam',6.2,-2.6);
 for(const id of ['rosa','gus','dev','ines','sam'])assert(heard[id]>3,`${id} spoke (${heard[id]} blips)`);});

await check('Music: a tune for each place, changing as you travel',async()=>{const seen={};
 for(const [area,tune] of [['library','library'],['hill','hill'],['quad','quad'],['lab','lab'],['room','home'],['commons','commons'],['party','party']]){if((await state(page)).player.area!==area)await travel(page,area);const a=await sound(page);assert.equal(a.tune,tune);await page.waitForFunction(n=>window.__CT.sound.running&&window.__CT.sound.music.scheduled>n,a.notes,{timeout:12000});const b=await sound(page);assert(b.notes>a.notes,`${tune} keeps playing`);seen[tune]=b.notes-a.notes;}
 assert((await sound(page)).running);await travel(page,'quad');});

await check('Music and Voices have their own volume, remembered on this device; the save format is unchanged',async()=>{
 if((await state(page)).player.area!=='quad')await travel(page,'quad');
 await page.click('#pause');await page.click('#settings');await page.fill('#music-level','0');await page.dispatchEvent('#music-level','input');await page.fill('#voice-level','0');await page.dispatchEvent('#voice-level','input');
 assert.deepEqual(JSON.parse(await page.evaluate(()=>localStorage.getItem('college-town-audio'))),{music:0,voice:0});await resume(page);
 const a=await sound(page);await page.waitForTimeout(1500);assert.equal((await sound(page)).notes,a.notes,'music is off');
 await talkTo(page,'theo',10.6,3.3);await page.waitForTimeout(800);const l=await line(page);assert(l.said>3,'the line still types with voices off');assert.equal((await sound(page)).blips,a.blips,'and no voice sounds');await resume(page);
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s.settings).sort(),['fov','invertY','reducedMotion','sensitivity','snapTurn','textSize','volume']);
 await page.evaluate(()=>window.__CT.progress.save());await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(400);
 await page.click('#pause');await page.click('#settings');assert.equal(await page.inputValue('#music-level'),'0');assert.equal(await page.inputValue('#voice-level'),'0');
 await page.fill('#music-level','70');await page.dispatchEvent('#music-level','input');await page.fill('#voice-level','80');await page.dispatchEvent('#voice-level','input');await resume(page);
 const b=await sound(page);await page.waitForFunction(n=>window.__CT.sound.running&&window.__CT.sound.music.scheduled>n,b.notes,{timeout:12000});assert((await sound(page)).notes>b.notes,'music is back');});

await check('Students walk the quad on clear ground, stop for you, and never block what you are aiming at',async()=>{await travel(page,'quad');await stand(page,14,12);
 const sample=()=>page.evaluate(()=>{const a=window.__CT.world.area;return a.walkers.map(w=>({x:w.x,z:w.z,duck:!!w.look.duck,moving:w.moving,free:window.__CT.world.inBounds(w.x,w.z)&&!a.obstacles.some(([cx,cz,ww,d])=>Math.abs(w.x-cx)<ww/2+.25&&Math.abs(w.z-cz)<d/2+.25)}));});
 const first=await sample();assert.equal(first.length,4);assert.equal(first.filter(w=>w.duck).length,1);let moved=0,prev=first;
 for(let i=0;i<16;i++){await page.waitForTimeout(500);const now=await sample();assert(now.every(w=>w.free),'walkers stay on clear ground');now.forEach((w,k)=>{moved+=Math.hypot(w.x-prev[k].x,w.z-prev[k].z);});prev=now;}
 assert(moved>4,`students and the mallard get about (${moved.toFixed(1)} m in 8 s)`);
 // A ray aimed straight at each walker passes through: they can never hide a keepsake or a neighbor from you.
 assert.equal(await page.evaluate(()=>{const W=window.__CT.world,R=W.ray,V=W.camera.position.constructor;let hits=0;for(const w of W.area.walkers){R.set(new V(w.x,1,w.z+3),new V(0,0,-1));R.near=0;R.far=6;hits+=R.intersectObject(w.root,true).length;}return hits;}),0);
 // Stand right in a student's way: they stop and turn to you.
 const who=await page.evaluate(()=>{const a=window.__CT.world.area,w=a.walkers.find(w=>!w.look.duck);window.__CT.teleport(w.x+.95,w.z,0);return a.walkers.indexOf(w);});
 await page.waitForTimeout(1200);const at=await page.evaluate(i=>{const w=window.__CT.world.area.walkers[i],c=window.__CT.world.camera.position;return {d:Math.hypot(w.x-c.x,w.z-c.z),moving:w.moving,wave:w.waveT>0||w.cool>0};},who);
 assert(at.moving<.2&&at.wave,'the student stopped and waved');await page.screenshot({path:out+'/alive-student.png'});});

await check('The campus mallard waddles the quad by day, quacks when you come close, and stays home at night',async()=>{
 const q0=(await sound(page)).quacks;await page.evaluate(()=>{const w=window.__CT.world.area.walkers.find(w=>w.look.duck);window.__CT.teleport(w.x+1.1,w.z,Math.PI/2);window.__CT.look(-.5);});
 await page.waitForFunction(q=>window.__CT.sound.stats.quacks>q,q0,{timeout:8000});assert.match(await page.textContent('#notice'),/campus mallard/);await page.screenshot({path:out+'/alive-mallard.png'});
 await travel(page,'party');assert.equal(await page.evaluate(()=>(window.__CT.world.area.walkers??[]).length),0);assert(await page.evaluate(()=>window.__CT.world.area.targets.some(t=>t.id==='mallard')),'the party’s very serious mallard is still there');
 await travel(page,'hill');assert.equal(await page.evaluate(()=>window.__CT.world.area.walkers.length),2);await travel(page,'quad');});

await check('Reduced motion: nobody walks, lines appear at once, the view does not glide',async()=>{
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}})));await stand(page,14,12);
 const a=await page.evaluate(()=>window.__CT.world.area.walkers.map(w=>[w.x,w.z]));await page.waitForTimeout(1500);assert.deepEqual(await page.evaluate(()=>window.__CT.world.area.walkers.map(w=>[w.x,w.z])),a);
 await talkTo(page,'theo',10.6,3.3);const l=await line(page);assert.equal(l.said,l.full,'the whole line shows immediately');await resume(page);
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));});

await check('Party: the neighbors cheer the fireworks',async()=>{await travel(page,'party');await stand(page,0,9);
 await page.waitForFunction(()=>window.__CT.world.area.npcs.some(n=>n.fig.rig&&n.fig.rig.armL.rotation.x<-1.6&&n.fig.rig.armR.rotation.x<-1.6),null,{timeout:45000});await page.screenshot({path:out+'/alive-party.png'});await travel(page,'quad');});

await check('Hiding the page pauses the sound; coming back to a conversation brings it back',async()=>{await talkTo(page,'theo',10.6,3.3);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(300);assert.equal((await sound(page)).running,false);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForFunction(()=>window.__CT.sound.running,null,{timeout:5000});
 if(await page.$('#resume'))await resume(page);});

await check('Loudness, measured offline at full volume: nothing clips, voices match each other, music sits under them',async()=>{
 const m=await page.evaluate(async()=>{const M=await import('/src/music.ts'),V=await import('/src/voice.ts'),A=await import('/src/audio.ts');const db=x=>20*Math.log10(Math.max(x,1e-9));
  const measure=buf=>{const d=buf.getChannelData(0);let peak=0,sum=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>peak)peak=a;sum+=d[i]*d[i];}return {peak:db(peak),rms:db(Math.sqrt(sum/d.length))};};const res={music:{},voice:{}};
  for(const tune of Object.keys(M.STYLES)){const secs=14,c=new OfflineAudioContext(1,44100*secs,44100),bus=c.createGain();bus.gain.value=A.MUSIC_TRIM;bus.connect(c.destination);const a=M.arrange(tune),beat=60/a.bpm;for(const n of a.notes){const when=n.t*beat;if(when>secs-.5)break;if(n.inst!=='tick')M.playNote(c,bus,n,when,n.dur*beat);}res.music[tune]=measure(await c.startRendering());}
  const text='“Hey! I’m Theo: art club president, zine maker, occasional espresso artist. Want a zine? They’re free and only slightly smudged.”';
  for(const [who,v] of Object.entries(V.VOICES)){const pl=V.plan(text,v),c=new OfflineAudioContext(1,Math.ceil(44100*(pl.total+.3)),44100);for(const bl of pl.blips)A.voiceBlip(c,c.destination,bl,v.wave,v.soft,bl.t);res.voice[who]=measure(await c.startRendering());}return res;});
 fs.writeFileSync(out+'/alive-levels.json',JSON.stringify(m,null,2));
 const voices=Object.values(m.voice).map(v=>v.rms),music=Object.values(m.music).map(v=>v.rms);
 for(const [k,v] of [...Object.entries(m.music),...Object.entries(m.voice)])assert(v.peak<-3,`${k} peaks at ${v.peak.toFixed(1)} dBFS`);
 assert(Math.max(...voices)-Math.min(...voices)<2,'voices are within 2 dB of each other');assert(Math.max(...music)<Math.min(...voices)+3.5,'no tune is louder than the voices');assert(Math.min(...music)>-36&&Math.min(...voices)>-30,'nothing is inaudibly quiet');});

await check('Phone (touch emulation): upright, the panel is below the speaker; sideways, it is beside them',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await boot(c);
 await talkTo(p,'theo',10.6,3.3,true);await p.waitForTimeout(900);let f=await framing(p,'theo');assert(f.top>f.h*.35&&f.bottom>=f.h-1,'docked at the bottom');assert(f.y>0&&f.y<f.top-10&&f.x>20&&f.x<f.w-20,`face above the panel (${Math.round(f.x)},${Math.round(f.y)})`);
 assert(await p.evaluate(()=>[...document.querySelectorAll('#panel button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.height>=36;})),'buttons fit and are tappable');
 await p.screenshot({path:out+'/alive-phone-talk.png'});await resume(p);
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400);if(await p.locator('#panel[open] #resume').isVisible())await resume(p);
 await talkTo(p,'theo',10.6,3.3,true);await p.waitForTimeout(900);f=await framing(p,'theo');assert(f.left>f.w*.35&&f.top<=1,'docked at the side');assert(f.x>10&&f.x<f.left-10&&f.y>10&&f.y<f.h-10,`face beside the panel (${Math.round(f.x)},${Math.round(f.y)})`);
 await p.screenshot({path:out+'/alive-phone-wide.png'});await c.close();});

await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/alive-results.json',JSON.stringify({category:'Automated Chromium browser testing; phone checks are touch emulation; audio checked by schedule and offline measurement, not by ear',browser:browser.version(),results,errors},null,2));
await browser.close();await server.close();process.exit(results.some(r=>r.result==='FAIL')?1:0);
