import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/wardrobe.js';
import '../public/art.js';

const art = globalThis.packwellArt;

test('artwork recognizes saved labels without using item text as SVG markup', () => {
  assert.equal(art.item('  SPORT   SUNSCREEN '), art.item('Sunscreen'));
  assert.equal(art.item('camisole'), globalThis.packwellWardrobe.image('camisole'));
  assert.notEqual(art.item('Phone'), art.item('Passport'));
  assert.notEqual(art.item('custom', true), art.item('custom'));
  assert.equal(art.item('<script>'), art.item('custom'));
  assert.equal(art.category('custom'), art.category('Other'));
  assert.notEqual(art.category('Dental'), art.category('Tech'));
});

test('only destinations with matching artwork show a scene', () => {
  assert.equal(art.sceneFor(undefined), null);
  assert.equal(art.sceneFor('Unknown city'), null);
  assert.match(art.sceneFor('Paris, France'), /^data:image\/svg\+xml/);
  assert.equal(art.sceneFor('Lisboa'), art.sceneFor('Lisbon'));
  assert.notEqual(art.sceneFor('Porto'), art.sceneFor('Tokyo'));
});

test('history fallback is a standalone SVG with one namespace declaration', () => {
  const svg = decodeURIComponent(art.mountains.split(',')[1]);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.equal(svg.match(/xmlns=/g).length, 1);
  assert.match(svg, /<\/svg>$/);
});
