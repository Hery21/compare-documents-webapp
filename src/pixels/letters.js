// 5x7 pixel letters from space to z: two hex digits per column, lowest bit at the top.
const FONT = `
  0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300
  001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402
  3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907
  3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906
  3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173
  7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E
  7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F
  6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040
  0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78
  7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438
  FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C
  4428102844 4C9090907C 4464544C44`
  .trim()
  .split(/\s+/);

const glyphOf = (letter) => FONT[letter.charCodeAt(0) - 32];

export const canDraw = (text) => [...text].every(glyphOf);

function columnsOfLetter(letter) {
  if (letter === ' ') return [0, 0, 0];
  const columns = glyphOf(letter)
    .match(/../g)
    .map((hex) => parseInt(hex, 16));
  while (!columns[0]) columns.shift();
  while (!columns[columns.length - 1]) columns.pop();
  return columns;
}

/** One number per pixel column; each set bit is a pixel to fill. */
export function columnsOf(text) {
  const columns = [];
  for (const letter of text) {
    if (columns.length) columns.push(0);
    columns.push(...columnsOfLetter(letter));
  }
  return columns;
}

/** Shortens a file name to `width` columns, keeping its extension. */
export function fitName(name, width) {
  if (columnsOf(name).length <= width) return name;
  const extension = (/\.\w{1,5}$/.exec(name) || [''])[0];
  let start = name.slice(0, name.length - extension.length);
  let short;
  do {
    start = start.slice(0, -1);
    short = `${start.trim()}..${extension}`;
  } while (start.length > 1 && columnsOf(short).length > width);
  return short;
}
