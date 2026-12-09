/* Thứ tự nạp thật của client: landing → script classic → engine/dữ liệu → hạ tầng chơi → giao diện. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../..');
const entry = name => [...fs.readFileSync(path.join(ROOT, 'client', name), 'utf8').matchAll(/^import '(\.\.?\/[^']+)';$/gm)]
  .map(m => path.posix.normalize(('client/' + m[1]).replace(/^client\/\.\.\//, '')));
function loadOrder() {
  const classic = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/classic-scripts.json'), 'utf8'));
  return [...entry('landing-entry.js'), ...classic, ...entry('engine-entry.js'), ...entry('session-entry.js'), ...entry('ui-entry.js')];
}
module.exports = { loadOrder };
