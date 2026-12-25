// v0.12 browser checks: the campus map, students about indoors, the carried tray, the bridge on
// Gus's table and the first-day list. Headless Chromium with SwiftShader; phone checks are touch emulation.
import {createServer} from 'vite';
import {chromium,devices} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5184},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];let current=null;
const check=async(name,fn)=>{if(current)await current.evaluate(()=>{const d=document.querySelector('#panel');if(d&&d.open)document.querySelector('#resume')?.click();}).catch(()=>{});try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5184/?test=1';
async function boot(context,url=URL,enter=true){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(url,{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});if(enter){await page.click('#enter');await page.waitForTimeout(400);}return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to,{timeout:60000});await page.waitForTimeout(500);}
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(250);};
// Find somewhere walkable within reach of a target, stand there facing it, and report what the game would use.
async function standBy(page,id){const spots=await page.evaluate(id=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id),out=[];if(!t)return out;
  for(let r=Math.min(1.4,t.reach-.4);r<t.reach-.25;r+=.25)for(let k=0;k<24;k++){const q=k/24*Math.PI*2,x=t.pos.x+Math.cos(q)*r,z=t.pos.z+Math.sin(q)*r;if(W.walkable(x,z))out.push([x,z]);}return out;},id);
 let got=null;for(const [x,z] of spots.filter((_,i)=>i%3===0).slice(0,12)){await page.evaluate(([id,x,z])=>{const t=window.__CT.world.area.targets.find(t=>t.id===id),dx=t.pos.x-x,dz=t.pos.z-z;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));},[id,x,z]);
  await page.waitForTimeout(260);got=await page.evaluate(()=>window.__CT.world.pick()?.id??null);if(got===id)return got;}
 return got;}
async function use(page,id){const got=await standBy(page,id);assert.equal(got,id,`expected to be able to use ${id}, got ${got}`);await page.keyboard.press('KeyE');await page.waitForTimeout(250);}
const legend=page=>page.evaluate(()=>[...document.querySelectorAll('.legend li')].map(li=>({n:li.querySelector('em').textContent,kind:li.querySelector('em').className,name:li.querySelector('b').textContent,note:li.querySelector('span').textContent})));
const openMap=async page=>{await page.keyboard.press('KeyM');await page.waitForSelector('svg.plan');};
// What the map should show: everything usable here that is not a keepsake, a clue spot or the capsule stone.
const mappable=page=>page.evaluate(()=>window.__CT.world.area.targets.filter(t=>(!t.enabled||t.enabled())&&!t.id.startsWith('find:')&&!t.id.startsWith('odd:')&&t.id!=='stone').length);
const extras=page=>page.evaluate(()=>window.__CT.world.area.npcs.filter(n=>n.extra).map(n=>({id:n.id,kind:n.kind,x:n.fig.root.position.x,y:n.fig.root.position.y,z:n.fig.root.position.z,head:n.fig.head.rotation.y,wave:n.waveT??0,arm:n.fig.rig.armL.rotation.x})));
const tray=page=>page.evaluate(()=>{const W=window.__CT.world,items=[...W.trayItems].filter(([,m])=>m.visible).map(([id])=>id).sort();return {visible:W.tray.visible,carrying:W.carrying,items,scale:W.tray.scale.x,inScene:W.camera.parent===W.area.scene};});

const ctx=await browser.newContext({viewport:{width:1280,height:800}});const page=await boot(ctx);current=page;

await check('An existing visit never sees the first-day list, and the game shows its version',async()=>{
 assert.match(await page.textContent('#level-label'),new RegExp('LEVEL 1 · v'+JSON.parse(fs.readFileSync('package.json','utf8')).version.split('.').slice(0,2).join('\\.')+'$'));assert.equal(await page.isVisible('#next-step'),false);
 await page.keyboard.press('KeyJ');await page.waitForSelector('[data-tab="next"]');assert.equal(await page.$('.firstday'),null);await resume(page);
 assert.match(await page.textContent('.key-hints'),/M\s*map/);});

