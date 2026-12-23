// v0.14 browser checks: Gus's paper bridge bends live on the table while you experiment.
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5193},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,e);}};
const URL='http://127.0.0.1:5193/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL);await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');const go=await page.$('#start-play');if(go)await go.click();await page.waitForTimeout(300);return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(400);}
async function use(page,id,x,z){await page.evaluate(([id,x,z])=>{const C=window.__CT,W=C.world,t=W.area.targets.find(t=>t.id===id);const dx=t.pos.x-x,dz=t.pos.z-z,dy=t.pos.y-1.65;C.teleport(x,z,Math.atan2(-dx,-dz));C.look(Math.atan2(dy,Math.hypot(dx,dz)));},[id,x,z]);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id);await page.keyboard.press('KeyE');await page.waitForTimeout(300);}
// What the table shows: the live bridge, the static best-bridge sheet, the books' gap, the sheet's lowest point, the washers.
const table=page=>page.evaluate(()=>{const s=window.__CT.world.areas.lab.scene,live=s.getObjectByName('bridge-live');const shown=live.children.find(m=>m.name.startsWith('bridge-live:')&&m.visible);
 let low=0;if(shown){const p=shown.geometry.attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));}
 const sheets=[0,1,2,3].map(k=>s.getObjectByName('bridge-sheet:'+k).visible),books=s.children.filter(o=>o.isMesh&&Math.abs(o.position.y-.97)<.001&&Math.abs(o.position.z-2)<.001).map(o=>o.position.x).sort((a,b)=>a-b);
 const washers=live.children.filter(m=>!m.name&&m.visible);
 return {live:live.visible,shape:shown?Number(shown.name.split(':')[1]):-1,low,static:sheets.findIndex(Boolean),gap:books.length===2?books[1]-books[0]-.24:null,washers:washers.length,washerYs:washers.map(w=>w.position.y),docked:document.querySelector('#panel').classList.contains('dock'),selfScroll:(p=>p.scrollHeight>p.clientHeight+1)(document.querySelector('#panel'))};});
// Where the table's centre lands on screen (0..1 from the top), and how tall the docked panel is.
const view=page=>page.evaluate(()=>{const C=window.__CT,W=C.world,v=new W.camera.position.constructor(-3.6,1.0,2).project(W.camera),r=document.querySelector('#panel').getBoundingClientRect();const bx=W.areas.lab.scene.children.filter(o=>o.isMesh&&Math.abs(o.position.y-.97)<.001&&Math.abs(o.position.z-2)<.001).map(o=>o.position.clone().project(W.camera).x/2);
 return {x:(v.x+1)/2,y:(1-v.y)/2,behind:v.z>1,booksApart:bx.length===2?Math.abs(bx[1]-bx[0]):0,panelTop:r.top/innerHeight,panelH:r.height/innerHeight};});
const settle=page=>page.waitForTimeout(900);

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);
await check('The briefs menu is the ordinary panel; starting a brief docks it low and turns you to the table',async()=>{
 await travel(page,'lab');await use(page,'act:bridge',-2.2,2.0);assert.equal(await page.textContent('#panel-title'),'Gus’s Paper Bridge');
 let t=await table(page);assert.equal(t.docked,false);assert.equal(t.live,false);assert.equal(t.static,0,'the static sheet shows before you start');
 await page.click('[data-brief="0"]');await settle(page);t=await table(page);const v=await view(page);
 assert.equal(t.docked,true);assert.equal(t.live,true);assert.equal(t.static,-1,'the static sheet steps aside for the live one');
 assert.equal(t.selfScroll,false,'the docked panel never scrolls itself (that blanks the scene above it); its inner wrapper does');
 assert(!v.behind&&v.x>.2&&v.x<.8,`the table is in front of you (x ${v.x.toFixed(2)})`);assert(v.y<v.panelTop,`the table (${v.y.toFixed(2)}) is above the docked panel (${v.panelTop.toFixed(2)})`);assert(v.panelH<=.5,'the panel takes at most half the screen');
 assert(v.booksApart>.15,`you see across the gap: the book stacks are side by side on screen (${v.booksApart.toFixed(2)} of its width apart), not one behind the other`);
 await page.screenshot({path:`${out}/bench-docked.png`});});
