import { createEditModel } from '../core/editModel.js';
import { baseName } from '../core/previewHtml.js';
import { showInFrame } from './frame.js';

const ORIGINAL_SRC = 'data-original-src';

/** Swaps relative image paths for files the user picked, matched by file name. */
function showImages(doc, images) {
  for (const img of doc.querySelectorAll('img[src]')) {
    const url = images.get(baseName(img.getAttribute('src')));
    if (!url) continue;
    img.setAttribute(ORIGINAL_SRC, img.getAttribute('src'));
    img.src = url;
  }
}

function sourceHtmlOf(block) {
  const copy = block.cloneNode(true);
  for (const img of copy.querySelectorAll(`[${ORIGINAL_SRC}]`)) {
    img.setAttribute('src', img.getAttribute(ORIGINAL_SRC));
    img.removeAttribute(ORIGINAL_SRC);
  }
  return copy.innerHTML;
}

/** Renders the translation with its text editable in place. */
export async function showEditablePreview(frame, html, images, onChange) {
  const model = createEditModel(html);
  const doc = await showInFrame(frame, model.annotated());
  showImages(doc, images);

  for (const block of doc.querySelectorAll('[data-edit]')) {
    // plaintext-only keeps the browser from injecting its own markup while typing or pasting.
    block.contentEditable = 'plaintext-only';
  }
  doc.addEventListener('input', (event) => {
    const block = event.target.closest('[data-edit]');
    if (!block) return;
    model.update(Number(block.dataset.edit), sourceHtmlOf(block));
    onChange(model.source);
  });
  // New paragraphs belong in the code view; here Enter would only insert stray line breaks.
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') event.preventDefault();
  });
  doc.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    event.preventDefault();
    const href = link.getAttribute('href');
    // Following an in-page link while editing its label would be disruptive.
    if (!link.isContentEditable && href.startsWith('#')) {
      doc.getElementById(href.slice(1))?.scrollIntoView();
    }
  });
}
