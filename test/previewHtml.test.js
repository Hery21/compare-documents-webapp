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

// Safari 9 ignores the CSP meta tag, so active content has to be gone from the markup itself.
test('removes scripts, handlers and script URLs from the preview copy', () => {
  const out = blockScripts(
    '<p onclick="a()" class="k">x<script>b()</script></p><a href=" JavaScript:c()">y</a>' +
      '<svg><script>d()</script></svg><img src="i.png" ONERROR=e()>' +
      '<iframe srcdoc="<script>f()</script>"></iframe><meta http-equiv="refresh" content="0;url=z">',
  );
  assert.doesNotMatch(out, /[abcdef]\(\)|onclick|onerror|javascript:|srcdoc|refresh/i);
  assert.match(out, /<p class="k">x<\/p>/);
  assert.match(out, /<img src="i.png">/);
});
