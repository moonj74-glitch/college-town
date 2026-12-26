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
await check('Going round never shakes the view: from the spots that shook, the side is chosen once',async()=>{
 for(const [area,x,z,yaw] of [['hill',.0425,-7.42176,4.71239],['hill',1.08543,-7.0606,1.5708],['party',1.64604,6.22594,4.71239],['hill',-1.45019,-7.15579,1.5708]]){
  await page.evaluate(a=>window.__CT.world.area.id!==a&&window.__CT.travel(a),area);await page.waitForFunction(a=>window.__CT.world.area.id===a,area,{timeout:60000});await page.waitForTimeout(800);if(await page.evaluate(()=>document.querySelector('#panel').open))await page.click('#resume');
  await stand(page,x,z,yaw);await page.evaluate(()=>{window.__path=[];const go=()=>{const c=window.__CT.world.camera.position;window.__path.push([c.x,c.z]);window.__rec=requestAnimationFrame(go);};go();});
  await page.keyboard.down('KeyW');await page.waitForTimeout(4000);await page.keyboard.up('KeyW');
  const r=await page.evaluate(yaw=>{cancelAnimationFrame(window.__rec);let last=0,turns=0;const P=window.__path;for(let i=1;i<P.length;i++){const s=(P[i][0]-P[i-1][0])*Math.cos(yaw)-(P[i][1]-P[i-1][1])*Math.sin(yaw);if(Math.abs(s)<.002)continue;const d=Math.sign(s);if(last&&d!==last)turns++;last=d;}return {turns,frames:P.length};},yaw);
  assert.ok(r.frames>8&&r.turns<=2,`${area} ${x} ${z}: ${JSON.stringify(r)}`);}
 await quad();});
await check('Eighteen thousand made-up walks through all ten places, at 30, 60 and 144 frames a second: none shakes, none ends inside anything',async()=>{
 for(const area of ['quad','hill','party','street','depot','lab','library','commons','apartment','room']){
  await page.evaluate(a=>window.__CT.world.area.id!==a&&window.__CT.travel(a),area);await page.waitForFunction(a=>window.__CT.world.area.id===a,area,{timeout:60000});await page.waitForTimeout(500);
  const r=await page.evaluate(()=>{const W=window.__CT.world,[x0,x1,z0,z1]=W.area.bounds,c=W.camera.position,keep=c.clone();let seed=9;const R=()=>(seed=(seed*48271)%2147483647)/2147483647;const out={};
  for(const fps of [30,60,144]){let shook=0,plain=0,most=0,inside=0,slid=0,worst=0,ex=null;const dt=1/fps;for(let n=0;n<600;n++){let k=0;do{c.x=x0+R()*(x1-x0);c.z=z0+R()*(z1-z0);}while(!W.walkable(c.x,c.z)&&k++<200);if(!W.walkable(c.x,c.z))continue;const s=[c.x,c.z],yaw=n%2?R()*6.283:Math.floor(R()*4)*Math.PI/2,ux=-Math.sin(yaw),uz=-Math.cos(yaw),top=3.1;
   for(const on of [true,false]){c.x=s[0];c.z=s[1];let vx=0,vz=0,last=0,turns=0,sl=0;W.goRound(0,0,0,0,1,false);
    for(let t=0;t<4;t+=dt){const e=1-Math.exp(-dt*14);vx+=(ux*top-vx)*e;vz+=(uz*top-vz)*e;const ox=c.x,oz=c.z,px=ox+vx*dt,pz=oz+vz*dt;if(W.canMove(c.x,c.z,px,c.z))c.x=px;else vx=0;if(W.canMove(c.x,c.z,c.x,pz))c.z=pz;else vz=0;
     if(on&&W.goRound(ox,oz,ux*top,uz*top,dt,false)){sl+=1.6*dt;vx=ux*top;vz=uz*top;}
     const lat=(c.x-ox)*-uz+(c.z-oz)*ux;if(Math.abs(lat)>.2*dt){const d=Math.sign(lat);if(last&&d!==last)turns++;last=d;}}
    if(on){if(sl)slid++;most=Math.max(most,turns);if(turns>7){shook++;ex??=[...s,yaw].map(v=>+v.toFixed(4));}if(!W.walkable(c.x,c.z))inside++;worst=Math.max(worst,sl);}else if(turns>7)plain++;}}
   out[fps]={slid,shook,most,plain,inside,worst:+worst.toFixed(1),ex};}c.copy(keep);return out;});
  for(const [fps,x] of Object.entries(r)){assert.ok(x.slid>50,`${area} ${fps}: the walks went round things`);assert.equal(x.shook,0,`${area} ${fps}: ${JSON.stringify(x)}`);assert.equal(x.inside,0,`${area} ${fps}: ${JSON.stringify(x)}`);}}
 await quad();});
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
await check('The prompt names the E key on a computer and only the thing itself on a phone',async()=>{
 const seen=async p=>{await p.evaluate(()=>document.querySelector('#panel').open&&(document.querySelector('#start-play')??document.querySelector('#resume')).click());await p.waitForTimeout(400);return p.evaluate(async()=>{const W=window.__CT.world;for(const t of W.area.targets){const v=t.pos;for(const [dx,dz] of [[0,1.7],[1.7,0],[0,-1.7],[-1.7,0]]){const x=v.x+dx,z=v.z+dz;if(!W.walkable(x,z))continue;window.__CT.teleport(x,z,Math.atan2(dx,dz));for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);const e=document.querySelector('#prompt');if(!e.hidden&&e.textContent)return [e.textContent,document.querySelector('#action').textContent];}}return null;});};
 await quad();const d=await seen(page);assert.ok(d&&/^E\s+·/.test(d[0]),JSON.stringify(d));
 const ph=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await boot(ph);const m=await seen(p);assert.ok(m&&m[0]===m[1]&&!/^E\s/.test(m[0]),JSON.stringify(m));await ph.close();});
await check('No page errors',async()=>assert.deepEqual(errors,[]));
await browser.close();await server.close();fs.writeFileSync(`${out}/newplayer-results.json`,JSON.stringify({results,errors},null,1));
const failed=results.filter(r=>r.result==='FAIL').length;console.log(`${results.length-failed}/${results.length} PASS`);process.exit(failed?1:0);
