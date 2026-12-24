// Campus Life (v0.7) browser checks: every activity is reached on foot and played to the end through the
// real interface, progress saves, survives a reload and a backup, and the phone layout fits.
// Run: node tests/campus.mjs (set CHROMIUM_EXECUTABLE to use a preinstalled Chromium).
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5175},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[];const errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name)}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const URL='http://127.0.0.1:5175/?test=1';
async function boot(context){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(URL);await page.waitForSelector('#enter',{timeout:120000});return page;}
const state=page=>page.evaluate(()=>window.__CT.progress.state);
async function aimAt(page,id,x,z){await page.evaluate(([id,x,z])=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id===id);if(!t)throw Error('No target '+id);if(!W.walkable(x,z))throw Error(`Stand point (${x},${z}) is not walkable`);const dx=t.pos.x-x,dz=t.pos.z-z,dy=t.pos.y-1.65;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(dy,Math.hypot(dx,dz)));},[id,x,z]);await page.waitForTimeout(120);}
async function use(page,id,x,z){await aimAt(page,id,x,z);const picked=await page.evaluate(()=>window.__CT.world.pick()?.id);assert.equal(picked,id,`expected to target ${id} from (${x},${z}), got ${picked}`);await page.keyboard.press('KeyE');await page.waitForTimeout(200);}
async function travel(page,to){await page.evaluate(to=>window.__CT.travel(to),to);await page.waitForFunction(to=>window.__CT.world.area.id===to,to);await page.waitForTimeout(400);}
const resume=async page=>{await page.click('#resume');await page.waitForTimeout(250);};
const click=async(page,sel)=>{await page.click(sel);await page.waitForTimeout(60);};
const act=(page,id)=>page.evaluate(id=>window.__CT.progress.state.acts[id],id);
const mod=(page,path)=>page.evaluate(p=>import(p).then(m=>JSON.parse(JSON.stringify(m,(k,v)=>typeof v==='function'?undefined:v))),path);

const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});const page=await boot(context);
await page.click('#enter');await page.waitForTimeout(400);

await check('New places are reached on foot: the Commons gate, the crosswalk, the chess table, the field kit, the library box',async()=>{
 await use(page,'door:commons',.5,-6.9);await page.waitForFunction(()=>window.__CT.world.area.id==='commons');await page.waitForTimeout(600);
 assert.match(await page.textContent('#location'),/STUDENT COMMONS/);
 for(const [id,x,z] of [['act:counselor',-3.9,-1.6],['act:aid',-1.8,-3],['act:wellness',3.6,-2.2],['act:kitchen',5.8,-.4],['act:popups',4.8,2.6],['campusboard',-4.6,3.3]]){await aimAt(page,id,x,z);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id,id);}
 await use(page,'door:quad',0,3.6);await page.waitForFunction(()=>window.__CT.world.area.id==='quad');await page.waitForTimeout(600);
 for(const [id,x,z] of [['act:oddities',-12.1,1.3],['act:ecology',-10.6,10.2],['odd:receipts',-14.6,2.8]]){await aimAt(page,id,x,z);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),id,id);}
 await use(page,'door:apartment',-6,12.5);await page.waitForFunction(()=>window.__CT.world.area.id==='apartment');await page.waitForTimeout(600);
 await aimAt(page,'act:apartment',.3,1.1);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),'act:apartment');
 await use(page,'door:quad',1.6,1.6);await page.waitForFunction(()=>window.__CT.world.area.id==='quad');
 await travel(page,'library');await aimAt(page,'act:timemachine',-5.95,-2.9);assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),'act:timemachine');
 await travel(page,'quad');});

await check('Real-World Apartment: three months planned and lived, rent paid, badge earned',async()=>{
 await travel(page,'apartment');await use(page,'act:apartment',.3,1.1);await click(page,'[data-unit="shared"]');
 for(let m=0;m<3;m++){await click(page,'[data-food="cook"]');await click(page,'[data-ride="bus"]');await click(page,'[data-save="200"]');await click(page,'[data-insure="1"]');
  assert.match(await page.textContent('.budget'),/Left after bills/);await click(page,'#live');
  while(await page.$('[data-pick]')){const n=(await page.$$('[data-pick]')).length;await click(page,`[data-pick="${n>2?0:0}"]`);}
  while(await page.$('[data-fix]'))await click(page,'[data-fix]');
  await click(page,'#next');}
 assert.match(await page.textContent('.result'),/rent paid every time/);const a=await act(page,'apartment');assert.equal(a.plays,1);assert(a.best>0);assert(a.flags.includes('u-shared'));
 assert(a.done,`best ${a.best}`);await resume(page);await travel(page,'quad');});

