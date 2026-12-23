import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDraft, saveDraft } from '../src/core/draft.js';

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};

test('round-trips a draft', () => {
  const storage = memory();
  const draft = { name: 'a.html', text: '<p>x</p>', dirty: true };
  assert.equal(saveDraft(storage, draft), true);
  assert.deepEqual(loadDraft(storage), draft);
});

test('returns null when nothing or garbage is stored', () => {
  const storage = memory();
  assert.equal(loadDraft(storage), null);
  storage.setItem('compare-document:draft', '{oops');
  assert.equal(loadDraft(storage), null);
});

test('reports failure when storage is full or blocked', () => {
  const storage = {
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(saveDraft(storage, { name: 'a', text: 'b' }), false);
});
