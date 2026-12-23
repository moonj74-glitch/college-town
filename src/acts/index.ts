// Campus Life activities. Your Corner's goals live here; its decorating stays in the room planner.
// The set grows over time; ACTIVITIES is keyed by ActId from content.ts.
import type { ActId } from '../content';
import { type Activity, type Host, btn, bindId, esc } from './host';
import { apartment } from './apartment';
import { aid } from './aid';
import { kitchen } from './kitchen';
import { wellness } from './wellness';
import { counselor } from './counselor';
import { timemachine } from './timemachine';
import { ecology } from './ecology';
import { oddities, counter } from './oddities';
import { popups } from './popups';
import { safetyAct } from './safety';
import { sexualHealthAct } from './sexual-health';
import { applicationsAct } from './applications';
import { moneyAct } from './money';
import { campusSkillsAct } from './campus-skills';
import { drinkingLawAct } from './drinking-law';
import { collegeHistoryAct } from './college-history';
import { testPrepAct } from './test-prep';
import { radiologyAct, mechanicAct, codingAct, chefAct } from './careers';
import { GOALS, cornerScore, theoOnShelf } from './corner';
import { bridge } from './bridge';
import { zine } from './zine';
import { cafe } from './cafe';
import type { HandId } from '../content';
import { study } from './study';
import { timetable, latelog, draft } from './latebus';
export { counter };
const corner:Activity={id:'corner',render(h:Host){const s=h.state();
 h.panel.innerHTML=h.top('ROOM 2B')+`<h1 id="panel-title">Your Corner</h1><p class="intro">Make Room 2B work for you, then ask Theo over for a room tour.</p><ul class="goals">${GOALS.map(g=>`<li class="${g.met(s)?'met':''}"><b>${g.met(s)?'✓':'○'} ${esc(g.name)}</b><span>${esc(g.how)}</span></li>`).join('')}</ul>
 <div class="buttons">${btn('Ask Theo for a room tour','tour',true)}${btn('Arrange furniture','furn')}${btn('Display keepsakes','disp')}${btn('Paint the wall','paint')}${h.back(false)}</div><div id="tour" class="paper" hidden></div>`;
 bindId(h,'furn',()=>h.open('planner','furniture'));bindId(h,'disp',()=>h.open('planner','display'));bindId(h,'paint',()=>h.open('planner','paint'));bindId(h,'resume',h.resume);
 bindId(h,'tour',()=>{const st=h.state(),sc=cornerScore(st),met=GOALS.filter(g=>g.met(st)).map(g=>g.id);const box=h.panel.querySelector<HTMLElement>('#tour')!;box.hidden=false;
  box.innerHTML=`<p class="eyebrow">THEO’S ROOM TOUR <span>${sc}/100</span></p>${GOALS.map(g=>`<p>${esc(g.theo[g.met(st)?0:1])}</p>`).join('')}${theoOnShelf(st)?`<p class="shelf-pick">${esc(theoOnShelf(st))}</p>`:''}<p><b>${sc>=100?'“Ten out of ten. I’m putting this room in a zine.”':sc>=60?'“Honestly? I’d live here.”':'“It’s getting there. Want to try a couple of the goals?”'}</b></p>`;
  h.finish('corner',sc,met);});
}};
export const ACTIVITIES:Record<ActId,Activity>={counselor,apartment,aid,kitchen,wellness,timemachine,oddities,corner,popups,ecology,safety:safetyAct,'sexual-health':sexualHealthAct,applications:applicationsAct,money:moneyAct,'campus-skills':campusSkillsAct,'drinking-law':drinkingLawAct,'college-history':collegeHistoryAct,'test-prep':testPrepAct};

// v0.10 hands-on activities: their own progress, opened the same way as Campus Life.
export const HAND_ACTS:Record<HandId,{id:HandId;render(h:Host):void}>={bridge,zine,cafe,'career-radiology':radiologyAct,'career-mechanic':mechanicAct,'career-coding':codingAct,'career-chef':chefAct};

// v0.16 Study Hall: opened the same way, but it keeps nothing, so it has no id in the save.
// v0.17 "The Late Bus" panels: their progress is the Level 4 case notes (case4), saved like every case.
export const MORE_ACTS:Record<string,{render(h:Host):void}>={study:{render:study},timetable:{render:timetable},latelog:{render:latelog},draft:{render:draft}};
