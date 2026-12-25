// v0.13 "Show me the way": the route to anything you choose, one hop at a time.
import { describe, expect, it } from 'vitest';
import { ACTS, ACT_IDS, HANDS, HAND_IDS, LEVEL_OF, type AreaId } from '../src/content';
import { nextHop, wayLine, wayToAct, wayToHand, actTarget, parseWay } from '../src/way';

const AREAS: AreaId[] = ['quad', 'lab', 'room', 'commons', 'apartment', 'hill', 'library', 'party'];
const OUTSIDE: Record<AreaId, AreaId> = { quad: 'quad', lab: 'quad', room: 'quad', commons: 'quad', apartment: 'quad', hill: 'hill', library: 'hill', party: 'party' };
// Where each hop takes you, as the doors and the bus do in the game.
function step(here: AreaId, hop: string, dest: AreaId): AreaId {
  if (hop.startsWith('door:')) return hop.slice(5) as AreaId;
  if (hop === 'bus') return OUTSIDE[dest];
  throw Error(`unexpected hop ${hop} in ${here}`);
}

describe('show me the way', () => {
  it('leads from the bench in the Make Lab, the room and the library to Gus’s bridge', () => {
    const w = wayToHand('bridge');
    expect(w).toEqual({ area: 'lab', target: 'act:bridge', name: HANDS.bridge.name });
    expect(nextHop('lab', w)).toBe('act:bridge');
    expect(nextHop('quad', w)).toBe('door:lab');
    expect(nextHop('room', w)).toBe('door:quad');
    expect(nextHop('library', w)).toBe('door:hill');
    expect(nextHop('hill', w)).toBe('bus');
    expect(nextHop('party', w)).toBe('bus');
  });

  it('reaches every Campus Life and hands-on activity from every place in a few hops, never looping', () => {
    const ways = [...ACT_IDS.map(wayToAct), ...HAND_IDS.map(wayToHand)];
    for (const w of ways) for (const start of AREAS) {
      let here = start, hops = 0;
      while (here !== w.area) { here = step(here, nextHop(here, w), w.area); hops++; expect(hops).toBeLessThanOrEqual(4); }
      expect(nextHop(here, w)).toBe(w.target);
    }
  });

  it('points at the thing you walk up to for each activity', () => {
    expect(actTarget('corner')).toBe('planner');
    for (const id of ACT_IDS) if (id !== 'corner') expect(actTarget(id)).toBe('act:' + id);
    for (const id of ACT_IDS) expect(LEVEL_OF[ACTS[id].area as AreaId]).toBeGreaterThan(0);
  });

  it('says where the marker is in plain words', () => {
    const w = wayToHand('bridge');
    expect(wayLine(w, 'door:lab', 9.4, 'ahead to the left')).toBe('Showing the way to Gus’s Paper Bridge · first the Make Lab door · 9 m, ahead to the left');
    expect(wayLine(w, 'act:bridge', 4, 'straight ahead')).toBe('Showing the way · Gus’s Paper Bridge · 4 m, straight ahead');
    expect(wayLine(w, 'act:bridge', 1, 'right here')).toBe('Showing the way · Gus’s Paper Bridge · right here');
  });
});

describe('the way a tab keeps',()=>{
  it('comes back as it was, for every activity',()=>{for(const id of ACT_IDS)expect(parseWay(JSON.stringify(wayToAct(id)))).toEqual(wayToAct(id));for(const id of HAND_IDS)expect(parseWay(JSON.stringify(wayToHand(id)))).toEqual(wayToHand(id));});
  it.each([null,undefined,'','x','[]','3','{"area":"moon","target":"act:x","name":"X"}','{"area":"toString","target":"act:x","name":"X"}','{"area":"quad","target":"<b>","name":"X"}','{"area":"quad","target":"act:x"}'])('means no way: %s',raw=>expect(parseWay(raw)).toBeNull());
});
