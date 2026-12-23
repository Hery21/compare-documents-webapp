const NO_SCRIPTS = `<meta http-equiv="Content-Security-Policy" content="script-src 'none'">`;

/** Stops scripts in an opened document from running inside the preview frame. */
export function blockScripts(html) {
  const anchor = /<head(\s[^>]*)?>/i.exec(html) ?? /^\s*<!doctype[^>]*>/i.exec(html);
  const at = anchor ? anchor.index + anchor[0].length : 0;
  return html.slice(0, at) + NO_SCRIPTS + html.slice(at);
}

export const baseName = (path) => decodeURIComponent(path.split(/[?#]/)[0].split('/').pop());
