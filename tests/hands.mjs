// v0.10 browser checks: the whole collection on display, the three hands-on activities, schema 6
// migration and recovery. Headless Chromium with SwiftShader; the phone check is touch emulation.
// Every check uses a fresh, disposable browser profile (Playwright contexts), never real player data.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5177},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];let current=null;const check=async(name,fn)=>{if(current)await current.evaluate(()=>{const d=document.querySelector('#panel');if(d&&d.open)document.querySelector('#resume')?.click();}).catch(()=>{});try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5177/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL);await page.waitForSelector('#enter',{timeout:120000});return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function aimAt(page,id,x,z){await page.evaluate(([id,x,z])=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id);if(!t)throw Error('No target '+id);if(!W.walkable(x,z))throw Error(`Stand point (${x},${z}) is not walkable`);const dx=t.pos.x-x,dz=t.pos.z-z,dy=t.pos.y-1.65;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(dy,Math.hypot(dx,dz)));},[id,x,z]);await page.waitForTimeout(150);}
async function use(page,id,x,z){await aimAt(page,id,x,z);const picked=await page.evaluate(()=>window.__CT.world.pick()?.id);assert.equal(picked,id,`expected to target ${id} from (${x},${z}), got ${picked}`);await page.keyboard.press('KeyE');await page.waitForTimeout(200);}
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(400);}
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(250);};
const saved=page=>page.evaluate(()=>window.__CT.progress.save());
const FINDS=['quad-rubber-duck','brass-bus-token','ginkgo-leaf','chess-pawn','hollis-pin','galaxy-marble','paper-crane','fortune-slip','lens-cap','clover-bookmark','library-card-1962','star-chart','centennial-button','confetti-star','kazoo','party-hat','ticket-1926','drake-feather'];
// The keepsake models actually in Room 2B, with where they sit.
const shown=page=>page.evaluate(()=>{const r=window.__CT.world.areas.room.scene,out=[];r.traverse(o=>{if(o.name.startsWith('keepsake:')){o.updateWorldMatrix(true,false);const p=o.getWorldPosition(new o.position.constructor());out.push({id:o.name.slice(9),x:p.x,y:p.y,z:p.z,shelf:o.parent.name});}});return out;});

const ctx=await browser.newContext({viewport:{width:1280,height:800},acceptDownloads:true});const page=await boot(ctx);current=page;
let v5;
await check('A v0.9 (schema 5) save in storage upgrades on load: its three picks first, every find displayed, room and progress intact',async()=>{
 // Build a realistic v0.9 save from this build's own fresh state, minus the v0.10 fields, and store it raw.
 v5=await page.evaluate(()=>{const s=structuredClone(window.__CT.progress.state);for(const k of ['keeps','hands','zine','cafe','case4'])delete s[k];
  return {...s,schemaVersion:5,items:['quad-rubber-duck','brass-bus-token','ginkgo-leaf','chess-pawn','hollis-pin','galaxy-marble','paper-crane','fortune-slip','lens-cap','clover-bookmark','library-card-1962','star-chart','centennial-button','confetti-star','kazoo','party-hat','ticket-1926','drake-feather'],displayed:'kazoo',case:['started','bill','tail','refs','sample','tested','note','solved'],room:{placed:[{id:'rug',cell:4,rot:0},{id:'herb-pot',cell:1,rot:0},{id:'lamp',cell:6,rot:1}],printHung:true},
   acts:{...s.acts,corner:{plays:2,best:100,done:true,flags:['display','paint']},kitchen:{plays:1,best:80,done:true,flags:['r-omelet']}},corner:{wall:3,display:['ticket-1926','kazoo','galaxy-marble']},avatar:{skin:4,hair:'bun',hairColor:2,top:3,glasses:'round'}};});
 await page.evaluate(v=>new Promise((res,rej)=>{const r=indexedDB.open('college-town-v01',1);r.onupgradeneeded=()=>r.result.createObjectStore('progress');r.onsuccess=()=>{const tx=r.result.transaction('progress','readwrite');tx.objectStore('progress').put(v,'save');tx.oncomplete=()=>{r.result.close();res();};tx.onerror=()=>rej(tx.error);};}),v5);
 await page.reload();await page.waitForSelector('#enter');const s=await state(page);
 assert.equal(s.schemaVersion,7);assert.deepEqual(s.items,v5.items);assert.deepEqual(s.corner.display.slice(0,3),['ticket-1926','kazoo','galaxy-marble']);assert.deepEqual([...s.corner.display].sort(),[...FINDS].sort());
 assert.deepEqual(s.room,v5.room);assert.equal(s.corner.wall,3);assert.deepEqual(s.avatar,v5.avatar);assert.deepEqual(s.acts,v5.acts);assert.deepEqual(s.case,v5.case);assert.equal(s.displayed,'kazoo');assert.deepEqual(s.keeps,[]);
 assert.match(await page.textContent('#enter'),/Return/);await page.click('#enter');await page.waitForTimeout(400);});