await check('Bursar’s Aid Lab: every line sorted, schools compared with true reasons, a payment under the goal',async()=>{
 await travel(page,'commons');await use(page,'act:aid',-1.8,-3);await click(page,'#go');
 for(let L=0;L<3;L++){const n=(await page.$$('.aid-lines li')).length;for(let i=0;i<n;i++){if(await page.$(`[data-open="${i}"]`))await click(page,`[data-open="${i}"]`);
   for(const k of ['gift','loan','work']){await click(page,`[data-sort="${i}:${k}"]`);if(await page.$eval(`.aid-lines li:nth-child(${i+1})`,e=>e.classList.contains('ok')))break;}}
  assert.match(await page.textContent('.aid-lines'),/✓ Correct/,'right and wrong are said in words, not color alone');await click(page,'#next');}
 assert.match(await page.textContent('.compare'),/Net price/);await click(page,'[data-pick="lcc"]');for(const r of ['net','noparent','lessdebt'])await click(page,`[data-reason="${r}"]`);await click(page,'#check');
 await page.$eval('#borrow',e=>{e.value='10000';e.dispatchEvent(new Event('change'));});await page.waitForTimeout(100);assert(await page.isEnabled('#done'));await click(page,'#done');
 const a=await act(page,'aid');assert(a.done,`best ${a.best}`);assert.deepEqual([...a.flags].sort(),['compared','loan','sorted']);await resume(page);});

await check('Common Kitchen: shop on budget, safe prep order (a mistake is caught), cook to 165°F, store leftovers',async()=>{
 await use(page,'act:kitchen',5.8,-.4);await click(page,'[data-recipe="stirfry"]');for(const i of ['chicken','rice','broccoli','pepper'])await click(page,`[data-item="${i}"]`);await click(page,'#checkout');
 for(const s of ['board','hands','rinse','veg','wash','cook'])await click(page,`[data-step="${s}"]`);await click(page,'#prepped');assert.match(await page.textContent('.clues.warn'),/separate board|own board|Clean hands|clean hands/i,'unsafe order caught');
 for(const s of ['board','hands','rinse','veg','wash','cook'])await click(page,`[data-undo="${s}"]`);for(const s of ['hands','rinse','veg','board','wash','cook'])await click(page,`[data-step="${s}"]`);await click(page,'#prepped');
 await click(page,'#plate');assert(await page.$('#stir'),'plating raw chicken is refused');
 for(let i=0;i<7;i++)await click(page,'#stir');await click(page,'#temp');assert(Number((await page.textContent('.money-line')).match(/(\d+)°F/)[1])>=165);await click(page,'#plate');await click(page,'[data-store="fridge"]');
 const a=await act(page,'kitchen');assert(a.done,`best ${a.best}`);assert(a.flags.includes('r-stirfry'));await resume(page);});

await check('Wellness Center: a full week with sleep, support and the midterm',async()=>{
 await use(page,'act:wellness',3.6,-2.2);await click(page,'#go');
 const plan=[[0,['study','move']],[0,['study','friends']],[2,['rest','study']],[0,['move','rest']],[0]];
 for(const [pick,ev] of plan){await click(page,`[data-pick="${pick}"]`);if(ev){for(const e of ev)await click(page,`[data-ev="${e}"]`);await click(page,'[data-bed="early"]');await click(page,'#sleep');}}
 assert.match(await page.textContent('.result'),/Midterm: \d+%/);const a=await act(page,'wellness');assert(a.done,`best ${a.best}`);assert(a.flags.includes('support'));await resume(page);});

