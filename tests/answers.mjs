// v0.20 browser checks: the eight newer Campus Life activities and the four career try-outs, played on a phone-sized
// screen. Answers are mixed, every answer is explained on screen, notices show above an open panel, and nothing runs
// off a small phone. Headless Chromium with SwiftShader; phone checks are touch emulation.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5201},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];
const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name);}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e));}};
const phone=(width,height)=>browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
async function boot(ctx){const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:5201/?test=1',{timeout:120000});await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(400);
 // The best answer to every question, by its words.
 await page.evaluate(async()=>{const best=new Set(),seen=new Set(),walk=v=>{if(!v||typeof v!=='object'||seen.has(v))return;seen.add(v);if(Array.isArray(v.options)&&v.correct!==undefined)best.add(v.options.find(o=>o.id===v.correct).label);if(Array.isArray(v.choices)&&v.choices[0]?.points!==undefined)best.add(v.choices.reduce((a,b)=>b.points>a.points?b:a).label);Object.values(v).forEach(walk);};
  for(const f of ['applications','campus-skills','careers','college-history','drinking-law','money','safety','sexual-health','test-prep'])walk({...await import(`/src/acts/${f}.ts`)});window.__best=best;window.__facts=(await import('/src/acts/college-history.ts')).HISTORY_FACTS.map(f=>({id:f.id,kind:f.kind}));});return page;}
const open=async(page,id)=>{await page.evaluate(id=>window.__CT.open('act',id),id);await page.waitForSelector('#panel[open] #panel-title');};
// Anything in the panel wider than the panel, or a button outside it.
const spill=page=>page.evaluate(()=>{const p=document.querySelector('#panel'),r=p.getBoundingClientRect(),bad=[];if(p.scrollWidth>p.clientWidth+1)bad.push(`panel ${p.scrollWidth}>${p.clientWidth}`);for(const b of p.querySelectorAll('button')){const q=b.getBoundingClientRect();if(q.right>r.right+1||q.left<r.left-1)bad.push(b.id||b.textContent.slice(0,30));}return bad;});
const state=page=>page.evaluate(()=>window.__CT.progress.state);
const tap=(page,sel)=>page.evaluate(sel=>{const b=document.querySelector('#panel '+sel);if(!b||b.disabled)throw Error('no '+sel);b.click();},sel);
// One step of whatever the panel is showing. 'best' answers questions by the best words; 'first' presses the top one.
async function step(page,how,log){return page.evaluate(({how})=>{const P=document.querySelector('#panel'),q=s=>P.querySelector(s),all=s=>[...P.querySelectorAll(s)],go=b=>{b.click();return true;};
  if(q('#lesson-next')){const v=q('.lesson').dataset.verdict,words=q('#lesson-text').textContent,title=q('.lesson h2').textContent,focus=document.activeElement?.id;go(q('#lesson-next'));return {kind:'lesson',v,words,title,focus};}
  if(q('.result')||q('#again'))return {kind:'end',text:P.textContent};
  const a=all('[data-pick],[data-answer]');if(a.length){const i=how==='best'?a.findIndex(b=>window.__best.has(b.textContent)):0;const title=q('.event h2').textContent,at=a.findIndex(b=>window.__best.has(b.textContent));go(a[i]);return {kind:'ask',title,at};}
  const mods=all('[data-mod$=":yes"]').filter(b=>!b.parentElement.querySelector('.on'));if(mods.length)return go(mods[0])&&{kind:'other'};
  if(q('#read')){if(q('#read').disabled)go(q('[data-finding="none"]'));else go(q('#read'));return {kind:'other'};}
  if(q('[data-cause]')){if(!q('[data-cause].on'))go(q('[data-cause]'));else if(!q('[data-test].on'))go(q('[data-test]'));else{const s=q('[data-step]:not([disabled])');go(s??q('#check'));}return {kind:'other'};}
  if(q('#run')){if(!q('[data-line][aria-pressed=true]'))go(q('[data-line="0"]'));else if(!q('[data-fix].on'))go(q('[data-fix]'));else go(q('#next')??q('#run'));return {kind:'other'};}
  if(q('#send')){const s=q('[data-cstep]:not([disabled])');if(s)return go(s)&&{kind:'other'};const t=all('.event').find(e=>e.querySelector('[data-temp]')&&!e.querySelector('[data-temp].on'));if(t)return go(t.querySelector('[data-temp]'))&&{kind:'other'};if(!q('[data-plan].on'))return go(q('[data-plan]'))&&{kind:'other'};return go(q('#send'))&&{kind:'other'};}
  // The steps that are not questions, done properly: a fair recommender, a reporting path, an aid offer, a study plan and the history labels.
  const want=[...(q('[data-rec]')?['[data-rec="teacher"]']:[]),...(q('[data-contact]')?['[data-contact="ra"]','[data-contact="titleix"]']:[]),...(q('[data-borrow]')?['pell:gift','founders:gift','sub:loan','unsub:loan','work:work'].map(x=>`[data-sort="${x}"]`).concat('[data-borrow="need"]'):[]),...(q('[data-fact]')?window.__facts.map(f=>`[data-fact="${f.id}"][data-kind="${f.kind}"]`):[])];
  for(const w of want){const b=q(w);if(!b)throw Error('no '+w);if(!b.classList.contains('on'))return go(b)&&{kind:'other'};}
  const day=[0,1,2,3].map(i=>q(`[data-day="${i}"]`)).find(b=>b&&/: (0|30) min/.test(b.textContent));if(day)return go(day)&&{kind:'other'};
  const b=q('#go')??q('#next')??q('#quiz')??q('#done')??q('#finish');if(b&&!b.disabled)return go(b)&&{kind:'other'};
  return {kind:'stuck',text:P.textContent.slice(0,300)};},{how});}
