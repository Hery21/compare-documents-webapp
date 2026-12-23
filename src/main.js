import { loadDraft, saveDraft } from './core/draft.js';
import { kindOf } from './core/kind.js';
import { otherTheme, readTheme, saveTheme } from './core/theme.js';
import { describeSave } from './core/ui.js';
import { readFile } from './platform/readFile.js';
import { showInFrame } from './viewers/frame.js';
import { showEditablePreview } from './viewers/preview.js';
import { showSource } from './viewers/source.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const preview = $('#preview');
const code = $('#code');

const images = new Map();
let draft = null; // { name, text, dirty }
let view = 'preview';
let toastTimer;

let editor;

async function loadEditor() {
  if (editor) return editor;
  const { createCodeEditor } = import.meta.env.LEGACY
    ? await import('./editor/codeLegacy.js')
    : await import('./editor/code.js');
  editor = createCodeEditor(code, setText);
  return editor;
}

/** Short messages; errors stay longer so there is time to read them. */
function toast(message, { error = false } = {}) {
  const box = $('#toast');
  clearTimeout(toastTimer);
  box.textContent = message;
  box.hidden = false;
  box.classList.toggle('error', error);
  toastTimer = setTimeout(() => (box.hidden = true), error ? 8000 : 3000);
}

function setText(text) {
  if (text === draft.text) return;
  draft = { ...draft, text, dirty: true };
  persist();
}

function persist() {
  const state = describeSave(draft, saveDraft(localStorage, draft));
  $('#save-state').textContent = state.text;
  $('#save-state').classList.toggle('warn', state.warn);
}

function showMissing(names) {
  $('#missing').hidden = !names.length;
  const count = names.length === 1 ? '1 picture is' : `${names.length} pictures are`;
  $('#missing-text').textContent = `${count} missing: ${names.join(', ')}`;
}

async function render(nextView) {
  if (!draft) return;
  const kind = kindOf(draft.name);
  view = kind === 'text' ? 'code' : nextView;

  $('#target-name').textContent = draft.name;
  $('#target-empty').hidden = true;
  for (const element of $$('.needs-draft')) element.hidden = false;
  preview.hidden = view !== 'preview';
  code.hidden = view !== 'code';
  $('#preview-button').setAttribute('aria-pressed', view === 'preview');
  $('#code-button').setAttribute('aria-pressed', view === 'code');
  $('#preview-button').hidden = kind === 'text';
  $('#format-button').hidden = kind !== 'html' || view !== 'code';
  showMissing([]);

  if (view === 'code') {
    (await loadEditor()).open(draft.text, kind === 'html');
  } else if (kind === 'html') {
    showMissing(await showEditablePreview(preview, draft.text, images, setText));
  } else {
    const { marked } = await import('marked');
    await showInFrame(preview, marked.parse(draft.text));
  }
}

async function openTranslation(files) {
  const doc = files.find((file) => !file.type.startsWith('image/'));
  for (const file of files) {
    if (file !== doc) images.set(file.name, URL.createObjectURL(file));
  }
  if (doc) {
    if (!['html', 'markdown', 'text'].includes(kindOf(doc.name))) {
      toast('The translation must be HTML, Markdown or text.', { error: true });
      return;
    }
    if (draft?.dirty && !confirm(`Discard the unexported changes to ${draft.name}?`)) return;
    const text = (await readFile(doc)).replace(/\r\n?/g, '\n');
    draft = { name: doc.name, text, dirty: false };
    persist();
  }
  await render(view);
}

async function openSource(file) {
  const kind = kindOf(file.name);
  if (!kind) {
    toast('The source must be PDF, Word (.docx), HTML, Markdown or text.', { error: true });
    return;
  }
  showPane('source');
  toast(`Importing ${file.name}…`);
  try {
    await showSource($('#source-view'), file, kind);
    $('#source-name').textContent = file.name;
    toast(`Imported ${file.name}`);
  } catch (error) {
    toast(`Could not import ${file.name}: ${error.message}`, { error: true });
  }
}

function markExported(message) {
  draft = { ...draft, dirty: false };
  persist();
  toast(message);
}

function exportTranslation() {
  // Safari before iOS 13 cannot download a file, so the text is offered for copying instead.
  if (!('download' in HTMLAnchorElement.prototype)) {
    $('#copy-text').value = draft.text;
    $('#copy').hidden = false;
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([draft.text], { type: 'text/plain;charset=utf-8' }));
  link.download = draft.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  markExported(`Exported ${draft.name}`);
}

$('#copy-done').addEventListener('click', () => {
  $('#copy').hidden = true;
  markExported('Marked as exported');
});
$('#copy-cancel').addEventListener('click', () => ($('#copy').hidden = true));

function showPane(pane) {
  $('main').dataset.pane = pane;
  for (const button of $$('[data-pane][type]')) {
    button.setAttribute('aria-pressed', button.dataset.pane === pane);
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  for (const button of $$('.theme-toggle')) {
    button.textContent = theme === 'dark' ? 'Light' : 'Dark';
    button.setAttribute('aria-label', `Switch to ${otherTheme(theme)} theme`);
  }
}

let theme = readTheme(localStorage, matchMedia('(prefers-color-scheme: dark)').matches);
applyTheme(theme);
for (const button of $$('.theme-toggle')) {
  button.addEventListener('click', () => {
    theme = otherTheme(theme);
    saveTheme(localStorage, theme);
    applyTheme(theme);
  });
}

for (const button of $$('[data-opens]')) {
  button.addEventListener('click', () => document.getElementById(button.dataset.opens).click());
}
$('#source-input').addEventListener('change', async ({ target }) => {
  const [file] = target.files;
  target.value = '';
  if (file) await openSource(file);
});
$('#target-input').addEventListener('change', async ({ target }) => {
  const files = [...target.files];
  target.value = '';
  if (!files.length) return;
  showPane('target');
  await openTranslation(files);
});
for (const button of $$('[data-pane][type]')) {
  button.addEventListener('click', () => showPane(button.dataset.pane));
}
$('#preview-button').addEventListener('click', () => render('preview'));
$('#code-button').addEventListener('click', () => render('code'));
$('#format-button').addEventListener('click', async () => {
  try {
    await editor.format();
  } catch {
    toast('Fix the problems listed under the code, then format again.', { error: true });
  }
});
$('#export-button').addEventListener('click', exportTranslation);

showPane('target');
draft = loadDraft(localStorage);
if (draft) {
  persist();
  render(view);
}