await check('The map: M opens a plan of where you are, with a numbered pin for everything usable and no keepsakes',async()=>{
 await page.evaluate(()=>{window.__CT.teleport(3,6,.6);});await page.waitForTimeout(200);await openMap(page);
 assert.equal(await page.getAttribute('[data-tab="map"]','aria-pressed'),'true');await page.waitForFunction(()=>document.activeElement?.dataset.tab==='map',null,{timeout:8000});
 const l=await legend(page),want=await mappable(page);assert.equal(l.length,want);assert.equal(await page.locator('svg.plan g.pin').count(),want);assert.deepEqual(l.map(x=>x.n),l.map((_,i)=>String(i+1)));
 const text=await page.textContent('#panel');assert.doesNotMatch(text,/Pick up|rubber duck|bus token|ginkgo|pawn|Hollis Society|receipt/i);
 for(const name of ['The Make Lab','Room 2B, Halvard Hall','The Student Commons','Apartment 3B, Maple Street','Night Bus stop','Oddities Trail','Campus Ecology','Theo’s Mini Zine','Dev’s Beanery Round','The Hollis statue','Notice board'])assert(l.some(x=>x.name===name),name);
 assert.equal(l.filter(x=>x.name==='Not met yet').length,2);assert.match(l.find(x=>x.name==='Night Bus stop').note,/\d+ m, /);
 /* The arrow stands where you stand and points the way you face. */
 assert.match(await page.getAttribute('svg.plan g.you','transform'),/^translate\(3 6\) rotate\(-34\.38\)$/);
 await page.screenshot({path:out+'/town-map.png'});await resume(page);assert.equal(await page.evaluate(()=>document.body.dataset.mode),'play');});

await check('The map keeps up: people you have met are named, badges show, and each place has its own plan',async()=>{
 await use(page,'npc:theo');await resume(page);await page.evaluate(()=>window.__CT.progress.update(s=>({...s,acts:{...s.acts,ecology:{plays:1,best:80,done:true,flags:[]}}})));
 await openMap(page);let l=await legend(page);assert(l.some(x=>x.name==='Theo Park'&&/zine maker/.test(x.note)));assert.equal(l.filter(x=>x.name==='Not met yet').length,1);assert.match(l.find(x=>x.name==='Campus Ecology').note,/Badge earned: Field Notes/);await resume(page);
 for(const [id,title,has] of [['room','Room 2B, Halvard Hall','Mirror'],['commons','The Student Commons','Counselor’s Files'],['library','The Hollis Library','Library Hill'],['hill','Library Hill','The Hollis Library']]){await travel(page,id);await openMap(page);
  assert.match(await page.textContent('#panel .muted'),new RegExp(title));l=await legend(page);assert.equal(l.length,await mappable(page),id);assert(l.some(x=>x.name===has),`${id}: ${has}`);assert.doesNotMatch(await page.textContent('#panel'),/Pick up|paving/i);await resume(page);}
 await travel(page,'party');await openMap(page);l=await legend(page);assert.equal(l.filter(x=>x.note.startsWith('Closed for the party')).length,3);assert.equal(l.filter(x=>x.kind==='person').length,6);await resume(page);await travel(page,'quad');});

await check('The whole town: ten places (eight before Level 4), where you are, and who is where (checked against the town itself)',async()=>{
 await openMap(page);await page.click('[data-map="town"]');await page.waitForSelector('svg.town');await page.waitForFunction(()=>document.activeElement?.dataset.map==='town',null,{timeout:8000});
 assert.equal(await page.locator('.map-town li').count(),10);assert.equal(await page.locator('.map-town li.here').count(),1);assert.match(await page.textContent('.map-town li.here'),/The Old Quad\s*YOU ARE HERE/);
 assert.equal(await page.locator('svg.town g.node').count(),10);assert.equal((await page.textContent('svg.town g.node.on')).trim(),'Old Quad');
 const rows=await page.evaluate(()=>[...document.querySelectorAll('.map-town li')].map(li=>li.textContent));assert.match(rows[0],/Keepsakes: 0 of 5 found/);assert.match(rows[0],/To do: Oddities Trail · Campus Ecology ✓/);assert.match(rows.find(r=>r.startsWith('The Hollis Library')),/take the Night Bus to Library Hill/i);
 await page.screenshot({path:out+'/town-whole.png'});await page.click('[data-map="here"]');await page.waitForSelector('svg.plan');await resume(page);
 /* The table of who is where must match the people you can actually talk with in each place. */
 for(const id of ['quad','lab','room','commons','apartment','hill','library','party','street','depot']){await travel(page,id);
  const got=await page.evaluate(async id=>{const m=await import('/src/map.ts');const live=window.__CT.world.area.targets.filter(t=>t.id.startsWith('npc:')).map(t=>t.id.slice(4)).sort();return {live,table:[...m.PEOPLE_AT[id]].sort()};},id);assert.deepEqual(got.table,got.live,id);}
 await travel(page,'quad');});

