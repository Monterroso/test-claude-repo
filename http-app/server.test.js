'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { createServer } = require('./server');

const server = createServer();
let base;

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test('GET /health reports ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /hello greets the world by default', async () => {
  const res = await fetch(`${base}/hello`);
  assert.deepEqual(await res.json(), { message: 'Hello, world!' });
});

test('GET /hello greets the given name', async () => {
  const res = await fetch(`${base}/hello?name=Ada`);
  assert.deepEqual(await res.json(), { message: 'Hello, Ada!' });
});

test('unknown paths return 404', async () => {
  const res = await fetch(`${base}/missing`);
  assert.equal(res.status, 404);
});

test('other methods return 405', async () => {
  const res = await fetch(`${base}/health`, { method: 'POST' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET');
});
