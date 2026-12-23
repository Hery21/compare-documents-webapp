import test from 'node:test';
import assert from 'node:assert/strict';
import { createEditModel } from '../src/core/editModel.js';

const page = `<!DOCTYPE html>
<html><head><title>T</title><style>p { color: red }</style></head>
<body>
  <div class="toc"><a href="#a">One</a><span>iii</span></div>
  <p>Hello <em>big</em>
     world<br /></p>
  <p>Last</p>
</body></html>`;

test('marks the outermost elements that hold text', () => {
  const model = createEditModel(page);
  assert.equal(model.blockCount, 4); // a, span, p, p
  const html = model.annotated();
  assert.match(html, /<a href="#a" data-edit="0">/);
  assert.match(html, /<p data-edit="2">Hello <em>big<\/em>/);
  assert.doesNotMatch(html, /<(title|style|em|div)[^>]*data-edit/);
});

test('updating a block leaves every other byte untouched', () => {
  const model = createEditModel(page);
  model.update(1, 'iv');
  assert.equal(model.source, page.replace('<span>iii</span>', '<span>iv</span>'));
});

test('later blocks stay correct after earlier edits change length or empty a block', () => {
  const model = createEditModel(page);
  model.update(0, '');
  model.update(3, 'The very last');
  model.update(0, 'First again');
  assert.equal(
    model.source,
    page.replace('>One<', '>First again<').replace('>Last<', '>The very last<'),
  );
});

test('skips elements without an explicit end tag', () => {
  assert.equal(createEditModel('<p>unclosed<p>closed</p>').blockCount, 1);
});

test('leaves blocks holding scripts or handlers to the code view, so nothing gets stripped', () => {
  const html = '<p>a <a onclick="x()">b</a></p><p>c<script>d()</script></p><p>e</p>';
  const model = createEditModel(html);
  assert.equal(model.blockCount, 1); // only "e": the link has a handler itself
  model.update(0, 'f');
  assert.equal(model.source, html.replace('>e<', '>f<'));
});
