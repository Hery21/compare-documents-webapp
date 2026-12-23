import { baseName } from './previewHtml.js';

const LOADS_BY_ITSELF = /^([a-z][a-z\d+.-]*:|\/\/)/i;

/** File names of relative pictures in the translation that the user has not picked. */
export function missingImages(paths, picked) {
  const names = paths.filter((path) => path && !LOADS_BY_ITSELF.test(path)).map(baseName);
  return [...new Set(names)].filter((name) => !picked.has(name));
}

/** The status line, and the mood of the memory card beside it. */
export function describeSave(draft, stored, inFolder = false) {
  const [verb, done] = inFolder ? ['save', 'saved'] : ['export', 'exported'];
  if (!draft) return { text: 'Nothing to save yet.', mood: 'none' };
  if (!stored) return { text: `Autosave failed, ${verb} now`, mood: 'edit', warn: true };
  return draft.dirty
    ? { text: `Changes not ${done}`, mood: 'edit' }
    : { text: `Nothing new to ${verb}`, mood: 'done' };
}
