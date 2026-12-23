import {describe,it,expect} from 'vitest';
import {fresh,validate,freshActs,freshHands} from '../src/state';
import {ACT_IDS,HAND_IDS} from '../src/content';

// Section G3 (v0.14-draft): schema 6 -> 7 migration. Validation requires exact
// key sets for acts and hands, so saves written before the G1/G2/G3 content
// waves must gain fresh defaults UNDER their existing progress.

function oldSave(schemaVersion:6|7, actIds:string[], handIds:string[], case4?:string[]){
  const s=fresh() as unknown as Record<string,unknown>;
  s.schemaVersion=schemaVersion;
  // Version 6 and the Section G line's version 7 have no Level 4 notes; v0.17-v0.18's version 7 does.
  if(case4)s.case4=case4;else delete s.case4;
  const acts:Record<string,unknown>={};
  for(const id of actIds)acts[id]={plays:2,best:88,done:true,flags:[]};
  const hands:Record<string,unknown>={};
  for(const id of handIds)hands[id]={plays:1,best:76,done:true,flags:[]};
  s.acts=acts;s.hands=hands;
  return s;
}

describe('schema 6 -> 8 migration (G3, joined with Level 4 in v0.19)',()=>{
  it('accepts a genuine pre-G1 v0.13-era save (10 acts, 3 hands) and preserves its progress',()=>{
    const old=oldSave(6,['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology'],['bridge','zine','cafe']);
    const v=validate(structuredClone(old)) as unknown as ReturnType<typeof fresh>;
    expect(v.schemaVersion).toBe(8);
    expect(v.acts.counselor).toMatchObject({plays:2,best:88,done:true});
    expect(v.hands.bridge).toMatchObject({plays:1,best:76,done:true});
    // New content starts unplayed, with full key sets so validation passes.
    expect(Object.keys(v.acts).sort()).toEqual([...ACT_IDS].sort());
    expect(Object.keys(v.hands).sort()).toEqual([...HAND_IDS].sort());
    expect(v.acts.safety).toMatchObject({plays:0,best:0,done:false,flags:[]});
    expect(v.acts['test-prep']).toMatchObject({plays:0,best:0,done:false,flags:[]});
    expect(v.hands['career-radiology']).toMatchObject({plays:0,best:0,done:false,flags:[]});
    expect(v.hands['career-chef']).toMatchObject({plays:0,best:0,done:false,flags:[]});
  });

  it('accepts a G2-era save (18 acts, 3 hands) and only adds the career hands',()=>{
    const g2Acts=['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology','safety','sexual-health','applications','money','campus-skills','drinking-law','college-history','test-prep'];
    const old=oldSave(6,g2Acts,['bridge','zine','cafe']);
    const v=validate(structuredClone(old)) as unknown as ReturnType<typeof fresh>;
    expect(v.schemaVersion).toBe(8);
    expect(v.acts.money).toMatchObject({plays:2,best:88,done:true});
    expect(v.hands.cafe).toMatchObject({plays:1,best:76,done:true});
    expect(v.hands['career-coding']).toMatchObject({plays:0,best:0,done:false,flags:[]});
  });

  it('still rejects malformed saves (missing acts/hands objects)',()=>{
    const bad=oldSave(6,['counselor'],['bridge']);
    delete (bad as Record<string,unknown>).hands;
    expect(()=>validate(structuredClone(bad))).toThrow();
  });

  it('fresh saves are schema 8 with complete key sets',()=>{
    const s=fresh();
    expect(s.schemaVersion).toBe(8);
    expect(Object.keys(s.acts).sort()).toEqual([...ACT_IDS].sort());
    expect(Object.keys(s.hands).sort()).toEqual([...HAND_IDS].sort());
    expect(()=>validate(structuredClone(s))).not.toThrow();
  });

  it('round-trips a migrated save through validate again without changes',()=>{
    const old=oldSave(6,['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology'],['bridge','zine','cafe']);
    const once=validate(structuredClone(old));
    const twice=validate(structuredClone(once));
    expect(twice).toEqual(once);
  });

  // v0.19 (2026-12-23): two lines of the game both wrote "version 7". Both must load.
  it('loads a v0.17-v0.18 version 7 save (Level 4 notes, 10 acts, 3 hands) and keeps the Late Bus notes',()=>{
    const old=oldSave(7,['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology'],['bridge','zine','cafe'],['started','log']);
    const v=validate(structuredClone(old));
    expect(v.schemaVersion).toBe(8);expect(v.case4).toEqual(['started','log']);
    expect(v.acts.kitchen).toMatchObject({plays:2,best:88,done:true});expect(v.acts.money).toMatchObject({plays:0,done:false});
    expect(v.hands['career-mechanic']).toMatchObject({plays:0,done:false});
  });
  it('loads a Section G version 7 save (18 acts, 7 hands, no Level 4) with empty Late Bus notes',()=>{
    const old=oldSave(7,[...ACT_IDS],[...HAND_IDS]);
    const v=validate(structuredClone(old));
    expect(v.schemaVersion).toBe(8);expect(v.case4).toEqual([]);
    expect(v.acts['drinking-law']).toMatchObject({plays:2,best:88,done:true});expect(v.hands['career-chef']).toMatchObject({plays:1,best:76,done:true});
  });
  it('rejects a version 7 save with no Late Bus notes that still holds Level 4 data',()=>{
    const old=oldSave(7,[...ACT_IDS],[...HAND_IDS]);(old as Record<string,unknown>).talked=['lou'];
    expect(()=>validate(structuredClone(old))).toThrow();
  });
});
