// v0.16 browser checks: Study Hall, Sam's optional practice questions at the Writing Center's round table.
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5198},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5198/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(300);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function look(page,x,z,gx,gz,gy){await page.evaluate(([x,z,gx,gz,gy])=>{const C=window.__CT,dx=gx-x,dz=gz-z;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(gy-1.65,Math.hypot(dx,dz)));},[x,z,gx,gz,gy]);await page.waitForTimeout(400);}
const picked=page=>page.evaluate(()=>window.__CT.world.pick()?.id??null);
const go=async(page,to)=>{await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to,{timeout:60000});await page.waitForTimeout(600);};
const text=page=>page.textContent('#panel');
const marker=page=>page.evaluate(()=>{const W=window.__CT.world,p=W.beaconAt;if(!p||!W.beacon.visible)return null;const t=W.area.targets.find(t=>Math.abs(t.pos.x-p.x)<1e-6&&Math.abs(t.pos.z-p.z)<1e-6);return t?.id??'?';});
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const KEYS=['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine'].sort();
const TABLE=[5,-1.7,5,-3.6,.95];// where to stand, then the round table to look at

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
let before,storeBefore;
await check('The Writing Center’s round table is Study Hall: it opens Sam’s practice questions, and Sam mentions it',async()=>{
 before=await state(page);storeBefore=await page.evaluate(()=>Object.keys(localStorage).sort());
 await go(page,'hill');await go(page,'library');await look(page,...TABLE);assert.equal(await picked(page),'act:study');
 assert.match(await page.textContent('#prompt'),/Sit down for Sam’s practice questions/);
 await page.keyboard.press('KeyE');await page.waitForTimeout(300);const t=await text(page);
 assert.match(t,/Study Hall/);assert.match(t,/Nothing’s marked and nothing’s kept/);assert.match(t,/Anything you miss comes back at the end of the round/);
 await page.screenshot({path:`${out}/study-intro.png`});
 await page.click('#resume');await page.waitForTimeout(200);await look(page,6.1,-2.6,6.1,-4.4,1.5);assert.equal(await picked(page),'npc:sam','Sam is still the one you talk to');
 await page.evaluate(()=>window.__CT.open('npc','sam'));await page.waitForTimeout(300);assert.match(await text(page),/Can you help me study\?/);await page.click('#resume');});
await check('A round of five: a miss shows the answer and where it is taught, comes back at the end, and the tally counts both tries',async()=>{
 await page.evaluate(()=>window.__CT.open('act','study'));await page.click('#start');await page.waitForTimeout(150);
 assert.match(await text(page),/QUESTION 1 OF 5/);assert.equal(await page.locator('[data-pick]').count(),3);
 const first=await page.textContent('#panel h2');await page.click('[data-pick="1"]');await page.waitForTimeout(150);let t=await text(page);
 assert.match(t,/✗ Not quite\. The answer: /);assert.match(t,/Where it’s taught: /);assert.match(t,/This one comes back at the end of the round\./);assert.equal(await page.locator('#goto').count(),1);
 await page.screenshot({path:`${out}/study-miss.png`});
 for(let i=2;i<=5;i++){await page.click('#next');await page.waitForTimeout(120);assert.match(await text(page),new RegExp(`QUESTION ${i} OF 5`));assert.notEqual(await page.textContent('#panel h2'),first);await page.click('[data-pick="0"]');await page.waitForTimeout(120);assert.match(await text(page),/✓ Right\./);}
 await page.click('#next');await page.waitForTimeout(120);assert.match(await text(page),/SECOND TRY/);assert.equal(await page.textContent('#panel h2'),first,'the miss came back last');
 await page.click('[data-pick="0"]');await page.waitForTimeout(120);assert.match(await text(page),/✓ Right\./);await page.click('#next');await page.waitForTimeout(120);
 t=await text(page);assert.match(t,/ROUND DONE/);assert.match(t,/4 of 5 on the first try, and 1 more on the second\./);assert.match(t,/Nothing from the round is saved/);
 await page.click('#start');await page.waitForTimeout(120);assert.match(await text(page),/QUESTION 1 OF 5/,'another round');});
await check('Show me the way from a missed answer leads to where it is taught',async()=>{
 await page.click('[data-pick="2"]');await page.waitForTimeout(120);const where=(await text(page)).match(/Where it’s taught: (.+?)\.( |$)/)[1];
 await page.click('#goto');await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>document.querySelector('#panel').open),false,'back to the town');
 assert.match(await page.textContent('#notice'),new RegExp('Showing the way to '+escRe(where)));await page.waitForTimeout(600);
 assert.ok(await marker(page),'a marker is shown');assert.match(await page.textContent('#next-step'),/^Showing the way/);
 await page.evaluate(()=>window.__CT.open('act','study'));await page.waitForTimeout(150);assert.match(await text(page),/✗ Not quite/,'the round waits where you left it');await page.click('#next');await page.click('#resume');});
await check('Nothing is saved: schema 7 with the same fields and progress, and nothing new stored on the device',async()=>{
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s).sort(),KEYS);
 assert.deepEqual(s.acts,before.acts);assert.deepEqual(s.hands,before.hands);assert.deepEqual(s.keeps,before.keeps);
 assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).sort()),storeBefore);
 await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(500);await page.evaluate(()=>window.__CT.open('act','study'));await page.waitForTimeout(150);
 assert.match(await text(page),/Start a round/,'a reload starts fresh');await page.click('#resume');});
await check('The library map pins Study Hall',async()=>{
 if(await page.evaluate(()=>window.__CT.world.area.id)!=='library')await go(page,'library');
 await page.waitForTimeout(500);// the game ignores keys for a quarter second after a panel closes
 await page.keyboard.press('KeyM');await page.waitForFunction(()=>/Sit down for Sam’s practice questions/.test(document.querySelector('#panel').textContent),null,{timeout:8000});await page.keyboard.press('Escape');await page.waitForTimeout(200);});
await ctx.close();

const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pp=await boot(phone);
await check('Phone touch emulation: the action button opens Study Hall, and a question fits the screen',async()=>{
 await go(pp,'hill');await go(pp,'library');await look(pp,...TABLE);assert.match(await pp.textContent('#action'),/Sit down for Sam’s practice questions/);
 await pp.tap('#action');await pp.waitForTimeout(300);await pp.tap('#start');await pp.waitForTimeout(200);
 assert.equal(await pp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'no sideways scrolling');
 const small=await pp.evaluate(()=>[...document.querySelectorAll('#panel button')].filter(b=>b.getBoundingClientRect().height<40).map(b=>b.textContent));assert.deepEqual(small,[],'no tiny buttons');
 await pp.screenshot({path:`${out}/study-phone.png`});});
await check('No page errors',async()=>assert.deepEqual(errors,[]));
await phone.close();await browser.close();await server.close();
fs.writeFileSync(`${out}/study-results.json`,JSON.stringify({results,errors},null,1));
const failed=results.filter(r=>r.result==='FAIL').length;console.log(`${results.length-failed}/${results.length} PASS`);process.exit(failed?1:0);
