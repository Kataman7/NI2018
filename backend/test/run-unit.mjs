import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const vitest = fileURLToPath(new URL('../node_modules/vitest/vitest.mjs', import.meta.url));
const args = process.argv.slice(2);
if (args[0] === '--') args.shift(); // The Toyota runner passes a pnpm argument separator.
const options = args.map(arg => arg === '--coverage.provider=@vitest/coverage-v8' ? '--coverage.provider=v8' : arg);
const result = spawnSync(process.execPath, [vitest, 'run', '--dir', 'test/unit', ...options], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
