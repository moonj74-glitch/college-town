// Theo's Mini Zine: one drawing routine for the editor, the notice-board poster and the framed keepsake.
// Player text is only ever drawn with fillText, so it can never become markup.
import * as T from 'three';
import { ZINE_KIT } from './content';
import type { Zine } from './state';

export const ZINE_W=300,ZINE_H=400;
const dark=(bg:number)=>bg===5;
function star(c:CanvasRenderingContext2D,r:number){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();}
// Eight original stickers, each drawn around (0,0) with radius r.
export function drawSticker(c:CanvasRenderingContext2D,k:number,r:number){
 c.lineWidth=Math.max(1.5,r*.08);c.strokeStyle='#2b3330';c.lineJoin='round';
 if(k===0){c.fillStyle='#f0c43a';c.beginPath();c.ellipse(0,r*.25,r*.8,r*.5,0,0,7);c.fill();c.stroke();c.beginPath();c.arc(r*.45,-r*.3,r*.38,0,7);c.fill();c.stroke();c.fillStyle='#e07a2f';c.beginPath();c.moveTo(r*.8,-r*.3);c.lineTo(r*1.15,-r*.18);c.lineTo(r*.8,-r*.08);c.closePath();c.fill();c.fillStyle='#2b3330';c.beginPath();c.arc(r*.52,-r*.38,r*.06,0,7);c.fill();}
 if(k===1){c.fillStyle='#f2c94c';star(c,r);c.fill();c.stroke();}
 if(k===2){c.fillStyle='#e9c23c';c.beginPath();c.moveTo(0,r*.35);c.arc(0,r*.35,r,-Math.PI*.82,-Math.PI*.18);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(0,r*.35);c.lineTo(0,r);c.stroke();c.beginPath();c.moveTo(0,-r*.6);c.lineTo(0,-r*.2);c.stroke();}
 if(k===3){c.fillStyle='#2f6e5c';c.beginPath();c.roundRect(-r,-r*.55,r*2,r*.95,r*.2);c.fill();c.stroke();c.fillStyle='#d9ecf2';for(let i=0;i<3;i++)c.fillRect(-r*.8+i*r*.55,-r*.4,r*.4,r*.35);c.fillStyle='#2b3330';for(const x of [-.55,.55]){c.beginPath();c.arc(x*r,r*.45,r*.2,0,7);c.fill();}}
 if(k===4){c.fillStyle='#fff2c4';c.beginPath();c.arc(0,-r*.55,r*.38,0,7);c.fill();c.stroke();c.fillStyle='#2f453d';c.fillRect(-r*.07,-r*.2,r*.14,r*1.2);c.fillRect(-r*.3,r*.9,r*.6,r*.12);}
 if(k===5){c.fillStyle='#2f6e5c';c.beginPath();c.roundRect(-r*.6,-r*.4,r*1.05,r*1.1,r*.15);c.fill();c.stroke();c.beginPath();c.arc(r*.5,r*.1,r*.25,-Math.PI/2,Math.PI/2);c.stroke();c.strokeStyle='#9aa3a0';for(const x of [-.3,0]){c.beginPath();c.moveTo(x*r,-r*.55);c.quadraticCurveTo(x*r+r*.15,-r*.75,x*r,-r*.95);c.stroke();}}
 if(k===6){c.fillStyle='#b8473a';c.beginPath();c.roundRect(-r*.75,-r*.55,r*1.5,r*1.1,r*.1);c.fill();c.stroke();c.fillStyle='#f3ead3';c.fillRect(-r*.6,-r*.4,r*.12,r*.8);c.beginPath();c.moveTo(-r*.3,0);c.lineTo(r*.5,0);c.stroke();}
 if(k===7){c.strokeStyle='#3f5b8f';c.lineWidth=Math.max(2,r*.14);c.beginPath();for(let i=0;i<=60;i++){const a=i/60*Math.PI*4,rr=r*i/60;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.stroke();}
}
// Wrap text into at most `lines` lines that fit `width`.
function wrap(c:CanvasRenderingContext2D,text:string,width:number,lines:number){const words=text.split(' '),out:string[]=[];let cur='';
 for(const w of words){const t=cur?cur+' '+w:w;if(c.measureText(t).width<=width||!cur)cur=t;else{out.push(cur);cur=w;}}if(cur)out.push(cur);return out.slice(0,lines);}
export function drawZine(c:CanvasRenderingContext2D,z:Zine,w=ZINE_W,h=ZINE_H,selected=-1){
 c.save();c.scale(w/ZINE_W,h/ZINE_H);const W=ZINE_W,H=ZINE_H,ink=dark(z.bg)?'#f6efe0':'#24332e',bg=ZINE_KIT.bgs[z.bg];
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 if(z.tpl===0){c.fillStyle=dark(z.bg)?'#c6683f':'#2f453d';c.fillRect(0,0,W,46);c.fillStyle='#f6efe0';c.font='bold 15px Georgia, serif';c.textAlign='center';c.fillText('THE QUAD GAZETTE · ART CLUB',W/2,29);c.fillStyle=ink;c.fillRect(16,56,W-32,2);}
 if(z.tpl===1){c.strokeStyle=dark(z.bg)?'#ffffff22':'#24332e1f';c.lineWidth=1;for(let y=70;y<H;y+=22){c.beginPath();c.moveTo(14,y);c.lineTo(W-14,y);c.stroke();}c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(8,8,W-16,H-16);}
 if(z.tpl===2){c.fillStyle=dark(z.bg)?'#1b2a52':'#31564d';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,90);c.lineTo(0,130);c.closePath();c.fill();c.fillStyle='#f8e8bf';for(let i=0;i<18;i++)c.fillRect((i*67)%W,(i*37)%100,2,2);c.font='bold 13px Arial, sans-serif';c.textAlign='left';c.fillText('NIGHT BUS WEEKLY',14,24);}
 // Stickers (drawn under the words so the title stays readable).
 z.stickers.forEach((t,i)=>{const r=W*.07*t.s;c.save();c.translate(t.x/100*W,t.y/100*H);c.rotate(t.r*Math.PI/4);drawSticker(c,t.k,r);c.restore();
  if(i===selected){c.save();c.setLineDash([6,4]);c.strokeStyle='#c6683f';c.lineWidth=2.5;c.beginPath();c.arc(t.x/100*W,t.y/100*H,r*1.3,0,7);c.stroke();c.restore();}});
 // Title and caption.
 c.fillStyle=z.tpl===2?'#f8e8bf':ink;c.textAlign='center';let size=40;c.font=`bold ${size}px Georgia, serif`;while(c.measureText(z.title).width>W-36&&size>16){size-=2;c.font=`bold ${size}px Georgia, serif`;}
 c.fillText(z.title,W/2,z.tpl===0?100:z.tpl===1?70:78);
 c.fillStyle=ink;c.font='17px Georgia, serif';wrap(c,z.caption,W-44,3).forEach((l,i,ls)=>c.fillText(l,W/2,H-30-(ls.length-1-i)*22));
 c.restore();
}
export const STARTERS:Zine[]=[
 {tpl:0,bg:0,title:'Duck Facts',caption:'Look for the curled tail. Sculptors take liberties.',stickers:[{k:0,x:50,y:52,s:3,r:0},{k:1,x:20,y:30,s:1,r:0},{k:1,x:82,y:72,s:1,r:1}]},
 {tpl:1,bg:4,title:'Field Notes',caption:'Things I noticed on the quad today.',stickers:[{k:2,x:30,y:45,s:2,r:7},{k:2,x:70,y:60,s:1,r:1},{k:4,x:78,y:30,s:2,r:0}]},
 {tpl:2,bg:5,title:'Last Bus Home',caption:'The Night Bus waits for everyone. Even Dean.',stickers:[{k:3,x:50,y:60,s:3,r:0},{k:1,x:80,y:12,s:1,r:0},{k:7,x:22,y:70,s:1,r:0}]},
];
// One shared texture for the notice-board poster and the framed copy in Room 2B.
let tex:T.CanvasTexture|undefined,key='';
export function zineTexture(){if(!tex){const cv=document.createElement('canvas');cv.width=240;cv.height=320;tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;}return tex;}
export function paintZineTexture(z:Zine|null){const t=zineTexture(),k=JSON.stringify(z);if(!z||k===key)return;key=k;const cv=t.image as HTMLCanvasElement;drawZine(cv.getContext('2d')!,z,cv.width,cv.height);t.needsUpdate=true;}
