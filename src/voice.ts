// Character sound-voices (v0.11). Each neighbor "speaks" in short musical blips while their written
// line appears, so the words on screen are always the caption. Nothing is recorded or downloaded:
// a line is turned into a timed plan here (plain data, testable) and the Sound engine plays the blips.
export interface VoiceProfile {
 base:number;   // lowest comfortable pitch, in Hz
 wave:OscillatorType;
 rate:number;   // letters per second
 span:number;   // how many steps of the scale the voice wanders over (2–7)
 formant:number;// vowel colour: below 1 is rounder and darker, above 1 brighter
 soft:number;   // low-pass cutoff in Hz: lower is gentler
 gain:number;
}
// Eight distinct voices: pitch, speed, colour and wander all differ.
export const VOICES:Record<string,VoiceProfile>={
 gus:{base:110,wave:'sawtooth',rate:26,span:4,formant:.82,soft:1300,gain:1.95},  // low, warm, unhurried
 theo:{base:208,wave:'triangle',rate:34,span:7,formant:1.12,soft:3200,gain:1.15},// bright, quick, bouncy
 rosa:{base:196,wave:'sawtooth',rate:30,span:3,formant:1,soft:1700,gain:1.7},    // steady, practical
 ines:{base:147,wave:'triangle',rate:25,span:5,formant:.9,soft:2200,gain:1.8},   // soft, measured
 sam:{base:294,wave:'square',rate:35,span:5,formant:1.22,soft:2400,gain:.8},     // light, eager
 dev:{base:131,wave:'triangle',rate:28,span:6,formant:.94,soft:2600,gain:1.8},   // relaxed, sing-song
 lou:{base:117,wave:'square',rate:22,span:3,formant:.86,soft:1400,gain:1.19},    // low, slow, dry (v0.19: +1.5 dB; was 3.4 dB under Noor in Fable's measure)
 noor:{base:247,wave:'triangle',rate:33,span:6,formant:1.08,soft:2900,gain:1.25},// quick, cheerful
};
export interface Blip {t:number;freq:number;to:number;formant:number;dur:number;gain:number}
export interface Plan {times:number[];blips:Blip[];total:number}
const VOWEL:Record<string,number>={a:820,e:560,i:1900,o:480,u:360,y:1500};
// Major pentatonic steps, so any run of blips sounds like a little tune, never a wrong note.
const LADDER=[0,2,4,7,9,12,14,16];
const letter=(c:string)=>/[A-Za-zÀ-ÿ]/.test(c);
const PAUSE:Record<string,number>={',':.13,';':.17,':':.17,'.':.28,'!':.28,'?':.3,'…':.34,'—':.2,'–':.16};
// Turn a line into letter timings and blips. The same line with the same voice always sounds the same.
// Only what is inside “quotation marks” is voiced; anything outside them (narration) is shown a little
// faster and silently. A line without quotation marks is voiced throughout.
export function plan(text:string,v:VoiceProfile):Plan{
 const chars=[...text],times:number[]=[],blips:Blip[]=[],quoted=text.includes('“');let t=0,inQuote=!quoted,step=Math.floor(v.span/2),prevVowel=false;
 // What ends the sentence each letter belongs to: questions rise, statements fall, exclamations lift.
 const ending:string[]=new Array(chars.length).fill('');{let e='';for(let i=chars.length-1;i>=0;i--){if('.?!…'.includes(chars[i]))e=chars[i];ending[i]=e;}}
 const toEnd:number[]=new Array(chars.length).fill(99);{let d=99;for(let i=chars.length-1;i>=0;i--){if('.?!…'.includes(chars[i]))d=0;else d++;toEnd[i]=d;}}
 chars.forEach((c,i)=>{
  if(c==='“'){inQuote=true;}
  times.push(t);
  const low=c.toLowerCase(),vowel=low in VOWEL&&letter(c);
  if(inQuote&&vowel&&!prevVowel){
   // A small, repeatable wander up and down the scale.
   const code=low.charCodeAt(0),move=((code*31+i*17)%5)-2;step=Math.max(0,Math.min(v.span,step+move));
   let semi=LADDER[Math.min(LADDER.length-1,step)];const near=toEnd[i]<14,last=toEnd[i]<6;
   if(ending[i]==='?'&&near)semi+=last?5:2;else if(ending[i]==='.'&&last)semi-=3;else if(ending[i]==='!'&&near)semi+=2;
   const freq=v.base*2**(semi/12),up=ending[i]==='?'&&last;
   blips.push({t,freq,to:freq*(up?1.09:.95),formant:VOWEL[low]*v.formant,dur:.075+((code*7+i)%4)*.008,gain:v.gain*(ending[i]==='!'&&near?1.15:1)});
  }
  prevVowel=vowel;
  if(c==='”')inQuote=!quoted;
  t+=c===' '?.55/v.rate:letter(c)||/\d/.test(c)?(inQuote?1:.5)/v.rate:.2/v.rate;
  if(c in PAUSE&&inQuote)t+=PAUSE[c];
 });
 times.push(t);return {times,blips,total:t};
}
// Plays a plan against a clock: how many letters are showing, which blips are due, and whether the
// voice is sounding. The caller supplies the clock (seconds since the line began) and the player.
export class Speech {
 private p:Plan={times:[0],blips:[],total:0};private next=0;shown=0;length=0;done=true;speaking=false;private lastBlip=-9;
 start(text:string,v:VoiceProfile){this.p=plan(text,v);this.next=0;this.shown=0;this.length=[...text].length;this.done=this.length===0;this.speaking=false;this.lastBlip=-9;}
 // Advance to `elapsed` seconds. `play(blip, delay)` is called for blips due within the next 0.12 s; returns true when a blip begins.
 tick(elapsed:number,play:(b:Blip,delay:number)=>void){if(this.done){this.speaking=false;return false;}
  // Blips that are already well past (a long frame, a hidden tab) are dropped, never played in a bunch.
  let began=false;while(this.next<this.p.blips.length&&this.p.blips[this.next].t<=elapsed+.12){const b=this.p.blips[this.next++];if(b.t<elapsed-.1)continue;play(b,Math.max(0,b.t-elapsed));this.lastBlip=b.t;began=true;}
  let n=this.shown;while(n<this.length&&this.p.times[n]<=elapsed)n++;this.shown=n;
  this.speaking=elapsed-this.lastBlip<.22&&elapsed<this.p.total;
  if(elapsed>=this.p.total){this.shown=this.length;this.done=true;this.speaking=false;}
  return began;}
 // Skip: show the whole line now and say no more.
 finish(){this.shown=this.length;this.done=true;this.speaking=false;this.next=this.p.blips.length;}
 get total(){return this.p.total;}
}
