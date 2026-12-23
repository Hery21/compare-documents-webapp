import { loadDraft, saveDraft } from './core/draft.js';
import { kindOf } from './core/kind.js';
import { createCodeEditor } from './editor/code.js';
import { showInFrame } from './viewers/frame.js';
import { showEditablePreview } from './viewers/preview.js';
import { showSource } from './viewers/source.js';

const $ = (selector) => document.querySelector(selector);
const preview = $('#preview');
const code = $('#code');
const status = $('#status');

const images = new Map();
let draft = null; // { name, text, dirty }
let view = 'preview';

const editor = createCodeEditor(code, (text) => setText(text));

function setText(text) {
  if (text === draft.text) return;
  draft = { ...draft, text, dirty: true };
  persist();
}

function persist() {
  status.value = saveDraft(localStorage, draft)
    ? 'Saved in this browser'
    : 'Autosave failed: export often';
}

async function render(nextView) {
  if (!draft) return;
  const kind = kindOf(draft.name);
  view = kind === 'text' ? 'code' : nextView;

  $('#target-hint').hidden = true;
  preview.hidden = view !== 'preview';
  code.hidden = view !== 'code';
  $('#preview-button').ariaPressed = view === 'preview';
  $('#code-button').ariaPressed = view === 'code';
  $('#preview-button').disabled = kind === 'text';
  $('#format-button').disabled = kind !== 'html' || view !== 'code';
  $('#code-button').disabled = false;
  $('#export-button').disabled = false;

  if (view === 'code') {
    editor.open(draft.text, kind === 'html');
  } else if (kind === 'html') {
    await showEditablePreview(preview, draft.text, images, setText);
  } else {
    const { marked } = await import('marked');
    await showInFrame(preview, marked.parse(draft.text));
  }
}

async function openTranslation(files) {
  const document = files.find((file) => !file.type.startsWith('image/'));
  for (const file of files) {
    if (file !== document) images.set(file.name, URL.createObjectURL(file));
  }
  if (document) {
    if (!['html', 'markdown', 'text'].includes(kindOf(document.name))) {
      status.value = 'The translation must be HTML, Markdown or text';
      return;
    }
    if (draft?.dirty && !confirm(`Discard the unexported changes to ${draft.name}?`)) return;
    const text = (await document.text()).replace(/\r\n?/g, '\n');
    draft = { name: document.name, text, dirty: false };
    persist();
  }
  await render(view);
}

function exportTranslation() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([draft.text], { type: 'text/plain;charset=utf-8' }));
  link.download = draft.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  draft = { ...draft, dirty: false };
  persist();
  status.value = `Exported ${draft.name}`;
}

$('#source-input').addEventListener('change', async ({ target }) => {
  const [file] = target.files;
  target.value = '';
  if (!file) return;
  const kind = kindOf(file.name);
  if (!kind) {
    status.value = 'Unsupported source format';
    return;
  }
  status.value = `Opening ${file.name}…`;
  try {
    await showSource($('#source'), file, kind);
    status.value = `Opened ${file.name}`;
    showPane('source');
  } catch (error) {
    status.value = `Could not open ${file.name}: ${error.message}`;
  }
});

$('#target-input').addEventListener('change', async ({ target }) => {
  const files = [...target.files];
  target.value = '';
  if (!files.length) return;
  showPane('target');
  await openTranslation(files);
});

function showPane(pane) {
  $('main').dataset.pane = pane;
  for (const button of document.querySelectorAll('.tabs button')) {
    button.ariaPressed = button.dataset.pane === pane;
  }
}

for (const button of document.querySelectorAll('.tabs button')) {
  button.addEventListener('click', () => showPane(button.dataset.pane));
}
$('#preview-button').addEventListener('click', () => render('preview'));
$('#code-button').addEventListener('click', () => render('code'));
$('#format-button').addEventListener('click', async () => {
  try {
    await editor.format();
  } catch (error) {
    status.value = `Cannot format: ${error.message.split('\n')[0]}`;
  }
});
$('#export-button').addEventListener('click', exportTranslation);

for (const id of ['#preview-button', '#code-button', '#format-button', '#export-button']) {
  $(id).disabled = true;
}
showPane('target');
draft = loadDraft(localStorage);
if (draft) {
  status.value = `Restored ${draft.name}`;
  render(view);
}
