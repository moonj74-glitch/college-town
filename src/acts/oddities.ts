// Oddities Trail: "The Morning Chess Game." Pieces on the Beanery chess board move when nobody's
// watching. Collect clues around the quad (the board, a note, the café counter, Rosa, Theo), pin a
// hypothesis to the evidence board with two supporting clues, then name the players.
import { type Activity, type Host, esc, btn, on, bindId, result } from './host';

export const CLUES:Record<string,{title:string;text:string;where:string}>={
 board:{title:'The board',text:'The position changes between visits, but every change is one legal chess move. Someone is playing, not knocking pieces over.',where:'the chess table outside the Beanery'},
 note:{title:'Note under the sugar jar',text:'A folded scrap: “Your move. — K”',where:'under the sugar jar on the chess table'},
 receipts:{title:'The café counter',text:'Two regulars sit at the chess table every weekday: “K.” orders an oat latte at 7:40 a.m.; “P.” orders a cinnamon roll at 12:15 p.m.',where:'the Beanery counter'},
 log:{title:'Rosa’s facilities log',text:'The Beanery and its patio are locked from 9 p.m. to 7 a.m. Nobody went in overnight all month.',where:'Rosa, by the lamp post'},
 theo:{title:'Theo’s mornings',text:'Theo opens the Beanery three mornings a week: “The board changes once after we open and again around lunch. We never touch it. Chess club rules.”',where:'Theo, at the art club table'},
};
export const HYPS={
 game:{text:'Two people are playing one slow game, one move each day',support:['board','note','receipts','theo'],against:''},
 prank:{text:'A night-time prankster moves the pieces',support:[],against:'Rosa’s log says the patio is locked all night, and the changes happen in the daytime.'},
 staff:{text:'Café staff tidy the board every day',support:[],against:'Theo says staff never touch it, and tidying wouldn’t leave a note saying “your move.”'},
 pigeons:{text:'Pigeons knock the pieces around',support:[],against:'Every change is a legal chess move. Pigeons are many things, but not that.'},
} as const;
export type Hyp=keyof typeof HYPS;
export function judge(h:Hyp,evidence:string[]){const sup=HYPS[h].support as readonly string[];if(evidence.length!==2)return {ok:false,why:'Pin exactly two clues.'};
 if(h!=='game')return {ok:false,why:HYPS[h].against};const bad=evidence.filter(e=>!sup.includes(e));
 if(bad.length)return {ok:false,why:`${CLUES[bad[0]].title} doesn’t support it.`};return {ok:true,why:'The evidence fits: one move in the morning, one at lunch, a note to say whose turn it is.'};}
export const WHO=[{id:'kp',text:'Kit and Priya',ok:true},{id:'tr',text:'Theo and Rosa',ok:false},{id:'gd',text:'Gus and Dev',ok:false},{id:'si',text:'Sam and Ines',ok:false}];