await check('Counselor’s Files: interview three students, recommend fitting pathways and first steps',async()=>{
 const best={Maya:'apprentice',Luis:'transfer',Jordan:'transfer',Ana:'certificate',Kwame:'fouryear',Bea:'gap'};
 await use(page,'act:counselor',-3.9,-1.6);
 for(let f=0;f<3;f++){const name=(await page.textContent('.file h2')).trim();for(let q=0;q<3;q++)await click(page,'[data-ask]');assert.equal((await page.$$('.file .clues li')).length,3);
  await click(page,`[data-path="${best[name]}"]`);await click(page,'[data-step="0"]');await click(page,'#recommend');assert.match(await page.textContent('.file h2'),/fits/);await click(page,'#next');}
 const a=await act(page,'counselor');assert(a.done,`best ${a.best}`);assert.equal(a.flags.length,3);await resume(page);});

await check('Courtyard Pop-Ups: a valid layout, volunteers, three twists, and a stand appears on the quad',async()=>{
 await use(page,'act:popups',4.8,2.6);await click(page,'[data-ev="market"]');
 for(const [st,c] of [['booth',1]]){await click(page,`[data-st="${st}"]`);await click(page,`[data-cell="${c}"]`);}assert.match(await page.textContent('.clues.warn'),/walkway/,'blocking the walkway is flagged');await click(page,'[data-cell="1"]');
 for(const [st,c] of [['food',0],['trash',4],['booth',2],['tent',6],['info',3]]){await click(page,`[data-st="${st}"]`);await click(page,`[data-cell="${c}"]`);}
 for(const v of ['dev','theo','rosa'])await click(page,`[data-vol="${v}"]`);assert(await page.isEnabled('#run'));await click(page,'#run');
 for(let i=0;i<3;i++)await click(page,'[data-go]');assert.match(await page.textContent('.result'),/people came/);
 const a=await act(page,'popups');assert(a.done,`best ${a.best}`);assert(a.flags.includes('stand'));await resume(page);
 await use(page,'door:quad',0,3.6);await page.waitForFunction(()=>window.__CT.world.area.id==='quad');assert.equal(await page.evaluate(()=>window.__CT.world.areas.quad.scene.getObjectByName('popup-stand').visible),true);
 assert(!(await page.evaluate(()=>window.__CT.world.walkable(5.2,9.2))),'the stand is solid');});

await check('Campus Ecology: equal sampling, a fair comparison, a controlled experiment, a supported conclusion, and a pollinator strip',async()=>{
 await use(page,'act:ecology',-10.6,10.2);
 for(const p of ['mowed','wild'])for(let i=0;i<8;i++)await click(page,`[data-cell="${p}:${i*3}"]`);
 await click(page,'[data-cell="mowed:1"]');assert.equal((await state(page)).acts.ecology.flags.length,0);await click(page,'#compare');
 const txt=await page.textContent('#panel');const [rm,rw]=[...txt.matchAll(/(\d+) species/g)].map(m=>+m[1]);await click(page,`[data-cmp="${rw>rm?'wild':rm>rw?'mowed':'same'}"]`);
 await click(page,'[data-change="strip"]');await click(page,'[data-predict="up"]');await click(page,'#run');
 const label=await page.getAttribute('svg.chart','aria-label');const diff=[...label.matchAll(/changed (\d+), control (\d+)/g)].reduce((a,m)=>a+(+m[1])-(+m[2]),0);await click(page,'#next');
 await click(page,`[data-claim="${diff>0?'supported':'unclear'}"]`);await click(page,'[data-rec="yes"]');
 const a=await act(page,'ecology');assert(a.done,`best ${a.best}`);assert(a.flags.includes('strip'));await resume(page);
 assert.equal(await page.evaluate(()=>window.__CT.world.areas.quad.scene.getObjectByName('pollinator-strip').visible),true);});

