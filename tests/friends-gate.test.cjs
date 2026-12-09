const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
// Hằng số mở kết bạn ở Edge phải khớp số tầng của Luyện Khí.
test('friends.ts OPEN_STAGE khớp STAGES[0] của bảng cân bằng', () => {
  const { STAGES } = require('../data/balance.js');
  const src = fs.readFileSync(__dirname + '/../supabase/functions/api/friends.ts', 'utf8');
  assert.equal(Number(/const OPEN_STAGE = (\d+);/.exec(src)[1]), STAGES[0]);
});
