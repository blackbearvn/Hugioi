const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { resolve } = require('node:path');
const { stripTypeScriptTypes } = require('node:module');

const source = path => require('./helpers/client-source.js').clientSource(path);
const config = stripTypeScriptTypes(source('client/config/public.ts'))
  .replaceAll('import.meta.env', 'testEnv');
const supabase = source('client/auth/supabase.js');
const captcha = source('client/auth/captcha.js');
const url = 'https://test-only.supabase.co';
const key = 'sb_publishable_' + 'testFixtureOnly123';
const sitekey = '12345678-1234-1234-1234-123456789abc';
const valid = { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key };

function load(testEnv, overrides = {}) {
  const sandbox = vm.createContext({
    testEnv, atob, URLSearchParams,
    HU_HCAPTCHA_SITEKEY: sitekey,
    fetch: () => assert.fail('Unexpected network request'),
    ...overrides,
  });
  if (testEnv) vm.runInContext(config, sandbox);
  vm.runInContext(supabase, sandbox);
  vm.runInContext(captcha, sandbox);
  return sandbox;
}

test('configured URL and key reach the adapter; CAPTCHA uses the configured sitekey', async () => {
  const sandbox = load({ ...valid, VITE_SUPABASE_URL: ' ' + url + '/ ', VITE_HCAPTCHA_SITEKEY: sitekey }, {
    fetch: async (target, options) => {
      assert.equal(target, url + '/auth/v1/signup');
      assert.equal(options.headers.apikey, key);
      return { ok: true, text: async () => '{"ok":true}' };
    },
    hcaptcha: { render: (_, options) => { assert.equal(options.sitekey, sitekey); return 0; } },
  });
  assert.equal(sandbox.HU_SUPABASE.publishableKey, key);
  assert.equal((await sandbox.HU_SUPABASE.signup('test@gmail.com', 'test-password')).ok, true);
  const container = { hidden: true };
  await sandbox.HU_CAPTCHA.mount(container);
  assert.equal(container.hidden, false);
});

test('missing configuration rejects cleanly without old defaults', async () => {
  for (const env of [undefined, {}, { VITE_SUPABASE_URL: url }, { VITE_SUPABASE_PUBLISHABLE_KEY: key }]) {
    const { HU_SUPABASE, HU_CAPTCHA } = load(env);
    await assert.rejects(HU_SUPABASE.user(), /Thiếu cấu hình đăng nhập/);
    await assert.rejects(HU_SUPABASE.login('test@example.com', 'test-password'), /VITE_SUPABASE_URL/);
    await assert.rejects(HU_SUPABASE.loginGoogle(), /VITE_SUPABASE_URL/);
    assert.equal(HU_CAPTCHA.enabled, false);
  }
  assert.equal(load({}).HU_SUPABASE.publishableKey, '');
});

test('concurrent CAPTCHA preparation creates one widget and preserves one-use tokens', async () => {
  let renders = 0, resets = 0, callbacks;
  const sandbox = load({ ...valid, VITE_HCAPTCHA_SITEKEY: sitekey }, {
    hcaptcha: {
      render: (_, options) => { renders++; callbacks = options; return 0; },
      reset: widget => { assert.equal(widget, 0); resets++; }
    }
  });
  const container = { hidden: true };
  await Promise.all([sandbox.HU_CAPTCHA.mount(container), sandbox.HU_CAPTCHA.mount(container)]);
  assert.equal(renders, 1);
  callbacks.callback('verified-token');
  assert.equal(sandbox.HU_CAPTCHA.token(), 'verified-token');
  callbacks['expired-callback']();
  assert.equal(sandbox.HU_CAPTCHA.token(), '');
  callbacks.callback('next-token');
  sandbox.HU_CAPTCHA.reset();
  assert.equal(sandbox.HU_CAPTCHA.token(), '');
  assert.equal(resets, 1);
});

