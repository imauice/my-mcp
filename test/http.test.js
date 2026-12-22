import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer, serveHttp, textResponse, jsonResponse, errorResponse } from '../build/index.js';

const factory = () => createServer({ name: 'http-test', version: '1.0.0' });

async function withHttpServer(options, fn) {
  const listener = await serveHttp(factory, { port: 0, ...options });
  try {
    const address = listener.address();
    assert.ok(address && typeof address !== 'string');
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => listener.close(err => err ? reject(err) : resolve()));
  }
}

test('server factory creates independent server instances', () => {
  assert.notEqual(factory(), factory());
});

test('response helpers produce MCP tool results', () => {
  assert.deepEqual(textResponse('hello'), { content: [{ type: 'text', text: 'hello' }] });
  assert.equal(jsonResponse({ answer: 42 }).content[0].text, '{"answer":42}');
  assert.equal(errorResponse('failed').isError, true);
});

test('HTTP health endpoint responds with JSON', async () => {
  await withHttpServer({}, async base => {
    const response = await fetch(`${base}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  });
});

test('HTTP supports custom endpoint and health path', async () => {
  await withHttpServer({ path: '/custom-mcp', healthPath: '/ready' }, async base => {
    const health = await fetch(`${base}/ready`);
    assert.equal(health.status, 200);
    const missing = await fetch(`${base}/health`);
    assert.equal(missing.status, 404);
  });
});

test('health endpoint can be disabled', async () => {
  await withHttpServer({ healthPath: false }, async base => {
    const response = await fetch(`${base}/health`);
    assert.equal(response.status, 404);
  });
});

test('HTTP middleware protects MCP route', async () => {
  const deny = (_req, res) => res.status(401).json({ error: 'unauthorized' });
  await withHttpServer({ middleware: [deny] }, async base => {
    const response = await fetch(`${base}/mcp`, { method: 'POST' });
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: 'unauthorized' });
  });
});

test('HTTP MCP endpoint is mounted', async () => {
  await withHttpServer({}, async base => {
    const response = await fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.notEqual(response.status, 404);
  });
});

test('invalid HTTP options reject before listening', async () => {
  for (const options of [
    { port: -1 }, { port: 65536 }, { port: 1.5 },
    { path: 'mcp' }, { healthPath: 'health' },
    { path: '/mcp', healthPath: '/mcp' }
  ]) {
    await assert.rejects(serveHttp(factory, options));
  }
});
