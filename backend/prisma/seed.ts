import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { hash, argon2id } from 'argon2';
async function main() {
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'yes') throw new Error('Development-only opt-in required: ALLOW_DEMO_SEED=yes.');
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12) throw new Error('Set a private DEMO_PASSWORD of 12+ characters.');
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const passwordHash = await hash(password, { type: argon2id });
    for (const [email, role] of [['explorer@demo.invalid', 'EXPLORER'], ['operator@demo.invalid', 'COMMAND_CENTER']] as const) {
      await db.user.upsert({ where: { email }, update: {}, create: { email, role, firstName: 'Demo', lastName: role === 'EXPLORER' ? 'Explorer' : 'Operator', passwordHash, ...(role === 'EXPLORER' ? { profile: { create: { expeditionName: 'SIMULATED development fixture' } } } : {}) } });
    }
    console.log('Explicit demo users ensured. Existing credentials unchanged; no live observations created.');
  } finally { await db.$disconnect(); }
}
void main().catch((e: unknown) => { console.error(e instanceof Error ? e.message : 'Seed failed'); process.exitCode = 1; });
