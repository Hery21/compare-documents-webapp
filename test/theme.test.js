import test from 'node:test';
import assert from 'node:assert/strict';
import { otherTheme, readTheme, saveTheme } from '../src/core/theme.js';

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};

test('follows the device until a theme is chosen', () => {
  assert.equal(readTheme(memory(), true), 'dark');
  assert.equal(readTheme(memory(), false), 'light');
});

test('a chosen theme wins over the device', () => {
  const storage = memory();
  saveTheme(storage, 'light');
  assert.equal(readTheme(storage, true), 'light');
});

test('ignores unknown values and blocked storage', () => {
  const storage = memory();
  saveTheme(storage, 'purple');
  assert.equal(readTheme(storage, true), 'dark');
  const blocked = {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(readTheme(blocked, false), 'light');
  assert.doesNotThrow(() => saveTheme(blocked, 'dark'));
});

test('switches between the two themes', () => {
  assert.equal(otherTheme('light'), 'dark');
  assert.equal(otherTheme('dark'), 'light');
});
