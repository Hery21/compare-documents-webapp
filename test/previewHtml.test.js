import test from 'node:test';
import assert from 'node:assert/strict';
import { baseName, blockScripts } from '../src/core/previewHtml.js';

const meta = /<meta http-equiv="Content-Security-Policy" content="script-src 'none'">/;

test('forbids scripts from the first position inside head', () => {
  const out = blockScripts('<!DOCTYPE html><html><head lang="x"><script></script></head></html>');
  assert.match(out, new RegExp(`<head lang="x">${meta.source}<script>`));
});

test('keeps the doctype first when there is no head', () => {
  const out = blockScripts('<!DOCTYPE html><p>x</p>');
  assert.match(out, new RegExp(`^<!DOCTYPE html>${meta.source}<p>`));
});

test('does not mistake <header> for <head>', () => {
  assert.match(blockScripts('<header>x</header>'), new RegExp(`^${meta.source}<header>`));
});

test('takes the file name from a relative image path', () => {
  assert.equal(baseName('images/compressed/a%20b.jpg?v=1'), 'a b.jpg');
  assert.equal(baseName('A.JPG'), 'a.jpg'.toUpperCase());
});
