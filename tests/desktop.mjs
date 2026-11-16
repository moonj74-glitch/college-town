// Single-file smoke test on this computer's browsers (v0.13). Opens dist-single/College-Town.html from disk
// (run `npm run build:single` first), enters, walks, opens the map, starts "Show me the way", waits for
// "Saved", reloads and checks the visit came back. What each run is, said plainly:
//   msedge   the Microsoft Edge installed on this computer (Chromium engine), driven by Playwright;
//   firefox  Playwright's own build of the Gecko engine: NOT the Firefox installed on this computer;
//   webkit   Playwright's own WebKit build for Windows: NOT Safari, and not an Apple device.
// Pick engines with ENGINES=msedge,firefox,webkit (default: all three). HEADED=1 shows the windows.
import {chromium,firefox,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const out=process.env.QA_OUTPUT||'test-results';fs.mkdirSync(out,{recursive:true});
const file=path.resolve('dist-single/College-Town.html');assert.ok(fs.existsSync(file),'build the single file first: npm run build:single');
const url=pathToFileURL(file).href,want='v'+JSON.parse(fs.readFileSync('package.json','utf8')).version.split('.').slice(0,2).join('.');
const ENGINES={msedge:()=>chromium.launch({channel:'msedge',headless:!process.env.HEADED}),firefox:()=>firefox.launch({headless:!process.env.HEADED}),webkit:()=>webkit.launch({headless:!process.env.HEADED})};
const pick=(process.env.ENGINES||'msedge,firefox,webkit').split(',');const results=[];
for(const name of pick){const errors=[];let browser;const r={engine:name};
 try{browser=await ENGINES[name]();r.version=browser.version();const ctx=await browser.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.waitForSelector('#enter',{timeout:120000});await p.click('#enter');await p.waitForTimeout(800);
  if(await p.$('#start-play'))await p.click('#start-play');await p.waitForTimeout(600);
  r.label=await p.textContent('#level-label');assert.ok(r.label.includes(want),r.label);
  r.webgl=await p.evaluate(()=>{const c=document.querySelector('canvas#world');return !!c&&c.width>0&&c.height>0;});
  await p.mouse.click(640,400);await p.keyboard.down('KeyW');await p.waitForTimeout(1200);await p.keyboard.up('KeyW');
  await p.keyboard.press('KeyM');await p.waitForSelector('svg.plan',{timeout:15000});r.mapPins=await p.locator('.legend li').count();
  await p.click('[data-tab="next"]');await p.click('[data-way]');await p.waitForTimeout(800);r.wayLine=await p.textContent('#next-step');assert.match(r.wayLine,/Showing the way/);
  await p.screenshot({path:`${out}/desktop-${name}.png`});
  await p.waitForFunction(()=>/Saved/.test(document.querySelector('#save-status').textContent),null,{timeout:30000});
  await p.reload();await p.waitForSelector('#enter',{timeout:120000});r.afterReload=await p.textContent('#save-status');assert.notEqual(r.afterReload,'New visit');
  r.errors=errors;assert.deepEqual(errors,[]);r.result='PASS';}
 catch(e){r.result='FAIL';r.error=String(e).slice(0,400);r.errors=errors;}
 finally{await browser?.close();}
 console.log(r.result,name,r.version??'',r.error??'');results.push(r);}
fs.writeFileSync(out+'/desktop-results.json',JSON.stringify(results,null,1));
process.exit(results.some(r=>r.result!=='PASS')?1:0);