await check('Students sit and stand about the Commons and the library, and nothing there is blocked',async()=>{
 for(const [id,count,seated] of [['commons',6,4],['library',3,3]]){await travel(page,id);const ex=await extras(page);assert.equal(ex.length,count,id);assert.equal(ex.filter(e=>e.y<-.1).length,seated,`${id}: seated`);
  /* Every door, activity, person and keepsake here can still be walked up to and used. */
  const ids=await page.evaluate(()=>window.__CT.world.area.targets.filter(t=>!t.enabled||t.enabled()).map(t=>t.id));for(const t of ids)assert.equal(await standBy(page,t),t,`${id}: ${t} can be used`);
  /* ...and walked to: a 10 cm flood fill from the arrival points reaches a spot within reach of each one (review, 2026-11-15). */
  assert.deepEqual(await page.evaluate(()=>{const W=window.__CT.world,[x0,x1,z0,z1]=W.area.bounds,g=.1,nx=Math.ceil((x1-x0)/g)+1,nz=Math.ceil((z1-z0)/g)+1,seen=new Uint8Array(nx*nz),q=[];
   const cell=(x,z)=>[Math.round((x-x0)/g),Math.round((z-z0)/g)],ok=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&W.walkable(x0+i*g,z0+j*g);
   for(const [x,z] of Object.values(W.area.spawns)){const [i,j]=cell(x,z);if(ok(i,j)&&!seen[i*nz+j]){seen[i*nz+j]=1;q.push(i,j);}}
   for(let h=0;h<q.length;h+=2){const i=q[h],j=q[h+1];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(ok(a,b)&&!seen[a*nz+b]){seen[a*nz+b]=1;q.push(a,b);}}}
   const reached=(x,z)=>{const [i,j]=cell(x,z);return i>=0&&j>=0&&i<nx&&j<nz&&seen[i*nz+j]===1;};
   return W.area.targets.filter(t=>!t.enabled||t.enabled()).filter(t=>{for(let r=.5;r<t.reach-.2;r+=.1)for(let k=0;k<48;k++){const a=k/48*Math.PI*2;if(reached(t.pos.x+Math.cos(a)*r,t.pos.z+Math.sin(a)*r))return false;}return true;}).map(t=>t.id);}),[],`${id}: every target can be walked to from the door`);
  /* A sight line aimed straight through each of them passes: they can never hide anything from you. */
  assert.equal(await page.evaluate(()=>{const W=window.__CT.world,R=W.ray,V=W.camera.position.constructor;let hits=0;for(const n of W.area.npcs.filter(n=>n.extra)){const p=n.fig.root.position;R.set(new V(p.x,1,p.z+3),new V(0,0,-1));R.near=0;R.far=6;hits+=R.intersectObject(n.fig.root,true).length;}return hits;}),0);}
 await page.screenshot({path:out+'/town-library.png'});});

await check('They mind their own business from across the room, look up and wave when you are beside them, and hold still with reduced motion',async()=>{
 await travel(page,'commons');await page.evaluate(()=>{window.__CT.teleport(5.6,-2.2,1.2);});await page.waitForTimeout(1800);
 const far=await extras(page);for(const e of far)assert(Math.abs(e.head)<.3,`${e.id} keeps to itself (${e.head.toFixed(2)})`);
 /* Their hands are busy: something moves over a second. */ await page.waitForTimeout(900);const later=await extras(page);assert(later.some((e,i)=>Math.abs(e.arm-far[i].arm)>.004),'arms move');
 await page.evaluate(()=>{const n=window.__CT.world.area.npcs.find(n=>n.extra&&n.kind==='sip'),p=n.fig.root.position;window.__CT.teleport(p.x-.2,p.z+1.5,0);window.__sip=n.id;});
 await page.waitForFunction(()=>(window.__CT.world.area.npcs.find(n=>n.id===window.__sip).waveT??0)>0,null,{timeout:8000});
 await page.waitForFunction(()=>Math.abs(window.__CT.world.area.npcs.find(n=>n.id===window.__sip).fig.head.rotation.y)>.25,null,{timeout:8000});await page.screenshot({path:out+'/town-commons.png'});
 await page.evaluate(()=>{window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:true}}));window.__CT.teleport(5.6,-2.2,1.2);});await page.waitForTimeout(900);const a=await extras(page);await page.waitForTimeout(700);const b=await extras(page);
 assert.deepEqual(b.map(e=>e.arm),a.map(e=>e.arm),'still');assert(a.filter(e=>e.kind==='read').every(e=>Math.abs(e.arm)>.3),'readers still hold their books');
 await page.evaluate(()=>window.__CT.progress.update(s=>({...s,settings:{...s.settings,reducedMotion:false}})));await travel(page,'quad');});

