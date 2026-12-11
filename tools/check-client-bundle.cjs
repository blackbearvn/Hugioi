'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const CssInput = require('postcss/lib/input');
const tokenizeCss = require('postcss/lib/tokenize');

const dist = path.resolve(process.argv[2] || path.join(__dirname, '../dist'));
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}

const BANNER = 'Hư Giới — © 2026. Bảo lưu mọi quyền.';
let checked = 0;
for (const file of walk(dist)) {
  const rel = path.relative(dist, file);
  assert.ok(!file.endsWith('.map'), 'Source map trong bản phát hành: ' + rel);
  if (!/\.(?:js|css|html)$/.test(file)) continue;
  const source = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.js')) {
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const comments = new Set();
    function visit(node) {
      for (const pos of [node.pos, node.end]) {
        for (const range of [
          ...(ts.getLeadingCommentRanges(source, pos) || []),
          ...(ts.getTrailingCommentRanges(source, pos) || [])
        ]) { if (!source.slice(range.pos, range.end).includes(BANNER)) comments.add(range.pos); }
      }
      node.getChildren(ast).forEach(visit);
    }
    visit(ast);
    assert.equal(comments.size, 0, 'Comment JavaScript trong bản phát hành: ' + rel);
  } else if (file.endsWith('.css')) {
    let comments = 0;
    const tokens = tokenizeCss(new CssInput(source, { from: file }));
    while (!tokens.endOfFile()) { const tok = tokens.nextToken(); if (tok[0] === 'comment' && !String(tok[1]).includes(BANNER)) comments++; }
    assert.equal(comments, 0, 'Comment CSS trong bản phát hành: ' + rel);
  } else {
    assert.doesNotMatch(source, /<!--[\s\S]*?-->/, 'Comment HTML trong bản phát hành: ' + rel);
  }
  checked++;
}
assert.ok(checked > 0, 'Bản phát hành không chứa HTML/JS/CSS.');
console.log('Client release: ' + checked + ' file HTML/JS/CSS, không comment hay source map.');
