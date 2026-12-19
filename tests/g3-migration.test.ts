import {describe,it,expect} from 'vitest';
import {fresh,validate,freshActs,freshHands} from '../src/state';
import {ACT_IDS,HAND_IDS} from '../src/content';

// Section G3 (v0.14-draft): schema 6 -> 7 migration. Validation requires exact
// key sets for acts and hands, so saves written before the G1/G2/G3 content
// waves must gain fresh defaults UNDER their existing progress.

function oldSave(schemaVersion:6, actIds:string[], handIds:string[]){
  const s=fresh() as unknown as Record<string,unknown>;
  s.schemaVersion=schemaVersion;
  const acts:Record<string,unknown>={};
  for(const id of actIds)acts[id]={plays:2,best:88,done:true,flags:[]};
  const hands:Record<string,unknown>={};
  for(const id of handIds)hands[id]={plays:1,best:76,done:true,flags:[]};
  s.acts=acts;s.hands=hands;
  return s;
}

describe('schema 6 -> 7 migration (G3)',()=>{
  it('accepts a genuine pre-G1 v0.13-era save (10 acts, 3 hands) and preserves its progress',()=>{
    const old=oldSave(6,['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology'],['bridge','zine','cafe']);
    const v=validate(structuredClone(old)) as unknown as ReturnType<typeof fresh>;
    expect(v.schemaVersion).toBe(7);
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
    expect(v.schemaVersion).toBe(7);
    expect(v.acts.money).toMatchObject({plays:2,best:88,done:true});
    expect(v.hands.cafe).toMatchObject({plays:1,best:76,done:true});
    expect(v.hands['career-coding']).toMatchObject({plays:0,best:0,done:false,flags:[]});
  });

  it('still rejects malformed saves (missing acts/hands objects)',()=>{
    const bad=oldSave(6,['counselor'],['bridge']);
    delete (bad as Record<string,unknown>).hands;
    expect(()=>validate(structuredClone(bad))).toThrow();
  });

  it('fresh saves are schema 7 with complete key sets',()=>{
    const s=fresh();
    expect(s.schemaVersion).toBe(7);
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
});
