'use strict';
const { spawnSync } = require('node:child_process');
const path = require('node:path');

if (!process.env.HU_TEST_POSTGRES_URL) {
  console.error('HU_TEST_POSTGRES_URL is required. Use a disposable localhost Postgres admin connection; the test creates and drops its own database.');
  process.exitCode = 1;
} else {
  const result = spawnSync(process.execPath, ['--test', 'tests/postgres-commerce.integration.test.cjs'], {
    cwd: path.resolve(__dirname, '..'), env: process.env, stdio: 'inherit'
  });
  if (result.error) console.error(result.error.message);
  process.exitCode = result.status ?? 1;
}
