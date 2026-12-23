import { loadDraft, saveDraft } from './core/draft.js';
import { kindOf } from './core/kind.js';
import { otherTheme, readTheme, saveTheme } from './core/theme.js';
import { describeSave } from './core/ui.js';
import { paintSprites, write } from './pixels/paint.js';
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
let theme;
let mood = 'none';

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
  showSave(saveDraft(localStorage, draft));
}

function showSave(stored) {
  const state = describeSave(draft, stored);
  const line = $('#save-state');
  if (line.getAttribute('data-letters') === state.text) return;
  line.classList.toggle('warn', Boolean(state.warn));
  write(line, state.text);
  mood = state.mood;
  paintRoom();
}

/** Objects shrink where the screen is short or narrow, so the documents keep the room. */
function paintRoom() {
  const small = window.innerHeight < 700 || window.innerWidth < 600;
  paintSprites({ mood, evening: theme === 'dark' }, small ? 3 : 4);
}

/** Writes each document's name on its tab, in the space its buttons leave free. */
function showNames() {
  for (const tab of $$('[data-name]')) {
    const room = tab.parentNode.clientWidth - tab.nextElementSibling.offsetWidth;
    tab.title = tab.dataset.name;
    write(tab, tab.dataset.name, room - 60);
  }
}

function paint() {
  for (const element of $$('[data-letters]:not([data-name])')) {
    write(element, element.getAttribute('data-letters'));
  }
  showNames();
  paintRoom();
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

  $('#target-name').dataset.name = draft.name;
  $('#target-empty').hidden = true;
  $('[data-again="target"]').hidden = false;
  $('#export-button').disabled = false;
  preview.hidden = view !== 'preview';
  code.hidden = view !== 'code';
  $('#view-button').hidden = kind === 'text';
  write($('#view-button'), view === 'code' ? 'Preview' : 'Code');
  $('#format-button').hidden = kind !== 'html' || view !== 'code';
  showNames();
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
    $('#source-name').dataset.name = file.name;
    $('[data-again="source"]').hidden = false;
    showNames();
    toast(`Imported ${file.name}`);
  } catch (error) {
    toast(`Could not import ${file.name}: ${error.message}`, { error: true });
  }
}

async function importFiles(side, files) {
  if (!files.length) return;
  if (side === 'source') {
    await openSource(files[0]);
    return;
  }
  showPane('target');
  try {
    await openTranslation(files);
  } catch (error) {
    toast(`Could not import ${files[0].name}: ${error.message}`, { error: true });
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
  showNames();
}

function applyTheme(next) {
  theme = next;
  document.documentElement.setAttribute('data-theme', theme);
  $('meta[name="theme-color"]').content = theme === 'dark' ? '#463a68' : '#d6cdee';
  $('#lamp').setAttribute('aria-label', `Lamp: switch to ${otherTheme(theme)} theme`);
  paint();
}

$('#lamp').addEventListener('click', () => {
  applyTheme(otherTheme(theme));
  saveTheme(localStorage, theme);
});
window.addEventListener('resize', paint);

/** Each picker covers its button, as Safari may ignore a hidden one opened by script. */
for (const input of $$('[data-imports]')) {
  // Cleared before picking, so the same file can be picked again.
  input.addEventListener('click', () => (input.value = ''));
  input.addEventListener('change', () => importFiles(input.dataset.imports, [...input.files]));
}
for (const button of $$('[data-pane][type]')) {
  button.addEventListener('click', () => showPane(button.dataset.pane));
}
$('#view-button').addEventListener('click', () => render(view === 'code' ? 'preview' : 'code'));
$('#format-button').addEventListener('click', async () => {
  try {
    await editor.format();
  } catch {
    toast('Fix the problems listed under the code, then format again.', { error: true });
  }
});
$('#export-button').addEventListener('click', exportTranslation);

showPane('target');
applyTheme(readTheme(localStorage, matchMedia('(prefers-color-scheme: dark)').matches));
draft = loadDraft(localStorage);
if (draft) {
  persist();
  render(view);
} else {
  showSave(true);
}
