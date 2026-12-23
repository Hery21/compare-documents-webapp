import { parse, serialize } from 'parse5';
import { childrenOf, isActiveAttribute, isScript } from './active.js';

const NO_SCRIPTS = `<meta http-equiv="Content-Security-Policy" content="script-src 'none'">`;

function strip(node) {
  if (node.attrs) node.attrs = node.attrs.filter((attr) => !isActiveAttribute(attr));
  const holder = node.content ?? node;
  if (holder.childNodes) holder.childNodes = childrenOf(node).filter((child) => !isScript(child));
  childrenOf(node).forEach(strip);
}

/**
 * The copy of a document that is safe to put in the preview frame. Active content is removed,
 * because Safari 9 ignores the policy below; newer browsers get both protections.
 */
export function blockScripts(html) {
  const tree = parse(html);
  strip(tree);
  const clean = serialize(tree);
  const at = /^\s*<!doctype[^>]*>/i.exec(clean)?.[0].length ?? 0;
  return clean.slice(0, at) + NO_SCRIPTS + clean.slice(at);
}

export const baseName = (path) => decodeURIComponent(path.split(/[?#]/)[0].split('/').pop());
