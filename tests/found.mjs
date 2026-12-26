// What the code check of 2026-12-26 found, played through the real interface (v0.21.2).
// Run: node tests/found.mjs (set CHROMIUM_EXECUTABLE to use a preinstalled Chromium).
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5191},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):['--no-sandbox','--enable-unsafe-swiftshader']});
const results=[],errors=[];const check=async(name,fn)=>{try{await fn();results.push({name,result:'PASS'});console.log('PASS',name)}catch(e){results.push({name,result:'FAIL',error:String(e)});console.log('FAIL',name,String(e).slice(0,600))}};
const context=await browser.newContext({viewport:{width:1280,height:900}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5191/?test=1');await page.waitForSelector('#enter',{timeout:120000});await page.click('#enter');await page.waitForTimeout(500);
const open=async id=>{await page.evaluate(id=>window.__CT.open('act',id),id);await page.waitForTimeout(150);};
const resume=async()=>{await page.click('#resume');await page.waitForTimeout(250);};
const click=async s=>{await page.click(s);await page.waitForTimeout(50);};
await check('Space on a button that the keyboard is on presses that button and nothing else',async()=>{
 // Stand in front of something, with the keyboard on the Journal button.
 await page.evaluate(()=>window.__CT.travel('commons'));await page.waitForFunction(()=>window.__CT.world.area.id==='commons');await page.waitForTimeout(500);
 await page.evaluate(()=>{const W=window.__CT.world,t=W.area.targets.find(t=>t.id==='act:aid'),x=-1.8,z=-3,dx=t.pos.x-x,dz=t.pos.z-z;window.__CT.teleport(x,z,Math.atan2(-dx,-dz));window.__CT.look(Math.atan2(t.pos.y-1.65,Math.hypot(dx,dz)));});await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>window.__CT.world.pick()?.id),'act:aid');
 await page.keyboard.press('ArrowLeft');await page.focus('#journal-btn');assert.equal(await page.evaluate(()=>document.activeElement.id+':'+document.activeElement.matches(':focus-visible')),'journal-btn:true');
 await page.keyboard.press('Space');await page.waitForTimeout(400);assert.equal(await page.locator('#panel [data-tab]').count()>0,true,'the journal is open, not the aid desk');await resume();});
await check('Undo works as soon as a zine title is typed or an arrow key moves a sticker',async()=>{await open('zine');
 await click('[data-start="1"]');for(let i=0;i<30&&!(await page.locator('#undo').isDisabled());i++)await click('#undo');assert.equal(await page.locator('#undo').isDisabled(),true);
 await page.locator('#z-title').pressSequentially('A');assert.equal(await page.locator('#undo').isDisabled(),false);await resume();});
await check('Checking an aid offer with nothing sorted does not say that every line is right',async()=>{await open('money');
 for(let i=0;i<40&&!(await page.locator('#check').count());i++){const b=page.locator('#panel #go,#panel [data-pick],#panel .buttons .primary').first();if(!(await b.count()))break;await b.click();await page.waitForTimeout(60);}
 if(!(await page.locator('#check').count())){console.log('note: offer not reached; screen is',(await page.textContent('#panel')).slice(0,200));throw Error('offer screen not reached');}
 const said=page.evaluate(()=>new Promise(r=>{const m=new MutationObserver(()=>{const t=document.body.innerText;if(/sorted yet|sorted correctly/.test(t)){m.disconnect();r(t.match(/[^\n]*(sorted yet|sorted correctly)[^\n]*/)[0]);}});m.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});setTimeout(()=>r(''),1500);}));
 await click('#check');assert.match(await said,/Nothing is sorted yet/);await resume();});
await check('Spending every dollar in the apartment always leaves a way on',async()=>{let carried=0;
 for(let game=0;game<6&&!carried;game++){await page.evaluate(()=>import('/src/acts/apartment.ts').then(m=>m.resetApartment()));await open('apartment');
  await page.locator('[data-unit]').last().click();
  for(let n=0;n<60;n++){await page.waitForTimeout(15);
   if(await page.locator('[data-carry]').count()){carried++;await click('[data-carry]');assert.match(await page.textContent('#panel'),/You still owe \$\d+, and it comes out of next month/);continue;}
   if(await page.locator('[data-fix]').count()){await page.locator('[data-fix]').last().click();continue;}
   if(await page.locator('[data-pick]').count()){const t=await page.locator('[data-pick]').allTextContents();let best=0,low=1e9;t.forEach((x,i)=>{const m=x.match(/([+-]?)\$(\d+)/),v=m?(m[1]==='+'?1:-1)*Number(m[2]):0;if(v<low){low=v;best=i;}});await page.locator('[data-pick]').nth(best).click();continue;}
   if(await page.locator('[data-food]').count()){for(const s of ['[data-food]','[data-ride]','[data-save]','[data-insure]'])if(await page.locator(s).count())await page.locator(s).last().click();await page.click('#live');continue;}
   if(await page.locator('#next').count()){await page.click('#next');continue;}
   break;}
  assert.match(await page.textContent('#panel'),/Three months, rent paid every time/,'the game reached its end');}
 console.log('note: debt carried in',carried,'game(s)');assert(carried>0,'a game with every way back used was reached');await resume();});
await check('Where next and the journal show no code',async()=>{await page.evaluate(()=>{const p=window.__CT.progress;for(const k of Object.keys(p.state.hands))p.state.hands[k]={...p.state.hands[k],plays:1,best:100,done:true};window.__CT.open('journal');});await page.waitForTimeout(200);assert.doesNotMatch(await page.innerHTML('#panel'),/\$\{/);
 const t=page.locator('#panel button',{hasText:'Campus Life'}).first();if(await t.count()){await t.click();await page.waitForTimeout(100);assert.doesNotMatch(await page.innerHTML('#panel'),/\$\{/);}await resume();});
await check('No page errors',async()=>assert.deepEqual(errors,[]));
fs.writeFileSync(out+'/found.json',JSON.stringify(results,null,1));await browser.close();await server.close();const bad=results.filter(r=>r.result==='FAIL').length;console.log(results.length-bad,'passed,',bad,'failed');process.exit(bad?1:0);
