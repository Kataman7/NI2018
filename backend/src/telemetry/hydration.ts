import type { Prisma } from '../generated/prisma/client';
import { offlineMs } from './policy';

const stepTarget = 1_000;
const timeTarget = 45 * 60_000;
const cooldown = 20 * 60_000;

export async function recordSteps(tx: Prisma.TransactionClient, explorerId: string, deviceId: string, observedAt: Date, receivedAt: Date, counter: number) {
  if (+receivedAt - +observedAt >= offlineMs) return;
  const mission = await tx.mission.findFirst({
    where: { explorerId, endedAt: null, startedAt: { lte: observedAt } },
    include: { hydration: { include: { device: { select: { enabled: true } } } } },
  });
  if (!mission) return;
  const state = mission.hydration;
  if (state?.lastDrankAt && observedAt <= state.lastDrankAt) return;
  if (state?.lastObservedAt && observedAt <= state.lastObservedAt) return;
  if (state?.deviceId && state.deviceId !== deviceId && state.device?.enabled) return;
  const steps = state?.deviceId === deviceId && state.lastCounter !== null
    ? Math.max(0, counter - state.lastCounter) : 0;
  const data = {
    deviceId, lastCounter: counter, lastObservedAt: observedAt,
    lastMovementAt: steps > 0 ? observedAt : state?.deviceId === deviceId ? state.lastMovementAt : null,
    stepsSinceDrink: Math.min(stepTarget, (state?.stepsSinceDrink ?? 0) + steps),
  };
  await tx.missionHydration.upsert({ where: { missionId: mission.id }, create: { missionId: mission.id, ...data }, update: data });
}

export async function remindHydration(tx: Prisma.TransactionClient, explorerId: string, userId: string, now: Date) {
  const mission = await tx.mission.findFirst({
    where: { explorerId, endedAt: null },
    include: { hydration: { include: { device: true } } },
  });
  const state = mission?.hydration;
  if (!mission || !state?.device?.enabled || !state.lastMovementAt || state.pendingNotificationId) return false;
  if (+now - +state.lastMovementAt >= offlineMs) return false;
  if (state.remindedAt && +now - +state.remindedAt < cooldown) return false;
  const since = state.lastDrankAt ?? mission.startedAt;
  if (state.stepsSinceDrink < stepTarget && +now - +since < timeTarget) return false;
  const notification = await tx.notification.create({ data: {
    userId, title: 'Water break', message: 'Time for a water break. Tap Drank water in your mission when you are ready.',
    type: 'mission.hydration', severity: 'INFO', entityId: mission.id, deliveries: { create: {} },
  } });
  await tx.missionHydration.update({ where: { missionId: mission.id }, data: { remindedAt: now, pendingNotificationId: notification.id } });
  return true;
}
