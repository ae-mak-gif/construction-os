import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestBIMBOQMappings } from '../src/lib/bim/boqMapping.ts';

const sample = (overrides = {}) => ({
  globalId: '2xQ$sampleGuid',
  ifcClass: 'IfcWall',
  elementName: 'External concrete wall',
  quantitySet: 'Qto_WallBaseQuantities',
  quantityName: 'NetSideArea',
  value: 1250,
  unit: 'mm2',
  ...overrides,
});
const boq = (overrides = {}) => ({
  id: 'boq-1',
  item_code: 'WALL-01',
  description: 'External concrete wall finish',
  unit: 'm2',
  quantity: 1.25,
  ...overrides,
});

test('converts compatible area units and proposes a review-only candidate', () => {
  const result = suggestBIMBOQMappings([sample()], [boq()]);
  assert.equal(result.length, 1);
  assert.equal(result[0].comparableUnit, 'm²');
  assert.equal(result[0].comparableQuantity, 0.00125);
  assert.equal(result[0].boqItem.id, 'boq-1');
});

test('does not match unlike measurement dimensions', () => {
  assert.deepEqual(suggestBIMBOQMappings([sample()], [boq({ unit: 'm' })]), []);
});

test('does not guess missing or unsupported units', () => {
  assert.deepEqual(suggestBIMBOQMappings([sample({ unit: null })], [boq()]), []);
  assert.deepEqual(suggestBIMBOQMappings([sample({ unit: 'bucket' })], [boq()]), []);
});

test('does not mutate the source BOQ record', () => {
  const source = boq();
  const before = structuredClone(source);
  suggestBIMBOQMappings([sample()], [source]);
  assert.deepEqual(source, before);
});

test('returns no candidate when descriptions do not support a match', () => {
  assert.deepEqual(suggestBIMBOQMappings([sample()], [boq({ description: 'Copper electrical cable' })]), []);
});
