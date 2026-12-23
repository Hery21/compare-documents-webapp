import test from 'node:test';
import assert from 'node:assert/strict';
import { canDraw, columnsOf, fitName } from '../src/pixels/letters.js';
import { SPRITES } from '../src/pixels/sprites.js';

test('letters take only the width they need, one column apart', () => {
  assert.equal(columnsOf('i').length, 3);
  assert.equal(columnsOf('ii').length, 7);
});

test('knows which text it has no letters for', () => {
  assert.equal(canDraw('bab-3 (akhir).html'), true);
  assert.equal(canDraw('café.html'), false);
  assert.equal(canDraw('第三章.html'), false);
});

test('a name that fits is left alone', () => {
  assert.equal(fitName('bab-3.html', 200), 'bab-3.html');
});

test('a long name is shortened before its extension and then fits', () => {
  const name = fitName('a very long translation file name.html', 100);
  assert.match(name, /^a very.*\.\.\.html$/);
  assert.ok(columnsOf(name).length <= 100);
});

test('a name always keeps its first letter, however little room there is', () => {
  assert.equal(fitName('translation.html', 0), 't...html');
  assert.equal(fitName('no extension here', 0), 'n..');
});

test('every sprite stays inside its canvas and uses real colours', () => {
  for (const [name, [width, height, draw]] of Object.entries(SPRITES)) {
    for (const mood of ['none', 'edit', 'done']) {
      for (const evening of [true, false]) {
        let drawn = 0;
        const rect = (color, x, y, w = 1, h = 1) => {
          assert.match(color, /^#[\da-f]{6}$/, name);
          assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, `${name} ${x},${y}`);
          drawn++;
        };
        draw(rect, { mood, evening });
        assert.ok(drawn, name);
      }
    }
  }
});
