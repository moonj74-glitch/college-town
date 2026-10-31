export class Input {
 keys=new Set<string>();active=false;stick={x:0,y:0};look={x:0,y:0};private pointers=new Map<number,{x:number;y:number;kind:'stick'|'look';sx:number;sy:number}>();private cooldown=0;
 onPause=()=>{};onInteract=()=>{};onJournal=()=>{};onSnap=(_d:number)=>{};onMode=(_s:string)=>{};
 constructor(private canvas:HTMLCanvasElement,private pad:HTMLElement){
  window.addEventListener('keydown',e=>{if(!this.active)return;if(e.code==='Escape'){e.preventDefault();this.onPause();return;}if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyR','KeyE','Space'].includes(e.code)){e.preventDefault();this.keys.add(e.code);}if(e.code==='KeyE'&&!e.repeat&&performance.now()>this.cooldown)this.onInteract();if((e.code==='KeyQ'||e.code==='KeyR')&&!e.repeat)this.onSnap(e.code==='KeyQ'?-1:1);if(e.code==='KeyJ'&&!e.repeat&&performance.now()>this.cooldown){e.preventDefault();this.onJournal();}});
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  document.addEventListener('mousemove',e=>{if(this.active&&document.pointerLockElement===canvas){this.look.x+=e.movementX;this.look.y+=e.movementY;}});
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&this.active)this.onPause();});
  document.addEventListener('pointerlockerror',()=>this.onMode('Pointer lock unavailable. Drag the view to look, or use arrow keys.'));
  window.addEventListener('blur',()=>{if(this.active)this.onPause();this.clear();});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(this.active)this.onPause();this.clear();}});
  window.addEventListener('orientationchange',()=>{if(this.active)this.onPause();this.clear();});
  const down=(e:PointerEvent,kind:'stick'|'look')=>{if(!this.active||performance.now()<this.cooldown||e.button!==0)return;if(kind==='look'&&document.pointerLockElement===canvas)return;if([...this.pointers.values()].some(p=>p.kind===kind))return;e.preventDefault();(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,kind});};
  pad.addEventListener('pointerdown',e=>down(e,'stick'));canvas.addEventListener('pointerdown',e=>down(e,'look'));
  window.addEventListener('pointermove',e=>{const p=this.pointers.get(e.pointerId);if(!p||!this.active)return;if(p.kind==='stick'){this.stick.x=Math.max(-1,Math.min(1,(e.clientX-p.sx)/44));this.stick.y=Math.max(-1,Math.min(1,(e.clientY-p.sy)/44));pad.style.setProperty('--sx',`${this.stick.x*26}px`);pad.style.setProperty('--sy',`${this.stick.y*26}px`);}else{this.look.x+=e.clientX-p.x;this.look.y+=e.clientY-p.y;}p.x=e.clientX;p.y=e.clientY;});
  const up=(e:PointerEvent)=>{if(this.pointers.get(e.pointerId)?.kind==='stick'){this.stick={x:0,y:0};pad.style.setProperty('--sx','0px');pad.style.setProperty('--sy','0px');}this.pointers.delete(e.pointerId);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);pad.addEventListener('lostpointercapture',up);
 }
 resume(lock:boolean){this.clear();this.active=true;this.cooldown=performance.now()+250;if(lock&&this.canvas.requestPointerLock){try{const r=this.canvas.requestPointerLock();r?.catch(()=>this.onMode('Drag to look is ready. Pointer lock was not available.'));}catch{this.onMode('Drag to look is ready.');}}}
 stop(){this.active=false;this.clear();if(document.pointerLockElement===this.canvas)document.exitPointerLock();}
 clear(){this.keys.clear();this.pointers.clear();this.look={x:0,y:0};this.stick={x:0,y:0};this.pad.style.setProperty('--sx','0px');this.pad.style.setProperty('--sy','0px');}
}
