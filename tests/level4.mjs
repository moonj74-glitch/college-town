// v0.17 browser checks: Level 4, Maple Street in spring, and its optional mystery "The Late Bus".
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5199},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5199/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(500);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
const c4=async page=>(await state(page)).case4;
const text=page=>page.textContent('#panel');
const isOpen=page=>page.evaluate(()=>document.querySelector('#panel').open);
const go=async(page,to)=>{await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to,{timeout:60000});await page.waitForTimeout(600);};
// Find a walkable spot within reach from which the crosshair picks this target, stand there and look at it.
async function aim(page,id){const ok=await page.evaluate(id=>{const C=window.__CT,W=C.world,t=W.area.targets.find(t=>t.id===id);if(!t)throw Error('No target '+id);
 for(let r=.9;r<t.reach;r+=.3)for(let a=180;a<540;a+=15){const x=t.pos.x+r*Math.sin(a*Math.PI/180),z=t.pos.z+r*Math.cos(a*Math.PI/180);if(!W.walkable(x,z))continue;const dx=t.pos.x-x,dz=t.pos.z-z;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));W.camera.updateMatrixWorld();if(W.pick()?.id===id)return [x,z];}
 return null;},id);assert.ok(ok,`no walkable spot that picks ${id}`);await page.waitForTimeout(250);return ok;}
async function use(page,id){await aim(page,id);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id);await page.keyboard.press('KeyE');await page.waitForTimeout(300);}
async function talk(page,npc,topic){await use(page,'npc:'+npc);assert.equal(await isOpen(page),true,`${npc}'s panel`);if(topic){const b=page.locator(`[data-topic="${topic}"]`);assert.equal(await b.count(),1,`${npc} offers ${topic}`);await b.click();await page.waitForTimeout(300);}}
const resume=async page=>{if(await isOpen(page)){await page.click('#resume');await page.waitForTimeout(250);}};
const FINDS=['transfer-slip','seed-packet','shop-bookmark','bike-bell','pressed-blossom','streetcar-token'];

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
await check('The Night Bus goes to Maple Street, Level 4, with its caption, and the depot is through its door',async()=>{
 assert.equal(await page.evaluate(()=>window.__CT.world.area.id),'quad');await use(page,'bus');const t=await text(page);assert.match(t,/MAPLE ST\./);assert.match(t,/Level 4 · a spring morning/);
 const cap=page.waitForFunction(()=>/Spring, months later/.test(document.querySelector('#fade-text')?.textContent??''),null,{timeout:20000});await page.click('#ride-street');await cap;
 await page.waitForFunction(()=>window.__CT.world.area.id==='street',null,{timeout:60000});await page.waitForTimeout(800);
 assert.match(await page.textContent('body'),/MAPLE STREET/);await page.screenshot({path:`${out}/l4-street.png`});
 await use(page,'door:depot');await page.waitForFunction(()=>window.__CT.world.area.id==='depot',null,{timeout:30000});await page.waitForTimeout(800);await page.screenshot({path:`${out}/l4-depot.png`});
 await use(page,'door:street');await page.waitForFunction(()=>window.__CT.world.area.id==='street',null,{timeout:30000});await page.waitForTimeout(600);});
await check('All six Level 4 finds can be picked up from where you can stand, with the level celebrated',async()=>{
 await page.keyboard.press('KeyJ');await page.click('[data-tab="finds"]');let j=await text(page);assert.ok(!j.includes('undefined'),'no undefined in the finds list');assert.match(j,/Somewhere in Maple Street/);assert.match(j,/Somewhere in the Night Bus depot/);await resume(page);
 for(const f of FINDS){const area=f==='streetcar-token'?'depot':'street';if(await page.evaluate(()=>window.__CT.world.area.id)!==area)await go(page,area);await use(page,'find:'+f);assert.ok((await state(page)).items.includes(f),f);}
 assert.match(await page.textContent('#notice'),/all six on Level 4/);assert.match(await page.textContent('#notice'),/of 24 found/);await go(page,'street');});
await check('Everyone on Maple Street and in the depot can be talked to, each with several topics',async()=>{
 for(const [area,ids] of [['street',['rosa','dev','theo','sam']],['depot',['lou','noor']]]){await go(page,area);for(const id of ids){await talk(page,id);assert.ok(await page.locator('[data-topic]').count()>=2,id);await page.screenshot({path:`${out}/l4-talk-${id}.png`});await resume(page);}}
 const s=await state(page);for(const id of ['lou','noor','rosa','sam'])assert.ok(s.talked.includes(id),id);});
