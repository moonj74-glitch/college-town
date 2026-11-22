// Dev's Beanery Round (v0.10): take a tray of three ready orders from Dev at the Beanery window and hand
// each one to the right neighbor. The cards describe the person, not their name. No timer, no penalty:
// a wrong hand-over gets a friendly "not mine" and the order stays on your tray.
import type { Host } from './host';
import { esc, btn, bindId, rng, shuffle } from './host';
import { CAFE_PEOPLE, ORDERS } from '../content';
import { startRound, endRound, finishHand, grantKeep } from '../state';

// One order for each of Theo, Rosa and Gus, in a varied order; the seed changes every round.
export function pickOrders(seed:number){const r=rng((Math.imul(seed+1,2654435761)>>>0)%2147483646+1);r();return shuffle(CAFE_PEOPLE.map(p=>{const opts=ORDERS.filter(o=>o.to===p);return opts[Math.floor(r()*opts.length)].id;}),r);}
export const PLACES=['The art club table is on the east side of the quad, by the notice board.','Someone’s up a ladder fixing a lamp on the south side of the quad.','The Make Lab is the green door on the north side of the quad.'];
// Mix-ups are only counted for a round this visit has seen from the start, so Dev never claims
// “first try” after a reload hid one.
let mixups=0,seen=false,finished:{first:boolean;mixups:number;seen:boolean}|null=null,hints=false;
export const noteMixup=()=>{mixups++;};
// A restored backup starts the café panel fresh.
export function resetCafe(){mixups=0;seen=false;finished=null;hints=false;held=null;}
// v0.14: the order you hold out to hand over in person (walk up to someone and use them as usual). Kept in this tab only, never saved.
export let held:string|null=null;
export const hold=(id:string|null)=>{held=id;};
export const orderCard=(id:string)=>{const o=ORDERS.find(x=>x.id===id)!;return `<li class="order-card"><b>${esc(o.item)}</b><span>${esc(o.card)}</span>${btn(held===id?'Holding it out · put it back':'Hold this one out','hold-'+id)}</li>`;};

export const cafe={id:'cafe' as const,render(h:Host){const s=h.state(),{tray,served}=s.cafe;
 // All three delivered: Dev settles up (the reward is given once; every round counts as a play).
 if(!tray.length&&served.length===3){const first=!s.keeps.includes('beanery-mug');h.commit(x=>grantKeep(endRound(finishHand(x,'cafe',100,['served',...(mixups?['helped']:[])])),'beanery-mug'));finished={first,mixups,seen};mixups=0;seen=false;h.sound.success();
  if(first)h.note('Dev gives you a Beanery mug. It’s in Room 2B with your collection.',6500);}
 const top=h.top('THE OLD QUAD · THE BEANERY');
 // The “round done” screen shows once; opening Dev’s window again starts fresh.
 if(finished&&!tray.length){const f=finished;finished=null;h.panel.innerHTML=top+`<h1 id="panel-title">Round done!</h1><blockquote>${f.mixups?`“All three, and ${f.mixups===1?'one mix-up':`${f.mixups} mix-ups`} sorted out on the spot. That’s honestly how every shift goes.”`:f.seen?'“All three, first try. Are you sure you don’t want a job? Kidding. Mostly.”':'“All three delivered. The quad is caffeinated. Thank you.”'}</blockquote>
  ${f.first?'<p class="fine">Dev slides a green Beanery mug across the counter: “Keep it. It’s chipped on purpose.” It’s with your collection in Room 2B.</p>':'<p class="fine">Dev adds a tally mark to the chalkboard under “Rounds by friends of the Beanery.”</p>'}
  <div class="buttons">${btn('Another round','again')}${h.back(true)}</div>`;bindId(h,'again',()=>h.redraw());bindId(h,'resume',h.resume);return;}
 if(!tray.length){h.panel.innerHTML=top+`<h1 id="panel-title">Dev’s Beanery Round</h1><p class="intro">Dev is covering the afternoon window before the noodle truck opens. “Three orders, all ready to go, for three neighbors on the quad. The cards say who. No rush. Seriously, there’s no rush. It’s coffee.”</p>
  <p class="fine">Hand each order to the person the card describes: hold it out and walk up to them, or talk to them and choose it from your tray. Rounds played: ${s.hands.cafe.plays}.</p><div class="buttons">${btn('Take the tray','take',true)}${h.back(false)}</div>`;
  bindId(h,'take',()=>{mixups=0;seen=true;finished=null;h.commit(x=>startRound(x,pickOrders(x.hands.cafe.plays+1)));h.redraw();});bindId(h,'resume',h.resume);return;}
 h.panel.innerHTML=top+`<h1 id="panel-title">Your tray</h1><p class="intro">${served.length?`${served.length} delivered, ${tray.length} to go.`:'Three orders, three neighbors.'} Hold an order out and walk up to whoever it’s for, or talk to someone and hand it over from the tray.</p>
 <ul class="order-cards">${tray.map(orderCard).join('')}</ul>${served.length?`<p class="fine">Delivered: ${served.map(id=>esc(ORDERS.find(o=>o.id===id)!.item)).join(', ')}.</p>`:''}
 ${hints?`<ul class="clues">${PLACES.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
 <div class="buttons">${btn('Off you go','resume',true)}${btn(hints?'Hide the hints':'Where is everyone?','hints')}${btn('Put the tray down for now','drop')}</div>`;
 for(const id of tray)bindId(h,'hold-'+id,()=>{if(held===id){held=null;h.redraw();return;}held=id;h.note(`You hold out the ${ORDERS.find(o=>o.id===id)!.item}. Walk up to whoever it’s for and hand it over.`,5500);h.resume();});
 bindId(h,'hints',()=>{hints=!hints;h.redraw();});bindId(h,'drop',()=>{held=null;h.commit(endRound);mixups=0;h.note('Dev takes the tray back. “No harm done. Come by any time.”');h.redraw();});bindId(h,'resume',h.resume);
}};