await check('Gus’s Paper Bridge: found in the Make Lab, a brief, free practice and the bridge model, given once',async()=>{
 await travel(page,'lab');await use(page,'act:bridge',-2.2,2.0);assert.equal(await page.textContent('#panel-title'),'Gus’s Paper Bridge');
 await page.click('[data-brief="0"]');await page.click('[data-shape="0"]');for(let i=0;i<3;i++)await page.click('#add');assert.match(await page.textContent('.bridge-view'),/It folded/);assert.match(await page.textContent('#bridge-line'),/folded on number 3/);
 let s=await state(page);assert.deepEqual(s.keeps,['paper-bridge'],'the first finished experiment earns the model');assert(s.corner.display.includes('paper-bridge'));
 await page.click('#reset');await page.click('[data-shape="1"]');for(let i=0;i<4;i++)await page.click('#add');assert.match(await page.textContent('#bridge-line'),/Brief done/);
 await page.click('#menu');await page.click('[data-brief="2"]');await page.click('[data-shape="2"]');for(let i=0;i<10;i++)await page.click('#add');assert.match(await page.textContent('#bridge-line'),/Brief done/);
 // Changing the shape under load re-checks it: braced to folded at 20 cm with 10 washers folds.
 await page.click('[data-shape="1"]');assert.match(await page.textContent('#bridge-line'),/couldn’t take it/);
 await page.click('#menu');await page.click('#mode-free');await page.click('[data-shape="1"]');await page.click('#add');await page.click('#record');assert.match(await page.textContent('#bridge-line'),/Recorded/);
 s=await state(page);assert.deepEqual(s.keeps,['paper-bridge']);assert.deepEqual(s.hands.bridge.flags.sort(),['brief1','brief3','tested']);assert.equal(s.hands.bridge.done,true);assert.equal(s.hands.bridge.best,67);
 await resume(page);await use(page,'npc:gus',-.3,-1.4);await page.click('[data-topic="paperbridge"]');assert.match(await page.textContent('#line'),/briefs/);await resume(page);});

await check('Theo’s Mini Zine: tap, keys, undo and pin; the cover shows on the notice board and comes home framed',async()=>{
 await travel(page,'quad');await use(page,'act:zine',11.0,2.7);assert.equal(await page.textContent('#panel-title'),'Theo’s Mini Zine');
 await page.click('[data-start="1"]');await page.fill('#z-title','Night <i>at</i> the Quad');await page.click('[data-add="0"]');
 const box=await page.locator('.zine-canvas').boundingBox();await page.mouse.click(box.x+box.width*.25,box.y+box.height*.30);
 await page.focus('.zine-canvas');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.click('#undo');await page.click('#bigger');
 await page.click('#pin');assert.equal(await page.textContent('#panel-title'),'Pinned!');
 const s=await state(page);assert.equal(s.zine.title,'Night <i>at</i> the Quad','text is kept as written');const duck=s.zine.stickers.find(t=>t.k===0);assert.deepEqual([duck.x,duck.y,duck.s],[30,30,3],'tap moved it, two arrows minus one undo, then bigger');
 assert(s.keeps.includes('framed-zine'));assert.equal(s.hands.zine.done,true);await resume(page);
 assert.equal(await page.evaluate(()=>window.__CT.world.areas.quad.scene.getObjectByName('zine-poster').visible),true,'poster on the board');
 await use(page,'board',13.1,2.5);assert.match(await page.textContent('.postings'),/YOUR ZINE COVER “Night <i>at<\/i> the Quad”/);
 assert.equal(await page.locator('.postings i').count(),0,'player text is never markup');await resume(page);
 await use(page,'npc:theo',10.6,3.3);await page.click('[data-topic="zinekit"]');assert.match(await page.textContent('#line'),/on the board/);await resume(page);});

