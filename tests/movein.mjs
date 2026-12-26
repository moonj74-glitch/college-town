// v0.18 browser checks: move-in day. A brand-new visit arrives carrying a moving box, the Level 1
// neighbors can point the way to Room 2B, the box goes down there (or away if you skip the list),
// and nothing new is saved. Headless Chromium with SwiftShader; the phone check is touch emulation.
// Run: node tests/movein.mjs
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5200},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];
const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5200/?test=1';
async function boot(context,url=URL){const page=await context.newPage();page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));await page.goto(url,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(400);return page;}
// A brand-new visit: the guide opens by itself, and "Let's go" starts the first day.
async function newVisit(context){const p=await boot(context,URL+'&guide=1');await p.waitForSelector('#start-play');return p;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to,{timeout:60000});await page.waitForTimeout(500);}
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(250);};
// Whether the box is showing, and where it sits on screen (-1 is the bottom edge, 1 the top).
const box=page=>page.evaluate(()=>{const W=window.__CT.world,b=W.box;b.updateWorldMatrix(true,true);const v=b.getWorldPosition(new b.position.constructor()).project(W.camera);return {boxing:W.boxing,visible:b.visible,x:v.x,y:v.y,picked:W.pick()?.id??null};});
async function standBy(page,id){const spots=await page.evaluate(id=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id),out=[];if(!t)return out;
  for(let r=Math.min(1.4,t.reach-.4);r<t.reach-.25;r+=.25)for(let k=0;k<24;k++){const q=k/24*Math.PI*2,x=t.pos.x+Math.cos(q)*r,z=t.pos.z+Math.sin(q)*r;if(W.walkable(x,z))out.push([x,z]);}return out;},id);
 let got=null;for(const [x,z] of spots.filter((_,i)=>i%3===0).slice(0,12)){await page.evaluate(([id,x,z])=>{const t=window.__CT.world.area.targets.find(t=>t.id===id),dx=t.pos.x-x,dz=t.pos.z-z;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));},[id,x,z]);
  await page.waitForTimeout(260);got=await page.evaluate(()=>window.__CT.world.pick()?.id??null);if(got===id)return got;}
 return got;}
async function use(page,id){const got=await standBy(page,id);assert.equal(got,id,`expected to be able to use ${id}, got ${got}`);await page.keyboard.press('KeyE');await page.waitForSelector('#panel[open]');await page.waitForTimeout(250);}
const topics=page=>page.$$eval('[data-topic]',b=>b.map(x=>x.dataset.topic));

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await newVisit(ctx);
let saved,backup;

await check('The guide names four levels and has a card for Level 4',async()=>{
 const t=await page.textContent('.guide');assert.match(t,/Four levels\s*The Old Quad on an autumn afternoon, Library Hill at dusk, Centennial Night, and Maple Street on a spring morning\./);assert.doesNotMatch(t,/Three levels/);assert.match(t,/And one spring morning/);assert.match(t,/Maple Street/);
 saved=await state(page);await page.click('#start-play');await page.waitForTimeout(500);});

await check('Move-in day: you arrive carrying a box, low in view, that never blocks what you aim at',async()=>{
 assert.match(await page.textContent('#notice'),/^Move-in day: one box, one key\. Your room is 2B, in Halvard Hall, and the box goes down there\./);
 assert.equal(await page.textContent('#next-step'),'First day · Find your room. Room 2B is up in Halvard Hall, on the quad.');
 const b=await box(page);assert.equal(b.boxing,true);assert.equal(b.visible,true);assert(b.y<-.4&&b.y>-1.2&&Math.abs(b.x)<.3,'box sits low and centred: '+JSON.stringify(b));
 await page.screenshot({path:out+'/movein-box.png'});
 assert.equal(await standBy(page,'npc:rosa'),'npc:rosa','Rosa can still be aimed at past the box');});

await check('Rosa, Theo and Gus can point the way while you carry it, and asking changes nothing in the visit',async()=>{
 const before=JSON.stringify(await state(page));
 for(const [id,area,re] of [['rosa','quad',/Halvard Hall.*right/],['theo','quad',/Halvard Hall.*zine/],['gus','lab',/2B.*this side/]]){
  if((await state(page)).player.area!==area||(await page.evaluate(()=>window.__CT.world.area.id))!==area)await travel(page,area);
  await use(page,'npc:'+id);const ts=await topics(page);assert.equal(ts[0],'movein',id+' offers the move-in question first: '+ts);
  assert.match(await page.textContent('[data-topic="movein"]'),/I’m moving in today\. Where’s Room 2B\?/);
  await page.click('[data-topic="movein"]');await page.waitForTimeout(300);assert.match(await page.getAttribute('#line','data-full'),re);
  if(id==='rosa')await page.screenshot({path:out+'/movein-rosa.png'});await resume(page);}
 const after=await state(page);const strip=s=>JSON.stringify({...s,player:null,talked:null});assert.equal(strip(after),strip(JSON.parse(before)),'only position and people met change');
 assert.equal(await page.evaluate(()=>window.__CT.world.boxing),true,'still carrying it');});

