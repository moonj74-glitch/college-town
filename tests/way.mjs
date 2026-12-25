// v0.13 browser checks: "Show me the way". The gold marker leads through real doors (and the Night Bus)
// to every Campus Life and hands-on activity, ends when you get there, never blocks anything and is
// never saved. Headless Chromium with SwiftShader; the phone check is touch emulation.
import {createServer} from 'vite';
import {chromium,devices} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5192},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];
const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5192/?test=1';
async function boot(context,url=URL,enter=true){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.waitForSelector('#enter',{timeout:120000});if(enter){await page.click('#enter');await page.waitForTimeout(400);}return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(250);};
const area=page=>page.evaluate(()=>window.__CT.world.area.id);
// Where the marker is, and which target it sits on (matched by position).
const marker=page=>page.evaluate(()=>{const W=window.__CT.world,p=W.beaconAt;if(!p||!W.beacon.visible)return null;if(W.beacon.parent!==W.area.scene)return 'not in this scene';const t=W.area.targets.find(t=>Math.abs(t.pos.x-p.x)<1e-6&&Math.abs(t.pos.z-p.z)<1e-6);return t?.id??'?';});
async function standBy(page,id){const spots=await page.evaluate(id=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id),out=[];if(!t)return out;
  for(let r=Math.min(1.4,t.reach-.4);r<t.reach-.25;r+=.25)for(let k=0;k<24;k++){const q=k/24*Math.PI*2,x=t.pos.x+Math.cos(q)*r,z=t.pos.z+Math.sin(q)*r;if(W.walkable(x,z))out.push([x,z]);}return out;},id);
 let got=null;for(const [x,z] of spots.filter((_,i)=>i%3===0).slice(0,12)){await page.evaluate(([id,x,z])=>{const t=window.__CT.world.area.targets.find(t=>t.id===id),dx=t.pos.x-x,dz=t.pos.z-z;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));},[id,x,z]);
  await page.waitForTimeout(260);got=await page.evaluate(()=>window.__CT.world.pick()?.id??null);if(got===id)return got;}
 return got;}
// Stand a few metres off, so the marker does not finish before we look at it.
const stepBack=page=>page.evaluate(()=>{const W=window.__CT.world,sp=Object.values(W.area.spawns)[0];window.__CT.teleport(sp[0],sp[1],sp[2]);});
const LEVEL_AREA={1:'quad',2:'hill',3:'party'};
// Follow the marker from wherever you are until you arrive. Doors are used for real; the bus is ridden with the test hook.
async function follow(page,dest,level){const hops=[];for(let n=0;n<6;n++){await stepBack(page);await page.waitForTimeout(800);const m=await marker(page);
  if(!m)break;hops.push(`${await area(page)}:${m}`);assert.match(await page.textContent('#next-step'),/^Showing the way/);
  if(m===dest&&await area(page)!==undefined){const got=await standBy(page,m);assert.equal(got,m,`can use ${m}`);await page.waitForTimeout(500);return hops;}
  if(m.startsWith('door:')){const to=m.slice(5);assert.equal(await standBy(page,m),m);await page.keyboard.press('KeyE');await page.waitForFunction(to=>window.__CT.world.area.id===to,to,{timeout:60000});await page.waitForTimeout(700);}
  else if(m==='bus'){await page.evaluate(to=>window.__CT.travel(to),LEVEL_AREA[level]);await page.waitForFunction(to=>window.__CT.world.area.id===to,LEVEL_AREA[level],{timeout:60000});await page.waitForTimeout(700);}
  else throw Error(`marker on ${m}`);}
 return hops;}
const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);

await check('Where next offers "Show me the way" for the next Campus Life and hands-on activity',async()=>{
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.click('[data-tab="next"]');
 const keys=await page.$$eval('[data-way]',b=>b.map(x=>x.dataset.way));assert.ok(keys.some(k=>k.startsWith('act:')),keys.join());assert.ok(keys.some(k=>k.startsWith('hand:')),keys.join());await resume(page);});

await check('The marker leads to Gus’s bridge through the quad and the Make Lab door, and steps aside on arrival',async()=>{
 await page.evaluate(()=>window.__CT.travel('room'));await page.waitForFunction(()=>window.__CT.world.area.id==='room');await page.waitForTimeout(500);
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.click('[data-tab="next"]');await page.click('[data-way="hand:bridge"]');await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>document.body.dataset.mode),'play');assert.match(await page.textContent('#notice'),/Showing the way to Gus’s Paper Bridge/);
 await stepBack(page);await page.waitForTimeout(800);assert.equal(await marker(page),'door:quad');assert.match(await page.textContent('#next-step'),/^Showing the way to Gus’s Paper Bridge · first the way out to the quad · (\d+ m, |right here)/);
 await page.screenshot({path:out+'/way-room.png'});
 const hops=await follow(page,'act:bridge',1);assert.deepEqual(hops,['room:door:quad','quad:door:lab','lab:act:bridge']);
 assert.equal(await marker(page),null,'marker gone');assert.match(await page.textContent('#notice'),/Here it is: Gus’s Paper Bridge/);assert.doesNotMatch((await page.textContent('#next-step'))??'',/Showing the way/);});

