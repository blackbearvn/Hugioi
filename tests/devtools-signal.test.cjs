'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createDevtoolsProbe, isGuardExemptHost } = require('../client/platform/devtools-signal.js');
const normal = { active: true, visible: true, coarse: false, outerWidth: 1366, outerHeight: 855,
  innerWidth: 1366, innerHeight: 768, dpr: 1, scale: 1 };
const docked = { ...normal, innerWidth: 1000 };

test('only three stable consecutive docked samples confirm a signal', () => {
  for (const frame of [docked, { ...normal, innerHeight: 500 }]) {
    const probe = createDevtoolsProbe();
    assert.equal(probe.sample(frame), false);
    assert.equal(probe.sample(frame), false);
    assert.equal(probe.sample(frame), true);
  }
});

test('a normal sample, hidden tab, logout or mobile input breaks the confirmation streak', () => {
  for (const reset of [normal, { ...docked, visible: false }, { ...docked, active: false }, { ...docked, coarse: true }]) {
    const probe = createDevtoolsProbe();
    probe.sample(docked); probe.sample(docked);
    assert.equal(probe.sample(reset), false);
    assert.equal(probe.sample(docked), false);
    assert.equal(probe.sample(docked), false);
    assert.equal(probe.sample(docked), true);
  }
});

test('resize jitter, a changed screen density and changing dock orientation restart confirmation', () => {
  for (const changed of [{ ...docked, innerWidth: 900 }, { ...docked, dpr: 1.25 }, { ...normal, innerHeight: 500 }]) {
    const probe = createDevtoolsProbe();
    probe.sample(docked); probe.sample(docked);
    assert.equal(probe.sample(changed), false);
  }
});

test('ordinary chrome, browser zoom and pinch zoom do not produce a lock signal', () => {
  for (const frame of [normal, { ...normal, outerWidth: 1382 },
    { ...normal, innerWidth: 1093, innerHeight: 597, dpr: 1.25 },
    { ...normal, innerWidth: 1708, innerHeight: 960, dpr: 0.8 },
    { ...docked, scale: 1.5 }, { ...normal, innerWidth: 0 },
    { ...normal, outerWidth: NaN }]) {
    const probe = createDevtoolsProbe();
    for (let i = 0; i < 4; i++) assert.equal(probe.sample(frame), false);
  }
});

test('local and staging hosts are exempt but a production host remains eligible', () => {
  for (const host of ['localhost', '127.0.0.1', '127.0.0.2', '[::1]', 'preview.localhost', 'game.local', 'staging.hugioi.net', 'hugioi-staging.example.com'])
    assert.equal(isGuardExemptHost(host), true, host);
  for (const host of ['hugioi.net', 'hugioi.example.test', 'localhost.attacker.example'])
    assert.equal(isGuardExemptHost(host), false, host);
});
