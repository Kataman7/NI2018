import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { PrismaService } from '../prisma.service';
import { Principal } from '../common/http';
import { Prisma } from '../generated/prisma/client';
@Injectable()
export class ScopeService {
  constructor(private auth: AuthService, private db: PrismaService) {}
  own(p: Principal) { if (p.role !== 'EXPLORER' || !p.explorerId) throw new ForbiddenException('An explorer account is required.'); return p.explorerId; }
  async read(p: Principal, requested: string | undefined, area: string) {
    const id = requested ?? p.explorerId;
    if (!id) throw new BadRequestException('Select an explorer.');
    await this.auth.requireExplorerAccess(p, id);
    await this.db.auditLog.create({data:{userId:p.userId, action:area+'.read',entityType:'ExplorerProfile',entityId:id}});
    return id;
  }
}
export function observed(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.getTime() > Date.now() || date.getTime() < Date.now()-30*86400000) throw new BadRequestException('Observation must be within the last 30 days and cannot be in the future.');
  return date;
}
export async function lockExplorer(tx: Prisma.TransactionClient, id: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
}
export function page<T extends {id:string}>(rows:T[],limit:number) { return {items:rows.slice(0,limit),nextCursor:rows.length>limit?rows[limit-1]!.id:null}; }
export function freshness(at: Date | null | undefined, windowMs:number, now=new Date()) { return !at?'MISSING':at>now?'INVALID':now.getTime()-at.getTime()>windowMs?'STALE':'CURRENT'; }