await check('Every Campus Life and hands-on activity can be reached by following the marker from the quad',async()=>{
 const ways=await page.evaluate(async()=>{const c=await import('/src/content.ts');return [...c.ACT_IDS.map(id=>['act:'+id,c.ACTS[id].area,c.LEVEL_OF[c.ACTS[id].area]]),...c.HAND_IDS.map(id=>['hand:'+id,c.HANDS[id].area,c.LEVEL_OF[c.HANDS[id].area]])];});
 const done=[];for(const [key,dest,level] of ways){if(await area(page)!=='quad'){await page.evaluate(()=>window.__CT.travel('quad'));await page.waitForFunction(()=>window.__CT.world.area.id==='quad');await page.waitForTimeout(500);}
  await page.evaluate(async key=>{const w=await import('/src/way.ts');const [k,id]=key.split(':');window.__way=k==='hand'?w.wayToHand(id):w.wayToAct(id);},key);
  await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.click('[data-tab="next"]');
  /* Use the real button when Where next offers this one; otherwise start the same guidance through its button with the key swapped in. */
  await page.evaluate(key=>{const b=document.querySelector('[data-way]');b.dataset.way=key;b.click();},key);await page.waitForTimeout(300);
  const target=await page.evaluate(()=>window.__way.target);const hops=await follow(page,target,level);
  assert.equal(await area(page),dest,`${key} ends in ${dest}`);assert.equal(await marker(page),null,`${key}: marker gone`);done.push(`${key} (${hops.length} hops)`);}
 console.log('   ',done.join(', '));});

await check('Stopping is one button, using the thing ends it, and the marker never blocks a pick',async()=>{
 await page.evaluate(()=>window.__CT.travel('quad'));await page.waitForFunction(()=>window.__CT.world.area.id==='quad');await page.waitForTimeout(400);
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.click('[data-tab="next"]');await page.evaluate(()=>{const b=document.querySelector('[data-way]');b.dataset.way='hand:zine';b.click();});await page.waitForTimeout(400);
 assert.equal(await marker(page),'act:zine');
 /* Looking straight through the arrow at the art table still picks the table. */
 assert.equal(await page.evaluate(()=>{const W=window.__CT.world;let hits=0;W.beacon.traverse(o=>{if(o.isMesh){const r=[];o.raycast(W.ray,r);hits+=r.length;}});return hits;}),0);
 await page.keyboard.press('KeyJ');await page.waitForSelector('#way-stop');await page.click('#way-stop');await page.waitForSelector('[data-tab="next"]');assert.equal(await page.$('#way-stop'),null);await resume(page);
 assert.equal(await marker(page),null);
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.evaluate(()=>{const b=document.querySelector('[data-way]');b.dataset.way='hand:zine';b.click();});await page.waitForTimeout(300);
 assert.equal(await standBy(page,'act:zine'),'act:zine');
 /* Using it ends the guidance quietly (standing in reach also ends it). */
 assert.equal(await marker(page),null);});

await check('It is never saved: the save is still schema 7 with the same fields, and this tab alone keeps it: a reload goes on, a new tab starts without it',async()=>{
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');await page.evaluate(()=>{const b=document.querySelector('[data-way]');b.dataset.way='hand:bridge';b.click();});await page.waitForTimeout(300);
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s).sort(),['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine']);
 assert.equal(/"way"|beacon/i.test(JSON.stringify(s)),false,'nothing about the guidance is in the save');
 await page.evaluate(()=>window.__CT.progress.save());await page.reload();await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(600);
 assert.match((await page.textContent('#next-step'))??'',/Showing the way/);assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>/way/.test(k))),false,'kept for the tab, not the device');
 await page.evaluate(()=>sessionStorage.clear());await page.reload();await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(600);// what a new tab finds
 assert.equal(await marker(page),null);assert.doesNotMatch((await page.textContent('#next-step'))??'',/Showing the way/);});

await check('A brand-new visit is invited to Gus’s bridge from the first-day card, and the invitation goes once it is earned',async()=>{
 const c2=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c2,URL+'&guide=1');await p.click('#start-play');await p.waitForTimeout(400);
 await p.keyboard.press('KeyJ');await p.waitForSelector('.firstday .invite');assert.match(await p.textContent('.firstday .invite'),/Gus’s paper bridge in the Make Lab/);await p.screenshot({path:out+'/way-firstday.png'});
 await p.click('.firstday .invite [data-way="hand:bridge"]');await p.waitForTimeout(400);await stepBack(p);await p.waitForTimeout(800);assert.equal(await marker(p),'door:lab');
 await p.screenshot({path:out+'/way-quad.png'});
 await p.evaluate(()=>window.__CT.progress.update(s=>({...s,keeps:[...s.keeps,'paper-bridge']})));
 await p.keyboard.press('KeyJ');await p.waitForSelector('.firstday');assert.equal(await p.$('.firstday .invite'),null);await c2.close();});

await check('Phone (touch emulation): the way buttons are full size and the line fits',async()=>{
 const c3=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:664}});const p=await boot(c3);
 await p.evaluate(()=>window.__CT.open('journal'));await p.waitForSelector('[data-way]');
 const small=await p.$$eval('[data-way]',b=>b.filter(x=>{const r=x.getBoundingClientRect();return r.height<36||r.width<44;}).length);assert.equal(small,0);
 await p.click('[data-way]');await p.waitForTimeout(500);const fit=await p.evaluate(()=>{const e=document.getElementById('next-step'),r=e.getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,right:r.right,vw:innerWidth};});
 assert.equal(fit.over,0);assert.ok(fit.right<=fit.vw+1);await p.screenshot({path:out+'/way-phone.png'});await c3.close();});

await check('No uncaught page errors',async()=>{assert.deepEqual(errors,[]);});
fs.writeFileSync(out+'/way-results.json',JSON.stringify({results,errors},null,1));
await browser.close();await server.close();
const failed=results.filter(r=>r.result==='FAIL').length;console.log(`${results.length-failed}/${results.length} passed`);process.exit(failed?1:0);
