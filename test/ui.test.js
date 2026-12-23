import test from 'node:test';
import assert from 'node:assert/strict';
import { describeSave, missingImages } from '../src/core/ui.js';

test('lists each relative picture that has not been picked, once', () => {
  const paths = ['images/a.jpg', 'b.png', 'other/a.jpg', 'c%20d.gif'];
  assert.deepEqual(missingImages(paths, new Map([['b.png', 'blob:1']])), ['a.jpg', 'c d.gif']);
});

test('does not report pictures that load by themselves', () => {
  const paths = ['https://x.test/a.jpg', '//x.test/b.jpg', 'data:image/png;base64,AA', ''];
  assert.deepEqual(missingImages(paths, new Map()), []);
});

test('says whether there is something left to export', () => {
  assert.deepEqual(describeSave(null, true), { text: 'Nothing to save yet.', mood: 'none' });
  assert.deepEqual(describeSave({ dirty: false }, true), {
    text: 'Nothing new to export',
    mood: 'done',
  });
  assert.deepEqual(describeSave({ dirty: true }, true), {
    text: 'Changes not exported',
    mood: 'edit',
  });
});

test('failed autosave outranks everything else', () => {
  assert.deepEqual(describeSave({ dirty: false }, false), {
    text: 'Autosave failed, export now',
    mood: 'edit',
    warn: true,
  });
});
