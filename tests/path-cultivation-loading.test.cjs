'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const scripts = require('./helpers/load-order.js').loadOrder();
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('cultivation rules and profile load before the engine bundle entry', () => {
  const entry = fs.readFileSync(path.join(root, 'client/engine-entry.js'), 'utf8');
  const mods = [...entry.matchAll(/^import '\.\.\/([^']+)';$/gm)].map(m => m[1]);
  for (const file of ['data/path-cultivation.js', 'engine/rules/cultivation.js'])
    assert.ok(mods.includes(file), file + ' is not imported by the ES module entry');
  assert.ok(mods.indexOf('data/path-cultivation.js') < mods.indexOf('engine/game.js'));
  assert.ok(mods.indexOf('engine/rules/cultivation.js') < mods.indexOf('engine/game.js'));
});

test('path-specific cultivation panel and stylesheet load before character rendering', () => {
  assert.ok(scripts.includes('client/ui/path-cultivation-panel.js'));
  assert.ok(scripts.indexOf('client/ui/path-cultivation-panel.js') < scripts.indexOf('client/ui/screens/character.js'));
  assert.match(index, /href="css\/path-cultivation\.css"/);
});
