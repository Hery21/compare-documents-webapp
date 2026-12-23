import test from 'node:test';
import assert from 'node:assert/strict';
import { baseName, blockScripts } from '../src/core/previewHtml.js';

const meta = /<meta http-equiv="Content-Security-Policy" content="script-src 'none'">/;

test('forbids scripts before any markup in the document can run', () => {
  for (const html of ['<script></script><head></head>', '<!-- <head> --><script></script>']) {
    assert.match(blockScripts(html), new RegExp(`^${meta.source}`));
  }
});

test('keeps the doctype first so the page does not fall into quirks mode', () => {
  const out = blockScripts('<!DOCTYPE html><html lang="id">');
  assert.match(out, new RegExp(`^<!DOCTYPE html>${meta.source}<html lang="id">`));
});

test('takes the file name from a relative image path', () => {
  assert.equal(baseName('images/compressed/a%20b.jpg?v=1'), 'a b.jpg');
  assert.equal(baseName('A.JPG'), 'A.JPG');
});
