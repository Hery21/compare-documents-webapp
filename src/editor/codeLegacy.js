import CodeMirror from 'codemirror5';
import 'codemirror5/lib/codemirror.css';
import 'codemirror5/mode/htmlmixed/htmlmixed.js';
import { formatHtml, lintHtml } from '../core/html.js';

/** Code view for old Safari, which cannot run CodeMirror 6: version 5 and a problem list. */
export function createCodeEditor(parent, onChange) {
  let editor;
  let problems;
  let isHtml;
  let timer;

  const lint = () => {
    const found = isHtml ? lintHtml(editor.getValue()) : [];
    problems.textContent = '';
    for (const { line, col, message } of found) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `Line ${line}: ${message}`;
      button.addEventListener('click', () => {
        editor.setCursor({ line: line - 1, ch: col - 1 });
        editor.focus();
      });
      problems.appendChild(button);
    }
    problems.hidden = !found.length;
  };

  return {
    open(text, html) {
      clearTimeout(timer);
      isHtml = html;
      parent.textContent = '';
      editor = CodeMirror(parent, {
        value: text,
        mode: html ? 'htmlmixed' : null,
        lineNumbers: true,
        lineWrapping: true,
      });
      problems = document.createElement('div');
      problems.className = 'problems';
      parent.appendChild(problems);
      editor.on('change', () => {
        onChange(editor.getValue());
        clearTimeout(timer);
        // Linting a whole book on every key is too slow for an old iPad.
        timer = setTimeout(lint, 1500);
      });
      lint();
      editor.refresh();
    },
    async format() {
      const before = editor.getValue();
      const after = await formatHtml(before);
      if (after !== before && editor.getValue() === before) editor.setValue(after);
    },
  };
}