await check('The bridge on the table follows the panel: shape, gap, washers, sag and the fold',async()=>{
 let t=await table(page);assert.equal(t.shape,0);assert.equal(t.washers,0);assert(Math.abs(t.low+.002)<.003,'flat and unloaded, it lies straight');
 const g0=t.gap;await page.click('#farther');await settle(page);t=await table(page);assert(t.gap>g0+.05,`the books move apart (${g0.toFixed(2)} → ${t.gap.toFixed(2)})`);await page.click('#closer');await settle(page);
 await page.click('[data-shape="1"]');await settle(page);t=await table(page);assert.equal(t.shape,1,'the folded sheet');
 await page.click('#add');await settle(page);const one=await table(page);await page.click('#add');await page.click('#add');await settle(page);t=await table(page);
 assert.equal(t.washers,3);assert(t.low<one.low-.001,`more washers, more sag (${one.low.toFixed(3)} → ${t.low.toFixed(3)})`);assert(t.washerYs.every((y,i)=>!i||y>t.washerYs[i-1]),'the washers stack');
 await page.click('[data-shape="0"]');await settle(page);t=await table(page);assert.match(await page.textContent('#bridge-line'),/couldn’t take it/);
 assert(t.low<-.14,`folded, it drops to the table (${t.low.toFixed(3)})`);assert(t.washerYs.every(y=>y<-.15),'the washers land on the table');
 await page.screenshot({path:`${out}/bench-folded.png`});
 await page.click('#reset');await page.click('[data-shape="2"]');for(let i=0;i<4;i++)await page.click('#add');await settle(page);t=await table(page);assert.equal(t.shape,2);assert.equal(t.washers,4);assert.match(await page.textContent('#bridge-line'),/Brief done/);
 await page.screenshot({path:`${out}/bench-braced.png`});});
await check('Back to the briefs, or leaving, puts the table back as it was and nothing new is saved',async()=>{
 await page.click('#menu');await settle(page);let t=await table(page);assert.equal(t.docked,false);assert.equal(t.live,false);assert(t.static>0,'the best bridge you have built is back on the table');
 await page.click('[data-brief="1"]');await settle(page);assert.equal((await table(page)).docked,true);await page.click('#resume');await settle(page);
 t=await table(page);assert.equal(t.live,false);assert.equal(await page.evaluate(()=>window.__CT.world.shift.y),0,'the view is centred again');
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s).sort(),['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine'].sort());
 // Coming back mid-experiment docks again at once.
 await use(page,'act:bridge',-2.2,2.0);await settle(page);assert.equal((await table(page)).docked,true);await page.click('#resume');});
await check('Reduced motion: the bridge takes its shape at once',async()=>{
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}})));
 await use(page,'act:bridge',-2.2,2.0);await page.click('#menu');await page.click('#mode-free');await page.click('[data-shape="1"]');for(let i=0;i<5;i++)await page.click('#add');await page.waitForTimeout(150);
 const t=await table(page);assert(t.low<-.02,`already sagging (${t.low.toFixed(3)})`);await page.click('#resume');
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));});
await ctx.close();

const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const pp=await boot(phone);
await check('Phone touch emulation: the docked panel leaves the table in view',async()=>{
 await travel(pp,'lab');await use(pp,'act:bridge',-2.2,2.0);await pp.click('[data-brief="0"]');await settle(pp);const v=await view(pp),t=await table(pp);
 assert.equal(t.docked,true);assert(v.y<v.panelTop,`the table (${v.y.toFixed(2)}) is above the panel (${v.panelTop.toFixed(2)})`);
 assert.equal(await pp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no sideways scrolling');await pp.screenshot({path:`${out}/bench-phone.png`});
 // The controls run past the bottom on a phone: pressing one lower down must not jump the panel back to the top.
 const y=await pp.evaluate(()=>{const b=document.querySelector('#panel .dock-body');b.scrollTop=b.scrollHeight;return b.scrollTop;});assert(y>0,'the docked controls scroll on a phone');
 await pp.tap('#add');await settle(pp);const y2=await pp.evaluate(()=>document.querySelector('#panel .dock-body').scrollTop);assert(Math.abs(y2-y)<40,`the panel keeps its place after a press (${y} → ${y2})`);});
await phone.close();
await check('No page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(`${out}/bench-results.json`,JSON.stringify({results,errors},null,1));await browser.close();await server.close();
const failed=results.filter(r=>r.result!=='PASS').length;console.log(`pass ${results.length-failed} fail ${failed}`);process.exit(failed?1:0);
