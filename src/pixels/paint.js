import { canDraw, columnsOf, fitName } from './letters.js';
import { SPRITES } from './sprites.js';

export const LETTER_SCALE = 2;
const LETTER_HEIGHT = 8;

/** A canvas with real pixels for the screen, as iOS 9 blurs a small canvas that is stretched. */
function resize(canvas, width, height, scale) {
  const density = Math.ceil(window.devicePixelRatio || 1);
  canvas.width = width * scale * density;
  canvas.height = height * scale * density;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  const context = canvas.getContext('2d');
  context.scale(scale * density, scale * density);
  return (color, x, y, w = 1, h = 1) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
}

function wordCanvas(word, color) {
  const canvas = document.createElement('canvas');
  const columns = columnsOf(word);
  canvas.setAttribute('aria-hidden', 'true');
  const rect = resize(canvas, columns.length, LETTER_HEIGHT, LETTER_SCALE);
  columns.forEach((bits, x) => {
    for (let y = 0; y < LETTER_HEIGHT; y++) if (bits & (1 << y)) rect(color, x, y);
  });
  return canvas;
}

/**
 * Shows `text` in pixel letters in the element's own colour, shortened to `width` pixels.
 * The full text stays in the page for screen readers. Text we have no letters for stays plain.
 */
export function write(element, text, width = Infinity) {
  element.setAttribute('data-letters', text);
  element.textContent = text;
  if (!canDraw(text)) return;
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = text;
  element.textContent = '';
  element.appendChild(label);
  const { color } = getComputedStyle(element);
  for (const word of fitName(text, width / LETTER_SCALE).split(' ')) {
    if (word) element.appendChild(wordCanvas(word, color));
  }
}

export function paintSprites(state, scale) {
  for (const canvas of document.querySelectorAll('canvas[data-sprite]')) {
    const [width, height, draw] = SPRITES[canvas.getAttribute('data-sprite')];
    draw(resize(canvas, width, height, scale), state);
  }
}
