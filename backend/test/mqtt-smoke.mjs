import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { parseEnv, promisify } from 'node:util';
import { Client } from 'pg';
import { connectAsync } from 'mqtt';
import request from 'supertest';

const run = promisify(execFile);
const name = 'explorer_mqtt_' + randomUUID().replaceAll('-', '');
const original = process.env.DATABASE_URL;
const database = new URL(original);
database.pathname = '/' + name;
const broker = parseEnv(readFileSync('../.hivemq/backend.env', 'utf8'));
const credentials = name => parseEnv(readFileSync('../.hivemq/device-' + name + '.env', 'utf8'));
const demo = credentials('demo-rig');
const spare = credentials('spare-rig');
const root = new Client({ connectionString: original });
let app;
let created = false;
await root.connect();

try {
  for (let attempt = 1; ; attempt++) {
    try {
      const probe = await connectAsync(broker.MQTT_URL, {
        protocolVersion: 5, username: broker.MQTT_USERNAME, password: broker.MQTT_PASSWORD,
        reconnectPeriod: 0, connectTimeout: 2000,
      });
      await probe.endAsync(true);
      break;
    } catch (error) {
      if (attempt === 60) throw error;
      await delay(1000);
    }
  }
  await root.query('CREATE DATABASE "' + name + '"');
  created = true;
  Object.assign(process.env, broker, { DATABASE_URL: database.toString() });
  const migrate = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { env: process.env, encoding: 'utf8' });
  assert.equal(migrate.status, 0, migrate.stderr);
  const { createApp } = await import('../dist/bootstrap.js');
  const { PrismaService } = await import('../dist/prisma.service.js');
  const { FieldAlertsService } = await import('../dist/telemetry/field-alerts.service.js');
  const { TelemetryService } = await import('../dist/telemetry/telemetry.service.js');
  app = (await createApp()).app;
  await app.listen(0, '127.0.0.1');
  const api = request(await app.getUrl());
  const db = app.get(PrismaService);
  const origin = process.env.FRONTEND_URL;
  const password = randomUUID() + 'A1!';
  async function user(name, role) {
    const email = name + '@mqtt.test';
    const registration = await api.post('/api/v1/auth/register').set('Origin', origin).send({ email, password, firstName: 'MQTT', lastName: name });
    assert.equal(registration.status, 201);
    const { user: account, accessToken } = registration.body.data;
    if (role !== 'EXPLORER') await db.user.update({ where: { id: account.id }, data: { role } });
    return { account, auth: { Authorization: 'Bearer ' + accessToken } };
  }
  const explorer = await user('owner', 'EXPLORER');
  const other = await user('other', 'EXPLORER');
  const admin = await user('admin', 'ADMIN');
  const operator = await user('operator', 'COMMAND_CENTER');
  await db.explorerAssignment.create({ data: { operatorId: operator.account.id, explorerId: explorer.account.explorerId } });
  const device = {
    id: demo.MQTT_DEVICE_ID, explorerId: explorer.account.explorerId, name: 'Test rig', source: 'SIMULATED',
    capabilities: ['POSITION', 'HEALTH', 'WEATHER', 'STEPS', 'STATUS'],
  };
  assert.equal((await api.post('/api/v1/devices').set(explorer.auth).send(device)).status, 403);
  assert.equal((await api.post('/api/v1/devices').set(admin.auth).send(device)).status, 201);
  assert.equal((await api.get('/api/v1/devices').set(other.auth)).body.data.items.length, 0);
  const destination = await api.post('/api/v1/destinations').set(explorer.auth)
    .send({ name: 'Field shelter', kind: 'CAMP', order: 0, source: 'MANUAL', latitude: 36.8, longitude: 10.2 });
  assert.equal(destination.status, 201, JSON.stringify(destination.body));
  const missionInput = { name: 'Field route', destinationId: destination.body.data.id };
  assert.equal((await api.post('/api/v1/missions').set(other.auth).send(missionInput)).status, 404);
  const started = await api.post('/api/v1/missions').set(explorer.auth).send(missionInput);
  assert.equal(started.status, 201);
  assert.equal((await api.post('/api/v1/missions').set(explorer.auth).send(missionInput)).status, 409);
  const missionUrl = '/api/v1/missions/' + started.body.data.id;
  const task = await api.post(missionUrl + '/tasks').set(explorer.auth).send({ title: 'Check the shelter' });
  assert.equal(task.status, 201);
  const { id: taskId, occurrence } = task.body.data;
  assert.equal((await api.patch('/api/v1/tasks/' + taskId + '/occurrences/' + occurrence.id + '/complete').set(explorer.auth)).status, 200);

  const python = process.env.MQTT_SMOKE_PYTHON || 'python';
  const result = await run(python, ['../simulator/publish.py', '--env-file', '../.hivemq/device-demo-rig.env',
    '--count', '3', '--interval', '0.05', '--scenario', 'heat', '--replay-first'], { timeout: 30_000 });
  assert.match(result.stdout, /3\/3 persisted/);
  assert.equal(await db.telemetryEvent.count({ where: { deviceId: device.id } }), 15);
  assert.equal(await db.location.count({ where: { explorerId: device.explorerId, source: 'SIMULATED' } }), 3);
  assert.equal(await db.weatherObservation.count({ where: { explorerId: device.explorerId, temperature: 44 } }), 3);
  assert.equal(await db.healthRecord.count({ where: { explorerId: device.explorerId, source: 'SIMULATED' } }), 3);
  const owned = (await api.get('/api/v1/devices').set(explorer.auth)).body.data.items[0];
  assert.equal(owned.connectivity, 'ONLINE');
  assert.equal(owned.readings.length, 5);
  const mission = (await api.get('/api/v1/missions/active').set(explorer.auth)).body.data.mission;
  assert.equal(mission.destination.name, 'Field shelter');
  assert.equal(mission.path.length, 3);
  assert.equal(mission.hydration.stepsTowardReminder, 1000);
  assert.equal(mission.tasks[0].status, 'COMPLETED');
  assert.equal((await api.get('/api/v1/missions/active').set(other.auth)).body.data.mission, null);

  const client = await connectAsync(broker.MQTT_URL, {
    protocolVersion: 5, username: spare.MQTT_DEVICE_ID, password: spare.MQTT_DEVICE_PASSWORD, reconnectPeriod: 0,
  });
  try {
    const event = { version: 1, eventId: randomUUID(), deviceId: device.id, kind: 'POSITION',
      observedAt: new Date().toISOString(), data: { latitude: 1, longitude: 2 } };
    await assert.rejects(client.publishAsync('explorer/v1/devices/' + device.id + '/telemetry', JSON.stringify(event), { qos: 1 }));
    assert.equal(await db.telemetryEvent.count({ where: { deviceId: device.id } }), 15);
  } finally { await client.endAsync(true); }

  const worker = app.get(FieldAlertsService);
  await worker.tick();
  assert.equal(await db.notification.count({ where: { type: 'telemetry.alert' } }), 0, 'heat needs sustained readings');
  const older = await db.telemetryEvent.findFirst({ where: { deviceId: device.id, kind: 'WEATHER' }, orderBy: { observedAt: 'asc' } });
  await db.telemetryEvent.update({ where: { id: older.id }, data: { observedAt: new Date(+older.observedAt - 40_000) } });
  await worker.tick();
  await worker.tick();
  assert.equal(await db.notification.count({ where: { type: 'telemetry.alert', severity: 'DANGER' } }), 2, 'one alert for owner and assigned operator');
  const notifications = await db.notification.findMany({ where: { type: 'mission.hydration' } });
  assert.equal(notifications.length, 1);
  assert.equal((await api.post(missionUrl + '/drank').set(other.auth)).status, 404);
  assert.equal((await api.post(missionUrl + '/drank').set(explorer.auth)).body.data.pending, false);
  assert.ok((await db.notification.findUnique({ where: { id: notifications[0].id } })).readAt);

  const telemetry = app.get(TelemetryService);
  async function sample(kind, data, observedAt = new Date()) {
    const message = { version: 1, deviceId: device.id, eventId: randomUUID(), observedAt: observedAt.toISOString(), kind, data };
    assert.equal((await telemetry.ingest(message, observedAt)).status, 'accepted');
  }
  await sample('STEPS', { cumulativeSteps: 0 }); // counter reset
  await sample('STEPS', { cumulativeSteps: 2000 }, new Date(Date.now() - 10_000)); // arrived late
  await sample('HEALTH', { heartRateBpm: 166 });
  await sample('STATUS', { fuelPercent: 8 });
  await worker.tick();
  const episodes = (await api.get('/api/v1/devices').set(explorer.auth)).body.data.items[0].alerts;
  assert.ok(episodes.some(item => item.signal === 'heartRateBpm' && item.severity === 'CRITICAL'));
  assert.ok(episodes.some(item => item.signal === 'fuelPercent' && item.severity === 'CRITICAL'));
  const after = (await api.get('/api/v1/missions/active').set(explorer.auth)).body.data.mission.hydration;
  assert.equal(after.pending, false);
  assert.equal(after.stepsTowardReminder, 0);
  await worker.tick(new Date(Date.now() + 300_001));
  const offline = await db.deviceAlertEpisode.findUnique({ where: { deviceId_signal: { deviceId: device.id, signal: 'connectivity' } } });
  assert.equal(offline.severity, 'WARNING');
  await sample('HEALTH', { heartRateBpm: 82 });
  await worker.tick();
  const recovered = (await api.get('/api/v1/devices').set(explorer.auth)).body.data.items[0].alerts;
  assert.ok(!recovered.some(item => item.signal === 'heartRateBpm' || item.signal === 'connectivity'));
  const latestStatus = await db.telemetryEvent.findFirstOrThrow({
    where: { deviceId: device.id, kind: 'STATUS' }, orderBy: { observedAt: 'desc' },
  });
  await db.telemetryEvent.updateMany({ where: { deviceId: device.id, kind: 'STATUS' }, data: { observedAt: new Date(Date.now() - 190_000) } });
  await db.telemetryEvent.update({ where: { id: latestStatus.id }, data: { observedAt: new Date(Date.now() - 180_000) } });
  const stale = (await api.get('/api/v1/devices').set(explorer.auth)).body.data.items[0].readings.find(item => item.kind === 'STATUS');
  assert.equal(stale.freshness, 'STALE');
  const fuel = stale.signals.find(item => item.signal === 'fuelPercent');
  assert.equal(fuel.severity, 'UNKNOWN');
  assert.equal(fuel.lastObservedSeverity, 'CRITICAL');
  assert.equal((await api.patch(missionUrl + '/end').set(explorer.auth)).status, 200);
  console.log('HiveMQ smoke passed: broker ACL, replay receipts, mission route and tasks, scoped alert episodes, recovery, and hydration.');
} finally {
  if (app) await app.close();
  try { if (created) await root.query('DROP DATABASE "' + name + '" WITH (FORCE)'); }
  finally { await root.end(); }
}
