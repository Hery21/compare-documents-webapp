import { loadDraft, saveDraft } from './core/draft.js';
import { kindOf } from './core/kind.js';
import { createRepo, fileName, forgetAccess, loadAccess, saveAccess } from './core/repo.js';
import { otherTheme, readTheme, saveTheme } from './core/theme.js';
import { describeSave } from './core/ui.js';
import { paintSprites, write } from './pixels/paint.js';
import { readFile } from './platform/readFile.js';
import { request } from './platform/request.js';
import { showInFrame } from './viewers/frame.js';
import { showEditablePreview } from './viewers/preview.js';
import { showSource } from './viewers/source.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const preview = $('#preview');
const code = $('#code');

const images = new Map();
let draft = null; // { name, text, dirty, file }, where file is its { path, sha } in the folder
let repo = null; // The connected folder, if any
let saving = false;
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
  const state = describeSave(draft, stored, Boolean(repo));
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

async function openTranslation(files, inFolder) {
  if (saving) {
    toast('Still saving. Try again in a moment.');
    return;
  }
  const doc = files.find((file) => !file.type.startsWith('image/'));
  for (const file of files) {
    if (file !== doc) images.set(file.name, URL.createObjectURL(file));
  }
  if (doc) {
    if (!['html', 'markdown', 'text'].includes(kindOf(doc.name))) {
      toast('The translation must be HTML, Markdown or text.', { error: true });
      return;
    }
    if (draft?.dirty && !confirm(`Discard the unsaved changes to ${draft.name}?`)) return;
    const text = (await readFile(doc)).replace(/\r\n?/g, '\n');
    draft = { name: doc.name, text, dirty: false, file: inFolder };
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
$('#export-button').addEventListener('click', () => (repo ? saveToFolder() : exportTranslation()));

/** Shows whether documents live in a folder: the main button saves there, or exports without one. */
function connect(access) {
  repo = access && createRepo(access, request);
  $('#connect').hidden = Boolean(repo);
  $('#disconnect').hidden = !repo;
  write($('#export-button'), repo ? 'Save' : 'Export');
  if (draft) persist();
}

async function saveToFolder() {
  if (saving) return;
  saving = true;
  const { text } = draft;
  toast('Saving…');
  try {
    const file = await repo.save(draft.file || { path: draft.name }, text);
    // Anything typed while saving is still unsaved.
    draft = { ...draft, file, dirty: draft.text !== text };
    persist();
    toast(`Saved ${draft.name}`);
  } catch (error) {
    toast(error.message, { error: true });
  } finally {
    saving = false;
  }
}

/** Downloads one file of the folder as if it had been picked. */
async function download(file) {
  const blob = await repo.read(file, 'blob');
  // iOS 9 cannot create File objects, but everything here only needs the name.
  blob.name = fileName(file.path);
  return blob;
}

async function openFromFolder(side, file, files) {
  $('#folder').hidden = true;
  toast(`Opening ${fileName(file.path)}…`);
  try {
    const doc = await download(file);
    if (side === 'source') {
      await openSource(doc);
      return;
    }
    const text = await readFile(doc);
    const used = files.filter(
      ({ kind, path }) =>
        kind === 'image' &&
        !images.has(fileName(path)) &&
        (text.includes(fileName(path)) || text.includes(encodeURIComponent(fileName(path)))),
    );
    for (const picture of used) {
      const blob = await download(picture);
      images.set(blob.name, URL.createObjectURL(blob));
    }
    showPane('target');
    await openTranslation([doc], { path: file.path, sha: file.sha });
  } catch (error) {
    toast(error.message, { error: true });
  }
}

function fileRow(file, files) {
  const row = document.createElement('li');
  const name = document.createElement('span');
  name.textContent = file.path;
  row.appendChild(name);
  const editable = ['html', 'markdown', 'text'].includes(file.kind);
  for (const [side, label] of [
    ['source', 'Original'],
    ['target', 'Translation'],
  ]) {
    if (side === 'target' && !editable) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Open ${file.path} as ${label.toLowerCase()}`);
    button.setAttribute('data-letters', label);
    row.appendChild(button);
    button.addEventListener('click', () => openFromFolder(side, file, files));
  }
  return row;
}

async function showFolder() {
  const state = $('#folder-state');
  const list = $('#files');
  $('#folder').hidden = false;
  $('#export-copy').hidden = !repo || !draft;
  list.textContent = '';
  state.textContent = repo ? 'Looking in the folder…' : '';
  if (!repo) return;
  try {
    const files = await repo.list();
    const documents = files.filter(({ kind }) => kind !== 'image');
    state.textContent = documents.length
      ? 'Open a file as the original or as the translation.'
      : 'Nothing here yet. Import a translation and tap Save to add it.';
    list.textContent = '';
    for (const file of documents) list.appendChild(fileRow(file, files));
    paint(); // Letters take their colour from the page, so only once the rows are in it.
  } catch (error) {
    state.textContent = error.message;
  }
}

for (const button of $$('.folder-button')) button.addEventListener('click', showFolder);
$('#folder-close').addEventListener('click', () => ($('#folder').hidden = true));
$('#export-copy').addEventListener('click', () => {
  $('#folder').hidden = true;
  exportTranslation();
});
$('#disconnect').addEventListener('click', () => {
  if (!confirm('Forget the access key on this device? You would have to enter it again.')) return;
  forgetAccess(localStorage);
  connect(null);
  showFolder();
});
$('#connect').addEventListener('submit', async (event) => {
  event.preventDefault();
  const access = { name: $('#repo-name').value, key: $('#repo-key').value };
  if (!access.name.trim() || !access.key.trim()) {
    $('#folder-state').textContent = 'Fill in the repository and the access key.';
    return;
  }
  $('#folder-state').textContent = 'Connecting…';
  try {
    // Tried before it is remembered, so a typing mistake can be corrected in place.
    await createRepo(saveAccess({ setItem() {} }, access), request).list();
    connect(saveAccess(localStorage, access));
    $('#repo-key').value = '';
    await showFolder();
  } catch (error) {
    $('#folder-state').textContent = error.message;
  }
});

showPane('target');
applyTheme(readTheme(localStorage, matchMedia('(prefers-color-scheme: dark)').matches));
draft = loadDraft(localStorage);
connect(loadAccess(localStorage));
if (draft) {
  persist();
  render(view);
} else {
  showSave(true);
}
