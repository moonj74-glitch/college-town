// Gus's Paper Bridge (v0.10). One sheet of paper across two book stacks; choose its shape, move the
// stacks, add washers and watch it sag or fold. A small authored model, labeled as one: the numbers
// are made up, and the panel only explains what the model itself shows.
import type { Host } from './host';
import { esc, btn, bindId, on } from './host';
import { finishHand, flagHand, grantKeep } from '../state';

export const SHAPES=[{id:'flat',name:'Flat sheet',stiff:1,how:'Laid straight across.'},{id:'folded',name:'Folded',stiff:8,how:'Folded back and forth like a fan, so the strip is deeper.'},{id:'braced',name:'Folded + braced',stiff:20,how:'Folded, with paper triangles tucked underneath.'}] as const;
export const SPANS=[10,12,14,16,18,20];// centimeters between the book stacks
export const LIMIT=3;// centimeters of sag at which the paper buckles onto the table
export const MAX_WASHERS=14;
// Sag grows with the load and very quickly with the gap (cubed); deeper shapes resist it.
export const sag=(shape:number,span:number,washers:number)=>washers*1.2*(span/12)**3/SHAPES[shape].stiff;
export const holds=(shape:number,span:number,washers:number)=>sag(shape,span,washers)<=LIMIT;
export const BRIEFS=[
 {flag:'brief1',title:'The textbook stack',need:4,span:12,text:'Hold 4 washers across a gap of at least 12 cm.'},
 {flag:'brief2',title:'Desk to desk',need:6,span:16,text:'Hold 6 washers across a gap of at least 16 cm.'},
 {flag:'brief3',title:'The long way round',need:10,span:20,text:'Hold 10 washers across the full 20 cm gap.'},
] as const;
export const briefMet=(b:number,shape:number,span:number,washers:number)=>span>=BRIEFS[b].span&&washers>=BRIEFS[b].need&&holds(shape,span,washers);
export const bridgeScore=(flags:readonly string[])=>Math.round(100*BRIEFS.filter(b=>flags.includes(b.flag)).length/BRIEFS.length);

interface Round {mode:number;shape:number;span:number;washers:number;broke:boolean;line:string;logged:boolean}
export function resetBridge(){g={mode:-1,shape:0,span:12,washers:0,broke:false,line:'',logged:false};}
let g:Round={mode:-1,shape:0,span:12,washers:0,broke:false,line:'',logged:false};
// The experiment in progress, for the table in the Make Lab (null on the briefs menu).
export const bridgeLive=()=>g.mode<0?null:{shape:g.shape,span:g.span,washers:g.washers,broke:g.broke};
const reset=(keep=true)=>{g={...g,washers:0,broke:false,logged:false,line:keep?'Fresh sheet, same paper. Try again.':''};};

// Side view: two book stacks, the paper between them sagging, washers in the middle.
function picture(){const W=520,H=230,table=180,pxcm=18,mid=W/2,half=g.span*pxcm/2,depth=Math.min(LIMIT*1.25,sag(g.shape,g.span,g.washers))*12,top=table-70;
 const books=[mid-half-70,mid+half].map((x,i)=>`<rect x="${x}" y="${top}" width="70" height="70" rx="4" fill="${i?'#b8473a':'#3f5b8f'}"/><rect x="${x}" y="${top+22}" width="70" height="4" fill="#00000022"/><rect x="${x}" y="${top+46}" width="70" height="4" fill="#00000022"/>`).join('');
 const L=mid-half-6,R=mid+half+6;let paper='';
 if(g.broke){paper=`<path d="M${L} ${top} L${mid} ${table-4} L${R} ${top}" fill="none" stroke="#e9e1cf" stroke-width="5" stroke-linejoin="round"/><text x="${mid}" y="${top-24}" text-anchor="middle" font-size="18" fill="#b8473a" font-weight="bold">It folded!</text>`;}
 else{const zig=g.shape>0?Array.from({length:Math.round((R-L)/14)},(_,i)=>{const x=L+i*14,t=(x-L)/(R-L),y=top+Math.sin(Math.PI*t)*depth;return `${x},${y} ${x+7},${y+9}`;}).join(' '):'';
  paper=`<path d="M${L} ${top} Q${mid} ${top+depth*2} ${R} ${top}" fill="none" stroke="#fbf7ee" stroke-width="${g.shape?3:5}"/>${g.shape?`<polyline points="${zig}" fill="none" stroke="#d9cfb8" stroke-width="2"/>`:''}${g.shape===2?Array.from({length:4},(_,i)=>{const x=L+(i+.5)*(R-L)/4,t=(x-L)/(R-L),y=top+9+Math.sin(Math.PI*t)*depth;return `<path d="M${x-14} ${y} L${x} ${y+16} L${x+14} ${y}" fill="none" stroke="#c9bfa6" stroke-width="2"/>`;}).join(''):''}`;}
 const stackY=g.broke?table-6:top+depth-4,washers=Array.from({length:g.washers},(_,i)=>`<ellipse cx="${mid+(g.broke?(i%3-1)*16:0)}" cy="${stackY-i*(g.broke?0:5)}" rx="15" ry="5" fill="#9aa3a0" stroke="#5f6b67"/>`).join('');
 return `<svg class="bridge-view" viewBox="0 0 ${W} ${H}" role="img" aria-label="Side view: ${esc(SHAPES[g.shape].name)} paper across a ${g.span} centimeter gap with ${g.washers} washers. ${g.broke?'The paper has folded.':`It sags about ${sag(g.shape,g.span,g.washers).toFixed(1)} centimeters.`}"><rect width="${W}" height="${H}" fill="#f3ead3"/><rect x="0" y="${table}" width="${W}" height="${H-table}" fill="#b07f57"/>${books}${paper}${washers}</svg>`;}

