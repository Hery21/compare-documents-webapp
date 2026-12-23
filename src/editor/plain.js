import { formatHtml, lintHtml } from '../core/html.js';

/** Code view for old Safari, which cannot run CodeMirror: a text box and a problem list. */
export function createCodeEditor(parent, onChange) {
  let box;
  let problems;
  let isHtml;
  let timer;

  const lint = () => {
    const found = isHtml ? lintHtml(box.value) : [];
    problems.textContent = found.map(({ line, message }) => `Line ${line}: ${message}`).join('\n');
    problems.hidden = !found.length;
  };

  return {
    open(text, html) {
      isHtml = html;
      parent.textContent = '';
      box = document.createElement('textarea');
      box.className = 'plain-code';
      box.setAttribute('aria-label', 'Translation code');
      box.setAttribute('autocorrect', 'off');
      box.setAttribute('autocapitalize', 'off');
      box.spellcheck = false;
      box.value = text;
      problems = document.createElement('pre');
      problems.className = 'problems';
      parent.appendChild(box);
      parent.appendChild(problems);
      box.addEventListener('input', () => {
        onChange(box.value);
        clearTimeout(timer);
        // Linting a whole book on every key is too slow for an old iPad.
        timer = setTimeout(lint, 1500);
      });
      lint();
    },
    async format() {
      box.value = await formatHtml(box.value);
      onChange(box.value);
      lint();
    },
  };
}
