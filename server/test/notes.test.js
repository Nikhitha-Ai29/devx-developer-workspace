const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, beforeEach, test } = require('node:test');

process.env.CORS_ORIGIN = 'http://localhost:3000';

const notePath = require.resolve('../src/models/Note');
const notes = new Map();
let sequence = 1;

const noteModelStub = {
  find(filter) {
    let result = Array.from(notes.values()).filter((note) => {
      if (filter.category && note.category !== filter.category) return false;
      if (
        filter.$or &&
        !filter.$or.some((clause) =>
          clause.title
            ? clause.title.test(note.title)
            : clause.content.test(note.content),
        )
      ) {
        return false;
      }
      return true;
    });

    return {
      sort() {
        result = result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return Promise.resolve(result.map((note) => ({ ...note, tags: [...note.tags] })));
      },
    };
  },
  findById(id) {
    const note = notes.get(id);
    return Promise.resolve(note ? { ...note, tags: [...note.tags] } : null);
  },
  async create(data) {
    const now = new Date().toISOString();
    const note = {
      _id: String(sequence++).padStart(24, '0'),
      category: '',
      tags: [],
      isPinned: false,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    notes.set(note._id, note);
    return { ...note, tags: [...note.tags] };
  },
  async findByIdAndUpdate(id, data) {
    const note = notes.get(id);
    if (!note) return null;
    Object.assign(note, data, { updatedAt: new Date().toISOString() });
    return { ...note, tags: [...note.tags] };
  },
  async findByIdAndDelete(id) {
    const note = notes.get(id);
    if (!note) return null;
    notes.delete(id);
    return { ...note, tags: [...note.tags] };
  },
};

require.cache[notePath] = {
  id: notePath,
  filename: notePath,
  loaded: true,
  exports: noteModelStub,
};

const app = require('../src/app');
let server;
let baseUrl;

function request(path, { method = 'GET', body } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request(
      `${baseUrl}${path}`,
      {
        method,
        headers: payload ? { 'content-type': 'application/json' } : {},
      },
      (res) => {
        let responseBody = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          responseBody += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: responseBody ? JSON.parse(responseBody) : null,
          });
        });
      },
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

beforeEach(() => {
  notes.clear();
  sequence = 1;
});

test('creates a note with defaults and reads it', async () => {
  const created = await request('/api/notes', {
    method: 'POST',
    body: { title: 'Release checklist', content: 'Verify the deployment', tags: ['release'] },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.title, 'Release checklist');
  assert.equal(created.body.category, '');
  assert.deepEqual(created.body.tags, ['release']);
  assert.equal(created.body.isPinned, false);
  assert.ok(created.body.createdAt);
  assert.ok(created.body.updatedAt);

  const fetched = await request(`/api/notes/${created.body._id}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body._id, created.body._id);
});

test('lists notes by title/content search and category', async () => {
  await noteModelStub.create({
    title: 'Release checklist',
    content: 'Confirm database migration',
    category: 'Engineering',
    tags: ['release'],
  });
  await noteModelStub.create({
    title: 'Meeting notes',
    content: 'Planning session',
    category: 'Planning',
  });

  const byTitle = await request('/api/notes?search=RELEASE');
  assert.equal(byTitle.status, 200);
  assert.equal(byTitle.body.length, 1);
  assert.equal(byTitle.body[0].category, 'Engineering');

  const byContent = await request('/api/notes?search=MIGRATION');
  assert.equal(byContent.status, 200);
  assert.equal(byContent.body.length, 1);

  const literalSearch = await request('/api/notes?search=.*');
  assert.equal(literalSearch.status, 200);
  assert.equal(literalSearch.body.length, 0);

  const category = await request('/api/notes?category=Planning');
  assert.equal(category.status, 200);
  assert.equal(category.body.length, 1);
  assert.equal(category.body[0].title, 'Meeting notes');
});

test('updates, pins, unpins, and deletes a note', async () => {
  const created = await noteModelStub.create({
    title: 'Design',
    content: 'Draft v1',
  });
  const updated = await request(`/api/notes/${created._id}`, {
    method: 'PATCH',
    body: { content: 'Draft v2', category: 'Product' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.content, 'Draft v2');
  assert.equal(updated.body.category, 'Product');

  const pinned = await request(`/api/notes/${created._id}/pin`, {
    method: 'PATCH',
    body: { isPinned: true },
  });
  assert.equal(pinned.status, 200);
  assert.equal(pinned.body.isPinned, true);

  const unpinned = await request(`/api/notes/${created._id}/pin`, {
    method: 'PATCH',
    body: { isPinned: false },
  });
  assert.equal(unpinned.status, 200);
  assert.equal(unpinned.body.isPinned, false);

  const deleted = await request(`/api/notes/${created._id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  assert.equal((await request(`/api/notes/${created._id}`)).status, 404);
});

test('rejects invalid notes, queries, pin requests, and identifiers', async () => {
  const invalidCreate = await request('/api/notes', {
    method: 'POST',
    body: { title: '  ', content: 'Valid content' },
  });
  assert.equal(invalidCreate.status, 400);

  const invalidTags = await request('/api/notes', {
    method: 'POST',
    body: { title: 'Title', content: 'Content', tags: 'not-an-array' },
  });
  assert.equal(invalidTags.status, 400);

  const invalidQuery = await request('/api/notes?unexpected=value');
  assert.equal(invalidQuery.status, 400);

  const invalidPin = await request(`/api/notes/${'a'.repeat(24)}/pin`, {
    method: 'PATCH',
    body: { isPinned: 'true' },
  });
  assert.equal(invalidPin.status, 400);

  assert.equal((await request('/api/notes/not-an-id')).status, 400);
  assert.equal((await request(`/api/notes/${'f'.repeat(24)}`)).status, 404);
});
