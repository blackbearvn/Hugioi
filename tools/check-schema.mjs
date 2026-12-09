#!/usr/bin/env node
/* Báo cáo mức hoàn thiện dữ liệu theo schema của 5 loại (xem tools/item-schemas.mjs và docs/schema-du-lieu.md).
   Chạy: node tools/check-schema.mjs [--kind=PHU_LUC] [--verbose] [--strict]
   Mặc định chỉ báo cáo, không làm hỏng lệnh; --strict trả mã lỗi 1 khi còn lỗi. */
import { createRequire } from 'node:module';
import { SCHEMAS, validateKind } from './item-schemas.mjs';
const require = createRequire(import.meta.url);
const { ITEMS } = require('../data/catalog.js');

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith('--kind=')) || '').slice(7);
const verbose = args.includes('--verbose');
const strict = args.includes('--strict');
if (only && !SCHEMAS[only]) {
  console.error('Loại không có: ' + only + '. Chọn một trong: ' + Object.keys(SCHEMAS).join(', '));
  process.exit(2);
}

/* Gom các lỗi cùng loại: bỏ phần giá trị cụ thể để đếm theo mẫu. */
const pattern = m => m.replace(/: .*$/, '').replace(/\d+/g, 'N').replace(/"[^"]*"/g, '"…"');
let bad = 0;
for (const key of only ? [only] : Object.keys(SCHEMAS)) {
  const { total, errors } = validateKind(key, ITEMS);
  const codes = new Set(errors.map(e => e.code));
  bad += errors.length;
  console.log('\n== ' + SCHEMAS[key].label + ' [' + key + ']: ' + total + ' mục, ' + codes.size + ' mục có lỗi, ' + errors.length + ' lỗi');
  const groups = new Map();
  for (const e of errors) {
    const k = pattern(e.message);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(e);
  }
  for (const [k, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    const sample = verbose ? list.map(e => e.code + ' ' + e.message).join('\n      ') : [...new Set(list.map(e => e.code))].slice(0, 4).join(', ') + (list.length > 4 ? ', …' : '');
    console.log('  - ' + list.length + '× ' + k + (verbose ? '\n      ' : '  (vd: ') + sample + (verbose ? '' : ')'));
  }
}
console.log('\nTổng: ' + bad + ' lỗi schema.');
if (strict && bad) process.exitCode = 1;
