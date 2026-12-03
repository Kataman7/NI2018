import 'dotenv/config';
import { hash, argon2id } from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';
import { UserRole } from './generated/prisma/enums';
async function main() {
  const { PROVISION_EMAIL: email, PROVISION_PASSWORD: password, PROVISION_ROLE: role } = process.env;
  if (!email || !password || password.length < 12 || !role || !['ADMIN', 'COMMAND_CENTER'].includes(role)) throw new Error('Set PROVISION_EMAIL, PROVISION_PASSWORD (12+ chars) and PROVISION_ROLE=ADMIN|COMMAND_CENTER in process environment.');
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
  try {
    const user = await db.user.create({ data: { email: email.trim().toLowerCase(), passwordHash: await hash(password, { type: argon2id }), role: role as UserRole, firstName: 'Team', lastName: role === 'ADMIN' ? 'Administrator' : 'Operator' } });
    await db.auditLog.create({ data: { userId: user.id, action: 'user.provisioned', entityType: 'User', entityId: user.id, metadata: { role } } });
    console.log('Privileged account created. No credentials printed.');
  } finally { await db.$disconnect(); }
}
void main().catch((e: unknown) => { console.error(e instanceof Error && e.message.startsWith('Set PROVISION') ? e.message : 'Provisioning failed; no existing account was overwritten.'); process.exitCode = 1; });
