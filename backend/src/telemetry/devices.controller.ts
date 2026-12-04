import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth.guard';
import { AuthRequest } from '../common/http';
import { lockExplorer, page, ScopeService } from '../field/scope.service';
import { Prisma, type TelemetryDevice } from '../generated/prisma/client';
import { PrismaService } from '../prisma.service';
import { deviceIdPattern } from './contract';
import { DeviceDto, DeviceEnabledDto, DevicePage, DeviceQuery, DeviceView } from './devices.dto';

export function deviceConnectivity(device: Pick<TelemetryDevice, 'enabled' | 'lastSeenAt'>, now: Date) {
  if (!device.enabled) return 'DISABLED';
  if (!device.lastSeenAt) return 'UNKNOWN';
  const age = now.getTime() - device.lastSeenAt.getTime();
  return age >= 300_000 ? 'OFFLINE' : age >= 120_000 ? 'STALE' : 'ONLINE';
}

@ApiTags('Devices') @ApiBearerAuth() @UseGuards(AuthGuard) @Controller('devices')
export class DevicesController {
  constructor(private db: PrismaService, private scope: ScopeService) {}

  private admin(req: AuthRequest) {
    if (req.principal.role !== 'ADMIN') throw new ForbiddenException('Administrator access required.');
  }

  private async view(device: TelemetryDevice, now = new Date()) {
    const readings = await Promise.all(device.capabilities.map(kind => this.db.telemetryEvent.findFirst({
      where: { deviceId: device.id, kind },
      orderBy: [{ observedAt: 'desc' }, { eventId: 'desc' }],
      select: { kind: true, observedAt: true, payload: true },
    })));
    return {
      ...device, connectivity: deviceConnectivity(device, now),
      readings: readings.flatMap(reading => reading ? [{ kind: reading.kind, observedAt: reading.observedAt, data: reading.payload }] : []),
    };
  }

  @Get() @ApiOkResponse({ type: DevicePage })
  async list(@Req() req: AuthRequest, @Query() q: DeviceQuery) {
    const explorerId = req.principal.role === 'ADMIN' && !q.explorerId
      ? undefined
      : await this.scope.read(req.principal, q.explorerId, 'devices');
    if (!explorerId) await this.db.auditLog.create({ data: { userId: req.principal.userId, action: 'devices.list', entityType: 'TelemetryDevice' } });
    if (q.cursor && !await this.db.telemetryDevice.findFirst({ where: { id: q.cursor, explorerId }, select: { id: true } })) {
      throw new BadRequestException('Invalid device cursor.');
    }
    const devices = await this.db.telemetryDevice.findMany({
      where: { explorerId }, take: q.limit + 1, orderBy: { id: 'asc' },
      ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
    });
    const current = page(devices, q.limit);
    return { ...current, items: await Promise.all(current.items.map(device => this.view(device))) };
  }

  @Post() @ApiCreatedResponse({ type: DeviceView })
  async register(@Req() req: AuthRequest, @Body() input: DeviceDto) {
    this.admin(req);
    if (input.equipmentId && input.robotId) throw new BadRequestException('Link equipment or a robot, one per device.');
    try {
      const device = await this.db.$transaction(async tx => {
        await lockExplorer(tx, input.explorerId);
        const explorer = await tx.explorerProfile.findFirst({ where: { id: input.explorerId, user: { role: 'EXPLORER', isActive: true } } });
        if (!explorer) throw new NotFoundException('Active explorer not found.');
        if (input.equipmentId && !await tx.equipment.findFirst({ where: { id: input.equipmentId, explorerId: explorer.id } })) {
          throw new NotFoundException('Explorer equipment not found.');
        }
        if (input.robotId && !await tx.robot.findFirst({ where: { id: input.robotId, explorerId: explorer.id } })) {
          throw new NotFoundException('Explorer robot not found.');
        }
        const device = await tx.telemetryDevice.create({ data: { ...input, name: input.name.trim() } });
        await tx.auditLog.create({ data: {
          userId: req.principal.userId, action: 'device.registered', entityType: 'TelemetryDevice', metadata: { deviceId: device.id },
        } });
        return device;
      });
      return this.view(device);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('Device ID already registered.');
      throw error;
    }
  }

  @Patch(':id') @ApiOkResponse({ type: DeviceView })
  async toggle(@Req() req: AuthRequest, @Param('id') id: string, @Body() input: DeviceEnabledDto) {
    this.admin(req);
    if (!deviceIdPattern.test(id)) throw new BadRequestException('Invalid device ID.');
    const old = await this.db.telemetryDevice.findUnique({ where: { id } });
    if (!old) throw new NotFoundException('Device not found.');
    const device = await this.db.$transaction(async tx => {
      await lockExplorer(tx, old.explorerId);
      const device = await tx.telemetryDevice.update({ where: { id }, data: { enabled: input.enabled } });
      await tx.auditLog.create({ data: {
        userId: req.principal.userId, action: 'device.updated', entityType: 'TelemetryDevice',
        metadata: { deviceId: id, enabled: input.enabled },
      } });
      return device;
    });
    return this.view(device);
  }
}
