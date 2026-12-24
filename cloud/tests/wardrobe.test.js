import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/wardrobe.js';

const { image } = globalThis.packwellWardrobe;

test('selects a garment illustration by type and color', () => {
  assert.equal(image('  DENIM  '), image('jeans'));
  assert.notEqual(image('light denim'), image('dark denim'));
  assert.equal(image('unknown'), null);
  assert.equal(image(undefined), null);
});

test('embedded silhouettes have no personal titles or text', () => {
  for (const name of ['denim', 'sweater', 'tank', 'shorts', 'skirt', 'joggers', 'pajamas']) {
    const svg = Buffer.from(image(name).split(',')[1], 'base64').toString();
    assert.match(svg, /<svg/);
    assert.doesNotMatch(svg, /<title|<text|<desc/);
  }
});
