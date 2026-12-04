import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

test('CI derives loopback credentials, masks them, and preserves an existing configuration', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'explorer-ci-'));
  const previous = process.cwd();
  const log = t.mock.method(console, 'log', () => {});
  await mkdir(join(directory, 'backend'));
  process.chdir(directory);
  try {
    await import('../scripts/ci-prepare.mjs?first');
    const db = parseEnv(await readFile('.env', 'utf8'));
    const backend = parseEnv(await readFile('backend/.env', 'utf8'));
    const url = new URL(backend.DATABASE_URL!);
    assert.equal(url.hostname, '127.0.0.1');
    assert.equal(url.password, db.POSTGRES_PASSWORD);
    assert.match(backend.JWT_ACCESS_SECRET!, /^[0-9a-f]{64}$/);
    assert.deepEqual(log.mock.calls.map(call => call.arguments[0]).slice(0, 3), [
      '::add-mask::' + db.POSTGRES_PASSWORD, '::add-mask::' + backend.JWT_ACCESS_SECRET, '::add-mask::' + url.href,
    ]);
    await assert.rejects(import('../scripts/ci-prepare.mjs?rerun'), { code: 'EEXIST' });
    assert.equal(parseEnv(await readFile('.env', 'utf8')).POSTGRES_PASSWORD, db.POSTGRES_PASSWORD);
  } finally {
    process.chdir(previous);
    await rm(join(directory, 'backend', '.env'), { force: true });
    await rm(join(directory, '.env'), { force: true });
    await rmdir(join(directory, 'backend'));
    await rmdir(directory);
  }
});