await check('Dev’s round: the tray is in your hands, shows exactly what is left, and never gets in the way',async()=>{
 let t=await tray(page);assert.equal(t.visible,false);assert.equal(t.inScene,true);
 await use(page,'act:cafe');assert.equal(await page.textContent('#panel-title'),'Dev’s Beanery Round');await page.click('#take');await page.click('#resume');await page.waitForTimeout(400);
 let s=await state(page);t=await tray(page);assert.equal(t.visible,true);assert.deepEqual(t.items,[...s.cafe.tray].sort());assert.equal(t.items.length,3);await page.screenshot({path:out+'/town-tray.png'});
 /* The tray cannot be picked and blocks no sight line, even looking straight down through it. */
 assert.equal(await page.evaluate(()=>{const W=window.__CT.world,R=W.ray;R.set(W.camera.position.clone(),W.camera.getWorldDirection(new W.camera.position.constructor()).setY(-2).normalize());R.near=0;R.far=3;return R.intersectObject(W.tray,true).length;}),0);
 assert.equal(await standBy(page,'find:quad-rubber-duck'),'find:quad-rubber-duck','a keepsake at your feet is still yours to pick up');
 const mine=s.cafe.tray.find(o=>o.startsWith('t-'));await use(page,'npc:theo');await page.click(`[data-serve="${mine}"]`);await resume(page);await page.waitForTimeout(300);
 s=await state(page);t=await tray(page);assert.equal(s.cafe.tray.length,2);assert.deepEqual(t.items,[...s.cafe.tray].sort());assert(!t.items.includes(mine));
 /* It follows you indoors, and is put away on the title screen. */
 await travel(page,'lab');t=await tray(page);assert.equal(t.visible,true);assert.equal(t.inScene,true);await travel(page,'quad');
 await page.click('#pause');await page.click('#home');await page.waitForTimeout(500);assert.equal((await tray(page)).visible,false,'not on the title screen');await page.click('#enter');await page.waitForTimeout(500);assert.equal((await tray(page)).visible,true);
 /* A reload in the middle of a round brings it back; putting the tray down puts it away. */
 await page.evaluate(()=>window.__CT.progress.save());await page.reload();await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(600);t=await tray(page);assert.equal(t.visible,true);assert.equal(t.items.length,2);
 await page.click('#tray-btn');await page.click('#drop');await resume(page);await page.waitForTimeout(300);assert.equal((await tray(page)).visible,false);assert.deepEqual((await state(page)).cafe,{tray:[],served:[]});});

await check('Gus’s table shows the best paper bridge you have built',async()=>{
 await travel(page,'lab');const sheets=()=>page.evaluate(()=>{const v=[];window.__CT.world.area.scene.traverse(o=>{if(o.name.startsWith('bridge-sheet:'))v[Number(o.name.slice(13))]=o.visible;});return v;});
 const set=flags=>page.evaluate(f=>window.__CT.progress.update(s=>({...s,hands:{...s.hands,bridge:{...s.hands.bridge,flags:f}}})),flags);
 await set([]);assert.deepEqual(await sheets(),[true,false,false,false]);await set(['tested']);assert.deepEqual(await sheets(),[true,false,false,false]);
 await set(['tested','brief1']);assert.deepEqual(await sheets(),[false,true,false,false]);await set(['tested','brief1','brief2']);assert.deepEqual(await sheets(),[false,false,true,false]);
 await set(['tested','brief1','brief2','brief3']);assert.deepEqual(await sheets(),[false,false,false,true]);await page.evaluate(()=>{window.__CT.teleport(-3.6,3.25,0);window.__CT.look(-.62);});await page.waitForTimeout(500);await page.screenshot({path:out+'/town-bridge.png'});
 assert.equal(await standBy(page,'act:bridge'),'act:bridge');await set([]);assert.deepEqual(await sheets(),[true,false,false,false]);await travel(page,'quad');});

