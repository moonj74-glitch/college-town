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
});
