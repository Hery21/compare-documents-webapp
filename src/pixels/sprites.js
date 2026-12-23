// The room's objects, drawn as rectangles on a small pixel grid.
const PALETTE = {
  k: '#2e2447',
  lav: '#c9bfe8',
  lav2: '#a99bd4',
  mint: '#b5e0cd',
  mint2: '#8cc4ae',
  cream: '#f6ecd6',
  cream2: '#dfcfae',
  pink: '#e8b7c4',
  pink2: '#cf93a6',
  blue: '#8ba1cc',
  blue2: '#5f76a5',
  paper: '#fffdf6',
  lcd: '#c3d6bd',
};

const box = (r, x, y, w, h, fill, hi, lo) => {
  r('k', x + 1, y, w - 2, h);
  r('k', x, y + 1, w, h - 2);
  r(fill, x + 1, y + 1, w - 2, h - 2);
  r(hi, x + 1, y + 1, w - 2, 1);
  r(lo, x + 1, y + h - 2, w - 2, 1);
  r(lo, x + w - 2, y + 2, 1, h - 3);
};

// Everyone gets the same straight mouth. Only the eyes ever move.
const face = (r, x, y, mood) => {
  const look = mood === 'edit' ? 1 : 0;
  const height = mood === 'done' ? 1 : 2;
  r('k', x + look, y + 2 - height, 2, height);
  r('k', x + 7 + look, y + 2 - height, 2, height);
  r('k', x + 3, y + 5, 3, 1);
};

/** Width, height and a drawing function that may use palette names for colours. */
const sprite = (width, height, draw) => [
  width,
  height,
  (rect, state) => draw((color, ...area) => rect(PALETTE[color] || color, ...area), state),
];

export const SPRITES = {
  // The memory card's lights are pink for unexported changes and mint once exported.
  card: sprite(19, 20, (r, { mood }) => {
    r('k', 1, 0, 15, 20);
    r('k', 0, 1, 16, 18);
    r('k', 15, 2, 4, 17);
    r('k', 15, 2, 3, 18);
    r('blue', 1, 1, 14, 18);
    r('blue', 15, 3, 3, 16);
    r('lav', 1, 1, 14, 1);
    r('blue2', 1, 18, 17, 1);
    r('blue2', 17, 4, 1, 15);

    for (let i = 0; i < 3; i++) r('cream2', 3 + i * 4, 2, 2, 2);
    r('k', 2, 5, 14, 10);
    r('cream', 3, 6, 12, 8);
    face(r, 4, 7, mood);
    for (let i = 0; i < 4; i++)
      r(mood === 'done' ? 'mint' : mood === 'edit' && i < 3 ? 'pink' : 'k', 3 + i * 3, 16, 2, 2);
  }),
  // A plant that has seen better days.
  plant: sprite(14, 25, (r) => {
    r('k', 1, 17, 11, 8);
    r('k', 0, 16, 13, 3);
    r('pink', 1, 17, 11, 1);
    r('pink', 2, 19, 9, 5);
    r('pink2', 9, 19, 2, 5);
    r('mint2', 6, 7, 1, 9);
    r('mint2', 1, 8, 5, 2);
    r('mint', 1, 8, 3, 1);
    r('mint2', 0, 10, 2, 3);
    r('mint2', 7, 10, 5, 2);
    r('mint', 9, 10, 3, 1);
    r('mint2', 11, 12, 2, 3);
  }),
  // On, playing nothing.
  radio: sprite(26, 25, (r) => {
    r('k', 22, 5, 1, 8);
    r('k', 21, 4, 3, 2);
    box(r, 0, 12, 26, 13, 'cream', 'paper', 'cream2');
    r('k', 2, 15, 8, 8);
    r('lav2', 3, 16, 6, 6);
    r('k', 4, 17, 1, 1);
    r('k', 6, 17, 1, 1);
    r('k', 5, 19, 1, 1);
    r('k', 7, 19, 1, 1);
    r('k', 12, 15, 11, 4);
    r('lcd', 13, 16, 9, 2);
    r('pink2', 19, 16, 1, 2);
    r('pink', 13, 21, 2, 2);
    r('blue', 17, 21, 2, 2);
    r('mint2', 21, 21, 2, 2);
  }),
  // Lit in the evening, with stepped dots of light on the wall.
  lamp: sprite(42, 25, (r, { evening }) => {
    for (let y = 0; evening && y < 25; y++) {
      for (let x = 0; x < 42; x++) {
        const distance = Math.hypot((x + 0.5 - 21) / 1.7, y - 11.5);
        if (distance < 8 || (distance < 10.5 && (x + y) % 2 === 0)) r('#75648a', x, y);
        else if (distance < 12.5 && x % 2 === 0 && y % 2 === 0) r('#66567e', x, y);
      }
    }
    r('k', 16, 5, 10, 2);
    r('k', 14, 7, 14, 3);
    r('k', 12, 10, 18, 5);
    const shade = evening ? 'cream' : 'lav2';
    r(shade, 17, 6, 8, 1);
    r(shade, 15, 7, 12, 3);
    r(shade, 13, 10, 16, 4);
    r(evening ? 'cream2' : 'blue2', 13, 13, 16, 1);
    r(evening ? 'paper' : 'lav', 16, 7, 3, 3);
    r('k', 20, 15, 2, 8);
    r('k', 16, 23, 10, 2);
    r('pink2', 17, 23, 8, 1);
  }),
  drawer: sprite(44, 24, (r) => {
    box(r, 5, 0, 34, 14, 'lav2', 'lav', 'blue2');
    r('k', 8, 4, 28, 9);
    r('#54488a', 9, 5, 26, 8);
    box(r, 1, 11, 42, 13, 'mint', 'paper', 'mint2');
    r('k', 17, 16, 10, 3);
    r('cream', 18, 16, 8, 2);
  }),
  typewriter: sprite(44, 30, (r, { mood }) => {
    r('k', 11, 0, 22, 12);
    r('cream', 12, 1, 20, 11);
    r('cream2', 30, 1, 2, 11);
    r('k', 3, 9, 38, 5);
    r('blue2', 4, 10, 36, 3);
    r('k', 1, 8, 3, 7);
    r('k', 40, 8, 3, 7);
    box(r, 5, 13, 34, 9, 'pink', 'paper', 'pink2');
    face(r, 17, 14, mood);
    box(r, 2, 21, 40, 9, 'pink2', 'pink', 'blue2');
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 8; x++) r('cream', 6 + x * 4 + y, 23 + y * 3, 2, 2);
  }),
};
