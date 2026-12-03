import { Injectable, UnauthorizedException, ConflictException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify, argon2id } from 'argon2';
import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { PrismaService } from './prisma.service';
import { RegisterDto, LoginDto, UserView } from './contracts';
import { Principal } from './common/http';
import { config } from './config';
import { Prisma } from './generated/prisma/client';
export const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export const publicUser = (u: { id: string; email: string; firstName: string; lastName: string; role: UserView['role']; profile: {id: string} | null }): UserView => ({ id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, role: u.role, explorerId: u.profile?.id ?? null });
@Injectable()
export class AuthService {
  constructor(private db: PrismaService, private jwt: JwtService) {}
  async register(dto: RegisterDto) {
    const passwordHash = await hash(dto.password, { type: argon2id });
    try {
      const user = await this.db.user.create({ data: { email: dto.email.trim().toLowerCase(), passwordHash, firstName: dto.firstName.trim(), lastName: dto.lastName.trim(), profile: { create: {} } }, include: { profile: true } });
      return this.start(user);
    } catch (e) { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictException('Account cannot be created with these details.'); throw e; }
  }
  async login(dto: LoginDto) {
    const user = await this.db.user.findUnique({ where: { email: dto.email.trim().toLowerCase() }, include: { profile: true } });
    if (!user || !user.isActive || !await verify(user.passwordHash, dto.password)) throw new UnauthorizedException('Invalid email or password.');
    return this.start(user);
  }
  private async start(user: Parameters<typeof publicUser>[0]) {
    const raw = randomBytes(32).toString('base64url');
    const session = await this.db.refreshSession.create({ data: { userId: user.id, tokenHash: digest(raw), familyId: randomUUID(), expiresAt: new Date(Date.now() + 7 * 86400000) } });
    return { ...this.tokens(user, session.id), raw, expiresAt: session.expiresAt };
  }
  private tokens(user: Parameters<typeof publicUser>[0], sid: string) {
    return { accessToken: this.jwt.sign({ sub: user.id, sid }, { secret: config.JWT_ACCESS_SECRET, expiresIn: 900, issuer: 'explorer-assist', audience: 'explorer-web' }), expiresIn: 900, user: publicUser(user) };
  }
  async refresh(raw: string | undefined) {
    if (!raw) throw new UnauthorizedException('Session expired. Sign in again.');
    // A conditional update is the rotation lock. A replay revokes the whole family,
    // including a replacement issued by the winning concurrent refresh.
    const result = await this.db.$transaction(async tx => {
      const old = await tx.refreshSession.findUnique({ where: { tokenHash: digest(raw) }, include: { user: { include: { profile: true } } } });
      if (!old) return null;
      if (old.revokedAt || old.expiresAt <= new Date() || !old.user.isActive) {
        await tx.refreshSession.updateMany({ where: { familyId: old.familyId, revokedAt: null }, data: { revokedAt: new Date() } }); return null;
      }
      const claimed = await tx.refreshSession.updateMany({ where: { id: old.id, revokedAt: null }, data: { revokedAt: new Date() } });
      if (!claimed.count) { await tx.refreshSession.updateMany({ where: { familyId: old.familyId, revokedAt: null }, data: { revokedAt: new Date() } }); return null; }
      const nextRaw = randomBytes(32).toString('base64url');
      const next = await tx.refreshSession.create({ data: { userId: old.userId, familyId: old.familyId, tokenHash: digest(nextRaw), expiresAt: old.expiresAt } });
      await tx.refreshSession.update({ where: { id: old.id }, data: { replacedById: next.id } });
      return { ...this.tokens(old.user, next.id), raw: nextRaw, expiresAt: next.expiresAt };
    });
    if (!result) throw new UnauthorizedException('Session expired. Sign in again.');
    return result;
  }
  async logout(raw: string | undefined) {
    if (raw) { const s = await this.db.refreshSession.findUnique({ where: { tokenHash: digest(raw) } }); if (s) await this.db.refreshSession.updateMany({ where: { familyId: s.familyId }, data: { revokedAt: new Date() } }); }
    return { loggedOut: true };
  }
  async authenticate(token: string): Promise<Principal> {
    try {
      const payload = this.jwt.verify<{ sub: string; sid: string }>(token, { secret: config.JWT_ACCESS_SECRET, issuer: 'explorer-assist', audience: 'explorer-web' });
      if (!payload.sub || !payload.sid) throw new Error('Invalid token');
      const session = await this.db.refreshSession.findUnique({ where: { id: payload.sid }, include: { user: { include: { profile: true } } } });
      if (!session || session.userId !== payload.sub || session.revokedAt || session.expiresAt <= new Date() || !session.user.isActive) throw new Error('Inactive');
      return { userId: session.userId, sessionId: session.id, role: session.user.role, explorerId: session.user.profile?.id ?? null };
    } catch { throw new UnauthorizedException('Session expired. Sign in again.'); }
  }
  async requireExplorerAccess(p: Principal, explorerId: string) {
    if (p.role === 'ADMIN' || p.explorerId === explorerId) return;
    if (p.role === 'COMMAND_CENTER' && await this.db.explorerAssignment.findFirst({ where: { operatorId: p.userId, explorerId, revokedAt: null } })) return;
    throw new ForbiddenException('Explorer access denied.');
  }
}