async function play(page,id,how){await open(page,id);const asks=[],lessons=[],bad=[];for(let i=0;i<160;i++){bad.push(...await spill(page));const r=await step(page,how);if(r.kind==='stuck')throw Error(`${id} stuck: ${r.text}`);if(r.kind==='ask')asks.push(r);if(r.kind==='lesson')lessons.push(r);if(r.kind==='end')return {asks,lessons,bad,end:r.text};await page.waitForTimeout(15);}throw Error(id+' never ended');}
const ACTS=['applications','campus-skills','college-history','drinking-law','money','safety','sexual-health','test-prep'],CAREERS=['career-radiology','career-mechanic','career-coding','career-chef'];
const ctx=await phone(390,844),page=await boot(ctx);
await check('Every question in the eight activities is followed by its explanation, and the best answers earn every badge',async()=>{let n=0,atFirst=0,total=0;
 for(const id of ACTS){const r=await play(page,id,'best');n+=r.lessons.length;assert.equal(r.lessons.length,r.asks.length,`${id}: ${r.asks.length} questions, ${r.lessons.length} explanations`);
  for(const l of r.lessons){assert.equal(l.v,'right',`${id}: ${l.title}`);assert.ok(l.words.replace('✓ Right.','').trim().length>10,`${id}: ${l.title} has no explanation`);assert.equal(l.focus,'lesson-next');}
  for(const a of r.asks){total++;if(a.at===0)atFirst++;}assert.equal((await state(page)).acts[id].done,true,id);await tap(page,'#resume');await page.waitForTimeout(60);}
 console.log(`  ${n} answers explained; the best answer was on top ${atFirst} of ${total} times`);assert.ok(atFirst<total*.7,`on top ${atFirst} of ${total}`);});
await check('Pressing the top answer every time no longer gets everything right, and a miss names the better answer',async()=>{let right=0,total=0;
 for(const id of ACTS){const r=await play(page,id,'first');for(const l of r.lessons){total++;if(l.v==='right')right++;else assert.match(l.words,/(The answer|A better choice): \S/,l.title);}await tap(page,'#resume');await page.waitForTimeout(60);}
 console.log(`  top answer right ${right} of ${total}`);assert.ok(right<total*.7);});
await check('The career try-outs explain each scan, car and ticket before the next one',async()=>{const want={'career-radiology':5,'career-mechanic':3,'career-coding':0,'career-chef':2};
 for(const id of CAREERS){const r=await play(page,id,'first');assert.ok(r.lessons.length>=want[id],`${id}: ${r.lessons.length}`);await tap(page,'#resume');await page.waitForTimeout(60);}});
await check('An answer keeps its place on screen while you read, and leaving at the explanation loses nothing',async()=>{await open(page,'safety');await step(page,'best');const words=()=>page.evaluate(()=>[...document.querySelectorAll('#panel [data-pick]')].map(b=>b.textContent).join('|'));const a=await words();
 await page.evaluate(()=>document.querySelector('#resume').click());await page.waitForTimeout(200);await open(page,'safety');assert.equal(await words(),a,'the order moved');
 await step(page,'best');await page.waitForSelector('#lesson-next');await page.screenshot({path:out+'/lesson-phone.png'});await page.evaluate(()=>document.querySelector('#resume').click());await page.waitForTimeout(200);await open(page,'safety');assert.ok(await page.$('#lesson-next'),'the explanation is still there');await page.click('#lesson-next');await page.waitForTimeout(100);assert.match(await page.textContent('#panel .eyebrow >> nth=1'),/SCENARIO 2 OF 6/);await tap(page,'#resume');});
