// v0.14 browser checks: a keepsake you have just been given is held up in view for a moment, with its name,
// where it came from and "Show me my display". Only a real change of ownership does this, never loading,
// restoring or replaying. Headless Chromium with SwiftShader; disposable browser profiles and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5195},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5195/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(300);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(400);}
async function aim(page,id,x,z){await page.evaluate(([id,x,z])=>{const C=window.__CT,W=C.world,t=W.area.targets.find(t=>t.id===id);const dx=t.pos.x-x,dz=t.pos.z-z,dy=t.pos.y-1.65;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(dy,Math.hypot(dx,dz)));},[id,x,z]);await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id);}
async function use(page,id,x,z){await aim(page,id,x,z);await page.keyboard.press('KeyE');await page.waitForTimeout(300);}
const card=page=>page.evaluate(()=>{const c=document.querySelector('#keep-card');return {shown:!c.hidden,name:c.querySelector('#keep-name').textContent,from:c.querySelector('#keep-from').textContent,model:window.__CT.world.showing};});
// Give keepsakes the way the game does (owned and on display), without walking to them.
const give=(page,ids)=>page.evaluate(ids=>window.__CT.progress.update(s=>({...s,items:[...s.items,...ids],corner:{...s.corner,display:[...s.corner.display,...ids]}})),ids);

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
await check('Picking up a find holds it up in view with its name and where it came from; you can still walk',async()=>{
 assert.equal((await card(page)).shown,false,'nothing on a fresh start');
 await use(page,'find:quad-rubber-duck',6.4,3.1);await page.waitForTimeout(300);let c=await card(page);
 assert.equal(c.shown,true);assert.match(c.name,/duck/i);assert.match(c.from,/^Found /);assert.equal(c.model,'quad-rubber-duck','the duck itself is in view');
 assert.match(await page.textContent('#notice'),/of 18 found/,'the usual notice with the count is still there');
 const r=await page.evaluate(()=>{const W=window.__CT.world,m=W.camera.children.find(g=>g.children[0]?.name==='keepsake:quad-rubber-duck');const v=m.getWorldPosition(new m.position.constructor()).project(W.camera);return {x:v.x,y:v.y,z:v.z};});
 assert(r.z<1&&Math.abs(r.x)<1&&Math.abs(r.y)<1,'the keepsake is on screen');assert(r.x>.05,'beside the middle, not over the crosshair');
 await page.screenshot({path:`${out}/keepsake-duck.png`});
 const x0=await page.evaluate(()=>window.__CT.world.camera.position.z);await page.keyboard.down('KeyW');await page.waitForTimeout(700);await page.keyboard.up('KeyW');
 assert.notEqual(await page.evaluate(()=>window.__CT.world.camera.position.z),x0,'walking still works while it is shown');
 assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id?.startsWith('keepsake')??false),false);});
await check('It goes away by itself, and “Got it” puts it away at once',async()=>{
 await page.waitForTimeout(7600);assert.equal((await card(page)).shown,false);assert.equal((await card(page)).model,'','the model is gone too');
 await give(page,['ginkgo-leaf']);await page.waitForTimeout(400);assert.equal((await card(page)).shown,true);await page.click('#keep-close');assert.equal((await card(page)).shown,false);});
await check('Several at once come one after another, none lost',async()=>{
 await give(page,['brass-bus-token','chess-pawn']);await page.waitForTimeout(400);let c=await card(page);assert.equal(c.model,'brass-bus-token');
 await page.click('#keep-close');await page.waitForTimeout(300);c=await card(page);assert.equal(c.shown,true);assert.equal(c.model,'chess-pawn');await page.click('#keep-close');await page.waitForTimeout(300);assert.equal((await card(page)).shown,false);});
await check('“Show me my display” leads to it in Room 2B',async()=>{
 await give(page,['hollis-pin']);await page.waitForTimeout(400);await page.click('#keep-way');await page.waitForTimeout(500);
 assert.equal((await card(page)).shown,false);assert.match(await page.textContent('#next-step'),/Showing the way to your .* in Room 2B · first the Halvard Hall door/);
 assert.equal(await page.evaluate(()=>window.__CT.world.area.id),'quad','it never moves you by itself');
 await travel(page,'room');await page.waitForTimeout(600);assert.match(await page.textContent('#next-step'),/Showing the way · your /);});
