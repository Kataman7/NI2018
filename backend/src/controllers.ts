import {lockExplorer} from './field/scope.service';
import {AdminAccounts,AdminAssignment,AdminAssignments,AuditPage} from './work/admin.dto';
import { Controller, Get, Post, Patch, Delete, Body, Req, Res, UseGuards, Param, ParseUUIDPipe, Query, ForbiddenException, NotFoundException, ConflictException, ServiceUnavailableException, BadRequestException, HttpCode } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse, ApiOperation, ApiBody } from '@nestjs/swagger';
import type { Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { AuthService, publicUser } from './auth.service';
import { AuthGuard } from './auth.guard';
import { PrismaService } from './prisma.service';
import { NotificationsGateway } from './notifications.gateway';
import { LoginDto, RegisterDto, UserUpdateDto, ProfileUpdateDto, AdminUserUpdateDto, AssignmentDto, AuthView, UserView, ProfileView, NotificationView, NotificationPage } from './contracts';
import { AuthRequest, requireBrowserOrigin } from './common/http';
import { config } from './config';
const cookie = 'explorer_refresh';
const cookieOptions = (req: AuthRequest) => ({
  httpOnly: true,
  secure: config.NODE_ENV === 'production' || (req.get('origin')?.startsWith('https://') ?? false),
  sameSite: 'strict' as const,
  path: '/api/v1/auth',
});
const page = (limit?: string) => { const n = limit === undefined ? 25 : Number(limit); if (!Number.isInteger(n) || n < 1 || n > 100) throw new BadRequestException('Limit must be 1-100.'); return n; };
const cursorArgs = (cursor?: string): { cursor?: {id: string}; skip?: number } => { if (!cursor) return {}; if (!/^[0-9a-f-]{36}$/i.test(cursor)) throw new BadRequestException('Invalid cursor.'); return { cursor: { id: cursor }, skip: 1 }; };
@ApiTags('system')
@Controller()
export class HealthController {
  constructor(private db: PrismaService) {}
  @Get('health') @ApiOperation({ summary: 'Process liveness' }) health() { return { status: 'ok' }; }
  @Get('ready') async ready() { try { await this.db.$queryRaw`SELECT 1`; return { status: 'ready' }; } catch { throw new ServiceUnavailableException(); } }
}
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private gateway: NotificationsGateway, private db: PrismaService) {}
  private reply(result: Awaited<ReturnType<AuthService['login']>>, req: AuthRequest, res: Response) {
    res.cookie(cookie, result.raw, { ...cookieOptions(req), expires: result.expiresAt });
    return { accessToken: result.accessToken, expiresIn: result.expiresIn, user: result.user };
  }
  @Post('register') @Throttle({default:{limit:10,ttl:60000}}) @ApiCreatedResponse({ type: AuthView }) @ApiBody({ type: RegisterDto })
  async register(@Body() dto: RegisterDto, @Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) { requireBrowserOrigin(req); return this.reply(await this.auth.register(dto), req, res); }
  @Post('login') @Throttle({default:{limit:10,ttl:60000}}) @HttpCode(200) @ApiOkResponse({ type: AuthView }) @ApiBody({ type: LoginDto })
  async login(@Body() dto: LoginDto, @Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) { requireBrowserOrigin(req); return this.reply(await this.auth.login(dto), req, res); }
  @Post('refresh') @HttpCode(200) @ApiOkResponse({ type: AuthView })
  async refresh(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    requireBrowserOrigin(req);
    try { return this.reply(await this.auth.refresh((req.cookies as Record<string,string>)[cookie]), req, res); }
    catch (e) { res.clearCookie(cookie, cookieOptions(req)); throw e; }
    finally { await this.gateway.revalidate(); }
  }
  @Post('logout') @HttpCode(200)
  async logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    requireBrowserOrigin(req); const result = await this.auth.logout((req.cookies as Record<string,string>)[cookie]); res.clearCookie(cookie, cookieOptions(req)); await this.gateway.revalidate(); return result;
  }
  @Get('me') @UseGuards(AuthGuard) @ApiBearerAuth() @ApiOkResponse({ type: UserView })
  async me(@Req() req: AuthRequest) { return publicUser(await this.db.user.findUniqueOrThrow({ where: { id: req.principal.userId }, include: { profile: true } })); }
}
@ApiTags('profiles') @ApiBearerAuth() @UseGuards(AuthGuard)
@Controller()
export class ProfilesController {
  constructor(private db: PrismaService, private auth: AuthService) {}
  @Get('users/me') @ApiOkResponse({ type: UserView }) async user(@Req() req: AuthRequest) { return publicUser(await this.db.user.findUniqueOrThrow({ where: { id: req.principal.userId }, include: { profile: true } })); }
  @Patch('users/me') @ApiBody({ type: UserUpdateDto }) @ApiOkResponse({ type: UserView })
  async updateUser(@Req() req: AuthRequest, @Body() dto: UserUpdateDto) { return publicUser(await this.db.user.update({ where: { id: req.principal.userId }, data: dto, include: { profile: true } })); }
  @Get('explorers/me') @ApiOkResponse({ type: ProfileView }) async own(@Req() req: AuthRequest) { if (!req.principal.explorerId) throw new NotFoundException('Explorer profile not found.'); return this.read(req, req.principal.explorerId); }
  @Patch('explorers/me') @ApiOkResponse({ type: ProfileView }) @ApiBody({ type: ProfileUpdateDto })
  async update(@Req() req: AuthRequest, @Body() dto: ProfileUpdateDto) {
    if (!req.principal.explorerId) throw new NotFoundException('Explorer profile not found.');
    return this.db.$transaction(async tx => { const p = await tx.explorerProfile.update({ where: { id: req.principal.explorerId! }, data: dto }); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'profile.updated', entityType: 'ExplorerProfile', entityId: p.id } }); return p; });
  }
  @Get('explorers/:id') @ApiOkResponse({ type: ProfileView }) async read(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    await this.auth.requireExplorerAccess(req.principal, id);
    return this.db.$transaction(async tx => { const p = await tx.explorerProfile.findUnique({ where: { id } }); if (!p) throw new NotFoundException(); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'profile.read', entityType: 'ExplorerProfile', entityId: id } }); return p; });
  }
}
@ApiTags('admin') @ApiBearerAuth() @UseGuards(AuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private db: PrismaService, private gateway: NotificationsGateway) {}
  private admin(req: AuthRequest) { if (req.principal.role !== 'ADMIN') throw new ForbiddenException(); }
  @Get('users') @ApiOkResponse({type:AdminAccounts}) async users(@Req() req: AuthRequest, @Query('limit') limit?: string, @Query('cursor') cursor?: string) {
    this.admin(req); const take = page(limit);
    return this.db.$transaction(async tx => { const rows = await tx.user.findMany({ take, ...cursorArgs(cursor), orderBy: { id: 'asc' }, select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true, profile: { select: { id: true } } } }); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'users.list', entityType: 'User' } }); return { items: rows, nextCursor: rows.length === take ? rows.at(-1)?.id : null }; });
  }
  @Patch('users/:id') @ApiBody({ type: AdminUserUpdateDto })
  async updateUser(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string, @Body() dto: AdminUserUpdateDto) {
    this.admin(req); if (id === req.principal.userId) throw new BadRequestException('Cannot disable your own administrator account.');
    const result = await this.db.$transaction(async tx => { const user = await tx.user.findUnique({ where: { id } }); if (!user) throw new NotFoundException(); const updated = await tx.user.update({ where: { id }, data: dto, include: { profile: true } }); if (dto.isActive === false) await tx.refreshSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } }); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'user.updated', entityType: 'User', entityId: id, metadata: { isActive: updated.isActive } } }); return { ...publicUser(updated), isActive: updated.isActive }; });
    await this.gateway.revalidate(); return result;
  }
  @Get('assignments') @ApiOkResponse({type:AdminAssignments}) async assignments(@Req() req: AuthRequest, @Query('limit') limit?: string, @Query('cursor') cursor?: string) { this.admin(req); const take = page(limit); const items = await this.db.explorerAssignment.findMany({ where: { revokedAt: null }, take, ...cursorArgs(cursor), orderBy: { id: 'asc' } }); return { items, nextCursor: items.length === take ? items.at(-1)?.id : null }; }
  @Post('assignments') @ApiCreatedResponse({type:AdminAssignment}) @ApiBody({ type: AssignmentDto })
  async assign(@Req() req: AuthRequest, @Body() dto: AssignmentDto) {
    this.admin(req);
    const result = await this.db.$transaction(async tx => {
      await lockExplorer(tx, dto.explorerId);
      const operator = await tx.user.findUnique({ where: { id: dto.operatorId } }); const explorer = await tx.explorerProfile.findUnique({ where: { id: dto.explorerId }, include: { user: true } });
      if (!operator?.isActive || operator.role !== 'COMMAND_CENTER' || !explorer?.user.isActive || explorer.user.role !== 'EXPLORER') throw new BadRequestException('Active operator and explorer required.');
      if (await tx.explorerAssignment.findFirst({ where: { ...dto, revokedAt: null } })) throw new ConflictException('Assignment already active.');
      const prior = await tx.explorerAssignment.findFirst({ where: { ...dto, revokedAt: null } });
      if (prior) return prior;
      const a = await tx.explorerAssignment.create({ data: dto }); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'assignment.created', entityType: 'ExplorerAssignment', entityId: a.id } }); return a;
    }); await this.gateway.revalidate(); return result;
  }
  @Delete('assignments/:id') async revoke(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    this.admin(req); const a = await this.db.$transaction(async tx => { const found = await tx.explorerAssignment.findUnique({ where: { id } }); if (!found) throw new NotFoundException(); const updated = await tx.explorerAssignment.update({ where: { id }, data: { revokedAt: new Date() } }); await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'assignment.revoked', entityType: 'ExplorerAssignment', entityId: id } }); return updated; }); await this.gateway.revalidate(); return a;
  }
  @Get('audit-logs') @ApiOkResponse({type:AuditPage}) async logs(@Req() req: AuthRequest, @Query('limit') limit?: string, @Query('cursor') cursor?: string) { this.admin(req); const take = page(limit); return this.db.$transaction(async tx => { await tx.auditLog.create({ data: { userId: req.principal.userId, action: 'audit.read', entityType: 'AuditLog' } }); const items = await tx.auditLog.findMany({ take, ...cursorArgs(cursor), orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] }); return { items, nextCursor: items.length === take ? items.at(-1)?.id : null }; }); }
}
@ApiTags('notifications') @ApiBearerAuth() @UseGuards(AuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private db: PrismaService) {}
  @Get() @ApiOkResponse({ type: NotificationPage }) async list(@Req() req: AuthRequest, @Query('limit') limit?: string, @Query('cursor') cursor?: string) { const take = page(limit); const items = await this.db.notification.findMany({ where: { userId: req.principal.userId }, take, ...cursorArgs(cursor), orderBy: { id: 'asc' } }); return { items, nextCursor: items.length === take ? items.at(-1)?.id : null }; }
  @Patch(':id/read') @ApiOkResponse({ type: NotificationView }) async read(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) { const result = await this.db.notification.updateMany({ where: { id, userId: req.principal.userId, readAt: null }, data: { readAt: new Date() } }); if (!result.count && !await this.db.notification.findFirst({ where: { id, userId: req.principal.userId } })) throw new NotFoundException(); return this.db.notification.findUniqueOrThrow({ where: { id } }); }
}
