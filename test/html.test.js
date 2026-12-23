import test from 'node:test';
import assert from 'node:assert/strict';
import { formatHtml, lintHtml } from '../src/core/html.js';

test('formats messy markup and CSS', async () => {
  const out = await formatHtml('<style>p{color:red}</style><div><p>a</p><p>b</p></div>');
  assert.match(out, /color: red;/);
  assert.match(out, /<div>\n {2}<p>a<\/p>\n {2}<p>b<\/p>\n<\/div>/);
});

test('lint reports problems with their position', () => {
  const [issue] = lintHtml('<!DOCTYPE html><title>t</title>\n<div id="a"></div><div id="a"></div>');
  assert.equal(issue.line, 2);
  assert.match(issue.message, /id/i);
  assert.equal(issue.severity, 'error');
});

test('lint is quiet on valid markup', () => {
  assert.deepEqual(lintHtml('<!DOCTYPE html><title>t</title><p>ok</p>'), []);
});
