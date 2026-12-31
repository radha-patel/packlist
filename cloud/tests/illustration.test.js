import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleIllustration } from '../src/service.js';
import '../public/clay-ui.js';

const origin = 'https://packwell.example';
function request(body, from = origin) {
  return new Request(origin + '/api/illustration', {
    method: 'POST', headers: {origin:from,'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
}

test('only valid same-origin generation requests reach Workers AI', async () => {
  let calls = 0;
  const env = {AI:{async run(model, {prompt}) {
    calls++;
    assert.match(model, /flux/);
    assert.match(prompt, /Loop earplugs/);
    assert.match(prompt, /rose gold/);
    assert.match(prompt, /#393735/);
    assert.match(prompt, /84%/);
    assert.match(prompt, /#93b6a8/);
    assert.doesNotMatch(prompt, /private trip/);
    return {image:'abc'};
  }}};
  assert.equal((await handleIllustration(request({name:'Loops'}, 'https://other.example'), env)).status, 403);
  for (const body of [{name:' '}, {name:'Loops', details:'a'.repeat(301)}, {name:1}]) {
    assert.equal((await handleIllustration(request(body), env)).status, 400);
  }
  assert.equal((await handleIllustration(request({name:'Loops'}), {})).status, 503);
  const result = await handleIllustration(request({name:'Loops', details:'rose gold', trip:'private trip'}), env);
  assert.deepEqual(await result.json(), {image:'abc'});
  assert.equal(calls, 1);
});

test('artwork survives serialization, follows item ID across renames and can be reset', () => {
  const {withArtwork} = globalThis.packwellClayUI({}, {}, null, {});
  const state = {illustrations:{other:'original'}, history:[]};
  const saved = withArtwork(state, {id:'loops', image:'custom'});
  const loaded = JSON.parse(JSON.stringify(saved));
  assert.equal(loaded.illustrations.loops, 'custom');
  assert.equal(withArtwork(loaded), loaded);
  assert.deepEqual(withArtwork(loaded, {id:'loops', image:null}), state);
  assert.deepEqual(state.illustrations, {other:'original'});
});

const {cropArtwork, artworkBox, inkArtwork} = globalThis.packwellClayUI({}, {}, null, {});
test('crop ignores specks and preserves enclosed white and paired objects', () => {
  const data = new Uint8ClampedArray(16*16*4).fill(255);
  const pixel = (x,y) => (y*16+x)*4;
  for (let y=4; y<9; y++) for (const x of [2,3,4,9,10]) {
    if (x!==3 || y!==6) data[pixel(x,y)] = 100;
  }
  data[pixel(14,14)] = 10;
  assert.deepEqual(cropArtwork({data,width:16,height:16}), [2,4,9,5]);
  assert.equal(data[pixel(3,6)+3],255);
  assert.equal(data[pixel(14,14)+3],0);
  assert.equal(data[pixel(6,6)+3],0);
  data.fill(255);
  assert.throws(()=>cropArtwork({data,width:16,height:16}), /Empty/);
});

test('fit preserves aspect and centers tall and wide icons', () => {
  assert.deepEqual(artworkBox(20,10,128),[10,37,108,54]);
  assert.deepEqual(artworkBox(10,20,128),[37,10,54,108]);
});

test('ink uses the catalog stroke width, keeps fills and leaves margins clear', () => {
  const data = new Uint8ClampedArray(128*128*4);
  const at = (x,y=64) => (y*128+x)*4;
  const color = x => [...data.slice(at(x),at(x)+4)];
  for(let y=10;y<118;y++) for(let x=10;x<118;x++) data.set([147,182,168,255],at(x,y));
  data.set([20,20,20,255],at(64));
  inkArtwork({data,width:128});
  assert.deepEqual(color(9),[0,0,0,0]);
  assert.deepEqual(color(13),[57,55,53,255]);
  assert.deepEqual(color(14),[147,182,168,255]);
  assert.deepEqual(color(64),[57,55,53,255]);
});