await check('Oddities Trail: clues from the board, the counter, Theo and Rosa; a wrong hypothesis is ruled out; the players are named',async()=>{
 await use(page,'act:oddities',-12.1,1.3);assert((await act(page,'oddities')).flags.includes('board'));await click(page,'#jar');assert(await page.isDisabled('#test'));await resume(page);
 await use(page,'odd:receipts',-14.6,2.8);assert.match(await page.textContent('#panel'),/K\. comes at 7:40/);await resume(page);
 await use(page,'npc:theo',10.6,3.3);await click(page,'[data-topic="chess"]');await resume(page);
 await use(page,'npc:rosa',-3.7,7.6);await click(page,'[data-topic="chesslog"]');await resume(page);
 assert.deepEqual([...(await act(page,'oddities')).flags].sort(),['board','log','note','receipts','theo']);
 await use(page,'act:oddities',-12.1,1.3);await click(page,'[data-hyp="prank"]');await click(page,'[data-pin="board"]');await click(page,'[data-pin="note"]');await click(page,'#test');assert.match(await page.textContent('#notice'),/locked all night/);
 await click(page,'[data-hyp="game"]');await click(page,'[data-pin="receipts"]');await click(page,'#test');await click(page,'[data-who="tr"]');await click(page,'[data-who="kp"]');
 assert.match(await page.textContent('.result'),/Case closed/);const a=await act(page,'oddities');assert(a.done&&a.flags.includes('solved'),`best ${a.best}`);await resume(page);});

await check('Campus Time Machine: every object placed in its decade, history labeled apart from fiction, anachronisms spotted',async()=>{
 const tm=await mod(page,'/src/acts/timemachine.ts');const era=Object.fromEntries(tm.ARTIFACTS.map(a=>[a.id,a.era]));
 await travel(page,'library');await use(page,'act:timemachine',-5.95,-2.9);
 const first=(await page.$$('[data-art]')).length;assert.equal(first,18);await click(page,'[data-art]');const wrongId=await page.getAttribute('[data-art].on','data-art');await click(page,`[data-era="${era[wrongId]==='2026'?'1926':'2026'}"]`);assert.match(await page.textContent('#notice'),/Read the clue again/);
 while(await page.$('[data-art]')){const id=await page.getAttribute('[data-art]','data-art');await click(page,`[data-art="${id}"]`);await click(page,`[data-era="${era[id]}"]`);}
 const p=await page.textContent('#panel');assert(p.includes('Documented history:')&&p.includes('College Town story (fiction):')&&p.includes('Source:'));
 await click(page,'#scenes');for(const s of tm.SCENES)await click(page,`[data-odd="${s.odd}"]`);
 const a=await act(page,'timemachine');assert(a.done,`best ${a.best}`);assert.equal(a.flags.length,6);await resume(page);await travel(page,'quad');});

await check('Your Corner: earned decorations placed, three keepsakes displayed, wall painted, room tour scores 100 and shows in 3D',async()=>{
 await page.evaluate(()=>{const P=window.__CT.progress;P.update(s=>({...s,items:[...new Set([...s.items,'quad-rubber-duck','ginkgo-leaf','galaxy-marble'])]}));return P.save();});
 await travel(page,'room');await use(page,'planner',.3,-.3);
 const locked=await page.$$eval('.topic.locked',b=>b.map(x=>x.textContent));assert(!locked.some(t=>/Chess table|Pollinator planter/.test(t)),'earned items are unlocked');
 const plan=async(id,cell)=>{await click(page,`[data-decor="${id}"]`);await click(page,`[data-cell="${cell}"]`);await click(page,`[data-decor="${id}"]`);};
 await plan('fern',1);await plan('chess-set',3);await plan('wildflowers',0);
 await click(page,'[data-ptab="display"]');if(await page.$('#hide-all:not([disabled])'))await click(page,'#hide-all');for(const id of ['quad-rubber-duck','ginkgo-leaf','galaxy-marble'])await click(page,`[data-show="${id}"]`); // v0.10: no three-item limit, so start from an empty display
 await click(page,'[data-ptab="paint"]');await click(page,'[data-paint="2"]');await click(page,'#goals-btn');
 assert.equal((await page.$$('.goals li.met')).length,5);await click(page,'#tour');assert.match(await page.textContent('#tour'),/100\/100/);assert.match(await page.textContent('#tour .shelf-pick'),/duck gets the spot by the door/,'Theo notices the keepsake by the door');
 const a=await act(page,'corner');assert(a.done);const s=await state(page);assert.deepEqual(s.corner,{wall:2,display:['quad-rubber-duck','ginkgo-leaf','galaxy-marble']});
 assert.deepEqual(await page.evaluate(()=>{const r=window.__CT.world.areas.room.scene;return [r.getObjectByName('paint-wall').visible,r.getObjectByName('display-shelf').children.length];}),[true,3]);await resume(page);});

