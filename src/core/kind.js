const KINDS = {
  pdf: 'pdf',
  docx: 'docx',
  html: 'html',
  htm: 'html',
  md: 'markdown',
  markdown: 'markdown',
  txt: 'text',
};

export const kindOf = (name) => KINDS[name.split('.').pop().toLowerCase()] ?? null;
