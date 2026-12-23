import test from 'node:test';
import assert from 'node:assert/strict';
import { createRepo, forgetAccess, loadAccess, saveAccess } from '../src/core/repo.js';

const ACCESS = { name: 'someone/books', key: 'test-key' };
const INFO = { private: true, default_branch: 'main', permissions: { push: true } };
const TREE = {
  tree: [
    { type: 'tree', path: 'images', sha: 't1' },
    { type: 'blob', path: 'images/door.jpg', sha: 'i1' },
    { type: 'blob', path: 'bab-3.html', sha: 'h1' },
    { type: 'blob', path: 'README', sha: 'r1' },
    { type: 'blob', path: 'asli/chapter-3.pdf', sha: 'p1' },
  ],
};

/** Answers requests from a table of "METHOD /path", and keeps what was sent. */
function fakeGitHub(answers) {
  const sent = [];
  const request = async (call) => {
    sent.push(call);
    const path = call.url.replace('https://api.github.com/repos/someone/books', '').split('?')[0];
    const answer = answers[`${call.method} ${path}`] ?? { status: 404, body: '{}' };
    if (answer instanceof Error) throw answer;
    return typeof answer.body === 'object'
      ? { ...answer, body: JSON.stringify(answer.body) }
      : answer;
  };
  return { sent, repo: createRepo(ACCESS, request) };
}

const ok = (body) => ({ status: 200, body });

test('lists documents and pictures, not other files', async () => {
  const { repo, sent } = fakeGitHub({ 'GET ': ok(INFO), 'GET /git/trees/main': ok(TREE) });
  assert.deepEqual(await repo.list(), [
    { path: 'asli/chapter-3.pdf', sha: 'p1', kind: 'pdf' },
    { path: 'bab-3.html', sha: 'h1', kind: 'html' },
    { path: 'images/door.jpg', sha: 'i1', kind: 'image' },
  ]);
  assert.equal(sent[0].headers.Authorization, 'Bearer test-key');
});

test('an empty repository has no files', async () => {
  const { repo } = fakeGitHub({
    'GET ': ok(INFO),
    'GET /git/trees/main': { status: 409, body: '{}' },
  });
  assert.deepEqual(await repo.list(), []);
});

test('refuses a public repository, for reading and for saving', async () => {
  const { repo, sent } = fakeGitHub({ 'GET ': ok({ ...INFO, private: false }) });
  await assert.rejects(repo.list(), /public/);
  await assert.rejects(repo.save({ path: 'bab-3.html', sha: 'h1' }, 'x'), /public/);
  assert.ok(sent.every(({ method }) => method === 'GET'));
});

test('refuses a key that cannot save', async () => {
  const { repo } = fakeGitHub({ 'GET ': ok({ ...INFO, permissions: { push: false } }) });
  await assert.rejects(repo.list(), /only read/);
});

test('saving commits the text as UTF-8 and returns the new version', async () => {
  const { repo, sent } = fakeGitHub({
    'GET ': ok(INFO),
    'PUT /contents/bab%20satu/caf%C3%A9.html': ok({ content: { sha: 'h2' } }),
  });
  const saved = await repo.save({ path: 'bab satu/café.html', sha: 'h1' }, '<p>“Pintu” é</p>');
  assert.deepEqual(saved, { path: 'bab satu/café.html', sha: 'h2' });
  const body = JSON.parse(sent.at(-1).body);
  assert.equal(Buffer.from(body.content, 'base64').toString('utf8'), '<p>“Pintu” é</p>');
  assert.equal(body.sha, 'h1');
  assert.equal(body.branch, 'main');
  assert.equal(body.message, 'Update café.html');
});

test('a new file is added without an earlier version', async () => {
  const { repo, sent } = fakeGitHub({
    'GET ': ok(INFO),
    'PUT /contents/new.html': { status: 201, body: { content: { sha: 'n1' } } },
  });
  assert.equal((await repo.save({ path: 'new.html' }, 'x')).sha, 'n1');
  const body = JSON.parse(sent.at(-1).body);
  assert.equal(body.message, 'Add new.html');
  assert.equal('sha' in body, false);
});

test('never overwrites a version saved somewhere else', async () => {
  const { repo } = fakeGitHub({
    'GET ': ok(INFO),
    'GET /git/trees/main': ok(TREE),
    'GET /git/blobs/h1': ok('their text'),
    'PUT /contents/bab-3.html': { status: 409, body: '{}' },
  });
  await assert.rejects(repo.save({ path: 'bab-3.html', sha: 'h0' }, 'my text'), /changed/);
});

test('a save that went through although the answer was lost counts as saved', async () => {
  const { repo } = fakeGitHub({
    'GET ': ok(INFO),
    'GET /git/trees/main': ok(TREE),
    'GET /git/blobs/h1': ok('my text'),
    'PUT /contents/bab-3.html': { status: 409, body: '{}' },
  });
  assert.equal((await repo.save({ path: 'bab-3.html', sha: 'h0' }, 'my text')).sha, 'h1');
});

test('explains a refused key, a wrong name and a lost connection', async () => {
  const failing = (answer) => fakeGitHub({ 'GET ': answer }).repo.list();
  await assert.rejects(failing({ status: 401, body: '{}' }), /access key/);
  await assert.rejects(failing({ status: 404, body: '{}' }), /not found/);
  await assert.rejects(failing(new Error('offline')), /reach GitHub/);
});

test('remembers the access until it is forgotten, and accepts a pasted link', () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  assert.equal(loadAccess(storage), null);
  saveAccess(storage, { name: ' https://github.com/someone/books.git ', key: ' test-key ' });
  assert.deepEqual(loadAccess(storage), ACCESS);
  forgetAccess(storage);
  assert.equal(loadAccess(storage), null);
});