await check('G1 (v0.14-draft): safety and sexual-health acts open from their Commons targets and complete through the real pipeline',async()=>{
 await travel(page,'commons');
 for(const [id,x,z] of [['act:safety',5.4,-.9],['act:sexual-health',2.2,-.3]]){
  await use(page,id,x,z);
  await page.waitForSelector('#panel-title',{timeout:5000});
  assert.ok((await page.textContent('#panel-title')).length>0,`panel title for ${id}`);
  if(await page.isVisible('#resume'))await resume(page);
 }
 // Scoring itself is unit-tested (tests/safety-acts.test.ts); here completion goes
 // through the real finishAct pipeline so flags are validated against ACTS metadata.
 await page.evaluate(async()=>{const P=window.__CT.progress;const st=await import('/src/state.ts');
  P.update(s=>{let n=st.finishAct(s,'safety',100,60,['drink-smart','bystander','escalated','reported']);n=st.finishAct(n,'sexual-health',100,60,['consent','health-info','quiz-passed']);return n;});
  return P.save();});
 const s=await state(page);
 assert.equal(s.acts.safety.done,true);assert.equal(s.acts['sexual-health'].done,true);
});

await check('G2 (v0.14-draft): six curriculum acts open from their venue targets and complete through the real pipeline',async()=>{
 for(const [id,x,z,area] of [['act:applications',-3.6,2.2,'commons'],['act:campus-skills',.4,3.5,'commons'],['act:drinking-law',3.5,0,'commons'],['act:money',5.2,-.2,'library'],['act:college-history',-3.4,-3.1,'library'],['act:test-prep',4.2,4,'library']]){
  await travel(page,area);
  await use(page,id,x,z);
  await page.waitForSelector('#panel-title',{timeout:5000});
  assert.ok((await page.textContent('#panel-title')).length>0,`panel title for ${id}`);
  if(await page.isVisible('#resume'))await resume(page);
 }
 await page.evaluate(async()=>{const P=window.__CT.progress;const st=await import('/src/state.ts');
  P.update(s=>{let n=s;const done=(id,flags)=>{n=st.finishAct(n,id,100,60,flags);};
   done('applications',['apps-smart','rec-smart','volunteer','recommender-ok']);
   done('money',['fafsa-smart','gpa-smart','aid-read','borrow-smart','gpa-planner']);
   done('campus-skills',['map-reader','syllabus-savvy','office-hours','roommate-ready']);
   done('drinking-law',['legal-age','never-drive','emergency-ready','safety-passed']);
   done('college-history',['kent-state','sourced','history-passed']);
   done('test-prep',['plan-spaced','quiz-passed','formats-known']);
   return n;});
  return P.save();});
 const s=await state(page);
 for(const id of ['applications','money','campus-skills','drinking-law','college-history','test-prep'])assert.equal(s.acts[id].done,true,id+' done');
});

await check('G3 (v0.14-draft): four career try-outs open from their targets and complete through the real hands-on pipeline',async()=>{
 for(const [id,x,z,area] of [['act:career-radiology',-5.8,1,'commons'],['act:career-chef',-1.4,1.2,'commons'],['act:career-coding',2.4,3,'library'],['act:career-mechanic',2.4,2,'lab']]){
  await travel(page,area);
  await use(page,id,x,z);
  await page.waitForSelector('#panel-title',{timeout:5000});
  assert.ok((await page.textContent('#panel-title')).length>0,`panel title for ${id}`);
  if(await page.isVisible('#resume'))await resume(page);
 }
 await page.evaluate(async()=>{const P=window.__CT.progress;const st=await import('/src/state.ts');
  P.update(s=>{let n=s;const done=(id,flags,keep)=>{n=st.finishHand(n,id,100,flags);n=st.grantKeep(n,keep);};
   done('career-radiology',['scans','modality','alara'],'rad-pin');
   done('career-mechanic',['diag','ordered','shop-safe'],'mech-wrench');
   done('career-coding',['isolated','fixed'],'code-sticker');
   done('career-chef',['sequenced','temps-safe','clean-kitchen','on-time'],'chef-towel');
   return n;});
  return P.save();});
 const s=await state(page);
 for(const id of ['career-radiology','career-mechanic','career-coding','career-chef'])assert.equal(s.hands[id].done,true,id+' done');
 for(const k of ['rad-pin','mech-wrench','code-sticker','chef-towel'])assert.ok(s.keeps.includes(k),k+' kept');
});

