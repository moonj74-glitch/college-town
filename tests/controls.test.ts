import { describe, it, expect } from 'vitest';
import { stickVector } from '../src/input';
describe('touch stick',()=>{
 it('ignores a resting thumb inside the dead zone',()=>{expect(stickVector(3,-4).out).toEqual({x:0,y:0});});
 it('is circular: a full diagonal push is no faster than a straight one',()=>{const d=stickVector(60,60).out,s=stickVector(0,-85).out;expect(Math.hypot(d.x,d.y)).toBeCloseTo(1,5);expect(Math.hypot(s.x,s.y)).toBeCloseTo(1,5);});
 it('keeps the direction and grows smoothly with distance',()=>{const a=stickVector(0,-15).out,b=stickVector(0,-30).out,c=stickVector(0,-44).out;expect(a.x).toBe(0);expect(a.y).toBeLessThan(0);expect(-a.y).toBeLessThan(-b.y);expect(-b.y).toBeLessThan(-c.y);expect(c.y).toBeCloseTo(-1,5);});
 it('gives fine control near the centre',()=>{const half=stickVector(22,0).out.x;expect(half).toBeGreaterThan(.15);expect(half).toBeLessThan(.4);});
 it('keeps the knob inside the ring',()=>{const k=stickVector(200,0).knob;expect(k.x).toBeCloseTo(1,5);});
});
