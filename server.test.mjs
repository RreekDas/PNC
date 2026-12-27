import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './server.mjs';

async function withServer(distDir, run) {
  const app = createApp(distDir);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('health endpoint returns ok with security headers', async () => {
  await withServer(path.resolve('dist'), async (baseUrl) => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-powered-by'), null);
    const body = await res.json();
    assert.deepEqual(body, { status: 'ok' });
  });
});

test('serves built index.html on root and SPA fallback routes', async () => {
  const distDir = path.resolve('dist');
  assert.equal(fs.existsSync(path.join(distDir, 'index.html')), true, 'dist/index.html must exist');

  await withServer(distDir, async (baseUrl) => {
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    const rootHtml = await rootRes.text();
    assert.match(rootHtml, /PURUSATTYAMAM NET COM/i);

    const deepRes = await fetch(`${baseUrl}/subscribers/profile`);
    assert.equal(deepRes.status, 200);
    const deepHtml = await deepRes.text();
    assert.match(deepHtml, /<div id="root"><\/div>/);
  });
});

test('returns 503 with helpful message if dist build is missing', async () => {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portal-empty-dist-'));
  try {
    await withServer(emptyDir, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/`);
      assert.equal(res.status, 503);
      const text = await res.text();
      assert.match(text, /npm run build/);
    });
  } finally {
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});
