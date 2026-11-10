// Controls checks (VG AUTONOMYv1): tap or click to use, the floating touch stick, and easing in and out of a walk.
// Headless Chromium; the phone checks are touch emulation, not a real phone.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5176},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:5176/?test=1');await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(400);return page;}
// Stand somewhere, face a target, and return where it is drawn on screen.
async function face(page,id,x,z){return page.evaluate(([id,x,z])=>{const C=window.__CT,W=C.world,t=W.area.targets.find(t=>t.id===id);const dx=t.pos.x-x,dz=t.pos.z-z;C.teleport(x,z,Math.atan2(-dx,-dz)+.25);C.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));W.camera.updateMatrixWorld();const v=t.pos.clone().project(W.camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};},[id,x,z]);}
const z=page=>page.evaluate(()=>window.__CT.world.camera.position.z);
const open=page=>page.evaluate(()=>document.querySelector('#panel').open);

const desk=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(desk);
await check('Clicking a person, off-centre, talks to them; clicking empty sky does nothing',async()=>{
 const at=await face(page,'npc:theo',10.6,3.3);assert(Math.abs(at.x-640)>40,'Theo is not under the crosshair');
 await page.mouse.click(640,60);await page.waitForTimeout(300);assert.equal(await open(page),false,'a click on the sky opens nothing');
 await page.mouse.click(at.x,at.y);await page.waitForTimeout(300);assert.equal(await page.textContent('#panel-title'),'Theo Park');await page.click('#resume');await page.waitForTimeout(300);});
await check('Dragging to look never uses anything',async()=>{const at=await face(page,'npc:theo',10.6,3.3);await page.mouse.move(at.x,at.y);await page.mouse.down();await page.mouse.move(at.x+60,at.y,{steps:6});await page.mouse.up();await page.waitForTimeout(300);assert.equal(await open(page),false);});
await check('Things out of reach are not used by a click',async()=>{const at=await face(page,'npc:theo',6.5,3.3);await page.mouse.click(at.x,at.y);await page.waitForTimeout(300);assert.equal(await open(page),false);});
// Where a point a little above or below a target's interaction point is drawn.
async function spot(page,id,dy){return page.evaluate(([id,dy])=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id);W.camera.updateMatrixWorld();const v=t.pos.clone();v.y+=dy;v.project(W.camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};},[id,dy]);}
await check('Up close, tapping a face or legs works, not just one exact point',async()=>{
 for(const dy of [.14,-.9]){await page.evaluate(()=>{const C=window.__CT;C.teleport(11.8,3.3,-Math.PI/2);C.look(-.25);});await page.waitForTimeout(200);const at=await spot(page,'npc:theo',dy);
  await page.mouse.click(at.x,at.y);await page.waitForTimeout(300);assert.equal(await page.textContent('#panel-title'),'Theo Park',`tap at ${dy} m`);await page.click('#resume');await page.waitForTimeout(300);}});
await check('With the mouse locked, a click uses what the crosshair is on',async()=>{await page.evaluate(()=>{const C=window.__CT;C.teleport(11.4,3.3,-Math.PI/2);C.look(-.08);});await page.click('#pause');await page.click('#lock');await page.waitForTimeout(300);
 assert(await page.evaluate(()=>document.pointerLockElement===document.querySelector('canvas')),'mouse locked');await page.evaluate(()=>{const C=window.__CT;C.teleport(11.4,3.3,-Math.PI/2);C.look(-.08);});await page.waitForTimeout(400);
 await page.mouse.down();await page.mouse.up();await page.waitForTimeout(300);assert.equal(await page.textContent('#panel-title'),'Theo Park');await page.click('#resume');await page.waitForTimeout(300);});
await check('Walking eases to a stop instead of halting dead, and stops for good',async()=>{await page.evaluate(()=>window.__CT.teleport(0,9,0));await page.keyboard.down('KeyW');await page.waitForTimeout(1500);await page.keyboard.up('KeyW');const a=await z(page);await page.waitForTimeout(1200);const b=await z(page);await page.waitForTimeout(800);const c=await z(page);
 assert(a-b>0.005,'a little glide after letting go');assert(a-b<.6,`glide stays short (${(a-b).toFixed(2)} m)`);assert.equal(b,c,'then it stops');});
await check('Collisions still stop you at the statue',async()=>{await page.evaluate(()=>window.__CT.teleport(.5,1.2,0));await page.keyboard.down('KeyW');await page.waitForTimeout(2000);await page.keyboard.up('KeyW');assert(await z(page)>=-.05);});

const phoneCtx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const phone=await boot(phoneCtx);const cdp=await phoneCtx.newCDPSession(phone);
// A real tap lasts about a tenth of a second; the test gives it real timestamps because each command waits for a slow software-rendered frame.
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await check('Phone: a thumb in the lower left becomes a stick where it lands, and lifting it stops',async()=>{await phone.evaluate(()=>window.__CT.teleport(0,9,0));const before=await z(phone);
 await touch('touchStart',[{x:120,y:560,id:1}]);await touch('touchMove',[{x:120,y:515,id:1}]);await phone.waitForTimeout(1500);
 assert(await phone.evaluate(()=>document.querySelector('#stick').classList.contains('floating')),'the stick moves under the thumb');assert(await z(phone)<before-.2,'walked forward');
 await touch('touchEnd',[]);await phone.waitForTimeout(200);assert.deepEqual(await phone.evaluate(()=>window.__CT.input.stick),{x:0,y:0});assert.equal(await phone.evaluate(()=>document.querySelector('#stick').classList.contains('floating')),false,'and returns home');
 await phone.screenshot({path:out+'/controls-phone.png'});});
await check('Phone: tapping a person talks to them; the fixed stick and two-finger look still work',async()=>{const at=await face(phone,'npc:rosa',-3.7,7.6);await phone.waitForTimeout(300);const t0=Date.now()/1000;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:at.x,y:at.y,id:2}],timestamp:t0});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:t0+.1});await phone.waitForTimeout(400);assert.equal(await phone.textContent('#panel-title'),'Rosa Delgado');await phone.click('#resume');await phone.waitForTimeout(300);
 await phone.evaluate(()=>window.__CT.teleport(0,9,0));const p=await phone.evaluate(()=>({z:window.__CT.world.camera.position.z,y:window.__CT.world.camera.rotation.y}));
 await touch('touchStart',[{x:80,y:750,id:1},{x:280,y:420,id:2}]);await touch('touchMove',[{x:80,y:710,id:1},{x:330,y:430,id:2}]);await phone.waitForTimeout(1500);await touch('touchCancel',[]);
 assert.notEqual(await z(phone),p.z);assert.notEqual(await phone.evaluate(()=>window.__CT.world.camera.rotation.y),p.y);assert.equal(await open(phone),false,'a look drag is not a tap');});
await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/controls-results.json',JSON.stringify({category:'Automated Chromium; phone checks are touch emulation',browser:browser.version(),results,errors},null,2));
await browser.close();await server.close();process.exit(results.some(r=>r.result==='FAIL')?1:0);
