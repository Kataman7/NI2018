import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { PrismaService } from '../prisma.service';
import { lockExplorer } from '../field/scope.service';
import { NotificationsGateway } from '../notifications.gateway';
import { type Telemetry } from './contract';
import { recordSteps } from './hydration';

export type Receipt = {
  version: 1;
  eventId: string;
  status: 'accepted' | 'rejected';
  reason?: 'DEVICE_UNAVAILABLE' | 'KIND_NOT_ALLOWED' | 'EVENT_CONFLICT';
};

@Injectable()
export class TelemetryService {
  constructor(private db: PrismaService, private gateway: NotificationsGateway) {}

  async ingest(message: Telemetry, observedAt: Date): Promise<Receipt> {
    const receipt = { version: 1, eventId: message.eventId } as const;
    const device = await this.db.telemetryDevice.findUnique({ where: { id: message.deviceId }, select: { explorerId: true } });
    if (!device) return { ...receipt, status: 'rejected', reason: 'DEVICE_UNAVAILABLE' };
    const explorerId = device.explorerId;
    const digest = createHash('sha256')
      .update(JSON.stringify([message.kind, observedAt.toISOString(), message.data]))
      .digest('hex');
    const result = await this.db.$transaction(async tx => {
      await lockExplorer(tx, explorerId);
      const registered = await tx.telemetryDevice.findFirst({
        where: { id: message.deviceId, enabled: true, explorer: { user: { isActive: true, role: 'EXPLORER' } } },
      });
      if (!registered) return { reason: 'DEVICE_UNAVAILABLE' } as const;
      if (!registered.capabilities.includes(message.kind)) return { reason: 'KIND_NOT_ALLOWED' } as const;
      const existing = await tx.telemetryEvent.findUnique({
        where: { deviceId_eventId: { deviceId: registered.id, eventId: message.eventId } },
        select: { digest: true },
      });
      if (existing) return existing.digest === digest ? { inserted: false } : { reason: 'EVENT_CONFLICT' } as const;

      const { source } = registered;
      const receivedAt = new Date();
      await tx.telemetryEvent.create({ data: {
        deviceId: registered.id, eventId: message.eventId, kind: message.kind, payload: message.data,
        digest, source, observedAt, receivedAt,
      } });
      if (message.kind === 'POSITION' && !registered.robotId) {
        const { latitude, longitude, accuracyMeters } = message.data;
        await tx.location.create({ data: { explorerId, latitude, longitude, accuracy: accuracyMeters, source, recordedAt: observedAt, receivedAt } });
      } else if (message.kind === 'HEALTH') {
        await tx.healthRecord.create({ data: {
          explorerId, heartRate: message.data.heartRateBpm, bodyTemperature: message.data.bodyTemperatureC,
          source, recordedAt: observedAt, receivedAt, units: { heartRate: 'beats/min', bodyTemperature: 'C' },
        } });
      } else if (message.kind === 'WEATHER') {
        await tx.weatherObservation.create({ data: {
          explorerId, temperature: message.data.temperatureC, humidity: message.data.humidityPercent,
          windSpeed: message.data.windKph, source, observedAt, receivedAt, provider: 'MQTT device',
          units: { temperature: 'C', humidity: '%', windSpeed: 'km/h' },
        } });
      } else if (message.kind === 'STEPS') {
        await tx.explorerActivity.create({ data: {
          explorerId, activityType: 'STEPS', activityValue: message.data.cumulativeSteps, unit: 'steps',
          source, recordedAt: observedAt, receivedAt,
        } });
        if (!registered.robotId) await recordSteps(tx, explorerId, registered.id, observedAt, receivedAt, message.data.cumulativeSteps);
      }
      await tx.telemetryDevice.update({ where: { id: registered.id }, data: { lastSeenAt: receivedAt } });
      return { inserted: true };
    });
    if (result.reason) return { ...receipt, status: 'rejected', reason: result.reason };
    if (result.inserted) void this.gateway.publish(explorerId, 'telemetry.updated').catch(() => undefined);
    return { ...receipt, status: 'accepted' };
  }
}