test('auth landing does not mount CAPTCHA until the player interacts with a form', async () => {
  const nodes = new Map(), listeners = new Map();
  const getElementById = id => {
    if (!nodes.has(id)) nodes.set(id, {
      dataset: {}, querySelectorAll: () => [], setAttribute() {}, reset() {},
      addEventListener(type, fn) { listeners.set(id + ':' + type, fn); }
    });
    return nodes.get(id);
  };
  const sandbox = load({ ...valid, VITE_HCAPTCHA_SITEKEY: sitekey }, {
    location: { protocol: 'https:', search: '', hash: '' },
    document: { getElementById, querySelectorAll: () => [], body: { toggleAttribute() {}, classList: { remove() {} } } }
  });
  let mounts = 0;
  sandbox.HU_CAPTCHA.mount = async () => { mounts++; };
  vm.runInContext(source('client/auth/auth.js'), sandbox);
  sandbox.HU_AUTH.boot();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(mounts, 0);
  listeners.get('authGate:focusin')({ target: { closest: () => getElementById('authForm') } });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(mounts, 1);
});

test('invalid URL or key is rejected and invalid CAPTCHA is disabled', async () => {
  await assert.rejects(load({ ...valid, VITE_SUPABASE_URL: 'http://wrong.invalid' }).HU_SUPABASE.user(), /VITE_SUPABASE_URL/);
  for (const invalid of ['placeholder', 'sb_secret_fake_only', 'header.' + Buffer.from('{"role":"service_role"}').toString('base64url') + '.signature']) {
    await assert.rejects(load({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: invalid }).HU_SUPABASE.user(), /VITE_SUPABASE_PUBLISHABLE_KEY/);
  }
  const anon = 'header.' + Buffer.from('{"role":"anon"}').toString('base64url') + '.signature';
  assert.equal(await load({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: anon }).HU_SUPABASE.user(), null);
  const { HU_CAPTCHA } = load({ ...valid, VITE_HCAPTCHA_SITEKEY: 'invalid' });
  assert.equal(HU_CAPTCHA.enabled, false);
  await HU_CAPTCHA.mount({});
});

test('auth boot leaves the login gate visible and shows a safe configuration fallback', async () => {
  const nodes = new Map();
  const getElementById = id => {
    if (!nodes.has(id)) nodes.set(id, { dataset: {}, querySelectorAll: () => [], addEventListener() {}, reset() {}, setAttribute() {} });
    return nodes.get(id);
  };
  const sandbox = load({}, {
    location: { protocol: 'https:', search: '', hash: '' },
    document: { getElementById, querySelectorAll: () => [], body: { toggleAttribute() {}, classList: { remove() {} } } },
  });
  vm.runInContext(source('client/auth/auth.js'), sandbox);
  sandbox.HU_AUTH.boot();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(getElementById('authGate').hidden, false);
  assert.equal(getElementById('authConsentGate').hidden, true);
  assert.equal(getElementById('authUnavailable').hidden, false);
  assert.equal(getElementById('authTabs').hidden, true);
  assert.equal(getElementById('authTabPanel').hidden, true);
  assert.equal(getElementById('authMessage').textContent, '');
});

test('password recovery sends a generic reset request with a PKCE redirect', async () => {
  const storage = new Map(), calls = [];
  const sandbox = load(valid, {
    crypto: webcrypto,
    TextEncoder,
    btoa,
    location: { protocol: 'https:', hostname: 'game.example', origin: 'https://game.example', pathname: '/', search: '', hash: '' },
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    fetch: async (target, options) => {
      calls.push({ target, options });
      return { ok: true, text: async () => '' };
    }
  });
  assert.equal(await sandbox.HU_SUPABASE.requestPasswordReset('test@example.com'), true);
  assert.match(calls[0].target, /^https:\/\/test-only\.supabase\.co\/auth\/v1\/recover\?redirect_to=https%3A%2F%2Fgame\.example%2F$/);
  const body = JSON.parse(calls[0].options.body);
  assert.equal(body.email, 'test@example.com');
  assert.equal(body.code_challenge_method, 's256');
  assert.match(body.code_challenge, /^[A-Za-z0-9_-]+$/);
  assert.match(storage.get('huGioiPasswordRecoveryPkceV1'), /verifier/);
});

