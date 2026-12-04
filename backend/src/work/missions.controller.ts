import { Body, ConflictException, Controller, Get, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth.guard';
import { AuthRequest } from '../common/http';
import { ScopeQuery } from '../field/field.dto';
import { lockExplorer, ScopeService } from '../field/scope.service';
import { PrismaService } from '../prisma.service';
import { ActiveMissionView, HydrationView, MissionDto, MissionSummary, MissionTaskDto } from './missions.dto';
import { TaskView } from './tasks.dto';
import { taskView } from './tasks.service';

const taskInclude = { occurrences: { orderBy: { scheduledAt: 'desc' as const }, take: 1 } };
const pathSize = 250;
type Hydration = { pendingNotificationId: string | null; stepsSinceDrink: number; lastDrankAt: Date | null; device?: { source: string } | null };
const hydrationView = (state?: Hydration | null) => ({
  pending: !!state?.pendingNotificationId,
  stepsTowardReminder: state?.stepsSinceDrink ?? 0,
  lastDrankAt: state?.lastDrankAt ?? null,
  source: state?.device?.source ?? null,
});

@ApiTags('Missions') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('missions')
export class MissionsController {
  constructor(private db: PrismaService, private scope: ScopeService) {}

  @Get('active') @ApiOkResponse({ type: ActiveMissionView })
  async active(@Req() req: AuthRequest, @Query() q: ScopeQuery) {
    const explorerId = await this.scope.read(req.principal, q.explorerId, 'mission');
    const mission = await this.db.mission.findFirst({
      where: { explorerId, endedAt: null }, include: { destination: true, hydration: { include: { device: true } } },
    });
    if (!mission) return { mission: null };
    const [path, tasks] = await Promise.all([
      this.db.location.findMany({
        where: { explorerId, recordedAt: { gte: mission.startedAt, lte: new Date() } },
        orderBy: [{ recordedAt: 'desc' }, { id: 'desc' }], take: pathSize + 1,
      }),
      this.db.task.findMany({
        where: { explorerId, missionId: mission.id, status: { not: 'CANCELLED' } },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: 100, include: taskInclude,
      }),
    ]);
    const { hydration, ...data } = mission;
    return { mission: { ...data, hydration: hydrationView(hydration), path: path.slice(0, pathSize).reverse(),
      pathTruncated: path.length > pathSize, tasks: tasks.map(task => taskView(task)) } };
  }

  @Post() @ApiCreatedResponse({ type: MissionSummary })
  async start(@Req() req: AuthRequest, @Body() dto: MissionDto) {
    const explorerId = this.scope.own(req.principal);
    return this.db.$transaction(async tx => {
      await lockExplorer(tx, explorerId);
      if (await tx.mission.findFirst({ where: { explorerId, endedAt: null } })) throw new ConflictException('End the active mission first.');
      if (!await tx.destination.findFirst({ where: { id: dto.destinationId, explorerId } })) throw new NotFoundException('Destination not found.');
      return tx.mission.create({
        data: { explorerId, name: dto.name.trim(), destinationId: dto.destinationId },
        include: { destination: true },
      });
    });
  }

  @Patch(':id/end') @ApiOkResponse({ type: MissionSummary })
  async end(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    const explorerId = this.scope.own(req.principal);
    return this.db.$transaction(async tx => {
      await lockExplorer(tx, explorerId);
      const mission = await tx.mission.findFirst({ where: { id, explorerId }, include: { destination: true } });
      if (!mission) throw new NotFoundException('Mission not found.');
      if (mission.endedAt) return mission;
      return tx.mission.update({ where: { id }, data: { endedAt: new Date() }, include: { destination: true } });
    });
  }

  @Post(':id/tasks') @ApiCreatedResponse({ type: TaskView })
  async quickTask(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string, @Body() dto: MissionTaskDto) {
    const explorerId = this.scope.own(req.principal);
    return this.db.$transaction(async tx => {
      await lockExplorer(tx, explorerId);
      const mission = await tx.mission.findFirst({ where: { id, explorerId, endedAt: null } });
      if (!mission) throw new NotFoundException('Active mission not found.');
      if (await tx.task.count({ where: { missionId: id, status: { not: 'CANCELLED' } } }) >= 100) {
        throw new ConflictException('This mission already has 100 tasks.');
      }
      return taskView(await tx.task.create({
        data: { explorerId, missionId: id, title: dto.title.trim(), category: 'GENERAL', occurrences: { create: { scheduledAt: new Date() } } },
        include: taskInclude,
      }));
    });
  }

  @Post(':id/drank') @HttpCode(200) @ApiOkResponse({ type: HydrationView })
  async drank(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    const explorerId = this.scope.own(req.principal);
    return this.db.$transaction(async tx => {
      await lockExplorer(tx, explorerId);
      const mission = await tx.mission.findFirst({ where: { id, explorerId, endedAt: null }, include: { hydration: true } });
      if (!mission) throw new NotFoundException('Active mission not found.');
      const now = new Date();
      if (mission.hydration?.pendingNotificationId) {
        await tx.notification.updateMany({
          where: { id: mission.hydration.pendingNotificationId, userId: req.principal.userId, readAt: null },
          data: { readAt: now },
        });
      }
      const state = await tx.missionHydration.upsert({
        where: { missionId: id }, create: { missionId: id, lastDrankAt: now },
        update: { stepsSinceDrink: 0, lastDrankAt: now, pendingNotificationId: null, lastMovementAt: null },
        include: { device: true },
      });
      return hydrationView(state);
    });
  }
}
