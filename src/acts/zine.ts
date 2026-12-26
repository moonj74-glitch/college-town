// Theo's Mini Zine (v0.10): make a small cover with a title, a caption and stickers, then pin it to the
// notice board and take a framed copy home. Creative: no score, no right answer. Text is bounded and
// only ever drawn on a canvas as text.
import type { Host } from './host';
import { esc, btn, bindId, on } from './host';
import { ZINE_KIT } from '../content';
import { setZine, flagHand, finishHand, grantKeep, type Zine } from '../state';
import { drawZine, drawSticker, STARTERS, ZINE_W, ZINE_H } from '../zineArt';

export const cleanText=(t:string,max:number)=>t.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').slice(0,max);
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,Math.round(v)));
interface Draft {z:Zine;sel:number;undo:Zine[];view:'pick'|'edit'|'done'}
let g:Draft|null=null;
// A restored backup reopens the kit from the restored cover, not an older draft.
export function resetZine(){g=null;}
const snap=()=>{if(!g)return;g.undo.push(structuredClone(g.z));if(g.undo.length>30)g.undo.shift();};
// Theo reacts to what is actually on the cover.
export function theoSays(z:Zine){const ks=new Set(z.stickers.map(t=>t.k));
 if(ks.has(0))return '“A duck! Dean would approve. Prof. Hollis would want a footnote about the tail.”';
 if(!z.title.trim())return '“No title. Mysterious. People will stop and squint, which is the whole point of a zine.”';
 if(z.stickers.length>=6)return '“That is a lot of stickers and I mean that as the highest compliment.”';
 if(z.stickers.length===0)return '“Just words. Bold. Very ‘serious literary quarterly’.”';
 return '“Oh, that’s good. I’d pick that up off the free table.”';}

