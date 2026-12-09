const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const O = require('../data/opening-story.js');
const adventures = require('../data/adventures.js');
const ROOT = path.join(__dirname, '..');
const SECTS = (adventures.SECTS || adventures.data?.SECTS).map(s => s.id);

test('mọi chân dung luồng mở đầu có tệp ảnh', () => {
  for (const [who, file] of [...Object.entries(O.CAST), ...Object.entries(O.HERO_FACE)])
    assert.ok(fs.existsSync(path.join(ROOT, 'media/assets/characters', file)), who + ': ' + file);
});

test('đường tới kỳ tuyển chọn nối Lạc Hà với Tiêu Ngọc cho cả hai giới', () => {
  for (const gender of ['nam', 'nu']) {
    const data = O.build('road', { name: 'Vân Hà', gender, path: 'phap' });
    assert.equal(data.bg, 'duong_nui');
    assert.ok(data.lines.length >= 12);
    const companion = data.lines.filter(l => l.who === 'Tiêu Ngọc');
    assert.ok(companion.length >= 3, gender);
    assert.ok(companion.some(l => l.text.includes('Vân Hà')), gender);
    assert.ok(companion.every(l => l.face === O.CAST['Tiêu Ngọc']), gender);
    assert.ok(data.lines.some(l => l.who === 'player' && l.face === O.HERO_FACE[gender]));
    for (const l of data.lines) { assert.ok(l.text.length > 8); assert.ok(!/[{}]/.test(l.text), l.text); assert.ok(/^\p{Lu}/u.test(l.text), l.text); }
    assert.ok(data.lines.some(l => /trắc linh căn/.test(l.text)));
    const text = data.lines.map(l => l.text).join(' ');
    for (const motif of ['Lạc Hà', 'bánh', 'song thân', 'tạp dịch', 'trắc linh căn']) assert.ok(text.includes(motif), motif);
    assert.deepEqual(data.choices.map(c => c.id), ['seek_sect', 'tan_tu']);
    assert.ok(data.choices.every(c => c.callback && c.lines?.length));
    assert.doesNotMatch(text, /Tiểu Thủy|A Liễu/);
  }
  const words = gender => O.build('road', { name: 'Vân Hà', gender, path: 'phap' }).lines.map(({ who, text }) => ({ who, text }));
  assert.deepEqual(words('nu'), words('nam'), 'xuất thân và Tiêu Ngọc không đổi theo giới tính');
});

test('Pháp tu và Thể tu có phép thử, nhịp thoại và điểm nối riêng', () => {
  const phap = O.build('road', { name: 'Vân Hà', gender: 'nam', path: 'phap' });
  const the = O.build('road', { name: 'Vân Hà', gender: 'nam', path: 'the' });
  const phapText = phap.lines.map(l => l.text).join(' ');
  const theText = the.lines.map(l => l.text).join(' ');
  assert.match(phapText, /trắc linh căn|Vấn Linh bia/);
  assert.match(theText, /khí huyết|cốt cách|Thử Thể/);
  assert.doesNotMatch(theText, /đo linh căn/);
  assert.notDeepEqual(phap.lines.map(l => l.text), the.lines.map(l => l.text));
  assert.ok(the.choices.every(c => c.lines[0].id.startsWith('opening.road.choice.')));
});

test('tán tu có lựa chọn độc lập, trả lời hẹn gốc tùng và không cần môn bài', () => {
  const pine = O.build('pine', { name: 'Vân Hà', gender: 'nu', path: 'the', affiliation: 'tantu' });
  const fox = O.build('fox', { name: 'Vân Hà', gender: 'nu', path: 'the', affiliation: 'tantu' });
  assert.match(pine.lines.map(l => l.text).join(' '), /tự lập|Tán tu|gốc tùng/);
  assert.match(fox.lines[0].text, /chưa nhận môn bài/);
  assert.match(fox.lines.map(l => l.text).join(' '), /Lịch luyện/);
  assert.doesNotMatch(fox.lines[0].text, /nhận môn bài$/);
});

