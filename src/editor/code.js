import { html } from '@codemirror/lang-html';
import { syntaxHighlighting } from '@codemirror/language';
import { forceLinting, linter, lintGutter, openLintPanel } from '@codemirror/lint';
import { EditorView } from '@codemirror/view';
import { classHighlighter } from '@lezer/highlight';
import { basicSetup } from 'codemirror';
import { formatHtml, lintHtml } from '../core/html.js';

const htmlLinter = linter((view) => {
  const { doc } = view.state;
  return lintHtml(doc.toString()).map(({ line, col, message, severity }) => {
    const { from, to } = doc.line(line);
    return { from: Math.min(from + col - 1, to), to, message, severity };
  });
});

export function createCodeEditor(parent, onChange) {
  let view;

  return {
    /** Starts a fresh editing session (new undo history). */
    open(text, isHtml) {
      view?.destroy();
      view = new EditorView({
        doc: text,
        parent,
        extensions: [
          basicSetup,
          // Class names instead of fixed colours, so styles.css can theme both editors.
          syntaxHighlighting(classHighlighter),
          EditorView.lineWrapping,
          isHtml ? [html(), htmlLinter, lintGutter()] : [],
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChange(update.state.doc.toString());
          }),
        ],
      });
    },
    /** Replaces the whole text as a single undoable step. */
    async format() {
      const before = view.state.doc.toString();
      let after;
      try {
        after = await formatHtml(before);
      } catch (error) {
        // The lint markers may be far off screen, so list the problems where they can be tapped.
        forceLinting(view);
        openLintPanel(view);
        throw error;
      }
      if (after !== before && view.state.doc.toString() === before) {
        view.dispatch({ changes: { from: 0, to: before.length, insert: after } });
      }
    },
  };
}