let firstRound;
await check('Dev’s Beanery Round: a friendly mix-up, deliveries across two areas, a pause and a reload mid-round, the mug once',async()=>{
 await use(page,'act:cafe',-14.2,-1.4);assert.equal(await page.textContent('#panel-title'),'Dev’s Beanery Round');await page.click('#take');
 let s=await state(page);firstRound=s.cafe.tray;assert.equal(firstRound.length,3);assert.equal(await page.locator('.order-card').count(),3);await resume(page);
 assert.match(await page.textContent('#tray-btn'),/Tray: 3 to deliver/);
 const for_=p=>firstRound.find(o=>o.startsWith(p[0]+'-'));
 await use(page,'npc:theo',10.6,3.3);await page.click(`[data-serve="${for_('rosa')}"]`);assert.match(await page.textContent('#line'),/not mine/);assert.equal((await state(page)).cafe.tray.length,3,'a mix-up keeps the order on the tray');
 await page.click(`[data-serve="${for_('theo')}"]`);assert.equal((await state(page)).cafe.tray.length,2);await resume(page);
 // Menus, saving and a reload in the middle of a round keep the tray.
 await page.click('#pause');await page.click('#resume');await saved(page);await page.reload();await page.waitForSelector('#enter');await page.click('#enter');await page.waitForTimeout(400);
 s=await state(page);assert.deepEqual(s.cafe.served,[for_('theo')]);assert.match(await page.textContent('#tray-btn'),/Tray: 2/);
 await use(page,'npc:rosa',-3.7,7.6);await page.click(`[data-serve="${for_('rosa')}"]`);await resume(page);
 await travel(page,'lab');await use(page,'npc:gus',-.3,-1.4);await page.click(`[data-serve="${for_('gus')}"]`);assert.match(await page.textContent('#notice'),/last one/);await resume(page);
 assert.equal(await page.isVisible('#tray-btn'),false);await travel(page,'quad');await use(page,'act:cafe',-14.2,-1.4);assert.equal(await page.textContent('#panel-title'),'Round done!');assert.doesNotMatch(await page.textContent('#panel'),/first try/,'after a reload hid the mix-up, Dev does not claim a first try');
 s=await state(page);assert(s.keeps.includes('beanery-mug'));assert.equal(s.hands.cafe.plays,1);assert.deepEqual(s.cafe,{tray:[],served:[]});
 // Another round can be taken and put down again without finishing it.
 await page.click('#again');await page.click('#take');await page.click('#drop');assert.deepEqual((await state(page)).cafe,{tray:[],served:[]});await resume(page);
 // The done screen shows once: Dev's window opens fresh afterwards.
 await use(page,'act:cafe',-14.2,-1.4);assert.equal(await page.textContent('#panel-title'),'Dev’s Beanery Round');await resume(page);});

await check('All 18 finds and the 3 new keepsakes show together in Room 2B, readable and apart; each can be inspected',async()=>{
 await travel(page,'room');const items=await shown(page),s=await state(page);
 assert.equal(items.length,21);assert.deepEqual(items.map(i=>i.id).sort(),[...s.items,...s.keeps].sort());assert.equal(items.filter(i=>i.shelf==='display-shelf').length,3);
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)assert(Math.hypot(items[i].x-items[j].x,items[i].y-items[j].y,items[i].z-items[j].z)>.24,`${items[i].id} and ${items[j].id} overlap`);
 const sizes=await page.evaluate(()=>{const r=window.__CT.world.areas.room.scene,out=[];r.traverse(o=>{if(o.name.startsWith('keepsake:')){const b=new (window.__CT.world.camera.position.constructor)();const box={min:{x:1e9,y:1e9,z:1e9},max:{x:-1e9,y:-1e9,z:-1e9}};o.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);for(const k of ['x','y','z']){box.min[k]=Math.min(box.min[k],bb.min[k]);box.max[k]=Math.max(box.max[k],bb.max[k]);}}});void b;out.push(Math.max(box.max.x-box.min.x,box.max.y-box.min.y,box.max.z-box.min.z));}});return out;});
 assert(sizes.every(x=>x>.12&&x<.32),'every keepsake is a readable size: '+sizes.map(x=>x.toFixed(2)).join(','));
 await use(page,'look:beanery-mug',...(await page.evaluate(()=>{const t=window.__CT.world.area.targets.find(t=>t.id==='look:beanery-mug');return [Math.max(-2.7,Math.min(-1.4,t.pos.x)),-1.6];})));assert.equal(await page.textContent('#panel-title'),'Beanery mug');assert.match(await page.textContent('#panel'),/Earned at Dev’s Beanery Round/);assert.match(await page.textContent('#panel'),/collection cabinet/);await resume(page);
 await use(page,'look:ticket-1926',-1.6,1.7);assert.equal(await page.textContent('#panel-title'),'1926 opening-day ticket');assert.match(await page.textContent('#panel'),/Found at the Centennial party/);assert.match(await page.textContent('#panel'),/shelf by the door/);
 await page.screenshot({path:out+'/hands-inspect.png'});await resume(page);
 await page.evaluate(()=>{window.__CT.teleport(-2.0,-1.0,0);window.__CT.look(.05);});await page.waitForTimeout(1200);await page.screenshot({path:out+'/hands-cabinet.png'});});