let g:{hyp?:Hyp;pins:string[];wrong:number;stage:'board'|'who'|'end'}|null=null;
export const oddities:Activity={id:'oddities',render(h:Host){g??={pins:[],wrong:0,stage:'board'};const G=g;
 if(!h.state().acts.oddities.flags.includes('board'))h.flag('oddities','board'); // looking at the board is the first clue
 const F=h.state().acts.oddities.flags,has=(f:string)=>F.includes(f);
 const head=h.top('ODDITIES TRAIL')+`<h1 id="panel-title">The Morning Chess Game</h1>`;
 if(has('solved')&&G.stage!=='end'){h.panel.innerHTML=head+`<p class="intro">Kit and Priya’s game is at move ${30+h.state().acts.oddities.plays}. Kit has pinned a new note: “Your move. — K (and you’re welcome to watch).”</p><p class="fine">Solved. More oddities may turn up around campus.</p><div class="buttons">${btn('Replay the case from the start','again',true)}${h.back(false)}</div>`;
  bindId(h,'again',()=>{G.stage='board';G.pins=[];G.hyp=undefined;G.wrong=0;h.commit(s=>({...s,acts:{...s.acts,oddities:{...s.acts.oddities,flags:['board']}}}));h.redraw();});bindId(h,'resume',h.resume);return;}
 if(G.stage==='end'){const sc=Math.max(40,100-G.wrong*15);h.panel.innerHTML=head+result('Case closed: nobody was haunting the chess board',sc,['Kit, a first-year, plays the morning move before class; Priya, who builds the cardboard robot in the Make Lab, plays at lunch. They’ve never met in person.','Your evidence: legal moves only, a “your move” note, two regulars at two times, and a locked café overnight.',G.wrong?`It took ${G.wrong} wrong guess${G.wrong>1?'es':''} to get there. Every wrong hypothesis was ruled out by a clue.`:'Not a single wrong guess.'],'Odd Detective',h.state().acts.oddities.done)+`<div class="buttons">${btn('Back to the board','board',true)}${h.back(false)}</div>`;
  bindId(h,'board',()=>{g=null;h.redraw();});bindId(h,'resume',()=>{g=null;h.resume();});return;}
 const found=Object.keys(CLUES).filter(has),missing=Object.keys(CLUES).filter(k=>!has(k));
 if(G.stage==='who'){h.panel.innerHTML=head+`<h2>Who’s playing?</h2><p>The note is signed “K”. The café counter knows two regulars by initial.${has('receipts')?'':' <b>Ask at the Beanery counter first.</b>'}</p><div class="topics">${WHO.map(w=>`<button class="topic" data-who="${w.id}" ${has('receipts')?'':'disabled'}>${esc(w.text)}</button>`).join('')}</div><div class="buttons">${h.back(false)}</div>`;bindId(h,'resume',h.resume);
  on(h,'who',id=>{const w=WHO.find(x=>x.id===id)!;if(!w.ok){G.wrong++;h.note('The initials don’t match. K. in the morning, P. at lunch. Priya was mentioned in the Make Lab.',6000);h.redraw();return;}G.stage='end';h.finish('oddities',Math.max(40,100-G.wrong*15),['solved']);h.sound.success();h.redraw();});return;}
 h.panel.innerHTML=head+`<p class="intro">Every morning the chess game outside the Beanery has moved on. Nobody admits to touching it.</p>
  <div class="notebook"><h3>Notebook · ${found.length} of ${Object.keys(CLUES).length} clues</h3><ul class="clues">${found.map(k=>`<li><b>${esc(CLUES[k].title)}.</b> ${esc(CLUES[k].text)}</li>`).join('')}</ul>
  ${missing.length?`<p class="fine">Still to check: ${missing.map(k=>esc(CLUES[k].where)).join('; ')}.</p>`:''}
  ${has('board')&&!has('note')?`<div class="buttons">${btn('Look under the sugar jar','jar')}</div>`:''}</div>
  <h3>Evidence board</h3><p class="fine">Pick a hypothesis, pin two clues that support it, then test it.</p>
  <div class="topics">${(Object.keys(HYPS) as Hyp[]).map(k=>`<button class="topic${G.hyp===k?' asked':''}" aria-pressed="${G.hyp===k}" data-hyp="${k}">${esc(HYPS[k].text)}</button>`).join('')}</div>
  <div class="chips">${found.map(k=>`<button class="chip${G.pins.includes(k)?' on':''}" aria-pressed="${G.pins.includes(k)}" data-pin="${k}">📌 ${esc(CLUES[k].title)}</button>`).join('')}</div>
  <div class="buttons">${btn('Test the hypothesis','test',true,G.hyp&&G.pins.length===2&&found.length>=3?'':'disabled')}${h.back(false)}</div>${found.length<3?'<p class="fine">Collect at least three clues before testing anything.</p>':''}`;
 bindId(h,'jar',()=>{h.flag('oddities','note');h.sound.pickup();h.redraw();});
 on(h,'hyp',k=>{G.hyp=k as Hyp;h.redraw();});on(h,'pin',k=>{G.pins=G.pins.includes(k)?G.pins.filter(x=>x!==k):[...G.pins.slice(-1),k];h.redraw();});
 bindId(h,'test',()=>{const r=judge(G.hyp!,G.pins);h.note(r.why,7000);if(r.ok){h.flag('oddities','hyp');G.stage='who';}else G.wrong++;h.redraw();});bindId(h,'resume',h.resume);
}};
// The café counter clue, asked for from the Beanery's window.
export function counter(h:Host){const has=h.state().acts.oddities.flags.includes('board');
 h.panel.innerHTML=h.top('THE BEANERY')+`<h1 id="panel-title">The counter</h1>${has?`<p class="intro">The barista leans out. “The chess table? Two regulars. K. comes at 7:40 for an oat latte, P. at 12:15 for a cinnamon roll. They’ve never sat there at the same time.”</p><p class="fine">Added to your Oddities notebook.</p>`:'<p class="intro">The smell of cinnamon rolls. A sign says “Chess table regulars get a free refill.” Odd thing to advertise.</p>'}<div class="buttons">${has?btn('Open the notebook','nb',true):''}${h.back(!has)}</div>`;
 if(has)h.flag('oddities','receipts');bindId(h,'nb',()=>h.open('act','oddities'));bindId(h,'resume',h.resume);}