await check('Reaching Room 2B sets the box down; the held first-day notice is kept and the box line follows it',async()=>{
 await travel(page,'quad');await travel(page,'room');
 assert.match(await page.textContent('#notice'),/^First day: you found your room\. \d of 4 done\. You set your box down by the bed\. Room 2B is home now\.$/);
 const b=await box(page);assert.equal(b.boxing,false);assert.equal(b.visible,false);
 await travel(page,'quad');await use(page,'npc:rosa');assert(!(await topics(page)).includes('movein'),'no move-in question once the box is down');await resume(page);});

await check('Nothing new is saved: schema 7 with the same fields, and the device keeps only the first-day record',async()=>{
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s).sort(),Object.keys(saved).sort());
 const fd=JSON.parse(await page.evaluate(()=>localStorage.getItem('college-town-firstday')));assert.deepEqual(Object.keys(fd).sort(),['map','on','room']);assert.equal(fd.room,true);
 await page.reload();await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(500);assert.equal((await box(page)).boxing,false,'no box after a reload once it is down');backup=await page.evaluate(()=>window.__CT.progress.export());});
// The first visit is done with; closing it keeps the busy PC's renderer from running out of memory.
await ctx.close();

await check('Skipping the first-day list puts the box away at once, and a reload does not bring it back',async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:800}});const p=await newVisit(c);await p.click('#start-play');await p.waitForTimeout(400);
 assert.equal((await box(p)).visible,true);await p.keyboard.press('KeyJ');await p.waitForSelector('#firstday-skip');await p.click('#firstday-skip');await p.waitForTimeout(200);await resume(p);
 assert.deepEqual([(await box(p)).boxing,(await box(p)).visible],[false,false]);
 await p.reload();await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForTimeout(500);assert.equal((await box(p)).boxing,false);await c.close();});

await check('A reload in the middle of move-in day keeps the box in your hands',async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:800}});const p=await newVisit(c);await p.click('#start-play');await p.waitForTimeout(400);
 await p.reload();await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForTimeout(500);const b=await box(p);assert.deepEqual([b.boxing,b.visible],[true,true]);await c.close();});

await check('Restoring a chosen backup in the middle of move-in day puts the box away; a refused one leaves it in your hands',async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:800}});const p=await newVisit(c);await p.click('#start-play');await p.waitForTimeout(400);assert.equal((await box(p)).boxing,true);
 await p.keyboard.press('Escape');await p.waitForSelector('#backup');await p.click('#backup');
 await p.setInputFiles('#import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"schemaVersion":7,"nonsense":true}')});await p.waitForTimeout(400);
 assert.equal(await p.$('#confirm-import'),null,'a bad backup offers nothing to confirm');assert.equal((await box(p)).boxing,true,'still carrying after a refused backup');
 await p.setInputFiles('#import',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(backup)});await p.waitForSelector('#confirm-import');await p.click('#confirm-import');
 await p.waitForFunction(()=>document.querySelector('#import-preview').textContent.includes('Restored and saved'));await resume(p);
 assert.deepEqual([(await box(p)).boxing,(await box(p)).visible],[false,false]);await c.close();});

await check('An existing visit never carries a box and no neighbor asks about moving in',async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c);await p.waitForTimeout(300);
 assert.deepEqual([(await box(p)).boxing,(await box(p)).visible],[false,false]);await use(p,'npc:theo');assert(!(await topics(p)).includes('movein'));await c.close();});

await check('Phone (touch emulation): the box fits in view above the controls, and the move-in question fits 390 px',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await newVisit(c);await p.click('#start-play');await p.waitForTimeout(500);
 const b=await box(p);assert.deepEqual([b.boxing,b.visible],[true,true]);assert(b.y>-1&&b.y<-.3,'box in view: '+JSON.stringify(b));await p.screenshot({path:out+'/movein-phone.png'});
 await use(p,'npc:rosa');assert((await topics(p)).includes('movein'));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scrolling');
 const small=await p.$$eval('[data-topic]',b=>b.filter(x=>x.getBoundingClientRect().height<40).length);assert.equal(small,0,'no tiny buttons');await p.screenshot({path:out+'/movein-phone-talk.png'});await c.close();});

await check('No page errors',async()=>{assert.deepEqual(errors,[]);});
fs.writeFileSync(out+'/movein-results.json',JSON.stringify({results,errors},null,2));
await browser.close();await server.close();
const failed=results.filter(r=>r.result==='FAIL').length;console.log(`${results.length-failed}/${results.length} PASS`);process.exit(failed?1:0);
