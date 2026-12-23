const NO_SCRIPTS = `<meta http-equiv="Content-Security-Policy" content="script-src 'none'">`;

/**
 * Stops scripts in an opened document from running inside the preview frame. The policy goes
 * ahead of all markup (the parser moves it into <head>), so nothing can run before it.
 */
export function blockScripts(html) {
  const at = /^\s*<!doctype[^>]*>/i.exec(html)?.[0].length ?? 0;
  return html.slice(0, at) + NO_SCRIPTS + html.slice(at);
}

export const baseName = (path) => decodeURIComponent(path.split(/[?#]/)[0].split('/').pop());
