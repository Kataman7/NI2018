import { z } from 'zod';

export const deviceIdPattern = /^[a-z0-9][a-z0-9-]{0,62}$/;
export const telemetryRoot = 'explorer/v1/devices';
export const percent = z.number().min(0).max(100);
const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);
const envelope = {
  version: z.literal(1),
  deviceId: z.string().regex(deviceIdPattern),
  eventId: z.uuid(),
  observedAt: z.iso.datetime({ offset: true }),
};

export const telemetrySchema = z.discriminatedUnion('kind', [
  z.strictObject({ ...envelope, kind: z.literal('POSITION'), data: z.strictObject({
    latitude, longitude, accuracyMeters: z.number().min(0).max(10000).optional(),
  }) }),
  z.strictObject({ ...envelope, kind: z.literal('HEALTH'), data: z.strictObject({
    heartRateBpm: z.number().int().min(20).max(300).optional(),
    bodyTemperatureC: z.number().min(25).max(45).optional(),
  }).refine(value => Object.keys(value).length > 0) }),
  z.strictObject({ ...envelope, kind: z.literal('WEATHER'), data: z.strictObject({
    temperatureC: z.number().min(-100).max(70), humidityPercent: percent,
    windKph: z.number().min(0).max(500).optional(),
  }) }),
  z.strictObject({ ...envelope, kind: z.literal('STEPS'), data: z.strictObject({
    cumulativeSteps: z.number().int().min(0).max(2_000_000_000),
  }) }),
  z.strictObject({ ...envelope, kind: z.literal('STATUS'), data: z.strictObject({
    batteryPercent: percent.optional(), fuelPercent: percent.optional(), operational: z.boolean().optional(),
    robotState: z.enum(['READY', 'IN_USE', 'OFFLINE', 'MAINTENANCE']).optional(),
  }).refine(value => Object.keys(value).length > 0) }),
]);
export type Telemetry = z.infer<typeof telemetrySchema>;

export function decodeTelemetry(payload: Buffer, deviceId: string, now = new Date()) {
  if (payload.length > 8192) return null;
  try {
    const result = telemetrySchema.safeParse(JSON.parse(payload.toString('utf8')));
    if (!result.success || result.data.deviceId !== deviceId) return null;
    const observedAt = new Date(result.data.observedAt);
    if (observedAt > now) return null;
    return { message: result.data, observedAt };
  } catch { return null; }
}