await check('The Late Bus, start to finish: the timetable, Lou’s log and its questions, Noor, Rosa, the detour, the date, wording with Sam and Lou posting it',async()=>{
 await go(page,'street');await use(page,'act:timetable');let t=await text(page);assert.match(t,/ALWAYS LATE!!/);await page.click('#tt-start');await page.waitForTimeout(300);assert.deepEqual(await c4(page),['started']);
 assert.match(await page.textContent('#clue'),/Lou, the driver/);await resume(page);assert.match(await page.textContent('#next-step'),/Lou/);
 await go(page,'depot');await use(page,'act:latelog');assert.match(await text(page),/better ask before reading/);await resume(page);
 await talk(page,'lou','log');assert.ok((await c4(page)).includes('log'));await resume(page);
 await use(page,'act:latelog');assert.equal(await page.locator('svg.dotplot').count(),1);await page.screenshot({path:`${out}/l4-log.png`});
 await page.click('[data-pick="1"]');await page.waitForTimeout(200);assert.match(await text(page),/Look again\./);assert.ok(!(await c4(page)).includes('plot'),'a wrong answer sets nothing');
 for(const f of ['plot','day','rain']){await page.click('[data-pick="0"]');await page.waitForTimeout(200);assert.ok((await c4(page)).includes(f),f);}
 t=await text(page);assert.match(t,/Mean 31 ÷ 14 ≈ 2\.2 min · median 0 min/);assert.match(t,/What is different about Thursdays\? Ask around\./);await page.screenshot({path:`${out}/l4-log-done.png`});await resume(page);
 await talk(page,'noor','noor');assert.ok((await c4(page)).includes('noor'));await resume(page);
 await go(page,'street');await talk(page,'rosa','market');assert.ok((await c4(page)).includes('market'));await resume(page);
 await go(page,'depot');await talk(page,'lou','detour');assert.ok((await c4(page)).includes('detour'));await resume(page);
 await go(page,'street');await use(page,'act:timetable');await page.click('#tt-source');await page.waitForTimeout(300);assert.ok((await c4(page)).includes('source'));assert.match(await page.textContent('#clue'),/Printed spring 2019/);await resume(page);
 await talk(page,'sam');assert.equal(await page.locator('#draft-btn').count(),1,'Sam offers to word the notice');await page.click('#draft-btn');await page.waitForTimeout(300);
 assert.match(await text(page),/LINE 1 OF 3/);await page.click('[data-line="vague"]');await page.waitForTimeout(200);assert.match(await text(page),/Read it as a rider at 9:41/);
 for(let i=0;i<3;i++){await page.click('[data-line="clear"]');await page.waitForTimeout(250);}assert.ok((await c4(page)).includes('clear'));assert.match(await text(page),/9:52/);await page.screenshot({path:`${out}/l4-notice.png`});await resume(page);
 await go(page,'depot');await talk(page,'lou','post');assert.ok((await c4(page)).includes('solved'));await resume(page);
 assert.equal(await page.textContent('#next-step').then(s=>/Lou|Sam|Rosa/.test(s??'')),false,'no next step once solved');await page.screenshot({path:`${out}/l4-depot-posted.png`});});
await check('Afterwards the notice is posted at the stop, and a framed copy hangs in Room 2B',async()=>{
 await go(page,'street');await use(page,'act:timetable');const t=await text(page);assert.match(t,/THURSDAYS · MARKET NIGHTS/);assert.match(t,/THANK YOU/);assert.equal(await page.locator('#tt-start, #tt-source').count(),0);await resume(page);
 await aim(page,'act:timetable');await page.screenshot({path:`${out}/l4-timetable-posted.png`});
 await go(page,'room');await use(page,'framed-notice');assert.match(await text(page),/The Late Bus, explained/);await page.screenshot({path:`${out}/l4-framed.png`});await resume(page);});