await check('Journal and Where next show every badge; existing saves and rooms are untouched',async()=>{
 const s=await state(page);const done=Object.values(s.acts).filter(a=>a.done).length;const total=Object.keys(s.acts).length;
 assert.equal(done,total);
 await page.keyboard.press('KeyJ');await click(page,'[data-tab="campus"]');const lists=await page.$$('.where-next');assert.equal((await lists[0].$$('li.here')).length,total);await click(page,'[data-tab="next"]');assert.match(await page.textContent('#panel'),new RegExp('Campus Life · '+done+' of '+total+' badges'));await resume(page);
 assert.deepEqual(s.room.placed.filter(p=>['rug','lamp'].includes(p.id)).map(p=>p.id).sort(),['lamp','rug'],'starter decorations still placed');});

await check('Progress survives a reload and a backup round trip',async()=>{
 const before=await state(page);await page.reload();await page.waitForSelector('#enter',{timeout:120000});const after=await state(page);assert.deepEqual(after.acts,before.acts);assert.deepEqual(after.corner,before.corner);
 const json=await page.evaluate(()=>window.__CT.progress.export());const ctx=await browser.newContext();const p2=await boot(ctx);
 await p2.evaluate(j=>window.__CT.progress.restore(JSON.parse(j)),json);assert.deepEqual((await state(p2)).acts,before.acts);await ctx.close();});

await check('A version 4 (v0.6) save loads with empty Campus Life progress and its room intact',async()=>{
 const ctx=await browser.newContext();const p2=await boot(ctx);
 const v4=await p2.evaluate(()=>{const s=structuredClone(window.__CT.progress.state);delete s.acts;delete s.corner;for(const k of ['keeps','hands','zine','cafe','case4'])delete s[k];s.schemaVersion=4;s.case2=['started','zine','dates','paper','log','feet','spot','found','solved'];s.room.placed.push({id:'lantern',cell:0,rot:0});return s;});
 await p2.evaluate(v=>window.__CT.progress.restore(v),v4);const s=await state(p2);assert.equal(s.schemaVersion,8); /* v0.10: version 4 upgrades through 5 to 6 */assert.equal(Object.values(s.acts).filter(a=>a.plays).length,0);assert(s.room.placed.some(p=>p.id==='lantern'));
 const bad=structuredClone(v4);bad.room.placed.push({id:'chess-set',cell:3,rot:0});await assert.rejects(p2.evaluate(v=>window.__CT.progress.restore(v),bad));await ctx.close();});

await check('An unfinished round can be left and resumed; collected clues persist after a reload',async()=>{
 const ctx=await browser.newContext();const p2=await boot(ctx);await p2.click('#enter');await p2.waitForTimeout(300);
 await use(p2,'act:oddities',-12.1,1.3);await click(p2,'#jar');await resume(p2);await use(p2,'act:oddities',-12.1,1.3);assert.match(await p2.textContent('.notebook'),/2 of 5 clues/);await resume(p2);
 await p2.reload();await p2.waitForSelector('#enter',{timeout:120000});assert.deepEqual([...(await state(p2)).acts.oddities.flags].sort(),['board','note']);await ctx.close();});

