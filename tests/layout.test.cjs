'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pickLayout } = require('../client/ui/layout.js');

test('luật bố cục dùng chung cho shell giữ nguyên dọc/ngang và màn thấp', () => {
  assert.equal(pickLayout(1920, 1080), 'wide');
  assert.equal(pickLayout(880, 365), 'wide');
  assert.equal(pickLayout(390, 844), 'portrait');
  assert.equal(pickLayout(844, 390), 'wide');
  assert.equal(pickLayout(740, 360), 'wide');
  assert.equal(pickLayout(700, 700), 'landscape');
});
