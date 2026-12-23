import { baseName } from './previewHtml.js';

const LOADS_BY_ITSELF = /^([a-z][a-z\d+.-]*:|\/\/)/i;

/** File names of relative pictures in the translation that the user has not picked. */
export function missingImages(paths, picked) {
  const names = paths.filter((path) => path && !LOADS_BY_ITSELF.test(path)).map(baseName);
  return [...new Set(names)].filter((name) => !picked.has(name));
}

export function describeSave({ dirty }, stored) {
  if (!stored) return { text: 'Autosave failed, export now', warn: true };
  return dirty
    ? { text: 'Translation, changes not exported', warn: true }
    : { text: 'Translation, no changes to export', warn: false };
}
