import test from 'node:test';
import assert from 'node:assert/strict';
import { pagesNear } from '../src/core/pages.js';

const pages = [0, 1000, 2000, 3000].map((top) => ({ top, height: 1000 }));

test('picks the pages within one screen of what is visible', () => {
  assert.deepEqual(pagesNear(pages, 1200, 600), [0, 1, 2]);
  assert.deepEqual(pagesNear(pages, 3500, 400), [3]);
});
