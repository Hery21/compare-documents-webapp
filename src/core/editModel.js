import { parse } from 'parse5';
import { hasActiveContent } from './active.js';

const SKIP = new Set(['head', 'script', 'style', 'template', 'textarea', 'svg']);

const hasOwnText = (node) =>
  node.childNodes.some((child) => child.nodeName === '#text' && child.value.trim());

/** Outermost elements that directly contain text and have both tags in the source. */
function findBlocks(node, blocks = []) {
  for (const child of node.childNodes ?? []) {
    if (!child.tagName || SKIP.has(child.tagName)) continue;
    const at = child.sourceCodeLocation;
    const editable = child.tagName !== 'body' && hasOwnText(child) && !hasActiveContent(child);
    if (editable && at?.startTag && at.endTag) {
      blocks.push({
        start: at.startTag.endOffset,
        end: at.endTag.startOffset,
      });
    } else {
      findBlocks(child, blocks);
    }
  }
  return blocks;
}

/**
 * Edits an HTML source string block by block, rewriting only the edited range so the
 * rest of the author's markup is never reserialized.
 */
export function createEditModel(html) {
  let source = html;
  const blocks = findBlocks(parse(html, { sourceCodeLocationInfo: true }));

  return {
    get source() {
      return source;
    },
    blockCount: blocks.length,

    /** Source with a `data-edit="<id>"` attribute on every editable block. */
    annotated() {
      let out = '';
      let last = 0;
      blocks.forEach(({ start }, id) => {
        const tagClose = start - 1;
        out += `${source.slice(last, tagClose)} data-edit="${id}"`;
        last = tagClose;
      });
      return out + source.slice(last);
    },

    update(id, inner) {
      const block = blocks[id];
      const delta = inner.length - (block.end - block.start);
      source = source.slice(0, block.start) + inner + source.slice(block.end);
      block.end += delta;
      for (const later of blocks.slice(id + 1)) {
        later.start += delta;
        later.end += delta;
      }
    },
  };
}
