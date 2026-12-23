import { kindOf } from './kind.js';

const API = 'https://api.github.com/repos/';
const ACCESS_KEY = 'compare-document:repo';
const PICTURE = /\.(png|jpe?g|gif|webp)$/i;

export function loadAccess(storage) {
  try {
    return JSON.parse(storage.getItem(ACCESS_KEY));
  } catch {
    return null;
  }
}

/** Keeps the repository name and access key on this device only. */
export function saveAccess(storage, { name, key }) {
  const access = {
    name: name
      .trim()
      .replace(/^https?:\/\/github\.com\//, '')
      .replace(/(\.git)?\/*$/, ''),
    key: key.trim(),
  };
  storage.setItem(ACCESS_KEY, JSON.stringify(access));
  return access;
}

export const forgetAccess = (storage) => storage.removeItem(ACCESS_KEY);

export const fileName = (path) => path.split('/').pop();

// btoa only takes single bytes, and iOS 9 has no TextEncoder.
const toBase64 = (text) => btoa(unescape(encodeURIComponent(text)));

function problem(status) {
  if (status === 401) return 'GitHub refused the access key. It may have expired.';
  if (status === 404) return 'Repository not found, or the access key does not include it.';
  if (status === 403 || status === 429) return 'GitHub refused. Check what the access key allows.';
  return `GitHub answered with error ${status}.`;
}

/**
 * The documents in one private GitHub repository. Every save is a commit.
 * `request` takes { method, url, headers, body, responseType } and resolves with { status, body }.
 */
export function createRepo({ name, key }, request) {
  async function call(method, path, { body, responseType = 'text', raw, allow = [] } = {}) {
    let answer;
    try {
      answer = await request({
        method,
        url: API + name + path,
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
        },
        body: body && JSON.stringify(body),
        responseType,
      });
    } catch {
      throw new Error('Could not reach GitHub. Check the connection.');
    }
    const { status } = answer;
    if ((status < 200 || status > 299) && !allow.includes(status)) throw new Error(problem(status));
    return answer;
  }

  // Safari may answer from its cache, which would hide a newer version.
  const fresh = () => `?t=${Date.now()}`;

  /** Checked before every use, so a book is never saved to a repository that became public. */
  async function branch() {
    const info = JSON.parse((await call('GET', fresh())).body);
    if (!info.private) throw new Error('This repository is public. Use a private one.');
    if (!info.permissions?.push) throw new Error('This access key can only read, not save.');
    return info.default_branch;
  }

  async function filesOn(branchName) {
    const path = `/git/trees/${encodeURIComponent(branchName)}${fresh()}&recursive=1`;
    const { status, body } = await call('GET', path, { allow: [409] });
    if (status === 409) return []; // Nothing committed yet.
    return JSON.parse(body)
      .tree.filter(({ type }) => type === 'blob')
      .map(({ path, sha }) => ({
        path,
        sha,
        kind: PICTURE.test(path) ? 'image' : kindOf(fileName(path)),
      }))
      .filter(({ kind }) => kind)
      .sort((a, b) => (a.path < b.path ? -1 : 1));
  }

  async function read(file, responseType = 'text') {
    return (await call('GET', `/git/blobs/${file.sha}`, { responseType, raw: true })).body;
  }

  async function save({ path, sha }, text) {
    const branchName = await branch();
    const { status, body } = await call(
      'PUT',
      `/contents/${path.split('/').map(encodeURIComponent).join('/')}`,
      {
        body: {
          message: `${sha ? 'Update' : 'Add'} ${fileName(path)}`,
          content: toBase64(text),
          branch: branchName,
          sha,
        },
        allow: [409, 422],
      },
    );
    if (status < 300) return { path, sha: JSON.parse(body).content.sha };

    // The file is not the version we opened: either our last answer got lost, or someone changed it.
    const current = (await filesOn(branchName)).find((file) => file.path === path);
    if (current && (await read(current)) === text) return { path, sha: current.sha };
    throw new Error(
      sha
        ? `${fileName(path)} was changed somewhere else, so it was not saved. Export a copy from Folder first, then open it again.`
        : `The folder already has a ${fileName(path)}, and it was not changed. Open that one instead.`,
    );
  }

  return { list: async () => filesOn(await branch()), read, save };
}