await check('A notice shows above an open panel, lets taps through, and goes away',async()=>{await open(page,'career-coding');for(let i=0;i<6&&!(await page.$('#panel #next'));i++)await step(page,'first');
 // The page behind an open panel can't be hit, so what is on top is read from the picture: hiding the notice changes it.
 const n=await page.evaluate(()=>{const n=document.querySelector('#notice');if(!n.textContent)return null;const r=n.getBoundingClientRect();return {clip:{x:r.x,y:r.y,width:r.width,height:r.height},through:getComputedStyle(n).pointerEvents,left:r.left,right:innerWidth-r.right};});
 assert.ok(n,'a notice was given');const shot=()=>page.screenshot({clip:n.clip}),a=await shot();await page.evaluate(()=>{document.querySelector('#notice').style.visibility='hidden';});const b=await shot();await page.evaluate(()=>{document.querySelector('#notice').style.visibility='';});
 assert.ok(!a.equals(b),'the panel covers the notice');assert.equal(n.through,'none');assert.ok(n.left>=0&&n.right>=0);await page.screenshot({path:out+'/notice-phone.png'});
 await page.waitForFunction(()=>!document.querySelector('#notice').textContent&&!document.querySelector('#notice').hasAttribute('popover'),null,{timeout:40000});
 await tap(page,'#resume');});
await check('The welcome guide and each new step open at the top, and choosing something leaves the page still',async()=>{const c=await phone(320,568),p=await c.newPage();await p.goto('http://127.0.0.1:5201/?test=1&guide=1',{timeout:120000});await p.waitForSelector('#enter',{timeout:120000});
 const at=()=>p.evaluate(()=>{const P=document.querySelector('#panel');return [P.scrollTop,P.scrollHeight-P.clientHeight];});assert.equal((await at())[0],0,'the title');assert.match(await p.textContent('#panel .tags'),/Level 4 · Maple Street.*Twenty-four keepsakes.*Eight neighbors/);await p.click('#enter');await p.waitForTimeout(400);
 let [y,more]=await at();assert.ok(more>200,'the guide is longer than the screen');assert.equal(y,0,'the guide opens at its end');assert.match(await p.textContent('#panel'),/Eighteen Campus Life activities.*seven hands-on ones/s);await p.evaluate(()=>document.querySelector('#start-play').click());await p.waitForTimeout(300);
 await p.evaluate(()=>window.__CT.open('act','campus-skills'));const go=async id=>{await p.evaluate(id=>{const P=document.querySelector('#panel'),b=P.querySelector(id);P.scrollTop=9999;b.focus({preventScroll:true});b.click();},id);await p.waitForTimeout(200);return (await at())[0];};
 assert.equal(await go('#go'),0,'the first briefing');assert.equal(await go('#next'),0,'the second briefing');await p.evaluate(()=>document.querySelector('#resume').click());await p.waitForTimeout(200);
 await p.evaluate(()=>window.__CT.open('act','career-chef'));await go('#go');const kept=await p.evaluate(()=>{const P=document.querySelector('#panel'),b=[...P.querySelectorAll('[data-plan]')][0];b.scrollIntoView({block:'center'});const y=P.scrollTop;b.focus({preventScroll:true});b.click();return [y,P.scrollTop];});assert.ok(kept[0]>100&&Math.abs(kept[0]-kept[1])<2,`moved from ${kept[0]} to ${kept[1]}`);await c.close();});
await check('Nothing runs off the side at 390 or 320 points, at the largest text size as well',async()=>{const c=await phone(320,568),p=await boot(c);const bad={};
 for(const size of [100,150]){await p.evaluate(async size=>{window.__CT.progress.update(s=>({...s,settings:{...s.settings,textSize:size}}));document.documentElement.style.setProperty('--text-scale',String(size/100));},size);
  for(const id of [...ACTS,...CAREERS]){const r=await play(p,id,'first');if(r.bad.length)bad[`${id} ${size}%`]=[...new Set(r.bad)].slice(0,3);await tap(p,'#resume');await p.waitForTimeout(40);}}
 await c.close();assert.deepEqual(bad,{});});