test('ba tông bảo trợ giữ chủ nhà và danh phận thật cho mọi giới tính', () => {
  for (const id of SECTS) for (const gender of ['nam', 'nu']) {
    const data = O.build('sect', { name: 'Vân Hà', gender, sectId: id, rank: 'đệ tử ngoại môn', bonus: 'Công kích +3%' });
    assert.ok(data, id);
    assert.ok(data.lines.length >= 6);
    assert.equal(data.lines[0].who, 'narrator');
    const host = O.SECT_HOST[id].who;
    assert.ok(data.lines.some(l => l.who === host && l.face), id);
    const heroLines = data.lines.filter(l => l.who === 'player');
    assert.ok(heroLines.some(l => /tại hạ|ta|vãn bối/iu.test(l.text)), id);
    const otherGender = O.build('sect', { name: 'Vân Hà', gender: gender === 'nam' ? 'nu' : 'nam', sectId: id, rank: 'đệ tử ngoại môn', bonus: 'Công kích +3%' });
    assert.deepEqual(data.lines.map(({ who, text }) => ({ who, text })), otherGender.lines.map(({ who, text }) => ({ who, text })), id + ': lời thoại không mặc định giới tính MC; vẫn được gọi NPC là sư huynh/sư tỷ');
    assert.ok(heroLines.every(l => l.face === O.HERO_FACE[gender]), id);
    if (id === 'thanhvan') {
      assert.ok(data.lines.some(l => /Vân Hà/.test(l.text)), id);
      assert.ok(data.lines.some(l => /đệ tử ngoại môn/.test(l.text)), id);
      assert.ok(data.lines.some(l => /Công kích \+3%/.test(l.text)), id);
    }
    for (const l of data.lines) assert.ok(!/[{}]/.test(l.text), l.text);
  }
  assert.equal(O.build('sect', { sectId: 'khong-co' }), null);
  assert.equal(O.build('sect', { sectId: '__proto__' }), null);
});

test('các lần dựng cảnh có ID dòng ổn định và không chia sẻ dữ liệu có thể sửa', () => {
  for (const kind of O.KINDS) {
    const context = { name: 'An Hà', gender: 'nu', sectId: 'thanhvan', path: 'phap', affiliation: 'sect' };
    const first = O.build(kind, context), second = O.build(kind, context);
    assert.ok(first.lines.every(l => typeof l.id === 'string' && l.id.length > 0), kind);
    assert.equal(new Set(first.lines.map(l => l.id)).size, first.lines.length, kind);
    assert.deepEqual(first, second);
    first.lines[0].text = 'Đã sửa riêng.';
    assert.notEqual(O.build(kind, context).lines[0].text, 'Đã sửa riêng.');
  }
});

test('Linh Hồ giới thiệu game, nhắc đủ các phần chính', () => {
  const text = O.build('fox', { name: 'Vân Hà', path: 'phap', affiliation: 'sect' }).lines.map(l => l.text).join(' ');
  for (const word of ['tu luyện', 'thiên kiếp', 'Bế quan', 'Lịch luyện', 'Tông môn', 'Tàng Kinh Các', 'Đạo thân', 'thọ nguyên']) assert.ok(text.toLocaleLowerCase('vi').includes(word.toLocaleLowerCase('vi')), word);
  assert.match(text, /Độ kiếp đài.*hồi sinh lực.*hộ kiếp/);
  assert.ok(O.build('fox').lines.some(l => l.who === 'Linh Hồ' && /linh_ho\.gif$/.test(l.face)));
});

test('luồng mở đầu được nối vào bộ nạp script và màn tạo đạo thân', () => {
  const list = require('./helpers/load-order.js').loadOrder();
  assert.match(fs.readFileSync(path.join(ROOT, 'client/engine-entry.js'), 'utf8'), /import '\.\.\/data\/opening-story\.js';/);
  assert.ok(list.indexOf('client/ui/opening.js') > list.indexOf('client/ui/dialogue.js'));
  const boot = fs.readFileSync(path.join(ROOT, 'client/ui/boot.js'), 'utf8');
  assert.match(boot, /UI\.opening\?\.expect\(\)/);
  assert.match(boot, /UI\.opening\?\.begin\(\)/);
  assert.match(boot, /UI\.opening\?\.resume\(\)/);
});
