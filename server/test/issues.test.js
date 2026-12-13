const assert = require('node:assert/strict');
const http = require('node:http');
const { after, before, beforeEach, test } = require('node:test');

process.env.CORS_ORIGIN = 'http://localhost:3000';

const issuePath = require.resolve('../src/models/Issue');
const records = new Map();
let nextId = 1;

function clone(value) {
  return value ? { ...value } : null;
}

const issueModelStub = {
  find(filter) {
    let found = Array.from(records.values()).filter((issue) => {
      if (filter.status && issue.status !== filter.status) return false;
      if (filter.priority && issue.priority !== filter.priority) return false;
      if (
        filter.$or &&
        !filter.$or.some((condition) =>
          condition.title
            ? condition.title.test(issue.title)
            : condition.description.test(issue.description),
        )
      ) {
        return false;
      }
      return true;
    });

    return {
      sort() {
        found = found.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return Promise.resolve(found.map(clone));
      },
    };
  },
  findById(id) {
    return Promise.resolve(clone(records.get(id)));
  },
  async create(data) {
    const now = new Date().toISOString();
    const issue = {
      _id: String(nextId++).padStart(24, '0'),
      status: 'Open',
      priority: 'Medium',
      category: '',
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    records.set(issue._id, issue);
    return clone(issue);
  },
  async findByIdAndUpdate(id, data) {
    const issue = records.get(id);
    if (!issue) return null;
    Object.assign(issue, data, { updatedAt: new Date().toISOString() });
    return clone(issue);
  },
  async findByIdAndDelete(id) {
    const issue = records.get(id);
    if (!issue) return null;
    records.delete(id);
    return clone(issue);
  },
};

require.cache[issuePath] = {
  id: issuePath,
  filename: issuePath,
  loaded: true,
  exports: issueModelStub,
};

const app = require('../src/app');
let server;
let baseUrl;

function request(path, { method = 'GET', body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request(
      `${baseUrl}${path}`,
      {
        method,
        headers: {
          ...(payload ? { 'content-type': 'application/json' } : {}),
          ...headers,
        },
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
            headers: res.headers,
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
  records.clear();
  nextId = 1;
});

test('creates an issue with default status and priority', async () => {
  const response = await request('/api/issues', {
    method: 'POST',
    body: { title: 'Login failure', description: 'Login screen returns an error' },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.title, 'Login failure');
  assert.equal(response.body.status, 'Open');
  assert.equal(response.body.priority, 'Medium');
  assert.ok(response.body.createdAt);
  assert.ok(response.body.updatedAt);
});

test('lists issues with case-insensitive title/description search and filters', async () => {
  await issueModelStub.create({
    title: 'Checkout issue',
    description: 'Payment gateway timeout',
    status: 'In Progress',
    priority: 'High',
  });
  await issueModelStub.create({
    title: 'Profile issue',
    description: 'Avatar missing',
    status: 'Open',
    priority: 'Low',
  });

  const searched = await request('/api/issues?search=GATEWAY');
  assert.equal(searched.status, 200);
  assert.equal(searched.body.length, 1);
  assert.equal(searched.body[0].title, 'Checkout issue');

  const titleSearch = await request('/api/issues?search=CHECKOUT');
  assert.equal(titleSearch.status, 200);
  assert.equal(titleSearch.body.length, 1);
  assert.equal(titleSearch.body[0].title, 'Checkout issue');

  const literalSearch = await request('/api/issues?search=.*');
  assert.equal(literalSearch.status, 200);
  assert.equal(literalSearch.body.length, 0);

  const filtered = await request('/api/issues?status=In%20Progress&priority=High');
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.length, 1);
  assert.equal(filtered.body[0].title, 'Checkout issue');
});

test('gets, updates, and deletes an issue', async () => {
  const created = await issueModelStub.create({
    title: 'Search bug',
    description: 'Search result is incomplete',
  });
  const id = created._id;

  const fetched = await request(`/api/issues/${id}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body._id, id);

  const updated = await request(`/api/issues/${id}`, {
    method: 'PATCH',
    body: { status: 'Resolved', priority: 'Critical' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, 'Resolved');
  assert.equal(updated.body.priority, 'Critical');

  const deleted = await request(`/api/issues/${id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body._id, id);
  assert.equal((await request(`/api/issues/${id}`)).status, 404);
});

test('rejects invalid input and reports missing records', async () => {
  const invalidCreate = await request('/api/issues', {
    method: 'POST',
    body: { title: '', description: 'Description', status: 'Unknown' },
  });
  assert.equal(invalidCreate.status, 400);

  const invalidFilter = await request('/api/issues?priority=Urgent');
  assert.equal(invalidFilter.status, 400);

  const invalidId = await request('/api/issues/not-an-object-id');
  assert.equal(invalidId.status, 400);

  const missing = await request(`/api/issues/${'f'.repeat(24)}`);
  assert.equal(missing.status, 404);
});

test('rejects requests from origins outside the configured CORS origin', async () => {
  const response = await request('/api/issues', {
    headers: { origin: 'https://untrusted.example' },
  });
  assert.equal(response.status, 403);
});
