import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

// Safari skips file endings in `accept` but obeys types, so ".html,image/*" greys out HTML files.
test('file pickers do not filter, as Safari would block the documents', () => {
  const pickers = page.match(/<input[^>]*type="file"[^>]*>/g);
  assert.equal(pickers.length, 2);
  for (const picker of pickers) assert.doesNotMatch(picker, /accept/);
});

test('opens full screen from the iPad Home Screen, with an icon', () => {
  assert.match(page, /<meta name="apple-mobile-web-app-capable" content="yes" \/>/);
  assert.match(page, /<link rel="apple-touch-icon" href="\/icon.png" \/>/);
  const icon = readFileSync(new URL('../public/icon.png', import.meta.url));
  assert.equal(icon.readUInt32BE(16), 180);
  assert.equal(icon.readUInt32BE(20), 180);
});