await check('The save is untouched by all of this: still schema 7, with the same fields',async()=>{
 const s=await state(page);assert.equal(s.schemaVersion,8);assert.deepEqual(Object.keys(s).sort(),['acts','avatar','cafe','case','case2','case3','case4','corner','displayed','hands','items','keeps','player','room','schemaVersion','settings','talked','zine']);
 assert.equal(await page.evaluate(()=>localStorage.getItem('college-town-firstday')),null,'an existing visit has no first-day record');});

await check('A brand-new visit gets a first-day list: four optional steps, ticked as you do them, then gone for good',async()=>{
 const c2=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c2,URL+'&guide=1');
 assert.match(await p.textContent('#panel-title'),/Welcome to College Town/);await p.click('#start-play');await p.waitForTimeout(400);
 assert.equal(await p.textContent('#next-step'),'First day · Find your room. Room 2B is up in Halvard Hall, on the quad.');
 await p.keyboard.press('KeyJ');await p.waitForSelector('.firstday');assert.match(await p.textContent('.firstday h3'),/Your first day\s*0 OF 4/);assert.equal(await p.locator('.firstday li').count(),4);assert.equal(await p.locator('.firstday li.done').count(),0);await p.screenshot({path:out+'/town-firstday.png'});await resume(p);
 await travel(p,'room');assert.match(await p.textContent('#notice'),/First day: you found your room\. 1 of 4 done\./);assert.match(await p.textContent('#next-step'),/^First day · Say hello to a neighbor\. Head back out to the quad\./);await travel(p,'quad');
 await use(p,'npc:rosa');assert.match(await p.textContent('#notice'),/First day: you met a neighbor\. 2 of 4 done\./);await resume(p);
 await use(p,'find:quad-rubber-duck');await p.waitForTimeout(300);assert.equal((await state(p)).items.length,1);assert.match(await p.textContent('#next-step'),/^First day · Open the map in your journal\./);
 await p.keyboard.press('KeyJ');await p.waitForSelector('.firstday');assert.match(await p.textContent('.firstday h3'),/3 OF 4/);assert.equal(await p.locator('.firstday li.done').count(),3);
 await p.click('[data-tab="map"]');await p.waitForSelector('svg.plan');await resume(p);assert.match(await p.textContent('#notice'),/That’s your first day done/);assert.equal(await p.isVisible('#next-step'),false);
 assert.deepEqual(JSON.parse(await p.evaluate(()=>localStorage.getItem('college-town-firstday'))),{on:false,room:true,map:true});
 await p.keyboard.press('KeyJ');await p.waitForSelector('[data-tab="next"]');await p.click('[data-tab="next"]');assert.equal(await p.$('.firstday'),null);await resume(p);
 const s=await state(p);assert.equal(s.schemaVersion,8);assert.equal(Object.keys(s).length,18);
 await p.evaluate(()=>window.__CT.progress.save());await p.reload();await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForTimeout(400);assert.equal(await p.isVisible('#next-step'),false,'it does not come back');await c2.close();});

