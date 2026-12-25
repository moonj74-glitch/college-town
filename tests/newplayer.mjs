// v0.19.4 browser checks, from Vibe Computer Code's playtest as a new player (VCC-GAME-01): "use" always answers, a bench
// is stepped round, the way survives a reload, and a panel shows that there is more of it.
// Headless Chromium with SwiftShader; every check uses a fresh, disposable browser profile and made-up visits.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5204},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e.stack||e)});console.log('FAIL',name,String(e));}};
const enter=async p=>{await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForTimeout(500);};
async function boot(ctx){const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5204/?test=1',{timeout:120000});await enter(p);return p;}
const stand=(p,x,z,yaw)=>p.evaluate(([x,z,yaw])=>window.__CT.teleport(x,z,yaw),[x,z,yaw]);
const said=p=>p.evaluate(()=>document.querySelector('#notice').textContent);
const use=async p=>{await p.waitForTimeout(350);await p.keyboard.press('KeyE');await p.waitForTimeout(200);return said(p);};
const quad=async()=>{await page.evaluate(()=>window.__CT.world.area.id!=='quad'&&window.__CT.travel('quad'));await page.waitForFunction(()=>window.__CT.world.area.id==='quad');await page.waitForTimeout(700);};
const desk=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(desk);
await check('Pressing E with nothing in reach says so, and names what is close without giving a keepsake away',async()=>{
 await page.evaluate(()=>window.__CT.travel('lab'));await page.waitForFunction(()=>window.__CT.world.area.id==='lab');await page.waitForTimeout(700);
 await stand(page,-1.1,1.4,0);assert.match(await use(page),/^A few steps closer: “(Talk with Gus|Use the experiment bench)” is (straight ahead|ahead to the (left|right))\.$/);
 await stand(page,-1.1,-.9,Math.PI);assert.match(await use(page),/^Turn to face it first\. “.+” is .*(behind you|to your)/);
 assert.equal(await page.evaluate(()=>document.querySelector('#panel').open),false);
 await page.evaluate(()=>window.__CT.travel('quad'));await page.waitForFunction(()=>window.__CT.world.area.id==='quad');await page.waitForTimeout(700);
 const seen=await page.evaluate(()=>{const W=window.__CT.world,all=[];for(let x=-14;x<=14;x+=2)for(let z=-7;z<=12;z+=2){W.camera.position.set(x,1.65,z);const t=W.nearest();if(t)all.push(t.id);}return [...new Set(all)];});
 assert.ok(seen.length>5);assert.deepEqual(seen.filter(x=>/^(find|eco):/.test(x)),[]);});
await check('Walking straight at the side of the quad’s bench goes round it, and on to the Halvard Hall door',async()=>{await quad();
 await stand(page,6.6,4,0);await page.keyboard.down('KeyW');let p;for(let i=0;i<40;i++){await page.waitForTimeout(250);p=await page.evaluate(()=>window.__CT.world.camera.position.z);if(p<-3)break;}await page.keyboard.up('KeyW');assert.ok(p<-3,`stopped at z ${p}`);});
await check('Things you can use still stop you: the statue, and a neighbor',async()=>{await quad();
 await stand(page,.5,1.6,0);await page.keyboard.down('KeyW');await page.waitForTimeout(2500);await page.keyboard.up('KeyW');const q=await page.evaluate(()=>{const c=window.__CT.world.camera.position;return [c.x,c.z];});assert.ok(q[1]>-.4&&Math.abs(q[0]-.5)<.3,String(q));});
await check('“Show me the way” is still on after a reload, and stopping it stays stopped',async()=>{
 await page.evaluate(()=>window.__CT.open('journal'));await page.waitForTimeout(200);await page.click('[data-tab="next"]').catch(()=>{});await page.click('[data-way="hand:bridge"]');await page.waitForTimeout(300);
 if(await page.evaluate(()=>document.querySelector('#panel').open))await page.click('#resume');await page.waitForFunction(()=>/Showing the way/.test(document.querySelector('#next-step').textContent));
 await page.reload();await enter(page);await page.waitForFunction(()=>/Showing the way/.test(document.querySelector('#next-step').textContent),null,{timeout:15000});
 await page.evaluate(()=>window.__CT.open('journal'));await page.waitForTimeout(200);await page.click('[data-tab="next"]').catch(()=>{});await page.click('#way-stop');await page.reload();await enter(page);await page.waitForTimeout(600);assert.doesNotMatch(await page.textContent('#next-step'),/Showing the way/);});
await check('A panel with more below shows a soft edge at its foot, and none at the end or when all of it fits',async()=>{
 const edge=()=>page.evaluate(()=>{const P=document.querySelector('#panel');return {more:P.classList.contains('more'),o:+getComputedStyle(P,'::after').opacity,left:P.scrollHeight-P.clientHeight-P.scrollTop,wide:P.scrollWidth-P.clientWidth};});
 await page.waitForTimeout(400);await page.keyboard.press('KeyM');await page.waitForTimeout(600);let e=await edge();assert.ok(e.left>24&&e.more&&e.o===1&&e.wide<=0,JSON.stringify(e));await page.screenshot({path:`${out}/more-below.png`});
 await page.evaluate(()=>{const P=document.querySelector('#panel');P.scrollTop=P.scrollHeight;});await page.waitForFunction(()=>getComputedStyle(document.querySelector('#panel'),'::after').opacity==='0');e=await edge();assert.ok(!e.more&&e.o===0&&e.left<=1,JSON.stringify(e));await page.screenshot({path:`${out}/more-end.png`});
 await page.evaluate(()=>window.__CT.open('board'));await page.waitForTimeout(500);e=await edge();assert.ok(!e.more&&e.left<=1,JSON.stringify(e));});
await check('No page errors',async()=>assert.deepEqual(errors,[]));
await browser.close();await server.close();fs.writeFileSync(`${out}/newplayer-results.json`,JSON.stringify({results,errors},null,1));
const failed=results.filter(r=>r.result==='FAIL').length;console.log(`${results.length-failed}/${results.length} PASS`);process.exit(failed?1:0);
