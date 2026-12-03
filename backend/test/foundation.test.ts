import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { Client } from 'pg';
import request from 'supertest';
import { io, type Socket } from 'socket.io-client';

test('isolated foundation authorization, sessions, delivery and integrity', async t => {
  const original = process.env.DATABASE_URL!;
  const originalTunnel = process.env.FRONTEND_TUNNEL_URL;
  const tunnelOrigin = 'https://frontend.tunnel.test';
  process.env.FRONTEND_TUNNEL_URL = tunnelOrigin;
  const name = 'explorer_test_' + randomUUID().replaceAll('-', '');
  const admin = new Client({ connectionString: original }); await admin.connect();
  await admin.query(`CREATE DATABASE "${name}"`);
  const url = new URL(original); url.pathname = '/' + name; process.env.DATABASE_URL = url.toString();
  const sockets: Socket[] = [];
  let app: Awaited<ReturnType<typeof import('../dist/bootstrap.js')['createApp']>>['app'] | undefined;
  try {
    const migration = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { cwd: process.cwd(), env: process.env, encoding: 'utf8' });
    assert.equal(migration.status, 0, migration.stderr);
    const { createApp } = await import('../dist/bootstrap.js');
    const { PrismaService } = await import('../dist/prisma.service.js');
    const { AuthService } = await import('../dist/auth.service.js');
    const { JwtService } = await import('@nestjs/jwt');
    const { config } = await import('../dist/config.js');
    const created = await createApp(); app = created.app;
    await app.listen(0, '127.0.0.1'); const base = await app.getUrl();
    const api = request(base), db = app.get(PrismaService), auth = app.get(AuthService);
    const origin = config.FRONTEND_URL;
    const password = randomUUID() + 'aA!';
    const signup = async (prefix: string) => { const r = await api.post('/api/v1/auth/register').set('Origin', origin).send({ email: prefix+'@test.invalid', password, firstName: 'Test', lastName: prefix }); assert.equal(r.status, 201, JSON.stringify(r.body)); return { ...r.body.data, cookie: (r.headers['set-cookie'] as unknown as string[])[0]!.split(';')[0]! }; };
    const a = await signup('a'), b = await signup('b'), op = await signup('operator'), unassigned = await signup('other'), root = await signup('admin');
    await db.user.update({ where: { id: op.user.id }, data: { role: 'COMMAND_CENTER' } });
    await db.user.update({ where: { id: unassigned.user.id }, data: { role: 'COMMAND_CENTER' } });
    await db.user.update({ where: { id: root.user.id }, data: { role: 'ADMIN' } });
    const bearer = (token: string) => 'Bearer '+token;
    await t.test('liveness/readiness, whitelist and privileged registration', async () => {
      assert.equal((await api.get('/api/v1/health')).body.data.status, 'ok');
      assert.equal((await api.get('/api/v1/ready')).status, 200);
      const r = await api.post('/api/v1/auth/register').set('Origin', origin).send({ email: 'bad@test.invalid', password, firstName: 'Bad', lastName: 'Role', role: 'ADMIN' });
      assert.equal(r.status, 400); assert.ok(r.body.requestId); assert.equal(await db.user.count({ where: { email: 'bad@test.invalid' } }), 0);
      assert.equal((await api.post('/api/v1/auth/login').set('Origin','https://evil.invalid').send({ email: a.user.email, password })).status,400);
      assert.equal((await api.post('/api/v1/auth/login').set('Origin',origin).send({ email: a.user.email, password: 'wrong-password-123' })).status,401);
    });
    await t.test('HTTPS tunnel permits secure sessions and rejects unrelated browser origins', async () => {
      const login = await api.post('/api/v1/auth/login').set('Origin', tunnelOrigin).send({ email: a.user.email, password });
      assert.equal(login.status, 200);
      assert.equal(login.headers['access-control-allow-origin'], tunnelOrigin);
      assert.equal(login.headers['access-control-allow-credentials'], 'true');
      const [cookie] = login.headers['set-cookie'] as unknown as string[];
      assert.match(cookie!, /; Secure(?:;|$)/i);
      assert.match(cookie!, /; SameSite=Strict(?:;|$)/i);
      const denied = await api.options('/api/v1/auth/login')
        .set('Origin', 'https://unrelated.invalid').set('Access-Control-Request-Method', 'POST');
      assert.equal(denied.headers['access-control-allow-origin'], undefined);
      await api.get('/socket.io/?EIO=4&transport=polling').set('Origin', tunnelOrigin).expect(200);
      await api.get('/socket.io/?EIO=4&transport=polling').set('Origin', 'https://unrelated.invalid').expect(403);
      await api.post('/api/v1/auth/logout').set('Origin', tunnelOrigin).set('Cookie', cookie!.split(';')[0]!).send({}).expect(200);
    });
    let assignmentId: string;
    await t.test('owner/operator/admin scope and assignment revocation', async () => {
      assert.equal((await api.get('/api/v1/explorers/'+b.user.explorerId).set('Authorization',bearer(a.accessToken))).status,403);
      assert.equal((await api.get('/api/v1/explorers/'+a.user.explorerId).set('Authorization',bearer(unassigned.accessToken))).status,403);
      assert.equal((await api.get('/api/v1/admin/users').set('Authorization',bearer(a.accessToken))).status,403);
      const assigned = await api.post('/api/v1/admin/assignments').set('Authorization',bearer(root.accessToken)).send({ operatorId: op.user.id, explorerId: a.user.explorerId }); assert.equal(assigned.status,201); assignmentId=assigned.body.data.id;
      assert.equal((await api.get('/api/v1/explorers/'+a.user.explorerId).set('Authorization',bearer(op.accessToken))).status,200);
      const p = await api.patch('/api/v1/explorers/me').set('Authorization',bearer(a.accessToken)).send({ medicalNotes: 'private test content' }); assert.equal(p.status,200);
      assert.equal((await api.patch('/api/v1/explorers/me').set('Authorization',bearer(a.accessToken)).send({ userId:b.user.id })).status,400);
      assert.ok(await db.auditLog.count({ where: { action:'profile.read' } }));
      assert.equal((await api.get('/api/v1/admin/audit-logs').set('Authorization',bearer(root.accessToken))).body.data.items.some((row:{metadata:unknown})=>JSON.stringify(row.metadata).includes('private test content')),false);
    });
    await t.test('rotating refresh replay revokes replacement and access', async () => {
      const first = await api.post('/api/v1/auth/refresh').set('Origin',origin).set('Cookie',a.cookie).send({}); assert.equal(first.status,200);
      assert.equal((await api.get('/api/v1/auth/me').set('Authorization',bearer(a.accessToken))).status,401);
      assert.equal((await api.post('/api/v1/auth/refresh').set('Origin',origin).set('Cookie',a.cookie).send({})).status,401);
      assert.equal((await api.get('/api/v1/auth/me').set('Authorization',bearer(first.body.data.accessToken))).status,401);
      const expired = new JwtService().sign({ sub:b.user.id,sid:(await auth.authenticate(b.accessToken)).sessionId },{secret:config.JWT_ACCESS_SECRET,expiresIn:-1,issuer:'explorer-assist',audience:'explorer-web'});
      assert.equal((await api.get('/api/v1/auth/me').set('Authorization',bearer(expired))).status,401);
    });
    await t.test('socket authorization, persisted recipient delivery and scoped reads', async () => {
      const socket = io(base,{auth:{token:b.accessToken},transports:['websocket'],forceNew:true}); sockets.push(socket);
      await new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('session.ready timeout')),5000);socket.on('session.ready',()=>{clearTimeout(timer);resolve();});socket.on('connect_error',reject);});
      const p = await auth.authenticate(b.accessToken); assert.equal(p.userId,b.user.id);
      const event = new Promise<{entityId:string}>((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('notification timeout')),6000);socket.once('notification.created',e=>{clearTimeout(timer);resolve(e);});});
      const notificationService=app!.get((await import('../dist/notifications.service.js')).NotificationsService);
      const n=await notificationService.create({userId:b.user.id,title:'Test notification',message:'SIMULATED fixture',type:'TEST',severity:'INFO'});
      assert.equal((await event).entityId,n.id);
      assert.equal((await api.patch('/api/v1/notifications/'+n.id+'/read').set('Authorization',bearer(op.accessToken))).status,404);
      assert.equal((await api.patch('/api/v1/notifications/'+n.id+'/read').set('Authorization',bearer(b.accessToken))).status,200);
      assert.equal((await db.notificationDelivery.findUniqueOrThrow({where:{notificationId:n.id}})).status,'EMITTED');
      const invalid=io(base,{auth:{token:'invalid'},transports:['websocket'],forceNew:true});sockets.push(invalid);
      await new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('unauthenticated socket not rejected')),4000);invalid.once('disconnect',()=>{clearTimeout(timer);resolve();});});
      const opSocket=io(base,{auth:{token:op.accessToken},transports:['websocket'],forceNew:true});sockets.push(opSocket);
      await new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('operator socket timeout')),4000);opSocket.once('session.ready',()=>{clearTimeout(timer);resolve();});});
      const gateway=app!.get((await import('../dist/notifications.gateway.js')).NotificationsGateway);
      assert.ok(gateway.server.sockets.adapter.rooms.get('explorer:'+a.user.explorerId)?.has(opSocket.id!));
      assert.equal((await api.delete('/api/v1/admin/assignments/'+assignmentId).set('Authorization',bearer(root.accessToken))).status,200);
      assert.equal(!!gateway.server.sockets.adapter.rooms.get('explorer:'+a.user.explorerId)?.has(opSocket.id!),false);
      assert.equal((await api.get('/api/v1/explorers/'+a.user.explorerId).set('Authorization',bearer(op.accessToken))).status,403);
    });
    await t.test('disabled users and logout revoke HTTP/socket sessions',async()=>{
      await api.patch('/api/v1/admin/users/'+op.user.id).set('Authorization',bearer(root.accessToken)).send({isActive:false}).expect(200);
      assert.equal((await api.get('/api/v1/auth/me').set('Authorization',bearer(op.accessToken))).status,401);
      await api.post('/api/v1/auth/logout').set('Origin',origin).set('Cookie',b.cookie).send({}).expect(200);
      assert.equal((await api.get('/api/v1/auth/me').set('Authorization',bearer(b.accessToken))).status,401);
      assert.equal(sockets[0]!.connected,false);
    });
    await t.test('database constraints and pending notification durability',async()=>{
      await assert.rejects(db.location.create({data:{explorerId:a.user.explorerId,latitude:95,longitude:0,source:'SIMULATED',recordedAt:new Date()}}));
      await assert.rejects(db.resource.create({data:{explorerId:a.user.explorerId,type:'water',unit:'L',currentQuantity:-1,capacity:10,source:'SIMULATED'}}));
      const n=await db.notification.create({data:{userId:root.user.id,title:'Pending',message:'SIMULATED',type:'TEST',severity:'INFO',deliveries:{create:{}}}});
      await db.$disconnect();await db.$connect();assert.ok(await db.notification.findUnique({where:{id:n.id}}));assert.equal((await db.notificationDelivery.findUniqueOrThrow({where:{notificationId:n.id}})).status,'PENDING');
    });
  } finally {
    sockets.forEach(s=>s.disconnect());if(app)await app.close();
    // Only the random database created by this test may be dropped.
    assert.match(name,/^explorer_test_[0-9a-f]{32}$/);
    await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);await admin.end();process.env.DATABASE_URL=original;
    if (originalTunnel === undefined) delete process.env.FRONTEND_TUNNEL_URL;
    else process.env.FRONTEND_TUNNEL_URL = originalTunnel;
  }
});