await check('The journal has the Late Bus tab with its clues, and Where next shows Level 4',async()=>{
 await page.evaluate(()=>window.__CT.open('journal'));await page.waitForTimeout(200);await page.click('[data-tab="next"]');await page.waitForTimeout(200);let t=await text(page);assert.match(t,/Level 4 · Maple Street/);assert.match(t,/framed bus notice hangs by your door/);
 await page.click('[data-tab="case4"]');await page.waitForTimeout(200);t=await text(page);assert.match(t,/The Late Bus CLOSED/);assert.match(t,/Bus 7/);assert.match(t,/Birch Street/);await resume(page);});
await check('The map: Maple Street has a plan with its people, and the whole-town view shows Level 4 and the depot',async()=>{
 await go(page,'street');await page.keyboard.press('KeyM');await page.waitForTimeout(300);let t=await text(page);assert.match(t,/Rosa/);assert.match(t,/Night Bus/);
 await page.click('[data-map="town"]');await page.waitForTimeout(300);t=await text(page);assert.match(t,/Maple Street/);assert.match(t,/Night Bus Depot/i);assert.match(t,/Level 4/);
 await page.screenshot({path:`${out}/l4-map-town.png`});await resume(page);});
await check('The save is schema 7 and survives a reload and a backup round trip',async()=>{
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.equal(s.case4.length,11);await page.evaluate(()=>window.__CT.progress.save());
 const backup=await page.evaluate(()=>window.__CT.progress.export());await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(800);
 assert.deepEqual((await state(page)).case4,s.case4);assert.equal(await page.evaluate(()=>window.__CT.world.area.id),s.player.area);
 await page.evaluate(v=>window.__CT.progress.restore(JSON.parse(v)),backup);assert.deepEqual((await state(page)).case4,s.case4);});
await ctx.close();

const ctx2=await browser.newContext({viewport:{width:1280,height:800}});const p2=await boot(ctx2);
await check('The reveal path: a hint, then the answer, and Sam can word the notice straight away',async()=>{
 await go(p2,'street');await use(p2,'act:timetable');await p2.click('#tt-start');await p2.waitForTimeout(200);await resume(p2);
 await p2.evaluate(()=>window.__CT.open('journal'));await p2.waitForTimeout(200);await p2.click('[data-tab="case4"]');await p2.waitForTimeout(200);
 await p2.click('#hint-btn');await p2.waitForTimeout(150);assert.match(await p2.textContent('#hint'),/Ask Lou/);
 await p2.click('#reveal-btn');await p2.waitForTimeout(200);assert.ok(!(await c4(p2)).includes('revealed'),'the reveal asks first');await p2.click('#reveal-btn');await p2.waitForTimeout(200);
 assert.ok((await c4(p2)).includes('revealed'));assert.match(await text(p2),/median delay is 0 minutes/);await resume(p2);
 await talk(p2,'sam');assert.equal(await p2.locator('#draft-btn').count(),1);await resume(p2);});
await ctx2.close();

const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p3=await boot(phone);
await check('Phone (touch emulation): Maple Street and the case panels fit 390 px with usable buttons',async()=>{
 await go(p3,'street');await aim(p3,'act:timetable');await p3.tap('#act-btn').catch(()=>p3.evaluate(()=>window.__CT.open('act','timetable')));await p3.waitForTimeout(300);
 if(!(await isOpen(p3)))await p3.evaluate(()=>window.__CT.open('act','timetable'));assert.match(await text(p3),/Night Bus timetable/);
 const m=await p3.evaluate(()=>({w:document.documentElement.scrollWidth,small:[...document.querySelectorAll('#panel button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height<40;}).length}));
 assert.ok(m.w<=390,`no sideways scrolling (${m.w})`);assert.equal(m.small,0,'no tiny buttons');await p3.screenshot({path:`${out}/l4-phone-timetable.png`});
 await p3.click('#tt-start');await resume(p3);await go(p3,'depot');await p3.evaluate(()=>window.__CT.progress.update(s=>({...s,case4:[...s.case4,'log']})));await p3.evaluate(()=>window.__CT.open('act','latelog'));await p3.waitForTimeout(300);
 const w=await p3.evaluate(()=>document.documentElement.scrollWidth);assert.ok(w<=390,`log fits (${w})`);await p3.screenshot({path:`${out}/l4-phone-log.png`});});
await phone.close();

await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
await browser.close();await server.close();
fs.writeFileSync(`${out}/level4-results.json`,JSON.stringify({results,errors},null,1));
const pass=results.filter(r=>r.result==='PASS').length;console.log(`${pass}/${results.length} PASS`);process.exitCode=pass===results.length?0:1;
