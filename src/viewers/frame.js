import { blockScripts } from '../core/previewHtml.js';

/** Loads HTML into an iframe and resolves with its document. */
export function showInFrame(frame, html) {
  return new Promise((resolve) => {
    frame.onload = () => resolve(frame.contentDocument);
    frame.srcdoc = blockScripts(html);
  });
}
