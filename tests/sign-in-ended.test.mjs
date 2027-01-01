import test from 'node:test';
import assert from 'node:assert/strict';

test('a sign-in refused by the host reloads the page and leaves one notice', async (t) => {
  const saved = {};
  for (const key of ['fetch', 'location', 'sessionStorage']) saved[key] = Object.getOwnPropertyDescriptor(globalThis, key);
  const set = (key, value) => Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  const store = new Map();
  let reloads = 0;
  let pingStatus = 200;
  set('sessionStorage', {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  });
  set('location', { protocol: 'https:', reload: () => { reloads++; } });
  set('fetch', async (url) => url === '/api/auth/password'
    ? { ok: true, status: 200, json: async () => ({ session: 'a'.repeat(64) }) }
    : { ok: pingStatus === 200, status: pingStatus });
  t.mock.timers.enable({ apis: ['setInterval'] });
  const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
  try {
    const { login, logout, sessionHeaders, takeSignInEnded } = await import('../web/api.js');
    assert.equal(await login('password'), true);
    t.mock.timers.tick(30000);
    await flush();
    assert.equal(reloads, 0);
    assert.equal(takeSignInEnded(), false);

    pingStatus = 401;
    t.mock.timers.tick(30000);
    await flush();
    assert.equal(reloads, 1);
    assert.deepEqual(sessionHeaders(), {});
    assert.equal(takeSignInEnded(), true);
    assert.equal(takeSignInEnded(), false);

    // Logging out on purpose is not reported as an ended sign-in.
    await login('password');
    logout();
    assert.equal(takeSignInEnded(), false);
  } finally {
    for (const [key, desc] of Object.entries(saved)) {
      if (desc) Object.defineProperty(globalThis, key, desc);
      else delete globalThis[key];
    }
  }
});