test('implicit recovery links only create a password-reset session and clear it after update', async () => {
  const storage = new Map(), calls = [], history = [];
  const sandbox = load(valid, {
    location: {
      protocol: 'https:', hostname: 'game.example', origin: 'https://game.example', pathname: '/', search: '',
      hash: '#access_token=recovery-access&refresh_token=recovery-refresh&type=recovery&expires_in=3600'
    },
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    history: { replaceState: (_, __, value) => history.push(value) },
    fetch: async (target, options) => {
      calls.push({ target, options });
      return { ok: true, text: async () => '{}' };
    }
  });
  assert.equal(await sandbox.HU_SUPABASE.user(), null);
  assert.equal(sandbox.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(JSON.stringify(await sandbox.HU_SUPABASE.updatePassword('new-password-123')), '{}');
  assert.equal(sandbox.HU_SUPABASE.isPasswordRecovery(), false);
  assert.equal(storage.has('huGioiSupabaseSessionV1'), false);
  assert.equal(history[0], '/');
  assert.equal(calls[0].target, valid.VITE_SUPABASE_URL + '/auth/v1/user');
  assert.equal(JSON.parse(calls[0].options.body).password, 'new-password-123');
  assert.equal(calls[1].target, valid.VITE_SUPABASE_URL + '/auth/v1/logout');
});

test('PKCE recovery callback exchanges the one-time code before showing the reset form', async () => {
  const storage = new Map([
    ['huGioiPasswordRecoveryPkceV1', JSON.stringify({ verifier: 'a'.repeat(64), redirect: 'https://game.example/', created: Date.now() })]
  ]);
  const calls = [], history = [];
  const sandbox = load(valid, {
    location: { protocol: 'https:', hostname: 'game.example', origin: 'https://game.example', pathname: '/', search: '?code=reset-code', hash: '' },
    sessionStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    history: { replaceState: (_, __, value) => history.push(value) },
    fetch: async (target, options) => {
      calls.push({ target, options });
      return { ok: true, text: async () => JSON.stringify({ access_token: 'pkce-access', refresh_token: 'pkce-refresh', expires_in: 3600 }) };
    }
  });
  assert.equal(await sandbox.HU_SUPABASE.user(), null);
  assert.equal(sandbox.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(history[0], '/');
  assert.equal(calls[0].target, valid.VITE_SUPABASE_URL + '/auth/v1/token?grant_type=pkce');
  assert.equal(JSON.parse(calls[0].options.body).auth_code, 'reset-code');
  assert.equal(storage.has('huGioiPasswordRecoveryPkceV1'), false);
});

test('password recovery survives opening the email in a fresh tab and stays out of remembered login', async () => {
  const session = new Map(), local = new Map([
    ['huGioiRememberSessionV1', JSON.stringify({ refresh_token: 'old-remembered-session', until: Date.now() + 60_000 })]
  ]);
  const storage = map => ({
    getItem: key => map.get(key) || null,
    setItem: (key, value) => map.set(key, value),
    removeItem: key => map.delete(key)
  });
  const origin = { protocol: 'https:', hostname: 'game.example', origin: 'https://game.example', pathname: '/' };
  const requester = load(valid, {
    crypto: webcrypto, TextEncoder, btoa, location: origin,
    sessionStorage: storage(session), localStorage: storage(local),
    fetch: async () => ({ ok: true, text: async () => '' })
  });
  await requester.HU_SUPABASE.requestPasswordReset('test@example.com');
  assert.match(local.get('huGioiPasswordRecoveryPkceV1'), /verifier/);

  const tabSession = new Map(), history = [];
  const tab = load(valid, {
    TextEncoder, location: { ...origin, search: '?code=reset-code', hash: '' },
    sessionStorage: storage(tabSession), localStorage: storage(local),
    history: { replaceState: (_, __, value) => history.push(value) },
    fetch: async target => ({
      ok: true,
      text: async () => target.endsWith('/auth/v1/token?grant_type=pkce')
        ? JSON.stringify({ access_token: 'recovery-access', refresh_token: 'recovery-refresh', expires_at: 1 })
        : '{}'
    })
  });
  assert.equal(await tab.HU_SUPABASE.user(), null);
  assert.equal(tab.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(local.has('huGioiRememberSessionV1'), false);
  assert.equal(tabSession.has('huGioiPasswordRecoverySessionV1'), true);
  assert.equal(history[0], '/');

  const reload = load(valid, {
    location: origin, sessionStorage: storage(tabSession), localStorage: storage(local),
    fetch: async target => ({ ok: true, text: async () => target.endsWith('/auth/v1/token?grant_type=refresh_token')
      ? JSON.stringify({ access_token: 'rotated-recovery-access', refresh_token: 'rotated-recovery-refresh', expires_in: 3600 })
      : assert.fail('Recovery reload must not fetch the ordinary user profile') })
  });
  assert.equal(reload.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(await reload.HU_SUPABASE.user(), null);
  assert.equal(await reload.HU_SUPABASE.accessToken(), 'rotated-recovery-access');
  assert.equal(reload.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(tabSession.has('huGioiPasswordRecoverySessionV1'), true);
  assert.equal(local.has('huGioiRememberSessionV1'), false);
});

test('a blocked recovery marker never restores the reset session as a normal login', async () => {
  const session = new Map(), local = new Map();
  const blockedSessionStorage = {
    getItem: key => session.get(key) || null,
    setItem: (key, value) => {
      if (key === 'huGioiPasswordRecoverySessionV1') throw Error('storage unavailable');
      session.set(key, value);
    },
    removeItem: key => session.delete(key)
  };
  const sandbox = load(valid, {
    location: {
      protocol: 'https:', hostname: 'game.example', origin: 'https://game.example', pathname: '/', search: '',
      hash: '#access_token=recovery-access&refresh_token=recovery-refresh&type=recovery&expires_in=3600'
    },
    sessionStorage: blockedSessionStorage,
    localStorage: {
      getItem: key => local.get(key) || null,
      setItem: (key, value) => local.set(key, value),
      removeItem: key => local.delete(key)
    },
    history: { replaceState() {} },
    fetch: async () => assert.fail('In-memory recovery should not request a normal user profile')
  });
  assert.equal(await sandbox.HU_SUPABASE.user(), null);
  assert.equal(sandbox.HU_SUPABASE.isPasswordRecovery(), true);
  assert.equal(session.has('huGioiSupabaseSessionV1'), false);
  assert.equal(session.has('huGioiPasswordRecoverySessionV1'), false);
});

test('đăng ký chỉ nhận email cá nhân phổ biến, loại business/edu/gov/lạ/temp mail và địa chỉ +', () => {
  const vm = require('node:vm'), fs = require('node:fs');
  const ctx = { window: {}, console }; ctx.window = ctx; ctx.globalThis = ctx;
  vm.runInNewContext(source('client/auth/supabase.js'), ctx);
  const bad = ctx.HU_SUPABASE.signupEmailError;
  for (const ok of ['a.b@gmail.com', 'Nguyen@Outlook.com', 'x1@yahoo.com.vn', 'me@icloud.com', 'q@proton.me']) assert.equal(bad(ok), '', ok);
  for (const no of ['a@congty.com', 'sv@hust.edu.vn', 'a@mof.gov.vn', 'a@mailinator.com', 'a@10minutemail.com', 'a@gmail.xyz', 'a+tag@gmail.com', 'khong-hop-le']) assert.notEqual(bad(no), '', no);
});
