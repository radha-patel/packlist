import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/clay-ui.js';

const { pastTripState } = globalThis.packwellClayUI({}, { catalogGroups: state => state.categories }, null, {});
const current = { categories: [
  { id: 'clothes', name: 'Clothes', items: [{ id: 'shirt', name: 'New shirt' }, { id: 'hat' }] },
  { id: 'care', name: 'Personal care', items: [] },
] };

test('history borrows category labels but preserves archived items and outfits', () => {
  const trip = {
    items: [
      { id: 'shirt', name: 'Old shirt', quantity: 2, pack: true, packed: true },
      { id: 'kit', categoryId: 'care', contents: ['Comb'], pack: true },
      { id: 'removed', name: 'Boots', wearToAirport: true },
    ],
    outfits: [{ id: 'travel', top: 'Old shirt' }],
  };
  const before = structuredClone(trip);
  const result = pastTripState(trip, current);
  assert.deepEqual(result.categories.map(group => group.name), ['Clothes', 'Personal care', 'Other']);
  assert.deepEqual(result.categories[0].items, [{ ...trip.items[0], isKit: false }]);
  assert.equal(result.categories[1].items[0].isKit, true);
  assert.equal(result.categories[2].items[0].wearToAirport, true);
  assert.deepEqual(result.outfits, trip.outfits);
  assert.deepEqual(trip, before);
});

test('empty archives do not inherit the active list', () => {
  const result = pastTripState({}, current);
  assert.deepEqual(result.categories, []);
  assert.deepEqual(result.outfits, []);
  assert.deepEqual(result.kits, []);
});
