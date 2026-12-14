// Music (v0.11). One original College Town theme, written here as notes, arranged differently for
// each place: plucked and warm on the afternoon quad, bells at dusk on Library Hill, an oom-pah at the
// party. Nothing is recorded or downloaded: the notes are data (testable) and are played with
// Web Audio oscillators, scheduled a little ahead of time.
import type { AreaId } from './content';

export type Inst='pluck'|'soft'|'ep'|'bell'|'pad'|'bass'|'reed'|'tick';
export interface Note {t:number;dur:number;midi:number;inst:Inst;gain:number} // t and dur in beats
export type Tune='quad'|'lab'|'home'|'commons'|'hill'|'library'|'party';
export const TUNE_OF:Record<AreaId,Tune>={quad:'quad',lab:'lab',room:'home',apartment:'home',commons:'commons',hill:'hill',library:'library',party:'party',street:'quad',depot:'lab'};

// The theme in C: an eight-bar A and an eight-bar B, four beats to the bar. "E4:1" is a note and its
// length in beats; "-:1" is a rest.
const A='E4:1 G4:1 C5:1.5 B4:.5 | A4:1 E4:1 A4:2 | F4:1 A4:1 C5:1.5 A4:.5 | G4:1.5 A4:.5 B4:2 | C5:1 G4:1 E5:1.5 D5:.5 | C5:1 A4:1 E4:2 | F4:1 A4:1 G4:1 B4:1 | C5:3 -:1';
const B='A4:1.5 C5:.5 F5:1 E5:1 | E5:1 C5:1 G4:2 | F4:1 A4:1 D5:1.5 C5:.5 | B4:2 D5:2 | A4:1 C5:1 F5:1.5 E5:.5 | G5:1 E5:1 B4:2 | D5:1 F5:1 D5:1 B4:1 | C5:3 -:1';
const CHORDS_A='C | Am | F | G | C | Am | F G | C',CHORDS_B='F | C | Dm | G | F | Em | Dm G | C';
const SEMI:Record<string,number>={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midiOf=(n:string)=>12*(Number(n.slice(-1))+1)+SEMI[n[0]];
function melody(src:string){const out:{t:number;dur:number;midi:number}[]=[];let t=0;for(const bar of src.split('|'))for(const tok of bar.trim().split(/\s+/)){const [n,d]=tok.split(':'),dur=Number(d);if(n!=='-')out.push({t,dur,midi:midiOf(n)});t+=dur;}return {notes:out,beats:t};}
// Chords per bar as [root pitch class, minor?], one or two to a bar.
function chords(src:string){return src.split('|').map(bar=>bar.trim().split(/\s+/).map(c=>({root:SEMI[c[0]],minor:c.endsWith('m')})));}
const FORM=['A','A','B','A'] as const;
export const BARS=32,BEATS=BARS*4;
interface Style {bpm:number;key:number;lead:Inst;leadGain:number;octave:number;staccato?:number;sparse?:boolean;comp:'arp'|'stabs'|'pad'|'bossa'|'oompah';compGain:number;bass:number}
export const STYLES:Record<Tune,Style>={
 quad:{bpm:84,key:5,lead:'pluck',leadGain:.5,octave:0,comp:'arp',compGain:.15,bass:.3},
 lab:{bpm:100,key:7,lead:'pluck',leadGain:.54,octave:0,staccato:.5,comp:'stabs',compGain:.105,bass:.3},
 home:{bpm:70,key:3,lead:'ep',leadGain:.34,octave:0,comp:'pad',compGain:.06,bass:.17},
 commons:{bpm:92,key:-3,lead:'pluck',leadGain:.5,octave:12,comp:'bossa',compGain:.11,bass:.3},
 hill:{bpm:66,key:2,lead:'bell',leadGain:.27,octave:12,comp:'pad',compGain:.072,bass:.14},
 library:{bpm:58,key:1,lead:'ep',leadGain:.22,octave:0,sparse:true,comp:'pad',compGain:.055,bass:0},
 party:{bpm:120,key:7,lead:'reed',leadGain:.2,octave:0,comp:'oompah',compGain:.1,bass:.3},
};
// The whole 32-bar tune (A A B A) for one place, as notes in beat order.
export function arrange(tune:Tune):{bpm:number;beats:number;notes:Note[]}{
 const s=STYLES[tune],mel={A:melody(A),B:melody(B)},ch={A:chords(CHORDS_A),B:chords(CHORDS_B)},notes:Note[]=[];
 FORM.forEach((sec,si)=>{const t0=si*32;
  // The tune. The quiet library plays every other bar and leaves the rest to the room.
  for(const n of mel[sec].notes){const bar=Math.floor(n.t/4);if(s.sparse&&bar%2===1)continue;notes.push({t:t0+n.t,dur:n.dur*(s.staccato??1),midi:n.midi+s.key+s.octave,inst:s.lead,gain:s.leadGain*(si===2?.92:1)});}
  ch[sec].forEach((bar,bi)=>bar.forEach((c,ci)=>{const len=4/bar.length,t=t0+bi*4+ci*len,root=48+c.root+s.key,third=root+(c.minor?3:4),fifth=root+7;
   // Bass.
   if(s.bass){if(s.comp==='bossa'){notes.push({t,dur:1.4,midi:root-12,inst:'bass',gain:s.bass});if(len>=4){notes.push({t:t+1.5,dur:.5,midi:fifth-12,inst:'bass',gain:s.bass*.8},{t:t+2,dur:1.4,midi:root-12,inst:'bass',gain:s.bass*.9},{t:t+3.5,dur:.5,midi:fifth-12,inst:'bass',gain:s.bass*.8});}}
    else if(s.comp==='pad')notes.push({t,dur:len,midi:root-12,inst:'bass',gain:s.bass});
    else{notes.push({t,dur:.9,midi:root-12,inst:'bass',gain:s.bass});if(len>=4)notes.push({t:t+2,dur:.9,midi:fifth-12,inst:'bass',gain:s.bass*.85});}}
   // Accompaniment.
   if(s.comp==='arp')for(let k=0;k<len*2;k++)notes.push({t:t+k*.5,dur:.5,midi:[root,fifth,third+12,fifth][k%4]+12,inst:'soft',gain:s.compGain*(k%2?.8:1)});
   if(s.comp==='stabs')for(let k=0;k<len;k++)for(const m of [third,fifth,root+12])notes.push({t:t+k+.5,dur:.2,midi:m+12,inst:'soft',gain:s.compGain});
   if(s.comp==='pad')for(const m of [root,third,fifth,root+(c.minor?10:11)])notes.push({t,dur:len,midi:m+12,inst:'pad',gain:s.compGain});
   if(s.comp==='bossa')for(const k of len>=4?[1,2.5]:[1])for(const m of [third,fifth,root+12])notes.push({t:t+k,dur:.3,midi:m+12,inst:'soft',gain:s.compGain});
   if(s.comp==='oompah')for(let k=1;k<len;k+=2){for(const m of [third,fifth,root+12])notes.push({t:t+k,dur:.25,midi:m+12,inst:'soft',gain:s.compGain});notes.push({t:t+k-.5,dur:.1,midi:84,inst:'tick',gain:.03},{t:t+k+.5,dur:.1,midi:84,inst:'tick',gain:.03});}
  }));
 });
 notes.sort((a,b)=>a.t-b.t);return {bpm:s.bpm,beats:BEATS,notes};
}
const hz=(midi:number)=>440*2**((midi-69)/12);

// Plays one note on any audio context (the game's, or an offline one in tests).
export function playNote(ctx:BaseAudioContext,out:AudioNode,n:{midi:number;inst:Inst;gain:number},when:number,seconds:number,noise?:AudioBuffer){
 const f=hz(n.midi),g=ctx.createGain(),osc=(type:OscillatorType,freq:number,level:number,to:AudioNode,detune=0)=>{const o=ctx.createOscillator(),og=ctx.createGain();o.type=type;o.frequency.value=freq;o.detune.value=detune;og.gain.value=level;o.connect(og).connect(to);o.start(when);return o;};
 const stops:AudioScheduledSourceNode[]=[];let end=when+seconds;g.connect(out);g.gain.setValueAtTime(0,when);
 if(n.inst==='pluck'||n.inst==='soft'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=n.inst==='soft'?1500:2600;lp.connect(g);stops.push(osc('triangle',f,1,lp),osc('sine',f*2,.28,lp));
  end=when+Math.min(1.3,seconds+.45);g.gain.linearRampToValueAtTime(n.gain,when+.006);g.gain.exponentialRampToValueAtTime(.0001,end);}
 else if(n.inst==='ep'){stops.push(osc('sine',f,1,g),osc('sine',f*2,.16,g),osc('sine',f,.3,g,7));end=when+Math.min(2.4,seconds+1.1);g.gain.linearRampToValueAtTime(n.gain,when+.012);g.gain.exponentialRampToValueAtTime(.0001,end);}
 else if(n.inst==='bell'){stops.push(osc('sine',f,1,g),osc('sine',f*3.01,.16,g),osc('sine',f*4.2,.05,g));end=when+Math.min(3.2,seconds+1.9);g.gain.linearRampToValueAtTime(n.gain,when+.004);g.gain.exponentialRampToValueAtTime(.0001,end);}
 else if(n.inst==='pad'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(g);stops.push(osc('triangle',f,.6,lp,-6),osc('triangle',f,.6,lp,6));
  const a=Math.min(.7,seconds*.4);end=when+seconds+.7;g.gain.linearRampToValueAtTime(n.gain,when+a);g.gain.setValueAtTime(n.gain,when+seconds);g.gain.linearRampToValueAtTime(0,end);}
 else if(n.inst==='bass'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;lp.connect(g);stops.push(osc('triangle',f,1,lp));end=when+Math.min(1.6,seconds+.3);g.gain.linearRampToValueAtTime(n.gain,when+.012);g.gain.exponentialRampToValueAtTime(.0001,end);}
 else if(n.inst==='reed'){const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1250;bp.Q.value=.9;bp.connect(g);const o=osc('square',f,1,bp);stops.push(o);
  const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=5.5;lg.gain.value=7;lfo.connect(lg).connect(o.detune);lfo.start(when);stops.push(lfo);
  end=when+seconds*.92+.08;g.gain.linearRampToValueAtTime(n.gain,when+.03);g.gain.setValueAtTime(n.gain,when+seconds*.92);g.gain.linearRampToValueAtTime(0,end);}
 else if(n.inst==='tick'&&noise){const src=ctx.createBufferSource(),hp=ctx.createBiquadFilter();src.buffer=noise;hp.type='highpass';hp.frequency.value=6000;src.connect(hp).connect(g);src.start(when,.3);stops.push(src);end=when+.04;g.gain.linearRampToValueAtTime(n.gain,when+.002);g.gain.exponentialRampToValueAtTime(.0001,end);}
 for(const s of stops)s.stop(end+.03);
}

// Keeps the current place's tune playing: schedules notes about a third of a second ahead, loops,
// and cross-fades when you go somewhere else.
export class Music {
 private ctx?:BaseAudioContext;private out?:AudioNode;private noise?:AudioBuffer;private bus?:GainNode;private echo:AudioNode[]=[];private notes:Note[]=[];private beat=1;private loop=1;private start=0;private idx=0;
 tune:Tune|''='';scheduled=0;
 attach(ctx:BaseAudioContext,out:AudioNode,noise?:AudioBuffer){this.ctx=ctx;this.out=out;this.noise=noise;}
 setTune(tune:Tune){if(!this.ctx||!this.out||tune===this.tune)return;const ctx=this.ctx,now=ctx.currentTime;
  if(this.bus){const old=this.bus;old.gain.cancelScheduledValues(now);old.gain.setValueAtTime(old.gain.value,now);old.gain.linearRampToValueAtTime(0,now+.6);const chain=this.echo;setTimeout(()=>{old.disconnect();for(const n of chain)n.disconnect();},2500);}
  const a=arrange(tune);this.tune=tune;this.notes=a.notes;this.beat=60/a.bpm;this.loop=a.beats*this.beat;this.idx=0;this.start=now+.75;
  this.bus=ctx.createGain();this.bus.gain.setValueAtTime(0,now);this.bus.gain.linearRampToValueAtTime(1,now+2);
  // A touch of echo for room.
  const d=ctx.createDelay(1),fb=ctx.createGain(),lp=ctx.createBiquadFilter(),wet=ctx.createGain();d.delayTime.value=this.beat*.75;fb.gain.value=.26;lp.type='lowpass';lp.frequency.value=1800;wet.gain.value=.2;
  this.bus.connect(this.out);this.bus.connect(d);d.connect(lp).connect(fb).connect(d);lp.connect(wet).connect(this.out);
  // Kept with the bus so the old echo loop is taken apart too when the place changes (it would otherwise stay connected).
  this.echo=[d,lp,fb,wet];}
 tick(){const ctx=this.ctx;if(!ctx||!this.bus||!this.notes.length)return;const now=ctx.currentTime;
  // After a pause (a hidden tab), pick the tune up where the clock says it should be, not from a backlog.
  if(this.idx<this.notes.length&&now-(this.start+this.notes[this.idx].t*this.beat)>.3){const pos=((now-this.start)%this.loop+this.loop)%this.loop;this.start=now-pos;this.idx=this.notes.findIndex(n=>n.t*this.beat>=pos+.02);if(this.idx<0){this.idx=0;this.start+=this.loop;}}
  for(let guard=0;guard<64;guard++){if(this.idx>=this.notes.length){this.idx=0;this.start+=this.loop;}const n=this.notes[this.idx],when=this.start+n.t*this.beat;if(when>now+.35)break;playNote(ctx,this.bus,n,Math.max(when,now),n.dur*this.beat,this.noise);this.scheduled++;this.idx++;}
 }
}
