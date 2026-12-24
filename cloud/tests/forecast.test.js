import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/clay-ui.js';

const { hasPartialForecast } = globalThis.packwellClayUI({}, null, null, {});
const today = '2026-12-24';
const days = [24, 25, 26].map(day => ({ date: '2026-12-' + day }));
const trip = { start: '2026-12-23', end: '2026-12-26' };

test('elapsed days alone do not trigger a partial forecast notice', () => {
  assert.equal(hasPartialForecast({ today, days }, trip), false);
  assert.equal(hasPartialForecast({ today: trip.end, days: days.slice(-1) }, trip), false);
});

test('missing future dates still trigger the notice', () => {
  assert.equal(hasPartialForecast({ today, days }, { ...trip, end: '2027-01-03' }), true);
  assert.equal(hasPartialForecast({ today, days: days.slice(-1) }, { ...trip, start: '2026-12-25' }), true);
});

test('empty forecasts use the dedicated weather message', () => {
  assert.equal(hasPartialForecast({ today, days: [] }, trip), false);
});
