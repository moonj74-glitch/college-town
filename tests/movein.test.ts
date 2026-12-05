// v0.18: move-in day. You carry a box on your first day until you reach Room 2B; three neighbors can point the way.
import { describe, it, expect } from 'vitest';
import { OFF, start, carryingBox, moveInTopic, MOVE_IN_NOTE, BOX_DOWN, DONE_NOTE } from '../src/firstday';
import { fresh } from '../src/state';
import { movingBoxModel } from '../src/models';

describe('move-in day',()=>{
 it('you carry the box only while the first day is on and your room is not yet found',()=>{
  expect(carryingBox(start())).toBe(true);
  expect(carryingBox({...start(),room:true})).toBe(false);
  expect(carryingBox({...start(),on:false})).toBe(false);
  expect(carryingBox(OFF)).toBe(false);
  expect(carryingBox({...start(),map:true})).toBe(true);});
 it('Gus, Theo and Rosa can point the way while you carry it, and nobody else is asked',()=>{
  const fd=start();
  for(const id of ['gus','theo','rosa']){const t=moveInTopic(id,fd)!;expect(t.id).toBe('movein');expect(t.ask).toMatch(/Room 2B/);expect(t.reply(fresh())).toMatch(/^“.*”$/);expect(t.reply(fresh())).toMatch(/2B/);expect(t.effect).toBeUndefined();expect(t.caseTopic).toBeUndefined();}
  for(const id of ['ines','sam','dev','lou','noor'])expect(moveInTopic(id,fd)).toBeNull();
  expect(moveInTopic('rosa',{...fd,room:true})).toBeNull();expect(moveInTopic('rosa',OFF)).toBeNull();});
 it('the notices add to the held first-day wording rather than replace it',()=>{
  expect(DONE_NOTE.room).toBe('you found your room');
  expect(MOVE_IN_NOTE).toMatch(/Room|2B/);expect(BOX_DOWN).toMatch(/2B/);});
 it('the box is one small mesh',()=>{
  const m=movingBoxModel();m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!;
  expect(b.max.x-b.min.x).toBeLessThan(.5);expect(b.max.y-b.min.y).toBeLessThan(.35);});
});