await check('Every keepsake has a model and stands somewhere in Room 2B, the four career ones included',async()=>{const c=await phone(844,390),p=await boot(c);await p.evaluate(()=>document.querySelector('#panel').close());
 const all=await p.evaluate(async()=>{const S=await import('/src/state.ts'),C=await import('/src/content.ts');window.__CT.progress.update(s=>{for(const f of C.FINDABLES)s=S.collect(s,f.id);s=S.setZine(s,{tpl:0,bg:0,title:'A',caption:'B',stickers:[]});for(const k of C.KEEP_IDS)s=S.grantKeep(s,k);return s;});return [...C.FINDABLES.map(f=>f.id),...C.KEEP_IDS];});
 await p.evaluate(()=>window.__CT.travel('room'));await p.waitForFunction(()=>window.__CT.world.area.id==='room',null,{timeout:60000});await p.waitForTimeout(800);
 const seen=await p.evaluate(()=>window.__CT.world.area.targets.filter(t=>t.id.startsWith('look:')).map(t=>{let n=0;t.object.traverse(o=>{if(o.isMesh)n++;});return {id:t.id.slice(5),n,at:[t.pos.x,t.pos.y,t.pos.z].map(v=>v.toFixed(2)).join(),ok:Number.isFinite(t.object.children[0].position.y)};}));
 assert.deepEqual(seen.map(x=>x.id).sort(),[...all].sort());assert.equal(new Set(seen.map(x=>x.at)).size,all.length);for(const x of seen)assert.ok(x.n>0&&x.ok,`${x.id} has no model`);
 await p.evaluate(()=>{window.__CT.teleport(-2,.1,0);window.__CT.look(-.08);});await p.waitForTimeout(1500);await p.screenshot({path:out+'/cabinet.png'});await c.close();});
await check('On a phone a notice sits under the name of the place, never over it, upright and sideways, with a next step or without',async()=>{
 for(const [w,h] of [[390,844],[320,568],[844,390]]){const c=await phone(w,h),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5201/?test=1&guide=1',{timeout:120000});await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForSelector('#start-play');await p.click('#start-play');
  await p.waitForFunction(()=>document.querySelector('#notice').textContent&&!document.querySelector('#panel').open,null,{timeout:60000});
  for(const step of [false,true]){if(step)await p.evaluate(()=>window.__CT.progress.update(s=>({...s,case:['started']})));await p.waitForTimeout(700);
   const r=await p.evaluate(()=>{const b=s=>{const r=document.querySelector(s).getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,h:r.height};};const n=b('#notice'),l=b('#location');return {n,l,text:document.querySelector('#notice').textContent,hit:n.l<l.r&&n.r>l.l&&n.t<l.b&&n.b>l.t,vh:innerHeight};});
   assert.ok(r.text,'the notice is still up');assert.ok(r.n.h>0);assert.equal(r.l.h>0,h>500,'the place name steps aside only when the phone is sideways');assert.equal(r.hit,false,`${w}x${h} step ${step}: ${JSON.stringify(r)}`);assert.ok(r.n.b<r.vh*.75,`the notice reaches the controls: ${JSON.stringify(r)}`);await p.screenshot({path:`${out}/notice-${w}${step?'-next':''}.png`});}
  await c.close();}});
await check('On a phone no answer looks chosen before it is: the one under the last tap is not shaded; and the credits fit a sideways phone',async()=>{
 const c=await phone(390,844),p=await boot(c);await p.evaluate(()=>window.__CT.open('act','study'));await p.waitForSelector('#start');await p.click('#start');await p.waitForTimeout(400);const colors=await p.evaluate(()=>[...document.querySelectorAll('[data-pick]')].map(x=>getComputedStyle(x).backgroundColor));assert.equal(new Set(colors).size,1,colors.join(' '));await c.close();
 const d=await phone(844,390),q=await boot(d);await q.evaluate(()=>window.__CT.open('credits'));await q.waitForTimeout(200);const wide=await q.evaluate(()=>{const P=document.querySelector('#panel');return P.scrollWidth-P.clientWidth;});assert.ok(wide<=1,`the credits run ${wide} past the side`);await d.close();});
await check('No page errors',async()=>assert.deepEqual(errors,[]));
await browser.close();await server.close();fs.writeFileSync(out+'/answers.json',JSON.stringify(results,null,1));process.exit(results.some(r=>r.result==='FAIL')?1:0);
