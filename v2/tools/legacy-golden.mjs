/**
 * Sinh golden parity từ engine legacy (`data/formulas.js`).
 *
 * Chạy: node tools/legacy-golden.mjs
 * Kết quả: packages/engine/test/golden/formulas.json
 *
 * Golden chỉ để khóa hành vi khi port. Khi port xong và `data/` bị bỏ, golden
 * vẫn giữ nguyên để làm test hồi quy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildProbes } from '../packages/engine/test/probes.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const v2Root = path.resolve(here, '..');
const legacyRoot = path.resolve(v2Root, '..');
const outFile = path.join(v2Root, 'packages/engine/test/golden/formulas.json');

const F = (await import(path.join(legacyRoot, 'data/formulas.js'))).default;
const roots = (await import(path.join(legacyRoot, 'data/roots.js'))).default;
const character = (await import(path.join(legacyRoot, 'data/character.js'))).default;
const golden = buildProbes(F, { roots, character });

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(golden, null, 2) + '\n');
const size = fs.statSync(outFile).size;
console.log(`wrote ${path.relative(v2Root, outFile)} (${(size / 1024).toFixed(1)} KiB)`);
console.log(`groups: ${Object.keys(golden).length}`);
