import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const pickers = page.match(/<input[^>]*type="file"[^>]*>/g);

// Safari skips file endings in `accept` but obeys types, so ".html,image/*" greys out HTML files.
test('file pickers do not filter, as Safari would block the documents', () => {
  for (const picker of pickers) assert.doesNotMatch(picker, /accept/);
});

// The owner's Safari ignored a hidden picker opened by script, so the tap must land on a real one.
test('every import button lies under a real file picker with a name', () => {
  const covered = page.match(
    /<span class="picker"[^>]*>\s*<input[^>]*type="file"[^>]*>\s*<button/g,
  );
  assert.equal(pickers.length, 5);
  assert.equal(covered?.length, 5);
  for (const picker of pickers) assert.match(picker, /aria-label="/);
});

test('an empty side offers one import button', () => {
  const again = page.match(/<span class="picker" data-again="(source|target)" hidden>/g);
  assert.equal(again?.length, 2);
});

test('opens full screen from the iPad Home Screen, with an icon', () => {
  assert.match(page, /<meta name="apple-mobile-web-app-capable" content="yes" \/>/);
  assert.match(page, /<link rel="apple-touch-icon" href="\/icon.png" \/>/);
  const icon = readFileSync(new URL('../public/icon.png', import.meta.url));
  assert.equal(icon.readUInt32BE(16), 180);
  assert.equal(icon.readUInt32BE(20), 180);
});
