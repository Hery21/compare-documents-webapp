const PAGE_STYLE =
  "<meta name='viewport' content='width=device-width'><style>body{font:18px/1.65 'Iowan Old Style',Palatino,Georgia,serif;max-width:38rem;margin:0 auto;padding:2rem 1.5rem;color:#1c2430}img{max-width:100%;height:auto}pre{white-space:pre-wrap;font:inherit}</style>";

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function toHtml(file, kind) {
  if (kind === 'docx') {
    const { default: mammoth } = await import('mammoth');
    const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    return `<!DOCTYPE html><meta charset="utf-8">${PAGE_STYLE}${result.value}`;
  }
  const text = await file.text();
  if (kind === 'html') return text;
  if (kind === 'markdown') {
    const { marked } = await import('marked');
    return `<!DOCTYPE html>${PAGE_STYLE}${marked.parse(text)}`;
  }
  return `<!DOCTYPE html>${PAGE_STYLE}<pre>${escapeHtml(text)}</pre>`;
}

/** Shows the reference document read-only inside `container`. */
export async function showSource(container, file, kind) {
  if (kind === 'pdf') {
    const { showPdf } = await import('./pdf.js');
    return showPdf(container, file);
  }
  const frame = document.createElement('iframe');
  frame.sandbox = '';
  frame.title = file.name;
  container.replaceChildren(frame);
  frame.srcdoc = await toHtml(file, kind);
}