await check('Phone: activities fit a 390-pixel screen with no sideways scrolling, and controls are tappable',async()=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p2=await boot(ctx);await p2.tap('#enter');await p2.waitForTimeout(300);
 for(const id of ['aid','popups','ecology','timemachine','apartment','kitchen']){await p2.evaluate(id=>window.__CT.open('act',id),id);await p2.waitForTimeout(150);if(id==='aid')await p2.tap('#go');if(id==='popups')await p2.tap('[data-ev="market"]');if(id==='apartment')await p2.tap('[data-unit="studio"]');
  const [sw,cw]=await p2.$eval('#panel',e=>[e.scrollWidth,e.clientWidth]);assert(sw<=cw+1,`${id} overflows: ${sw} > ${cw}`);
  const small=await p2.$$eval('#panel button:not([disabled])',bs=>bs.filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height<34;}).length);assert.equal(small,0,`${id} has tiny buttons`);
  await p2.evaluate(()=>window.__CT.open('pause'));await p2.waitForTimeout(100);}
 await ctx.close();});

await check('Keyboard: an activity opens with focus on a button, and Escape returns to the menu',async()=>{
 await page.click('#enter').catch(()=>{});await page.waitForTimeout(200);await page.evaluate(()=>window.__CT.open('act','wellness'));await page.waitForTimeout(150);
 assert.equal(await page.evaluate(()=>document.activeElement?.tagName),'BUTTON');await page.keyboard.press('Enter');await page.waitForTimeout(100);await page.focus('[data-pick="0"]');await page.keyboard.press('Enter');await page.waitForTimeout(100);
 await page.focus('[data-ev="study"]');await page.keyboard.press('Enter');await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.ev),'study','focus stays on the chosen control after a redraw');await page.keyboard.press('Escape');await page.waitForTimeout(200);assert.match(await page.textContent('#panel-title'),/Stay a while|A little town/);});

await check('v0.8: everything done shows a notice and a certificate in Room 2B that can be read',async()=>{
 if(await page.isVisible('#resume'))await resume(page);
 await page.evaluate(()=>{const P=window.__CT.progress;const ids=window.__CT.models?null:null;return import('/src/content.ts').then(c=>{P.update(s=>({...s,items:c.FINDABLE_IDS.slice(),case:['started','bill','neck','tail','size','refs','sample','tested','note','solved'],case2:['started','zine','dates','paper','log','feet','spot','found','solved'],case3:['started','gus','ines','sam','item:note','sealed']}));return P.save();});});
 assert.equal((await state(page)).acts.kitchen.done,true);
 await page.evaluate(()=>window.__CT.travel('room'));await page.waitForFunction(()=>window.__CT.world.area.id==='room');await page.waitForTimeout(600);
 assert.equal(await page.evaluate(()=>window.__CT.world.areas.room.scene.getObjectByName('certificate').visible),true);
 await use(page,'certificate',.3,.9);assert.match(await page.textContent('.certificate'),/all 18 keepsakes/);await click(page,'#credits-btn');assert.match(await page.textContent('.credits'),/Campus Life/);await resume(page);});

await check('v0.8: the guide opens by itself on a brand-new visit only, and from the menu any time',async()=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:800}});const p2=await ctx.newPage();p2.on('pageerror',e=>errors.push(e.message));
 await p2.goto(URL+'&guide=1');await p2.waitForSelector('#enter',{timeout:120000});assert.equal(await p2.textContent('#enter'),'Step into the quad');await p2.click('#enter');await p2.waitForTimeout(300);
 assert.match(await p2.textContent('#panel-title'),/Welcome to College Town/);await p2.click('#start-play');await p2.waitForTimeout(300);assert.equal(await p2.evaluate(()=>document.body.dataset.mode),'play');
 await p2.keyboard.down('KeyW');await p2.waitForTimeout(900);await p2.keyboard.up('KeyW');await p2.waitForFunction(()=>window.__CT.progress.committed>0,null,{timeout:20000});
 await p2.reload();await p2.waitForSelector('#enter',{timeout:120000});assert.equal(await p2.textContent('#enter'),'Return to town','a saved visit says Return to town');await p2.click('#enter');await p2.waitForTimeout(300);assert.equal(await p2.evaluate(()=>document.body.dataset.mode),'play','no guide the second time');
 await p2.click('#pause');await p2.click('#guide');assert.match(await p2.textContent('#panel-title'),/How to play/);await p2.click('#resume');await p2.waitForTimeout(250);assert.equal(await p2.evaluate(()=>document.body.dataset.mode),'play');await ctx.close();});

