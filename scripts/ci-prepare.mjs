import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const credential = randomBytes(24).toString('hex');
const jwtKey = randomBytes(32).toString('hex');
const database = new URL('postgresql://127.0.0.1:5432/explorer_assist');
database.username = 'explorer';
database.password = credential;
for (const value of [credential, jwtKey, database.href]) console.log('::add-mask::' + value);
writeFileSync('.env', 'POSTGRES_PASSWORD=' + credential + '\n', { mode: 0o600, flag: 'wx' });
writeFileSync('backend/.env', [
  'NODE_ENV=test',
  'DATABASE_URL=' + database.href,
  'JWT_ACCESS_SECRET=' + jwtKey,
  'FRONTEND_URL=http://localhost:5173',
  '',
].join('\n'), { mode: 0o600, flag: 'wx' });