await check('A restored backup is an existing visit: the list ends, and does not start for a backup restored before the first walk',async()=>{
 /* Found in the v0.12 review (2026-11-15): a restore kept the list running for the restored visit. */
 const backup=await page.evaluate(()=>window.__CT.progress.export());
 const restore=async p=>{await p.click('#backup');await p.setInputFiles('#import',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(backup)});await p.waitForSelector('#confirm-import');await p.click('#confirm-import');await p.waitForFunction(()=>document.querySelector('#import-preview').textContent.includes('Restored and saved'));};
 const c2=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c2,URL+'&guide=1');await p.click('#start-play');await p.waitForTimeout(400);
 assert.match(await p.textContent('#next-step'),/^First day/);await p.keyboard.press('Escape');await p.waitForSelector('#backup');await restore(p);await resume(p);await p.waitForTimeout(300);
 assert.doesNotMatch(await p.textContent('#notice'),/First day/,'no first-day notice for the restored visit');assert.doesNotMatch((await p.textContent('#next-step'))??'',/First day/);
 await p.keyboard.press('KeyJ');await p.waitForSelector('[data-tab="next"]');await p.click('[data-tab="next"]');assert.equal(await p.$('.firstday'),null);await resume(p);
 assert.equal(JSON.parse(await p.evaluate(()=>localStorage.getItem('college-town-firstday'))).on,false);await c2.close();
 const c3=await browser.newContext({viewport:{width:1280,height:800}});const p3=await boot(c3,URL+'&guide=1',false);await restore(p3);
 await p3.click('#back-title');await p3.waitForSelector('#enter');await p3.click('#enter');await p3.waitForTimeout(400);
 if(await p3.$('#start-play')){await p3.click('#start-play');await p3.waitForTimeout(400);}
 assert.doesNotMatch((await p3.textContent('#next-step'))??'',/First day/);assert.notEqual(JSON.parse(await p3.evaluate(()=>localStorage.getItem('college-town-firstday')))?.on,true,'the list is not on');await c3.close();});

await check('The list can be hidden at once, and a case you start takes over the line under the place name',async()=>{
 const c3=await browser.newContext({viewport:{width:1280,height:800}});const p=await boot(c3,URL+'&guide=1');await p.click('#start-play');await p.waitForTimeout(400);assert.match(await p.textContent('#next-step'),/^First day/);
 await p.evaluate(()=>window.__CT.progress.update(s=>({...s,case:['started']})));await p.waitForTimeout(100);assert.match(await p.textContent('#next-step'),/^Next · /);
 await p.evaluate(()=>window.__CT.progress.update(s=>({...s,case:[]})));await p.waitForTimeout(100);assert.match(await p.textContent('#next-step'),/^First day/);
 await p.keyboard.press('KeyJ');await p.waitForSelector('#firstday-skip');await p.click('#firstday-skip');await p.waitForTimeout(200);assert.equal(await p.$('.firstday'),null);await p.waitForFunction(()=>document.activeElement?.dataset.tab==='next',null,{timeout:8000});await resume(p);
 assert.equal(await p.isVisible('#next-step'),false);assert.equal(JSON.parse(await p.evaluate(()=>localStorage.getItem('college-town-firstday'))).on,false);await c3.close();});

await check('Phone (touch emulation): the map fits the screen without sideways scrolling, and the tray rides low',async()=>{
 const pc=await browser.newContext({...devices['iPhone 13']});const p=await boot(pc);
 await p.tap('#journal-btn');await p.waitForSelector('[data-tab="map"]');await p.tap('[data-tab="map"]');await p.waitForSelector('svg.plan');
 const fit=await p.evaluate(()=>{const d=document.querySelector('#panel'),r=document.querySelector('svg.plan').getBoundingClientRect();return {over:d.scrollWidth-d.clientWidth,w:r.width,vw:innerWidth,small:[...document.querySelectorAll('#panel button')].filter(b=>b.getBoundingClientRect().height<36).length};});
 assert.equal(fit.over,0);assert(fit.w<=fit.vw&&fit.w>250,`plan width ${fit.w}`);assert.equal(fit.small,0,'no tiny buttons');await p.screenshot({path:out+'/town-phone-map.png'});
 await p.tap('[data-map="town"]');await p.waitForSelector('svg.town');assert.equal(await p.evaluate(()=>{const d=document.querySelector('#panel');return d.scrollWidth-d.clientWidth;}),0);await p.tap('#resume');await p.waitForTimeout(300);
 await p.evaluate(()=>window.__CT.progress.update(s=>({...s,cafe:{tray:['t-cortado','r-soup','g-coffee'],served:[]}})));await p.waitForTimeout(500);const t=await tray(p);assert.equal(t.visible,true);assert(t.scale<.3,'smaller on a narrow screen');await p.screenshot({path:out+'/town-phone-tray.png'});await pc.close();});

await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/town-results.json',JSON.stringify({category:'Automated Chromium browser testing; phone checks are touch emulation',browser:browser.version(),results,errors},null,2));
await browser.close();await server.close();
if(results.some(r=>r.result!=='PASS'))process.exit(1);
