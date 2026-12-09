'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { localTestUrl } = require('./helpers/postgres-fixture.cjs');

test('real Postgres fixtures accept loopback or local Unix sockets only', () => {
  for (const value of [
    'postgresql://test@127.0.0.1:5432/postgres',
    'postgresql://test@localhost/postgres',
    'postgresql://test@[::1]/postgres',
    'postgresql://test@localhost/postgres?host=%2Ftmp%2Fhugioi-test-socket'
  ]) assert.ok(localTestUrl(value) instanceof URL);
  for (const value of [
    '', 'https://localhost/postgres', 'postgresql://test@remote.invalid/postgres',
    'postgresql://test@127.0.0.1/postgres?host=remote.invalid',
    'postgresql://test@127.0.0.1/postgres?host=127.0.0.1%2Cremote.invalid'
  ]) assert.throws(() => localTestUrl(value));
});

test('a duplicate host query parameter cannot redirect a local fixture to a hosted database', () => {
  assert.throws(() => localTestUrl('postgresql://test@127.0.0.1/postgres?host=127.0.0.1&host=remote.invalid'));
});
