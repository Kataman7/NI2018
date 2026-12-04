import EmbeddedPostgres from 'embedded-postgres';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmod, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const reports = resolve(process.argv[2], 'integration');
const listener = createServer();
await new Promise((resolve, reject) => {
  listener.once('error', reject);
  listener.listen(0, '127.0.0.1', resolve);
});
const { port } = listener.address();
await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));

const credential = randomBytes(24).toString('hex');
const url = new URL('postgresql://127.0.0.1/postgres');
url.username = 'explorer_test';
url.password = credential;
url.port = String(port);
const env = {
  ...process.env, NODE_ENV: 'test', DATABASE_URL: url.href,
  JWT_ACCESS_SECRET: randomBytes(32).toString('hex'), FRONTEND_URL: 'http://localhost:5173',
};
for (const key of ['MQTT_URL', 'MQTT_USERNAME', 'MQTT_PASSWORD']) delete env[key];

const runnerIsRoot = process.env.GITHUB_ACTIONS === 'true' && process.getuid?.() === 0;
const tempRoot = await realpath(tmpdir());
const temp = await mkdtemp(join(tempRoot, 'explorer-coverage-'));
if (dirname(temp) !== tempRoot) throw new Error('Unexpected PostgreSQL test directory.');
const cluster = new EmbeddedPostgres({
  databaseDir: join(temp, 'pgdata'),
  user: url.username, password: credential, port, persistent: true,
  authMethod: 'scram-sha-256', postgresFlags: ['-h', '127.0.0.1'],
  createPostgresUser: runnerIsRoot,
  autoRehydrateSymlinks: true, onLog: () => {},
});

function run(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, args, { env, stdio: 'inherit' });
    proc.once('error', reject);
    proc.once('exit', (code, signal) => code === 0 ? resolve() : reject(new Error('Test command failed: ' + (signal ?? code))));
  });
}

let started = false;
try {
  if (runnerIsRoot) await chmod(temp, 0o711);
  await cluster.initialise();
  await cluster.start();
  started = true;
  await run(['node_modules/prisma/build/index.js', 'generate']);
  await run(['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json']);
  await run(['node_modules/c8/bin/c8.js', '--all', '--include=src/**/*.ts', '--include=scripts/ci-prepare.mjs', '--exclude=src/generated/**', '--exclude-after-remap',
    '--reporter=lcov', '--reporter=text-summary', '--reports-dir=' + reports,
    process.execPath, '--import', 'tsx', '--test', 'test/foundation.test.ts', 'test/field.test.ts', 'test/ci-prepare.test.ts']);
  const lcov = join(reports, 'lcov.info');
  const coverage = (await readFile(lcov, 'utf8')).replace(/^SF:((?:src|scripts)[\\/].+)$/gm, (_, path) => 'SF:backend/' + path.replaceAll('\\', '/'));
  if (!coverage.includes('SF:backend/src/')) throw new Error('Integration coverage has no backend source paths.');
  await writeFile(lcov, coverage);
} finally {
  if (started) await cluster.stop();
  await rm(temp, { recursive: true, force: true, maxRetries: 3 });
}