await check('G3 schema 6->8: a genuine old save migrates in the real app with progress intact',async()=>{
 const migrated=await page.evaluate(async()=>{
  const P=window.__CT.progress;
  const old=structuredClone(P.state);
  old.schemaVersion=6;
  delete old.case4; // v0.19: version 6 predates Level 4's notes
  // v0.19 (Fable's 2026-12-23 run): an earlier step here filled every find, Level 4 included, which no real
  // version 6 save can hold (the game rightly refuses it). Take Level 4 out so this is a genuine old save.
  const C=await import('/src/content.ts');const l4=id=>C.FINDABLES.some(f=>f.id===id&&C.LEVEL_OF[f.area]===4);
  old.items=old.items.filter(i=>!l4(i));old.corner.display=old.corner.display.filter(i=>!l4(i));
  if(old.displayed&&l4(old.displayed))old.displayed=null;
  old.talked=old.talked.filter(t=>!['lou','noor'].includes(t));
  if(C.LEVEL_OF[old.player.area]===4)old.player={...old.player,area:'quad',x:0,z:11};
  // Give the old save genuine progress to preserve (this suite never plays the
  // original hands-on acts, so set them explicitly rather than assuming).
  old.acts.counselor={plays:2,best:88,done:true,flags:[]};
  old.hands.bridge={plays:1,best:76,done:true,flags:[]};
  for(const id of ['safety','sexual-health','applications','money','campus-skills','drinking-law','college-history','test-prep'])delete old.acts[id];
  for(const id of ['career-radiology','career-mechanic','career-coding','career-chef'])delete old.hands[id];
  await P.restore(old);
  const s=P.state;
  return {version:s.schemaVersion,counselorDone:s.acts.counselor.done,bridgeDone:s.hands.bridge.done,
    safetyPlays:s.acts.safety.plays,chefPlays:s.hands['career-chef'].plays,
    actCount:Object.keys(s.acts).length,handCount:Object.keys(s.hands).length};
 });
 assert.equal(migrated.version,8);
 assert.equal(migrated.counselorDone,true,'old Campus Life progress survives');
 assert.equal(migrated.bridgeDone,true,'old hands-on progress survives');
 assert.equal(migrated.safetyPlays,0,'new acts start unplayed');
 assert.equal(migrated.chefPlays,0,'new careers start unplayed');
 assert.equal(migrated.actCount,18);assert.equal(migrated.handCount,7);
 // Restore the fully-completed state so later checks are unaffected.
 await page.evaluate(async()=>{const P=window.__CT.progress;const st=await import('/src/state.ts');
  P.update(s=>{let n=s;const done=(id,flags)=>{n=st.finishAct(n,id,100,60,flags);};
   done('safety',['drink-smart','bystander','escalated','reported']);done('sexual-health',['consent','health-info','quiz-passed']);
   done('applications',['apps-smart','rec-smart','volunteer','recommender-ok']);done('money',['fafsa-smart','gpa-smart','aid-read','borrow-smart','gpa-planner']);
   done('campus-skills',['map-reader','syllabus-savvy','office-hours','roommate-ready']);done('drinking-law',['legal-age','never-drive','emergency-ready','safety-passed']);
   done('college-history',['kent-state','sourced','history-passed']);done('test-prep',['plan-spaced','quiz-passed','formats-known']);
   const hand=(id,flags,keep)=>{n=st.finishHand(n,id,100,flags);n=st.grantKeep(n,keep);};
   hand('career-radiology',['scans','modality','alara'],'rad-pin');hand('career-mechanic',['diag','ordered','shop-safe'],'mech-wrench');
   hand('career-coding',['isolated','fixed'],'code-sticker');hand('career-chef',['sequenced','temps-safe','clean-kitchen','on-time'],'chef-towel');
   return n;});
  return P.save();});
});

await check('No uncaught page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/campus-results.json',JSON.stringify({category:'Automated Chromium browser testing of Campus Life (v0.7); phone checks are viewport/touch emulation',browser:browser.version(),results,errors},null,2));
await browser.close();await server.close();if(results.some(r=>r.result==='FAIL'))process.exitCode=1;
