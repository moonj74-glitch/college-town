// v0.14 browser checks: Dev's round handed over in person. Hold an order out from the tray, walk up to
// someone and use them as usual (E, a click or a tap). The talk panel's tray buttons are still the other way.
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5194},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5194/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(300);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(400);}
async function aim(page,id,x,z){await page.evaluate(([id,x,z])=>{const C=window.__CT,W=C.world,t=W.area.targets.find(t=>t.id===id);const dx=t.pos.x-x,dz=t.pos.z-z,dy=t.pos.y-1.65;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(dy,Math.hypot(dx,dz)));},[id,x,z]);await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id);}
async function use(page,id,x,z){await aim(page,id,x,z);await page.keyboard.press('KeyE');await page.waitForTimeout(300);}
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(200);};
const open=page=>page.evaluate(()=>document.querySelector('#panel').open);
// The order models on the 3D tray (raised = held out), and what a neighbor has in hand.
const tray=page=>page.evaluate(()=>{const W=window.__CT.world;return {holding:W.holding,handing:W.handing};});
const inHand=(page,who)=>page.evaluate(who=>{const n=window.__CT.world.area.npcs.find(n=>n.id===who);let k=0;n.fig.rig.elbowR.traverse(o=>{if(o.isMesh&&o.visible)k++;});return {meshes:k,cheer:n.cheerT??0};},who);
const holdOut=async(page,id)=>{await page.click('#tray-btn');await page.click(`#hold-${id}`);await page.waitForTimeout(250);};
const keys=s=>Object.keys(s).sort();

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
let round,base;const for_=p=>round.find(o=>o.startsWith(p[0]+'-'));
await check('Hold an order out: it rises off the tray, the chip says so, and the prompt offers it to whoever you face',async()=>{
 await use(page,'act:cafe',-14.2,-1.4);await page.click('#take');round=(await state(page)).cafe.tray;base=await page.evaluate(()=>window.__CT.world.area.npcs.find(n=>n.id==='theo').fig.rig.elbowR.children.length);
 assert.equal(await page.locator('[id^="hold-"]').count(),3,'every order card can be held out');
 await page.click(`#hold-${for_('theo')}`);await page.waitForTimeout(250);assert.equal(await open(page),false,'holding one out goes straight back to the town');
 assert.equal((await tray(page)).holding,for_('theo'));assert.match(await page.textContent('#tray-btn'),/Holding: .* · 3 to go/);
 const up=await page.evaluate(()=>[...window.__CT.world.trayItems.values()].filter(m=>m.visible&&m.position.y>.03).length);assert.equal(up,1,'exactly one order is raised on the tray');
 await aim(page,'npc:rosa',-3.7,7.6);assert.match(await page.textContent('#prompt'),/Hand over the /);
 await page.screenshot({path:`${out}/deliver-holding.png`});});
await check('The wrong person: a friendly “not mine”, the card again, and the order stays on the tray',async()=>{
 await use(page,'npc:rosa',-3.7,7.6);assert.equal(await open(page),false,'no conversation opens');assert.match(await page.textContent('#notice'),/not mine/);
 const s=await state(page);assert.equal(s.cafe.tray.length,3);assert.deepEqual(s.cafe.served,[]);assert.equal((await tray(page)).holding,null,'after a mix-up you are no longer holding it out');
 assert.match(await page.textContent('#prompt'),/Talk|Rosa/,'Rosa can be talked to again at once');});
await check('The right person takes it in hand and cheers; pressing again cannot hand over twice',async()=>{
 await holdOut(page,for_('theo'));await use(page,'npc:theo',10.6,3.3);assert.equal(await open(page),false);
 let s=await state(page);assert.deepEqual(s.cafe.served,[for_('theo')]);assert.equal(s.cafe.tray.length,2);assert.match(await page.textContent('#notice'),/Theo takes the /);
 const h=await inHand(page,'theo');assert(h.meshes>0,'Theo holds the order');assert(h.cheer>0,'Theo cheers');assert.equal((await tray(page)).handing,1);
 await page.screenshot({path:`${out}/deliver-theo.png`});
 await page.keyboard.press('KeyE');await page.waitForTimeout(300);assert.equal(await open(page),true,'a second press just talks to Theo');s=await state(page);assert.equal(s.cafe.tray.length,2);assert.deepEqual(s.cafe.served,[for_('theo')]);await resume(page);
 await page.waitForTimeout(5600);assert.equal((await tray(page)).handing,0,'after a few seconds the order is gone from Theo’s hand');
 assert.equal(await page.evaluate(()=>window.__CT.world.area.npcs.find(n=>n.id==='theo').fig.rig.elbowR.children.length),base,'nothing is left behind on Theo');});
