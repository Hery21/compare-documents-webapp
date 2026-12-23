/** What can run code or navigate on its own inside a parse5 tree. */
export const isScript = (node) =>
  node.tagName === 'script' ||
  (node.tagName === 'meta' &&
    node.attrs.some((a) => a.name === 'http-equiv' && /refresh/i.test(a.value)));

export const isActiveAttribute = ({ name, value }) =>
  /^on/i.test(name) || name === 'srcdoc' || /^\s*javascript:/i.test(value.replace(/[\t\n\r]/g, ''));

export const childrenOf = (node) => (node.content ?? node).childNodes ?? [];

export const hasActiveContent = (node) =>
  isScript(node) ||
  Boolean(node.attrs?.some(isActiveAttribute)) ||
  childrenOf(node).some(hasActiveContent);