await check('Display everything, put away and rearrange: presentation changes, ownership never does',async()=>{
 const own=async()=>{const s=await state(page);return JSON.stringify([s.items,s.keeps]);};const before=await own();
 await page.evaluate(()=>window.__CT.open('planner','display'));assert.match(await page.textContent('#panel'),/21 of 21 keepsakes on display/);
 await page.click('#hide-all');assert.deepEqual((await state(page)).corner.display,[]);assert.equal((await shown(page)).length,0);
 await page.click('[data-show="kazoo"]');await page.click('[data-show="paper-bridge"]');assert.deepEqual((await state(page)).corner.display,['kazoo','paper-bridge']);
 await page.click('[data-up="paper-bridge"]');assert.deepEqual((await state(page)).corner.display,['paper-bridge','kazoo']);
 await page.focus('[data-show="beanery-mug"]');await page.keyboard.press('Enter');assert.deepEqual((await state(page)).corner.display,['paper-bridge','kazoo','beanery-mug'],'keyboard works');
 await page.click('[data-hide="kazoo"]');await page.click('#show-all');const s=await state(page);assert.equal(s.corner.display.length,21);assert.deepEqual(s.corner.display.slice(0,2),['paper-bridge','beanery-mug']);
 assert.equal(await own(),before);assert(s.acts.corner.flags.includes('display'));await page.screenshot({path:out+'/hands-planner.png'});await resume(page);assert.equal((await shown(page)).length,21);});

await check('Replays never duplicate a keepsake; Campus Life and the Goose case are untouched',async()=>{
 await travel(page,'lab');await use(page,'act:bridge',-2.2,2.0);await page.click('[data-brief="1"]');await page.click('[data-shape="1"]');for(let i=0;i<6;i++)await page.click('#add');await resume(page);
 await travel(page,'quad');await use(page,'act:zine',11.0,2.7);await page.fill('#z-title','Second edition');await page.click('#pin');await resume(page);
 await use(page,'act:cafe',-14.2,-1.4);await page.click('#take');const t=(await state(page)).cafe.tray;await resume(page);
 for(const [npc,x,z,area] of [['theo',10.6,3.3,'quad'],['rosa',-3.7,7.6,'quad'],['gus',-.3,-1.4,'lab']]){if((await state(page)).player.area!==area)await travel(page,area);await use(page,'npc:'+npc,x,z);await page.click(`[data-serve="${t.find(o=>o.startsWith(npc[0]+'-'))}"]`);await resume(page);}
 await travel(page,'quad');await use(page,'act:cafe',-14.2,-1.4);assert.equal(await page.textContent('#panel-title'),'Round done!');assert.match(await page.textContent('#panel'),/first try/,'a round seen whole with no mix-ups');await resume(page);
 const s=await state(page);assert.deepEqual([...s.keeps].sort(),['beanery-mug','framed-zine','paper-bridge']);assert.equal(new Set(s.corner.display).size,s.corner.display.length);assert.equal(s.hands.cafe.plays,2);assert.equal(s.hands.zine.plays,2);assert.equal(s.zine.title,'Second edition');
 assert.deepEqual(s.acts,v5.acts);assert.deepEqual(s.case,v5.case);assert.equal(s.items.length,18);await saved(page);});

await check('Room 2B’s exit stays reachable from the cabinet, the door shelf and the desk',async()=>{await travel(page,'room');
 const ok=await page.evaluate(()=>{const W=window.__CT.world,step=.1,key=(x,z)=>`${Math.round(x/step)},${Math.round(z/step)}`;const goal=[1.5,1.95];
  return [[-2.0,-1.6],[-1.6,1.7],[.9,-1.0]].map(([sx,sz])=>{const seen=new Set([key(sx,sz)]),q=[[sx,sz]];while(q.length){const [x,z]=q.shift();if(Math.hypot(x-goal[0],z-goal[1])<.15)return true;for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){const nx=x+dx,nz=z+dz,k=key(nx,nz);if(!seen.has(k)&&W.walkable(nx,nz)){seen.add(k);q.push([nx,nz]);}}}return false;});});
 assert.deepEqual(ok,[true,true,true]);});

