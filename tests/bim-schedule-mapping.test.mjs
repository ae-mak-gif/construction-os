import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestBIMScheduleLinks } from '../src/lib/bim/scheduleMapping.ts';

const sample = (overrides = {}) => ({
  globalId: '2xQ$sampleGuid', ifcClass: 'IfcSlab', elementName: 'Concrete floor slab Level 1',
  quantitySet: 'Qto_SlabBaseQuantities', quantityName: 'NetVolume', value: 12, unit: 'm3', ...overrides,
});
const activity = (overrides = {}) => ({
  id: 'activity-1', activity_code: 'STR-01', name: 'Concrete floor slab installation',
  description: 'Cast level one concrete slab', status: 'not_started', progress_percent: 0, ...overrides,
});

test('suggests the closest matching project schedule activity', () => {
  const result = suggestBIMScheduleLinks([sample()], [activity(), activity({ id: 'other', name: 'Electrical cable installation' })]);
  assert.equal(result.length, 1);
  assert.equal(result[0].activity.id, 'activity-1');
  assert.ok(result[0].sharedTerms.includes('concrete'));
});

test('does not force a link when schedule descriptions are unrelated', () => {
  assert.deepEqual(suggestBIMScheduleLinks([sample()], [activity({ name: 'Commission fire alarm system', description: 'Electrical testing and commissioning' })]), []);
});

test('does not mutate schedule activity records', () => {
  const source = activity();
  const before = structuredClone(source);
  suggestBIMScheduleLinks([sample()], [source]);
  assert.deepEqual(source, before);
});

test('returns no suggestion when source element metadata is empty', () => {
  assert.deepEqual(suggestBIMScheduleLinks([sample({ ifcClass: '', elementName: '', quantitySet: '', quantityName: '' })], [activity()]), []);
});
