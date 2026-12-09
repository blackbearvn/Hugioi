'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

// Exercise the real smoke runner's exception/report/exit path without starting
// Chromium. The browser boundary is replaced so this regression stays cheap.
const harness = `
import contextlib, importlib.util, sys, types
from pathlib import Path
browser = types.SimpleNamespace(close=lambda: None)
playwright = types.SimpleNamespace(chromium=types.SimpleNamespace(launch=lambda **kwargs: browser))
sys.modules['playwright'] = types.ModuleType('playwright')
sync_api = types.ModuleType('playwright.sync_api')
sync_api.sync_playwright = lambda: contextlib.nullcontext(playwright)
sys.modules['playwright.sync_api'] = sync_api
spec = importlib.util.spec_from_file_location('release_smoke', Path('tools/release-browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)
def fail_setup(*args):
    if sys.argv[2] == 'empty':
        raise AssertionError()
    raise RuntimeError('injected browser setup failure')
smoke.setup_page = fail_setup
smoke.run('http://127.0.0.1:8001', Path(sys.argv[1]))
`;

for (const failure of ['empty', 'message']) {
  test(`release smoke fails and preserves evidence for ${failure} exceptions`, () => {
    const folder = mkdtempSync(path.join(tmpdir(), 'hu-release-failure-'));
    try {
      const result = spawnSync('python3', ['-c', harness, folder, failure], {
        cwd: path.resolve(__dirname, '..'), encoding: 'utf8'
      });
      assert.equal(result.status, 1, result.stdout + result.stderr);
      const report = JSON.parse(readFileSync(path.join(folder, 'report.json'), 'utf8'));
      assert.match(report.failure, failure === 'empty' ? /AssertionError/ : /injected browser setup failure/);
      assert.match(report.traceback, /fail_setup/);
      assert.deepEqual(report.mobile, {});
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
}
