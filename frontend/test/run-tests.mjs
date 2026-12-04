import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args[0] === '--') args.shift();
const options = args.map(value => value === '--coverage.provider=@vitest/coverage-v8' ? '--coverage.provider=v8' : value);
const vitest = fileURLToPath(new URL('../node_modules/vitest/vitest.mjs', import.meta.url));
const result = spawnSync(process.execPath, [vitest, 'run', '--environment', 'jsdom', ...options], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
const reportFlag = options.find(value => value.startsWith('--coverage.reportsDirectory='));
if (process.exitCode === 0 && reportFlag && options.includes('--coverage.reporter=lcov')) {
  const file = join(reportFlag.split('=')[1], 'lcov.info');
  const source = readFileSync(file, 'utf8').replace(/^SF:src[\\/](.+)$/gm, (_, path) => 'SF:frontend/src/' + path.replaceAll('\\', '/'));
  if (!source.includes('SF:frontend/src/')) throw new Error('Frontend coverage has no source paths.');
  writeFileSync(file, source);
}
