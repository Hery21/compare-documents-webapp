import htmlhint from 'htmlhint';
import * as htmlPlugin from 'prettier/plugins/html';
import * as cssPlugin from 'prettier/plugins/postcss';
import { format } from 'prettier/standalone';

export const formatHtml = (source) =>
  format(source, { parser: 'html', plugins: [htmlPlugin, cssPlugin], printWidth: 100 });

export const lintHtml = (source) =>
  htmlhint.HTMLHint.verify(source).map(({ line, col, message, type }) => ({
    line,
    col,
    message,
    severity: type,
  }));