let backup;
await check('The zine and the whole collection survive export and a restore into a fresh profile',async()=>{backup=await page.evaluate(()=>window.__CT.progress.export());const want=JSON.parse(backup);
 const c2=await browser.newContext({viewport:{width:1280,height:800}});const p2=await boot(c2);await p2.click('#backup');await p2.setInputFiles('#import',{name:'v010.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await p2.waitForFunction(()=>document.querySelector('#import-preview').textContent.includes('Version 7'));assert.match(await p2.textContent('#import-preview'),/3 made or earned · a zine cover/);await p2.click('#confirm-import');
 await p2.waitForFunction(()=>window.__CT.progress.state.keeps.length===3);const s=await state(p2);assert.deepEqual(s.zine,want.zine);assert.deepEqual(s.corner,want.corner);assert.deepEqual(s.keeps,want.keeps);
 await p2.click('#back-title');await p2.click('#enter');await p2.waitForTimeout(300);await travel(p2,'quad');assert.equal(await p2.evaluate(()=>window.__CT.world.areas.quad.scene.getObjectByName('zine-poster').visible),true);await travel(p2,'room');assert.equal((await shown(p2)).length,21);await c2.close();});

await check('Invalid artwork and display imports are refused, and current progress is kept',async()=>{const before=await page.evaluate(()=>window.__CT.progress.export());const good=JSON.parse(backup);
 const bad=[{...good,zine:{...good.zine,title:'x'.repeat(200)}},{...good,zine:{...good.zine,stickers:[{k:0,x:500,y:1,s:1,r:0}]}},{...good,zine:{...good.zine,caption:'ok\u0007bell'}},{...good,corner:{...good.corner,display:[...good.corner.display,'kazoo']}},{...good,corner:{...good.corner,display:['not-a-keepsake']}},{...good,keeps:['framed-zine'],zine:null},{...good,cafe:{tray:['t-bun'],served:[]}}];
 await page.click('#pause');await page.click('#backup');
 for(const b of bad){await page.setInputFiles('#import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(b))});await page.waitForFunction(()=>{const t=document.querySelector('#import-preview').textContent;return t&&!t.includes('Replace this visit');});
  assert.equal(await page.locator('#confirm-import').count(),0);assert.equal(await page.evaluate(()=>window.__CT.progress.export()),before);}
 await page.click('#resume').catch(()=>{});});

await check('Two tabs: taking over keeps the keepsakes, the zine and the room',async()=>{await saved(page);const b=await ctx.newPage();b.on('pageerror',e=>errors.push(e.message));await b.goto(URL);await b.waitForSelector('#play-here',{timeout:120000});
 await b.click('#play-here');await b.waitForSelector('#enter',{timeout:30000});await page.waitForSelector('#play-here');const s=await state(b);assert.equal(s.keeps.length,3);assert.equal(s.zine.title,'Second edition');assert.equal(s.corner.display.length,21);await b.close();});

await check('Phone (touch emulation): tap Dev to start a round; the zine editor and display list fit 390 px with usable buttons',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await boot(c);await p.click('#enter');await p.waitForTimeout(300);
 await aimAt(p,'act:cafe',-14.2,-1.4);const at=await p.evaluate(()=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id==='act:cafe');W.camera.updateMatrixWorld();const v=t.pos.clone().project(W.camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};});
 const cdp=await c.newCDPSession(p),t0=Date.now()/1000;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:at.x,y:at.y,id:1}],timestamp:t0});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:t0+.1});await p.waitForTimeout(400);
 assert.equal(await p.textContent('#panel-title'),'Dev’s Beanery Round');await p.click('#resume');
 await p.evaluate(()=>window.__CT.open('act','zine'));await p.click('[data-start="0"]');const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#panel button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.height>=36;}));
 assert(await fits(),'zine editor fits');await p.screenshot({path:out+'/hands-phone-zine.png'});await p.click('#resume');
 await p.evaluate(()=>{window.__CT.progress.update(s=>({...s,items:['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble'],corner:{...s.corner,display:['kazoo','ginkgo-leaf','chess-pawn','galaxy-marble']}}));window.__CT.open('planner','display');});
 assert(await fits(),'display list fits');await p.screenshot({path:out+'/hands-phone-display.png'});await c.close();});

await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/hands-results.json',JSON.stringify({category:'Automated Chromium browser testing; the phone check is touch emulation',browser:browser.version(),results,errors},null,2));
await browser.close();await server.close();process.exit(results.some(r=>r.result==='FAIL')?1:0);
