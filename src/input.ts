// Circular stick: a small dead zone so a resting thumb doesn't drift, then a gentle curve for fine steps.
export function stickVector(dx:number,dy:number,radius=44,dead=.12){const m=Math.hypot(dx,dy)/radius;if(m<dead)return {out:{x:0,y:0},knob:{x:dx/radius,y:dy/radius}};const ux=dx/radius/m,uy=dy/radius/m,k=Math.min(1,(Math.min(1,m)-dead)/(1-dead)),v=k*(.35+.65*k),r=Math.min(1,m);return {out:{x:ux*v,y:uy*v},knob:{x:ux*r,y:uy*r}};}
export class Input {
 keys=new Set<string>();active=false;stick={x:0,y:0};look={x:0,y:0};private pointers=new Map<number,{x:number;y:number;kind:'stick'|'look';sx:number;sy:number;t:number;moved:number;float?:boolean}>();private cooldown=0;
 onPause=()=>{};onTap=(_x:number,_y:number)=>{};onInteract=()=>{};onJournal=()=>{};onMap=()=>{};onSnap=(_d:number)=>{};onMode=(_s:string)=>{};
 constructor(private canvas:HTMLCanvasElement,private pad:HTMLElement){
  window.addEventListener('keydown',e=>{if(!this.active)return;
   // Space presses the button that the keyboard is on; it doesn't use the world as well.
   if(e.code==='Space'&&e.target instanceof Element&&e.target.matches('button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible'))return;if(e.code==='Escape'){e.preventDefault();this.onPause();return;}if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyR','KeyE','Space'].includes(e.code)){e.preventDefault();this.keys.add(e.code);}if(e.code==='KeyE'&&!e.repeat&&performance.now()>this.cooldown)this.onInteract();if((e.code==='KeyQ'||e.code==='KeyR')&&!e.repeat)this.onSnap(e.code==='KeyQ'?-1:1);if(e.code==='KeyJ'&&!e.repeat&&performance.now()>this.cooldown){e.preventDefault();this.onJournal();}if(e.code==='KeyM'&&!e.repeat&&performance.now()>this.cooldown){e.preventDefault();this.onMap();}});
  // GREV Vibe: Space also interacts, on release, so the key can't go on to press a button in the panel that opens.
  window.addEventListener('keyup',e=>{if(e.code==='Space'&&this.active&&this.keys.has('Space')&&performance.now()>this.cooldown)this.onInteract();this.keys.delete(e.code);});
  document.addEventListener('mousemove',e=>{if(this.active&&document.pointerLockElement===canvas){this.look.x+=e.movementX;this.look.y+=e.movementY;}});
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&this.active)this.onPause();});
  document.addEventListener('pointerlockerror',()=>this.onMode('Pointer lock unavailable. Drag the view to look, or use arrow keys.'));
  window.addEventListener('blur',()=>{if(this.active)this.onPause();this.clear();});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(this.active)this.onPause();this.clear();}});
  window.addEventListener('orientationchange',()=>{if(this.active)this.onPause();this.clear();});
  const down=(e:PointerEvent,kind:'stick'|'look')=>{if(!this.active||performance.now()<this.cooldown||e.button!==0)return;if(kind==='look'&&document.pointerLockElement===canvas)return;if([...this.pointers.values()].some(p=>p.kind===kind))return;e.preventDefault();(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,kind,t:e.timeStamp,moved:0});};
  // A thumb landing in the lower-left of the scene becomes a movement stick right where it landed.
  const floatZone=(e:PointerEvent)=>e.pointerType==='touch'&&e.clientX<innerWidth*.38&&e.clientY>innerHeight*.5&&getComputedStyle(pad).display!=='none';
  const floatDown=(e:PointerEvent)=>{if(!this.active||performance.now()<this.cooldown||[...this.pointers.values()].some(p=>p.kind==='stick'))return false;e.preventDefault();canvas.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,kind:'stick',t:e.timeStamp,moved:0,float:true});const r=pad.getBoundingClientRect();pad.style.transform=`translate(${e.clientX-(r.left+r.width/2)}px,${e.clientY-(r.top+r.height/2)}px)`;pad.classList.add('floating');return true;};
  pad.addEventListener('pointerdown',e=>down(e,'stick'));canvas.addEventListener('pointerdown',e=>{if(document.pointerLockElement===canvas){if(e.button===0&&this.active&&performance.now()>this.cooldown)this.onInteract();return;}if(floatZone(e)&&floatDown(e))return;down(e,'look');});
  // iOS only sends a click after a tap on an element that listens for clicks; the tap handler below relies on it.
  canvas.addEventListener('click',()=>{});
  window.addEventListener('pointermove',e=>{const p=this.pointers.get(e.pointerId);if(!p||!this.active)return;p.moved+=Math.hypot(e.clientX-p.x,e.clientY-p.y);if(p.kind==='stick'){const v=stickVector(e.clientX-p.sx,e.clientY-p.sy);this.stick=v.out;pad.style.setProperty('--sx',`${v.knob.x*26}px`);pad.style.setProperty('--sy',`${v.knob.y*26}px`);}else{this.look.x+=e.clientX-p.x;this.look.y+=e.clientY-p.y;}p.x=e.clientX;p.y=e.clientY;});
  const up=(e:PointerEvent)=>{const p=this.pointers.get(e.pointerId);if(p?.kind==='stick'){this.stick={x:0,y:0};this.resetPad();}
   // A quick tap or click on the scene, without dragging, uses whatever is under it. Event timestamps, not
   // handler time, so a busy frame on a slow phone doesn't turn a tap into a hold.
   if(p&&(p.kind==='look'||p.float)&&e.type==='pointerup'&&p.moved<10&&e.timeStamp-p.t<500&&this.active){
    // The browser follows a tap with a click; swallow it so it can't press a button in a panel the tap just opened.
    const swallow=(c:MouseEvent)=>{c.preventDefault();c.stopPropagation();};window.addEventListener('click',swallow,{capture:true,once:true});setTimeout(()=>window.removeEventListener('click',swallow,{capture:true}),400);
    this.onTap(e.clientX,e.clientY);}
   this.pointers.delete(e.pointerId);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);pad.addEventListener('lostpointercapture',up);
 }
 resume(lock:boolean){this.clear();this.active=true;this.cooldown=performance.now()+250;if(lock&&this.canvas.requestPointerLock){try{const r=this.canvas.requestPointerLock();r?.catch(()=>this.onMode('Drag to look is ready. Pointer lock was not available.'));}catch{this.onMode('Drag to look is ready.');}}}
 stop(){this.active=false;this.clear();if(document.pointerLockElement===this.canvas)document.exitPointerLock();}
 clear(){this.keys.clear();this.pointers.clear();this.look={x:0,y:0};this.stick={x:0,y:0};this.resetPad();}
 private resetPad(){this.pad.style.setProperty('--sx','0px');this.pad.style.setProperty('--sy','0px');this.pad.style.transform='';this.pad.classList.remove('floating');}
}