export const zine={id:'zine' as const,render(h:Host){const s=h.state();
 if(!g)g={z:structuredClone(s.zine??STARTERS[0]),sel:-1,undo:[],view:s.zine?'edit':'pick'};const d=g;
 if(d.view==='pick'){h.panel.innerHTML=h.top('THE OLD QUAD · ART CLUB')+`<h1 id="panel-title">Theo’s Mini Zine</h1><p class="intro">Theo slides over the cover kit: scissors, stickers, a stack of paper. “Make a cover. There’s no wrong cover. Start from one of these or from nothing.”</p>
  <div class="zine-starters">${STARTERS.map((z,i)=>`<button data-start="${i}" class="zine-start" aria-label="Start from ${esc(ZINE_KIT.templates[z.tpl])}: ${esc(z.title)}"><canvas width="150" height="200" data-mini="${i}" aria-hidden="true"></canvas><span>${esc(ZINE_KIT.templates[z.tpl])}</span></button>`).join('')}<button data-start="blank" class="zine-start"><span class="blank">Blank cover</span><span>Start from nothing</span></button></div>
  <div class="buttons">${h.back(false)}</div>`;
  h.panel.querySelectorAll<HTMLCanvasElement>('[data-mini]').forEach(c=>drawZine(c.getContext('2d')!,STARTERS[Number(c.dataset.mini)],150,200));
  on(h,'start',v=>{d.z=v==='blank'?{tpl:0,bg:0,title:'',caption:'',stickers:[]}:structuredClone(STARTERS[Number(v)]);d.undo=[];d.sel=-1;d.view='edit';h.redraw();});bindId(h,'resume',h.resume);return;}
 if(d.view==='done'){const first=!s.keeps.includes('framed-zine');void first;
  h.panel.innerHTML=h.top('THE OLD QUAD · ART CLUB')+`<h1 id="panel-title">Pinned!</h1><canvas class="zine-canvas small" width="${ZINE_W}" height="${ZINE_H}" aria-label="Your zine cover"></canvas><blockquote>${esc(theoSays(d.z))}</blockquote><p class="fine">It’s on the notice board by Theo’s table, and the framed copy is with your collection in Room 2B. Change it any time; both copies update.</p>
  <div class="buttons">${btn('Keep editing','again')}${h.back(true)}</div>`;
  drawZine(h.panel.querySelector<HTMLCanvasElement>('.zine-canvas')!.getContext('2d')!,d.z);bindId(h,'again',()=>{d.view='edit';h.redraw();});bindId(h,'resume',h.resume);return;}
 const z=d.z,sel=z.stickers[d.sel],full=z.stickers.length>=ZINE_KIT.maxStickers;
 h.panel.innerHTML=h.top('THE OLD QUAD · ART CLUB')+`<h1 id="panel-title">Your cover</h1><div class="zine-editor"><div class="zine-left"><canvas class="zine-canvas" tabindex="0" width="${ZINE_W}" height="${ZINE_H}" aria-label="Your zine cover. Tap a sticker to pick it, then tap anywhere to move it there. Arrow keys move the picked sticker."></canvas><p class="fine">Tap a sticker to pick it, then tap the cover to move it. Arrow keys work too.</p></div>
 <div class="zine-tools"><label>Title <input id="z-title" maxlength="${ZINE_KIT.title}" value="${esc(z.title)}" autocomplete="off"></label><label>Caption <textarea id="z-caption" maxlength="${ZINE_KIT.caption}" rows="2">${esc(z.caption)}</textarea></label>
 <b>Layout</b><div class="chips">${ZINE_KIT.templates.map((t,i)=>`<button data-tpl="${i}" aria-pressed="${z.tpl===i}" class="${z.tpl===i?'primary':''}">${esc(t)}</button>`).join('')}</div>
 <b>Paper</b><div class="swatches" role="group" aria-label="Paper color">${ZINE_KIT.bgs.map((c,i)=>`<button data-bg="${i}" aria-pressed="${z.bg===i}" aria-label="Paper ${i+1}" class="swatch${z.bg===i?' on':''}" style="background:${c}"></button>`).join('')}</div>
 <b>Add a sticker ${full?'(eight is the limit)':''}</b><div class="chips stickers">${ZINE_KIT.stickers.map((n,i)=>`<button data-add="${i}" aria-label="Add a ${esc(n.toLowerCase())} sticker" ${full?'disabled':''}><canvas width="36" height="36" data-icon="${i}" aria-hidden="true"></canvas>${esc(n)}</button>`).join('')}</div>
 <b>${sel?`Picked: ${esc(ZINE_KIT.stickers[sel.k])}`:'No sticker picked'}</b><div class="chips">${btn('Pick next','next',false,z.stickers.length?'':'disabled')}${['←','↑','↓','→'].map((a,i)=>`<button data-nudge="${'ludr'[i]}" aria-label="Move ${['left','up','down','right'][i]}" ${sel?'':'disabled'}>${a}</button>`).join('')}${btn('Bigger','bigger',false,sel&&sel.s<3?'':'disabled')}${btn('Smaller','smaller',false,sel&&sel.s>1?'':'disabled')}${btn('Turn','turn',false,sel?'':'disabled')}${btn('Remove','remove',false,sel?'':'disabled')}</div>
 </div></div><div class="buttons">${btn('Pin it to the board','pin',true)}${btn('Undo','undo',false,d.undo.length?'':'disabled')}${btn('Start again','restart')}${h.back(false)}</div>`;
 const canvas=h.panel.querySelector<HTMLCanvasElement>('.zine-canvas')!,paint=()=>drawZine(canvas.getContext('2d')!,d.z,ZINE_W,ZINE_H,d.sel);paint();
 h.panel.querySelectorAll<HTMLCanvasElement>('[data-icon]').forEach(c=>{const x=c.getContext('2d')!;x.translate(18,18);drawSticker(x,Number(c.dataset.icon),12);});
 const title=h.panel.querySelector<HTMLInputElement>('#z-title')!,cap=h.panel.querySelector<HTMLTextAreaElement>('#z-caption')!;
 // Typing updates the cover live without rebuilding the panel, so the cursor stays put.
 const canUndo=()=>{const u=h.panel.querySelector<HTMLButtonElement>('#undo');if(u)u.disabled=!d.undo.length;};
 let typed=false;const once=()=>{if(!typed){typed=true;snap();canUndo();}};title.addEventListener('focus',()=>{typed=false;});cap.addEventListener('focus',()=>{typed=false;});
 title.addEventListener('input',()=>{once();d.z.title=cleanText(title.value,ZINE_KIT.title);paint();});cap.addEventListener('input',()=>{once();d.z.caption=cleanText(cap.value,ZINE_KIT.caption);paint();});
 const act=(fn:()=>void)=>{snap();fn();h.redraw();};
 on(h,'tpl',v=>act(()=>{d.z.tpl=Number(v);}));on(h,'bg',v=>act(()=>{d.z.bg=Number(v);}));
 on(h,'add',v=>{if(d.z.stickers.length>=ZINE_KIT.maxStickers)return;act(()=>{d.z.stickers.push({k:Number(v),x:50,y:50,s:2,r:0});d.sel=d.z.stickers.length-1;});});
 const nudge=(dir:string)=>{const t=d.z.stickers[d.sel];if(!t)return;snap();if(dir==='l')t.x=clamp(t.x-5,0,100);if(dir==='r')t.x=clamp(t.x+5,0,100);if(dir==='u')t.y=clamp(t.y-5,0,100);if(dir==='d')t.y=clamp(t.y+5,0,100);};
 on(h,'nudge',v=>{nudge(v);h.redraw();});
 bindId(h,'next',()=>{d.sel=d.z.stickers.length?(d.sel+1)%d.z.stickers.length:-1;h.redraw();});
 bindId(h,'bigger',()=>act(()=>{const t=d.z.stickers[d.sel];if(t)t.s=Math.min(3,t.s+1);}));bindId(h,'smaller',()=>act(()=>{const t=d.z.stickers[d.sel];if(t)t.s=Math.max(1,t.s-1);}));
 bindId(h,'turn',()=>act(()=>{const t=d.z.stickers[d.sel];if(t)t.r=(t.r+1)%8;}));bindId(h,'remove',()=>act(()=>{d.z.stickers.splice(d.sel,1);d.sel=-1;}));
 bindId(h,'undo',()=>{const prev=d.undo.pop();if(prev){d.z=prev;d.sel=Math.min(d.sel,d.z.stickers.length-1);}h.redraw();});
 bindId(h,'restart',()=>{d.view='pick';d.sel=-1;h.redraw();});
 // Tap or click: pick the nearest sticker under the point, or move the picked one there.
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
  let best=-1,bd=1e9;d.z.stickers.forEach((t,i)=>{const dd=Math.hypot((t.x-x)*ZINE_W/100,(t.y-y)*ZINE_H/100);if(dd<ZINE_W*.08*t.s&&dd<bd){bd=dd;best=i;}});
  if(best>=0&&best!==d.sel){d.sel=best;h.sound.ui();h.redraw();h.panel.querySelector<HTMLElement>('.zine-canvas')?.focus();return;}
  const t=d.z.stickers[d.sel];if(t){snap();t.x=clamp(x,0,100);t.y=clamp(y,0,100);h.sound.ui();h.redraw();h.panel.querySelector<HTMLElement>('.zine-canvas')?.focus();}});
 canvas.addEventListener('keydown',e=>{const dir={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(dir&&d.z.stickers[d.sel]){e.preventDefault();e.stopPropagation();nudge(dir);canUndo();paint();}});
 bindId(h,'pin',()=>{const was=h.state();d.z={...d.z,title:cleanText(d.z.title,ZINE_KIT.title),caption:cleanText(d.z.caption,ZINE_KIT.caption)};
  h.commit(x=>setZine(x,d.z));if(JSON.stringify(h.state().zine)!==JSON.stringify(d.z)){h.note('That cover couldn’t be saved. Try removing a sticker or shortening the text.');return;}
  h.commit(x=>finishHand(flagHand(x,'zine','pinned'),'zine',100,['pinned']));const first=!was.keeps.includes('framed-zine');h.commit(x=>grantKeep(x,'framed-zine'));
  h.sound.success();h.note(first?'Pinned to the notice board! Theo framed a copy for your collection in Room 2B.':'Updated: the board and your framed copy show the new cover.',6500);d.view='done';h.redraw();});
 bindId(h,'resume',h.resume);
}};