await check('Menus and a reload keep the tray; what you held out is not saved',async()=>{
 await holdOut(page,for_('rosa'));await page.keyboard.press('Escape');await page.waitForTimeout(200);await page.click('#resume');assert.equal((await tray(page)).holding,for_('rosa'),'a menu keeps it held out');
 await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(500);
 const s=await state(page);assert.equal(s.cafe.tray.length,2);assert.equal((await tray(page)).holding,null);assert.match(await page.textContent('#tray-btn'),/Tray: 2 to deliver/);
 assert.equal(s.schemaVersion,7);assert.deepEqual(keys(s),['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine'].sort());assert.deepEqual(keys(s.cafe),['served','tray']);});
await check('The talk panel is still the other way, and the neighbor still takes it in hand',async()=>{
 await use(page,'npc:rosa',-3.7,7.6);assert.equal(await open(page),true);await page.click(`[data-serve="${for_('rosa')}"]`);await page.waitForTimeout(200);assert.equal((await state(page)).cafe.tray.length,1);
 assert((await inHand(page,'rosa')).meshes>0,'Rosa holds the order');await resume(page);});
await check('Gus in the Make Lab, by keyboard; then Dev settles up once',async()=>{
 await travel(page,'lab');await holdOut(page,for_('gus'));await use(page,'npc:gus',-.3,-1.4);const s=await state(page);assert.deepEqual(s.cafe.tray,[]);assert.match(await page.textContent('#notice'),/last one/);
 assert.equal(await page.isVisible('#tray-btn'),false);await travel(page,'quad');await use(page,'act:cafe',-14.2,-1.4);assert.equal(await page.textContent('#panel-title'),'Round done!');
 const t=await state(page);assert.equal(t.keeps.filter(k=>k==='beanery-mug').length,1);assert.equal(t.hands.cafe.plays,1);await resume(page);});
await check('Holding out and putting it back; putting the tray down lets go of it',async()=>{
 await use(page,'act:cafe',-14.2,-1.4);await page.click('#take');round=(await state(page)).cafe.tray;await page.click(`#hold-${round[0]}`);await page.click('#tray-btn');
 assert.match(await page.textContent(`#hold-${round[0]}`),/put it back/);await page.click(`#hold-${round[0]}`);assert.equal((await tray(page)).holding,null);assert.equal(await open(page),true,'putting it back stays in the tray panel');
 await page.click(`#hold-${round[1]}`);await page.click('#tray-btn');await page.click('#drop');assert.deepEqual((await state(page)).cafe,{tray:[],served:[]});await resume(page);assert.equal((await tray(page)).holding,null);
 const s=await state(page);assert.equal(s.keeps.filter(k=>k==='beanery-mug').length,1,'no second mug');});
await check('Reduced motion: no cheer, but the order is still in hand',async()=>{
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}})));
 await use(page,'act:cafe',-14.2,-1.4);await page.click('#take');round=(await state(page)).cafe.tray;await page.click(`#hold-${for_('theo')}`);await page.waitForTimeout(200);await use(page,'npc:theo',10.6,3.3);
 const h=await inHand(page,'theo');assert(h.meshes>0);assert.equal(h.cheer,0);
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));});
await ctx.close();

const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pp=await boot(phone);
await check('Phone touch emulation: hold one out and tap the action button to hand it over',async()=>{
 await use(pp,'act:cafe',-14.2,-1.4);await pp.click('#take');round=(await state(pp)).cafe.tray;await pp.tap(`#hold-${for_('theo')}`);await pp.waitForTimeout(300);
 assert.equal(await pp.evaluate(()=>{const b=document.querySelector('#tray-btn').getBoundingClientRect();return b.right<=innerWidth&&b.left>=0;}),true,'the longer tray chip fits the screen');
 await aim(pp,'npc:theo',10.6,3.3);assert.match(await pp.textContent('#action'),/Hand over the /);await pp.tap('#action');await pp.waitForTimeout(300);
 assert.equal((await state(pp)).cafe.tray.length,2);assert.equal(await pp.evaluate(()=>document.querySelector('#panel').open),false);await pp.screenshot({path:`${out}/deliver-phone.png`});});
await phone.close();
await check('No page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(`${out}/deliver-results.json`,JSON.stringify({results,errors},null,1));await browser.close();await server.close();
const failed=results.filter(r=>r.result!=='PASS').length;console.log(`pass ${results.length-failed} fail ${failed}`);process.exit(failed?1:0);
