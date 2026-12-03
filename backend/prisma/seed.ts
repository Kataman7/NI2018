import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { hash, argon2id, verify } from 'argon2';
import { z } from 'zod';

const roles = [
  { key: 'EXPLORER', role: 'EXPLORER', name: 'Explorer' },
  { key: 'OPERATOR', role: 'COMMAND_CENTER', name: 'Operator' },
  { key: 'ADMIN', role: 'ADMIN', name: 'Admin' },
] as const;
const seeded = 'user.demo_seeded';
class SeedError extends Error {}

async function main() {
  if (!['development', 'test'].includes(process.env.NODE_ENV ?? '') || process.env.ALLOW_DEMO_SEED !== 'yes') {
    throw new SeedError('Set NODE_ENV to development or test and ALLOW_DEMO_SEED=yes.');
  }
  const accounts = roles.map(account => {
    const emailKey = `DEMO_${account.key}_EMAIL`;
    const passwordKey = `DEMO_${account.key}_PASSWORD`;
    const email = process.env[emailKey]?.trim().toLowerCase();
    const password = process.env[passwordKey];
    if (!email || email.length > 254 || !z.email().safeParse(email).success) throw new SeedError(`Set a valid ${emailKey}.`);
    if (!password || password.length < 12 || password.length > 128) throw new SeedError(`Set ${passwordKey} to 12–128 characters.`);
    return { ...account, email, emailKey, password };
  });
  if (new Set(accounts.map(account => account.email)).size !== accounts.length) {
    throw new SeedError('Use a distinct email for each demo role.');
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new SeedError('Set DATABASE_URL.');
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    await db.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended('explorer-assist:demo-seed', 0))`;
      let explorerId: string | undefined;
      let operatorId: string | undefined;
      for (const { email, emailKey, role, name, password } of accounts) {
        let user = await tx.user.findUnique({ where: { email }, include: { profile: true } });
        if (user) {
          const marker = await tx.auditLog.findFirst({
            where: { action: seeded, entityType: 'User', entityId: user.id, userId: user.id },
          });
          if (!marker || user.role !== role || !user.isActive) {
            throw new SeedError(`${emailKey} already belongs to an account this seed cannot manage. Choose a different address.`);
          }
          if (!await verify(user.passwordHash, password)) {
            const passwordHash = await hash(password, { type: argon2id });
            await tx.user.update({ where: { id: user.id }, data: { passwordHash } });
            await tx.refreshSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
            await tx.auditLog.create({ data: { action: 'user.demo_password_changed', entityType: 'User', entityId: user.id, userId: user.id } });
          }
        } else {
          user = await tx.user.create({
            data: {
              email, role, firstName: 'Demo', lastName: name, passwordHash: await hash(password, { type: argon2id }),
              ...(role === 'EXPLORER' ? { profile: { create: { expeditionName: 'SIMULATED development fixture' } } } : {}),
            },
            include: { profile: true },
          });
          await tx.auditLog.create({ data: { action: seeded, entityType: 'User', entityId: user.id, userId: user.id } });
        }
        if (role === 'EXPLORER') explorerId = user.profile?.id;
        if (role === 'COMMAND_CENTER') operatorId = user.id;
      }
      if (!explorerId || !operatorId) throw new SeedError('Demo assignment requires an explorer profile and operator.');
      const active = await tx.explorerAssignment.findFirst({ where: { explorerId, operatorId, revokedAt: null } });
      if (!active) {
        const assignment = await tx.explorerAssignment.create({ data: { explorerId, operatorId } });
        await tx.auditLog.create({ data: { action: 'assignment.demo_seeded', entityType: 'ExplorerAssignment', entityId: assignment.id } });
      }
    }, { timeout: 30_000 });
    console.log('Demo Explorer, Command Center operator and Admin are ready. The operator is assigned to the explorer.');
  } finally { await db.$disconnect(); }
}
void main().catch((e: unknown) => {
  console.error(e instanceof SeedError ? e.message : 'Demo seed failed. Check the database connection and migrations.');
  process.exitCode = 1;
});
