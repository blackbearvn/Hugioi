/* Giữ bản đồ phụ thuộc client không xấu đi trước khi chuyển sang ES modules. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const report = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, '../tools/client-deps.cjs'), '--json'], { encoding: 'utf8' }));
/* Các cặp này chỉ đọc global bên trong hàm (lười) nên an toàn; thêm cặp mới phải cân nhắc. */
const KNOWN_LAZY = new Set([
  'client/platform/loader.js>HU_UI', 'client/platform/loader.js>HU_ROUTE', 'engine/rules/cultivation.js>HU_COMMANDS', 'client/session/remote-session.js>HU_SUPABASE',
  'client/persistence/remote-store.js>HU_UI', 'client/ui/core.js>HU_LABELS', 'client/assets/assets.js>HU_PACKS'
]);
test('không có phụ thuộc ngược thứ tự nạp mới ngoài danh sách đã duyệt', () => {
  const fresh = report.backwards.map(b => b.user + '>' + b.name).filter(k => !KNOWN_LAZY.has(k));
  assert.deepEqual(fresh, []);
});
test('global không có nơi cung cấp chỉ là cấu hình được tiêm lúc build', () => {
  assert.deepEqual(Object.keys(report.unresolved).sort(), ['HU_API_BASE', 'HU_AUTH_MODE', 'HU_NO_FILL', 'HU_PUBLIC_CONFIG']);
});