await check('A keepsake given inside an activity waits until you are back in the town',async()=>{
 await page.evaluate(()=>window.__CT.open('pause'));await page.waitForTimeout(200);await page.evaluate(()=>window.__CT.progress.update(s=>({...s,keeps:[...s.keeps,'beanery-mug'],corner:{...s.corner,display:[...s.corner.display,'beanery-mug']}})));await page.waitForTimeout(400);
 assert.equal((await card(page)).shown,false,'not over a menu');await page.click('#resume');await page.waitForTimeout(400);const c=await card(page);assert.equal(c.shown,true);assert.match(c.from,/^Earned at Dev/);await page.click('#keep-close');});
await check('Reloading or restoring a backup never replays it; the save is unchanged',async()=>{
 await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(800);assert.equal((await card(page)).shown,false,'not after a reload');
 const s=await state(page),backup=await page.evaluate(()=>window.__CT.progress.export());
 assert.equal(s.schemaVersion,6);assert.deepEqual(Object.keys(s).sort(),['acts','avatar','cafe','case','case2','case3','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine'].sort());
 const c2=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c2);p.on('pageerror',e=>errors.push(e.message));
 await p.keyboard.press('Escape');await p.waitForSelector('#backup');await p.click('#backup');await p.setInputFiles('#import',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(backup)});await p.waitForSelector('#confirm-import');await p.click('#confirm-import');
 await p.waitForFunction(()=>document.querySelector('#import-preview').textContent.includes('Restored and saved'));await p.click('#resume');await p.waitForTimeout(800);
 assert.equal((await card(p)).shown,false,'six restored keepsakes, none presented');assert.equal((await state(p)).items.length,s.items.length);
 await p.evaluate(()=>window.__CT.progress.update(s=>({...s,items:[...s.items,'galaxy-marble']})));await p.waitForTimeout(400);assert.equal((await card(p)).model,'galaxy-marble','a real new one after the restore still shows');await c2.close();});
await check('Reduced motion: it holds still',async()=>{
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}})));await give(page,['galaxy-marble']);await page.waitForTimeout(300);
 const a=await page.evaluate(()=>window.__CT.world.camera.children.find(g=>g.children[0]?.name?.startsWith('keepsake:')).children[0].rotation.y);await page.waitForTimeout(500);
 const b=await page.evaluate(()=>window.__CT.world.camera.children.find(g=>g.children[0]?.name?.startsWith('keepsake:')).children[0].rotation.y);assert.equal(a,b);await page.click('#keep-close');
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));});
await ctx.close();

const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pp=await boot(phone);
await check('Phone touch emulation: the card fits, clears the stick and buttons, and its buttons are easy to tap',async()=>{
 await give(pp,['quad-rubber-duck']);await pp.waitForTimeout(400);const r=await pp.evaluate(()=>{const b=e=>document.querySelector(e).getBoundingClientRect(),c=b('#keep-card'),s=b('#stick'),a=b('#action'),over=(p,q)=>p.left<q.right&&q.left<p.right&&p.top<q.bottom&&q.top<p.bottom;
  return {fits:c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight,stick:over(c,s),action:document.querySelector('#action').hidden?false:over(c,a),tall:[...document.querySelectorAll('#keep-card button')].every(x=>x.getBoundingClientRect().height>=40)};});
 assert.deepEqual(r,{fits:true,stick:false,action:false,tall:true});await pp.screenshot({path:`${out}/keepsake-phone.png`});await pp.tap('#keep-close');assert.equal((await card(pp)).shown,false);});
await phone.close();
await check('No page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(`${out}/keepsake-results.json`,JSON.stringify({results,errors},null,1));await browser.close();await server.close();
const failed=results.filter(r=>r.result!=='PASS').length;console.log(`pass ${results.length-failed} fail ${failed}`);process.exit(failed?1:0);
