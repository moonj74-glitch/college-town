import {preview} from 'vite';
import {chromium} from '@playwright/test';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:5175}});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));await page.goto('http://127.0.0.1:5175');await page.click('#enter');await page.waitForTimeout(600);if(await page.$('#start-play'))await page.click('#start-play');await page.waitForTimeout(400);
const env=await page.evaluate(()=>{const c=document.querySelector('canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return {userAgent:navigator.userAgent,viewport:[innerWidth,innerHeight],renderSize:[c.width,c.height],renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',testHooksPresent:'__CT' in window};});
await page.evaluate(()=>{window.__perf={frames:[],last:performance.now(),start:performance.now()};function sample(t){const p=window.__perf;p.frames.push(t-p.last);p.last=t;p.id=requestAnimationFrame(sample)}window.__perf.id=requestAnimationFrame(sample)});
const start=Date.now();let rounds=0;
while(Date.now()-start<300000){
 // Repeat a walking/turning route. Boundaries and collisions keep it in the quad.
 await page.keyboard.down('KeyW');await page.waitForTimeout(3500);await page.keyboard.up('KeyW');await page.keyboard.press('KeyR');await page.keyboard.press('KeyR');await page.waitForTimeout(1000);rounds++;
 if(rounds%10===0){await page.click('#pause');await page.click('#settings');await page.waitForTimeout(800);await page.click('#resume');console.log('Measurement seconds',Math.round((Date.now()-start)/1000));}
}
const stats=await page.evaluate(()=>{const p=window.__perf;cancelAnimationFrame(p.id);const a=p.frames.slice(1).sort((a,b)=>a-b),mean=a.reduce((x,y)=>x+y,0)/a.length;return {durationSeconds:(performance.now()-p.start)/1000,frames:a.length,meanFrameMs:mean,meanFps:1000/mean,p50FrameMs:a[Math.floor(a.length*.5)],p95FrameMs:a[Math.floor(a.length*.95)],p99FrameMs:a[Math.floor(a.length*.99)],maxFrameMs:a.at(-1),framesOver100ms:a.filter(v=>v>100).length};});
env.finalRenderSize=await page.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height]);
const report={category:'Automated headless Linux Chromium; software-rendered, NOT physical-device evidence',browser:browser.version(),environment:env,route:'Repeated forward walks and 60-degree keyboard turns; settings menu opened after every ten legs; collision/bounds active.',rounds,pageErrors,...stats};fs.writeFileSync(process.env.PERF_OUTPUT||'test-results/performance.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.httpServer.close();
