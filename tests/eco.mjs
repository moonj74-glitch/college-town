// v0.15 browser checks: Campus Ecology's survey on the quad's two lawn beds. Open the field kit, walk up to a bed,
// look at the grass and throw the frame (E, a click, a tap or the action button). The panel's grid is still there.
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5197},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5197/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(300);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
// Stand at (x,z) and look at a point (gx,gy,gz); wait until a frame has been drawn with that view.
async function look(page,x,z,gx,gz,gy=.07){await page.evaluate(([x,z,gx,gz,gy])=>{const C=window.__CT,dx=gx-x,dz=gz-z;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(gy-1.65,Math.hypot(dx,dz)));},[x,z,gx,gz,gy]);await page.waitForTimeout(400);}
const picked=page=>page.evaluate(()=>window.__CT.world.pick()?.id??null);
const frames=page=>page.evaluate(()=>{const g=window.__CT.world.areas.quad.scene.getObjectByName('eco-frames');return g.children.map(f=>{const [,plot,cell]=f.name.split(':');return {plot,cell:+cell,x:f.position.x,z:f.position.z,parts:f.children.length};});});
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(200);};
const keys=s=>Object.keys(s).sort();
const KEYS=['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine'].sort();
const BED={wild:[-12,10,6,6],mowed:[13,8.2,4,6]};
const onBed=(f)=>{const [x,z,w,d]=BED[f.plot];return Math.abs(f.x-x)<=w/2&&Math.abs(f.z-z)<=d/2;};

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
await check('Before a survey the beds are just lawn; the field kit says where the plots are and sends you out',async()=>{
 await look(page,-13.8,8,-13,9.5);assert.notEqual(await picked(page),'eco:wild','no throwing before you open the kit');
 await look(page,-10.6,7.6,-10.6,9.2,.9);assert.equal(await picked(page),'act:ecology');await page.keyboard.press('KeyE');await page.waitForTimeout(300);
 assert.match(await page.textContent('#panel'),/the unmowed edge is right here around the ginkgo, and the mowed lawn is across the square around the maple/);assert.match(await page.textContent('#panel'),/Mowed lawn, by the maple/);
 await page.click('#outside');await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>document.querySelector('#panel').open),false,'back to the town');assert.match(await page.textContent('#notice'),/look at the grass and throw the frame/);});
await check('A keepsake in the grass and the field kit still come first when you look right at them',async()=>{
 await look(page,-11.2,12.6,-11.2,11.2);assert.equal(await picked(page),'find:ginkgo-leaf');
 await look(page,-10.6,7.6,-10.6,9.2,.9);assert.equal(await picked(page),'act:ecology');});
await check('Throw the frame eight times on the unmowed edge: each lands on a new square of the bed and stays there',async()=>{
 await look(page,-13.8,8,-13,9.5);assert.equal(await picked(page),'eco:wild');assert.match(await page.textContent('#prompt'),/Throw the quadrat frame here \(0 of 8 done\)/);
 for(let i=0;i<8;i++){await page.keyboard.press('KeyE');await page.waitForTimeout(250);}
 const f=await frames(page);assert.equal(f.length,8);assert.equal(new Set(f.map(x=>x.cell)).size,8,'no square twice');assert(f.every(x=>x.plot==='wild'&&onBed(x)),'all on the unmowed bed');
 assert.match(await page.textContent('#notice'),/Inside the frame: .*\. 8 of 8 on the unmowed edge\. That’s eight here\. Now the mowed lawn, around the maple across the square\./);
 assert.notEqual(await picked(page),'eco:wild','eight is enough: equal effort in both plots');
 await page.screenshot({path:`${out}/eco-wild.png`});});
await check('The mowed lawn across the square, then both plots are in the field kit’s tally',async()=>{
 await look(page,12,5.4,12.6,7.4);assert.equal(await picked(page),'eco:mowed');for(let i=0;i<8;i++){await page.keyboard.press('KeyE');await page.waitForTimeout(250);}
 assert.match(await page.textContent('#notice'),/That’s both plots\. Back to the field kit to compare them\./);const f=await frames(page);assert.equal(f.filter(x=>x.plot==='mowed').length,8);assert(f.every(onBed));
 await page.screenshot({path:`${out}/eco-mowed.png`});
 await page.evaluate(()=>window.__CT.open('act','ecology'));await page.waitForTimeout(250);assert.equal((await page.textContent('#panel')).match(/8 of 8 samples/g).length,2);
 assert.equal(await page.locator('#outside').count(),0,'nothing left to throw');assert.equal(await page.isDisabled('#compare'),false);
 const seen=await page.evaluate(()=>[...document.querySelectorAll('[data-cell].seen')].map(b=>b.dataset.cell).sort());assert.deepEqual(seen,f.map(x=>`${x.plot}:${x.cell}`).sort(),'the grid shows exactly the squares you threw on');});
await check('Nothing about the survey is saved; finishing it clears the frames from the beds',async()=>{
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(keys(s),KEYS);
 await page.click('#compare');await page.click('[data-cmp]');await page.click('[data-change="strip"]');await page.click('[data-predict="up"]');await page.click('#run');await page.click('#next');await page.click('[data-claim="supported"]');await page.click('[data-rec="wait"]');
 assert.equal((await frames(page)).length,16,'the frames stay until you leave the results');await resume(page);assert.equal((await frames(page)).length,0);
 assert.equal((await state(page)).acts.ecology.plays,1);await look(page,-13.8,8,-13,9.5);assert.notEqual(await picked(page),'eco:wild');});
await check('A reload starts without frames, and the panel’s grid still works and draws frames too',async()=>{
 await page.evaluate(()=>window.__CT.open('act','ecology'));await page.click('[data-cell="wild:3"]');await page.click('[data-cell="mowed:7"]');assert.equal((await frames(page)).length,2);await resume(page);
 await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(500);assert.equal((await frames(page)).length,0);
 await look(page,-13.8,8,-13,9.5);assert.notEqual(await picked(page),'eco:wild');});
await ctx.close();

const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pp=await boot(phone);
await check('Phone touch emulation: send yourself out from the kit and tap the action button to throw',async()=>{
 await pp.evaluate(()=>window.__CT.open('act','ecology'));await pp.tap('#outside');await pp.waitForTimeout(300);await look(pp,-13.8,8,-13,9.5);
 assert.match(await pp.textContent('#action'),/Throw the quadrat frame here/);await pp.tap('#action');await pp.waitForTimeout(300);assert.equal((await frames(pp)).length,1);
 assert.equal(await pp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await pp.screenshot({path:`${out}/eco-phone.png`});});
await phone.close();
await check('No page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(`${out}/eco-results.json`,JSON.stringify({results,errors},null,1));await browser.close();await server.close();
const failed=results.filter(r=>r.result!=='PASS').length;console.log(`pass ${results.length-failed} fail ${failed}`);process.exit(failed?1:0);
