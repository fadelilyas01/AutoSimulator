import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server/index.mjs';

let server;
let baseUrl;

describe('Backend Proxy Security & Contract Tests (Offline)', () => {
  before(async () => {
    server = createAppServer();
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('responds 200 OK with security headers on /health/live and /api/health', async () => {
    for (const route of ['/health/live', '/health/ready', '/api/health']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('x-frame-options'), 'DENY');
      assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
      assert.equal(res.headers.get('cache-control'), 'no-store');
      const json = await res.json();
      assert.equal(json.status, 'ok');
    }
  });

  it('rejects invalid event payload with 400 Bad Request', async () => {
    const res = await fetch(`${baseUrl}/api/instructor/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'INVALID_EVENT', context: 'test' }),
    });
    assert.equal(res.status, 400);
  });

  it('rejects oversized payload (> 16 KB) with 413 Payload Too Large', async () => {
    const huge = 'x'.repeat(20 * 1024);
    const res = await fetch(`${baseUrl}/api/instructor/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'SPEEDING', context: huge }),
    });
    assert.equal(res.status, 413);
  });

  it('rejects unsupported HTTP method with 405 Method Not Allowed', async () => {
    const res = await fetch(`${baseUrl}/api/instructor/feedback`, { method: 'PUT' });
    assert.equal(res.status, 405);
  });

  it('returns 404 on unknown API endpoint', async () => {
    const res = await fetch(`${baseUrl}/api/unknown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 404);
  });

  it('returns neutral 404 on defensive honeypot probe paths (/admin, /.env)', async () => {
    for (const probePath of ['/admin', '/.env', '/wp-login.php']) {
      const res = await fetch(`${baseUrl}${probePath}`);
      assert.equal(res.status, 404, `Expected 404 for ${probePath}`);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    }
  });
});
