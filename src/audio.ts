// Procedural sound: no audio files. Everything is synthesized and quiet by default.
// v0.11 adds music (music.ts) and the neighbors' sound-voices (voice.ts), each with its own level.
import { Music, TUNE_OF, type Tune } from './music';
import type { Blip } from './voice';
import type { AreaId } from './content';
export class Sound {
 private ctx?:AudioContext;private master?:GainNode;private ambience?:GainNode;private noise?:AudioBuffer;private wind?:AudioBufferSourceNode;private area='';private birdClock=4;private stepClock=0;
 volume=.6;voiceLevel=.8;musicLevel=.7;music=new Music();stats={blips:0,quacks:0};
 private voiceBus?:GainNode;private musicBus?:GainNode;
 start(){if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return;}
  const C=window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!C)return;
  try{this.ctx=new C();}catch{return;}
  // iPhone/iPad (Safari 17+): Web Audio follows the ringer's silent switch unless the page asks for media playback,
  // so players could think the game has no sound. Only when the game's volume is up; ignored where unsupported.
  this.askForPlayback();
  // A gentle limiter last in line, so music, a voice and footsteps together can never clip.
  const limit=this.ctx.createDynamicsCompressor();limit.threshold.value=-8;limit.knee.value=6;limit.ratio.value=12;limit.attack.value=.003;limit.release.value=.2;limit.connect(this.ctx.destination);
  this.master=this.ctx.createGain();this.master.gain.value=this.volume*this.volume;this.master.connect(limit);
  this.ambience=this.ctx.createGain();this.ambience.gain.value=0;this.ambience.connect(this.master);
  this.voiceBus=this.ctx.createGain();this.voiceBus.gain.value=this.voiceLevel;this.voiceBus.connect(this.master);
  this.musicBus=this.ctx.createGain();this.musicBus.gain.value=this.musicLevel*MUSIC_TRIM;this.musicBus.connect(this.master);
  const n=this.ctx.sampleRate*2;this.noise=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const d=this.noise.getChannelData(0);let last=0;for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5;}
  this.music.attach(this.ctx,this.musicBus,this.noise);
 }
 private askForPlayback(){try{const session=(navigator as unknown as {audioSession?:{type:string}}).audioSession;if(session&&this.volume>0&&session.type!=='playback')session.type='playback';}catch{}}
 setVolume(v:number){this.volume=v;if(this.ctx)this.askForPlayback();if(this.master&&this.ctx)this.master.gain.setTargetAtTime(v*v,this.ctx.currentTime,.05);}
 setVoice(v:number){this.voiceLevel=v;if(this.voiceBus&&this.ctx)this.voiceBus.gain.setTargetAtTime(v,this.ctx.currentTime,.05);}
 setMusic(v:number){this.musicLevel=v;this.duck(this.ducked,true);}
 // The music steps back while someone is speaking.
 private ducked=false;
 duck(on:boolean,force=false){if(on===this.ducked&&!force)return;this.ducked=on;if(this.musicBus&&this.ctx)this.musicBus.gain.setTargetAtTime(this.musicLevel*MUSIC_TRIM*(on?.45:1),this.ctx.currentTime,on?.12:.5);}
 suspend(){this.ctx?.suspend().catch(()=>{});}
 // Carry on after the page was hidden, but only if sound had already been started by a tap or key.
 wake(){if(this.ctx&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{});}
 get running(){return this.ctx?.state==='running';}
 // One syllable of a neighbor's sound-voice.
 blip(b:Blip,wave:OscillatorType,soft:number,delay=0){if(!this.ctx||!this.voiceBus||this.volume<=0||this.voiceLevel<=0)return;this.stats.blips++;voiceBlip(this.ctx,this.voiceBus,b,wave,soft,this.ctx.currentTime+delay);}
 quack(){this.stats.quacks++;for(const d of [0,.13]){this.tone(430,.1,{type:'square',to:300,gain:.035,delay:d});this.thump(1100,.08,.12,d);}}
 setArea(area:string){if(!this.ctx||!this.ambience||!this.noise||area===this.area)return;this.area=area;this.music.setTune(TUNE_OF[area as AreaId]??('quad' as Tune));
  this.wind?.stop();const src=this.ctx.createBufferSource();src.buffer=this.noise;src.loop=true;const f=this.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value={quad:520,hill:320}[area]??220;const g=this.ctx.createGain();g.gain.value={quad:.5,hill:.32,library:.12}[area]??.22;src.connect(f).connect(g).connect(this.ambience);src.start();this.wind=src;
  this.ambience.gain.setTargetAtTime(.35,this.ctx.currentTime,.8);}
 tone(freq:number,dur:number,o:{type?:OscillatorType;to?:number;gain?:number;delay?:number}={}){
  if(!this.ctx||!this.master||this.volume<=0)return;const t=this.ctx.currentTime+(o.delay??0),osc=this.ctx.createOscillator(),g=this.ctx.createGain();
  osc.type=o.type??'sine';osc.frequency.setValueAtTime(freq,t);if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.gain??.2,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);osc.connect(g).connect(this.master);osc.start(t);osc.stop(t+dur+.02);
 }
 thump(freq:number,dur:number,gain:number,delay=0){
  if(!this.ctx||!this.master||!this.noise||this.volume<=0)return;const t=this.ctx.currentTime+delay,src=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
  src.buffer=this.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.2;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f).connect(g).connect(this.master);src.start(t,Math.random()*1.5);src.stop(t+dur+.02);
 }
 step(surface:'stone'|'wood',moving:number,dt:number){if(!moving){this.stepClock=.2;return;}this.stepClock-=dt*moving;if(this.stepClock<=0){this.stepClock=.46;surface==='wood'?this.thump(380+Math.random()*80,.09,.55):this.thump(900+Math.random()*300,.06,.45);}}
 tick(dt:number){if(!this.ctx||this.volume<=0)return;if(this.musicLevel>0)this.music.tick();if(this.area==='hill'){this.birdClock-=dt;if(this.birdClock<=0){this.birdClock=.5+Math.random()*1.4;const f=4200+Math.random()*500;for(let i=0;i<3;i++)this.tone(f,.035,{gain:.018,type:'triangle',delay:i*.07});}return;}
  if(this.area!=='quad')return;this.birdClock-=dt;if(this.birdClock<=0){this.birdClock=3+Math.random()*7;const base=2400+Math.random()*1600,n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)this.tone(base,.09,{to:base*(1.3+Math.random()*.4),gain:.035,delay:i*.13});}}
 ui(){this.tone(660,.08,{gain:.06,type:'triangle'});}
 open(){this.tone(520,.12,{gain:.06,type:'triangle',to:700});}
 pickup(){this.tone(784,.18,{gain:.12,type:'triangle'});this.tone(1175,.3,{gain:.1,type:'triangle',delay:.09});}
 squeak(){this.tone(900,.12,{type:'square',to:1400,gain:.05});this.tone(1300,.14,{type:'square',to:800,gain:.05,delay:.12});}
 door(){this.thump(160,.25,.9);this.tone(110,.2,{gain:.08});}
 success(){[523,659,784,1047].forEach((f,i)=>this.tone(f,.35,{gain:.08,type:'triangle',delay:i*.1}));}
 pop(){this.thump(140,.35,.35);this.tone(90,.3,{gain:.04,delay:.02});}
 bubble(){this.tone(300+Math.random()*200,.08,{to:700,gain:.04});}
}
// Music sits under everything else.
export const MUSIC_TRIM=.7;
// A voice blip on any audio context (the game's, or an offline one in tests): a short pitched note
// with a slight glide, coloured by a vowel-like resonance and softened by a low-pass.
export function voiceBlip(ctx:BaseAudioContext,out:AudioNode,b:Blip,wave:OscillatorType,soft:number,when:number){
 const o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),bp=ctx.createBiquadFilter(),dry=ctx.createGain(),wet=ctx.createGain(),g=ctx.createGain();
 o.type=wave;o.frequency.setValueAtTime(b.freq,when);o.frequency.exponentialRampToValueAtTime(b.to,when+b.dur);
 lp.type='lowpass';lp.frequency.value=soft;bp.type='bandpass';bp.frequency.value=b.formant;bp.Q.value=2.2;dry.gain.value=.55;wet.gain.value=1.1;
 o.connect(lp);lp.connect(dry).connect(g);lp.connect(bp).connect(wet).connect(g);g.connect(out);
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.2*b.gain,when+.008);g.gain.setValueAtTime(.2*b.gain,when+b.dur*.55);g.gain.exponentialRampToValueAtTime(.0001,when+b.dur+.03);
 o.start(when);o.stop(when+b.dur+.06);
}
