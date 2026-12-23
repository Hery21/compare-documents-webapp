import test from 'node:test';
import assert from 'node:assert/strict';
import { kindOf } from '../src/core/kind.js';

test('detects supported formats by extension, ignoring case', () => {
  assert.equal(kindOf('book.PDF'), 'pdf');
  assert.equal(kindOf('My Book.docx'), 'docx');
  assert.equal(kindOf('a.htm'), 'html');
  assert.equal(kindOf('a.html'), 'html');
  assert.equal(kindOf('a.md'), 'markdown');
  assert.equal(kindOf('a.txt'), 'text');
});

test('returns null for unsupported files', () => {
  assert.equal(kindOf('photo.jpg'), null);
  assert.equal(kindOf('noextension'), null);
});