export const bridge={id:'bridge' as const,render(h:Host){const s=h.state(),p=s.hands.bridge,briefs=BRIEFS.map(b=>p.flags.includes(b.flag));
 if(g.mode<0){h.panel.innerHTML=h.top('THE MAKE LAB')+`<h1 id="panel-title">Gus’s Paper Bridge</h1><p class="intro">One sheet of printer paper, two stacks of books and a cup of washers. “Same paper every time,” says Gus. “Only the shape changes. Don’t believe me; try it.”</p>
  <div class="topics">${btn('Free practice: just play with it','mode-free',true)}${BRIEFS.map((b,i)=>`<button data-brief="${i}" class="topic${briefs[i]?' asked':''}">${briefs[i]?'✓ ':''}${esc(b.title)}<small>${esc(b.text)}</small></button>`).join('')}</div>
  <p class="fine">${p.flags.includes('tested')?`Briefs done: ${briefs.filter(Boolean).length} of 3.${p.done?' Gus has stopped pretending not to be impressed.':''}`:'Try free practice first if you like. Every brief can be retried as often as you want.'}</p><div class="buttons">${h.back(false)}</div>`;
  bindId(h,'mode-free',()=>{g={mode:3,shape:0,span:12,washers:0,broke:false,logged:false,line:'Free practice. Change anything, any time.'};h.redraw();});
  on(h,'brief',v=>{g={mode:Number(v),shape:0,span:BRIEFS[Number(v)].span,washers:0,broke:false,logged:false,line:BRIEFS[Number(v)].text};h.redraw();});bindId(h,'resume',h.resume);return;}
 const brief=g.mode<3?BRIEFS[g.mode]:null,sg=sag(g.shape,g.span,g.washers),met=brief&&!g.broke&&briefMet(g.mode,g.shape,g.span,g.washers);
 h.panel.innerHTML=`<div class="dock-body">`+h.top('THE MAKE LAB')+`<h1 id="panel-title">${brief?esc(brief.title):'Free practice'}</h1>${brief?`<p class="subtitle">${esc(brief.text)}</p>`:''}${picture()}
 <div class="bridge-controls"><div><b>Shape</b><div class="chips" role="group" aria-label="Paper shape">${SHAPES.map((x,i)=>`<button data-shape="${i}" aria-pressed="${g.shape===i}" class="${g.shape===i?'primary':''}" ${g.broke?'disabled':''}>${esc(x.name)}</button>`).join('')}</div><small>${esc(SHAPES[g.shape].how)}</small></div>
 <div><b>Gap between the books: ${g.span} cm</b><div class="chips">${btn('◀ Closer','closer',false,g.broke||g.span<=SPANS[0]?'disabled':'')}${btn('Farther ▶','farther',false,g.broke||g.span>=SPANS[SPANS.length-1]?'disabled':'')}</div></div>
 <div><b>Washers: ${g.washers}</b><div class="chips">${btn('Add a washer','add',true,g.broke||g.washers>=MAX_WASHERS?'disabled':'')}${btn('Take one off','remove',false,g.broke||!g.washers?'disabled':'')}${btn(g.broke?'New sheet':'Start over','reset')}</div></div></div>
 <div class="meter ${g.broke||sg>LIMIT*.8?'bad':sg>LIMIT*.5?'warn':'ok'}" role="img" aria-label="Sag ${g.broke?'past the limit':sg.toFixed(1)+' of '+LIMIT+' centimeters'}"><span>Sag</span><i style="width:${Math.min(100,sg/LIMIT*100)}%"></i><b>${g.broke?'folded':sg.toFixed(1)+' cm'}</b></div>
 <p id="bridge-line" class="clue" role="status">${esc(g.line)}</p>
 <p class="fine">Simplified model: the numbers are made up for the game. In it, a folded strip is deeper, and deeper strips bend less; triangles underneath help more; and a wider gap bends a lot more than a narrow one.</p>
 <div class="buttons">${!brief&&g.washers&&!g.broke&&!g.logged?btn('Record this result','record'):''}${btn('Choose another brief','menu')}${h.back(false)}</div></div>`;
 // A finished experiment: the paper folded, a brief was met, or a free-practice result was recorded.
 const finished=(how:string)=>{if(g.logged)return;g.logged=true;const st=h.state(),first=!st.keeps.includes('paper-bridge');h.commit(x=>flagHand(x,'bridge','tested'));
  if(first){h.commit(x=>grantKeep(x,'paper-bridge'));h.sound.success();h.note('Gus hands you a folded paper bridge model, signed “Tested.” It’s waiting in Room 2B with your collection.',7000);}
  if(how==='brief'&&brief){const before=h.state().hands.bridge;const flags=[...new Set([...before.flags,brief.flag])];const was=before.done;h.commit(x=>finishHand(x,'bridge',bridgeScore(flags),[brief.flag]));if(!was&&h.state().hands.bridge.done)h.note('Two briefs done! Gus says that counts as engineering. All three is bragging rights.',6500);}};
 // After any change (a washer, the shape, the gap), see whether it still holds, meets the brief, or folds.
 const check=(what:string)=>{if(!holds(g.shape,g.span,g.washers)){g.broke=true;h.sound.pickup();g.line=what==='add'?`The ${SHAPES[g.shape].name.toLowerCase()} held ${g.washers-1} washer${g.washers===2?'':'s'}, then folded on number ${g.washers}. Gus: “Excellent. Now we know something.”`:`With ${g.washers} washer${g.washers===1?'':'s'} on it, the ${SHAPES[g.shape].name.toLowerCase()} across ${g.span} cm couldn’t take it and folded. Gus: “Ha! Same paper, different answer.”`;finished('broke');}
  else if(brief&&briefMet(g.mode,g.shape,g.span,g.washers)){if(!g.logged){h.sound.success();g.line=`It holds ${g.washers} washers across ${g.span} cm. Brief done! Gus: “Write that down. Well, I’ll write it down.”`;finished('brief');}else g.line=`It still holds ${g.washers} washers across ${g.span} cm. The brief is done.`;}
  else if(brief&&g.washers>=brief.need&&g.span<brief.span){g.line=`It holds! But this brief needs a gap of at least ${brief.span} cm, and this one is ${g.span} cm.`;}
  else{const now=sag(g.shape,g.span,g.washers);g.line=!g.washers?`${SHAPES[g.shape].how} Gap: ${g.span} cm.`:now>LIMIT*.8?'It’s bending a lot now…':now>LIMIT*.5?'You can see it sag.':'Barely moving.';}h.redraw();};
 on(h,'shape',v=>{g.shape=Number(v);check('shape');});
 bindId(h,'closer',()=>{g.span=Math.max(SPANS[0],g.span-2);check('span');});bindId(h,'farther',()=>{g.span=Math.min(SPANS[SPANS.length-1],g.span+2);check('span');});
 bindId(h,'add',()=>{g.washers++;check('add');});
 bindId(h,'remove',()=>{g.washers=Math.max(0,g.washers-1);g.line='One washer off.';h.redraw();});
 bindId(h,'reset',()=>{reset();h.redraw();});bindId(h,'record',()=>{finished('record');g.line=`Recorded: the ${SHAPES[g.shape].name.toLowerCase()} held ${g.washers} washer${g.washers===1?'':'s'} across ${g.span} cm with ${sg.toFixed(1)} cm of sag.`;h.redraw();});
 bindId(h,'menu',()=>{g.mode=-1;h.redraw();});bindId(h,'resume',h.resume);void met;
}};
