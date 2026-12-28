// The welcome card at four screen sizes: "Step into the quad" is in view and works (v0.21.3). Claude, Opus 5.6 (claude-opus-5-6).
// Run: node tests/sideways.mjs (set CHROMIUM_EXECUTABLE to use a preinstalled Chromium).
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5197},logLevel:'error'});await server.listen();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--enable-unsafe-swiftshader']});
let fails=0;
for(const [name,width,height] of [['phone sideways',844,390],['small phone sideways',667,375],['phone upright',390,844],['computer',1280,800]]){
 const page=await(await browser.newContext({viewport:{width,height}})).newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{await page.goto('http://127.0.0.1:5197/?test=1');await page.waitForSelector('#enter',{timeout:120000});
  const at=await page.$eval('#enter',b=>{const r=b.getBoundingClientRect();return {top:r.top,end:r.bottom,scroll:document.querySelector('#panel').scrollTop,side:document.querySelector('#panel').scrollWidth-document.querySelector('#panel').clientWidth};});
  assert.ok(at.top>=0&&at.end<=height&&at.scroll===0&&at.side<=0,JSON.stringify(at));
  await page.click('#enter');await page.waitForFunction(()=>!/A little town/.test(document.querySelector('#panel').textContent)||!document.querySelector('#panel').open);assert.deepEqual(errors,[]);console.log('PASS',name);
 }catch(e){fails++;console.log('FAIL',name,String(e).slice(0,400));}
 await page.context().close();}
await browser.close();await server.close();process.exit(fails?1:0);
