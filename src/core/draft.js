const KEY = 'compare-document:draft';

/** Returns false when the browser refuses to store (quota, private mode). */
export function saveDraft(storage, draft) {
  try {
    storage.setItem(KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft(storage) {
  try {
    return JSON.parse(storage.getItem(KEY));
  } catch {
    return null;
  }
}
