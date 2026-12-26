// public/sw.js answers: the server first; the saved copy when it cannot answer, or answers with an
// error of its own. Claude, Opus 5.6 (claude-opus-5-6), 2026-12-23, for Codex's Round 6 finding.
import {describe,expect,it} from 'vitest';
import code from '../public/sw.js?raw';
const at=(u:string)=>new URL(u,'https://made.up/town/').href;
type Answer=()=>Promise<Response>;
function worker(net:Answer,kept:Record<string,string>){
  const on:Record<string,(e:unknown)=>void>={};const store=new Map(Object.entries(kept).map(([u,b])=>[at(u),new Response(b)]));
  const match=async(r:string|{url:string})=>store.get(typeof r==='string'?at(r):r.url)?.clone();
  const self={addEventListener:(t:string,f:(e:unknown)=>void)=>{on[t]=f;},skipWaiting(){},clients:{}};
  new Function('self','caches','fetch','location',code)(self,{match,open:async()=>({put:async(r:{url:string},res:Response)=>{store.set(r.url,res);}})},net,new URL(at('sw.js')));
  return (u:string,mode='navigate')=>new Promise<[number,string]>((ok,no)=>on.fetch({request:{url:at(u),method:'GET',mode},respondWith:(p:Promise<Response>)=>p.then(async r=>ok([r.status,await r.text()]),no)}));
}
const answer=(status:number)=>async()=>new Response('from the server',{status});
const KEPT={'index.html':'saved town','assets/a.js':'saved code'};
describe('the saved copy of the town',()=>{
  it.each([500,502,503,504])('opens when the server answers %i',async status=>{
    const ask=worker(answer(status),KEPT);
    expect(await ask('index.html')).toEqual([200,'saved town']);
    expect(await ask('./')).toEqual([200,'saved town']);
    expect(await ask('assets/a.js','no-cors')).toEqual([200,'saved code']);
    expect(await ask('assets/new.js','no-cors')).toEqual([status,'from the server']);
  });
  it('never hides the server\u2019s own copy, or a missing page',async()=>{
    expect(await worker(answer(200),KEPT)('index.html')).toEqual([200,'from the server']);
    expect(await worker(answer(404),KEPT)('gone.html')).toEqual([404,'from the server']);
  });
  it('opens with no connection',async()=>{
    const off=async():Promise<Response>=>{throw new TypeError('no connection');};
    expect(await worker(off,KEPT)('./')).toEqual([200,'saved town']);
  });
  it('keeps the game itself on the very first visit, whatever this build named its files',async()=>{
    const on:Record<string,(e:unknown)=>void>={},kept:string[]=[],asked:(string|undefined)[]=[];class Request{cache?:string;constructor(public url:string,o?:{cache?:string}){this.cache=o?.cache;}}
    let lost='',took=false;
    const page='<script type="module" src="./assets/index-Ab_1-x.js"></script><link rel="stylesheet" href="./assets/index-Zz9.css">';
    const self={addEventListener:(t:string,f:(e:unknown)=>void)=>{on[t]=f;},skipWaiting(){took=true;},clients:{}};
    const caches={open:async()=>({add:async(r:{url:string;cache?:string})=>{if(r.url==='./icon-512.png'||r.url===lost)throw new TypeError('one file would not come');asked.push(r.cache);kept.push(r.url);}})};
    const install=async(net:Answer)=>{kept.length=0;new Function('self','caches','fetch','location','Request',code)(self,caches,(_u:string,o?:{cache?:string})=>{asked.push(o?.cache);return net();},new URL(at('sw.js')),Request);let done:Promise<unknown>=Promise.resolve();on.install({waitUntil:(p:Promise<unknown>)=>{done=p;}});await done;return [...kept];};
    expect(await install(async()=>new Response(page))).toEqual(expect.arrayContaining(['./','./index.html','./assets/index-Ab_1-x.js','./assets/index-Zz9.css']));
    // A weak connection must not replace the copy already kept with half a game: the install fails instead.
    await expect(install(async()=>{throw new TypeError('no connection');})).rejects.toThrow();
    await expect(install(async()=>new Response('busy',{status:503}))).rejects.toThrow();
    await expect(install(async()=>new Response('<p>sign in to the network</p>'))).rejects.toThrow();
    lost='./assets/index-Ab_1-x.js';took=false;await expect(install(async()=>new Response(page))).rejects.toThrow();expect(took).toBe(false);lost='';
    await install(async()=>new Response(page));expect(took).toBe(true);
    expect(asked.length).toBeGreaterThan(6);expect(new Set(asked)).toEqual(new Set(['no-cache']));// never the browser's own ten-minute copy
  });
});
