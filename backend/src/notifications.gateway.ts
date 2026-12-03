import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, OnGatewayConnection } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthService } from './auth.service';
import { PrismaService } from './prisma.service';
import { frontendOrigins } from './config';
import type { IncomingMessage } from 'node:http';
import { Principal } from './common/http';
import {randomUUID} from 'node:crypto';
@Injectable()
@WebSocketGateway({
  cors: { origin: frontendOrigins, credentials: true },
  allowRequest: (request: IncomingMessage, done: (error: string | null, accepted: boolean) => void) => {
    const origin = request.headers.origin;
    done(null, origin === undefined || frontendOrigins.includes(origin));
  },
  maxHttpBufferSize: 16384,
})
export class NotificationsGateway implements OnGatewayConnection, OnModuleInit, OnModuleDestroy {
  @WebSocketServer() server!: Server;
  private timer?: ReturnType<typeof setInterval>;
  private running = false;
  constructor(private auth: AuthService, private db: PrismaService) {}
  onModuleInit() { this.timer = setInterval(() => { void this.tick().catch(() => undefined); }, 2000); }
  onModuleDestroy() { clearInterval(this.timer); }
  async handleConnection(socket: Socket) {
    try {
      const token: unknown = socket.handshake.auth.token;
      if (typeof token !== 'string') throw new Error('Token required');
      const principal = await this.auth.authenticate(token);
      socket.data.principal = principal;
      socket.use((_packet, next) => { void this.auth.authenticate(token).then(() => next()).catch(() => { socket.disconnect(true); next(new Error('Session expired')); }); });
      await this.rooms(socket, principal);
      socket.data.ready = true;
      socket.emit('session.ready', { userId: principal.userId });
    } catch { socket.disconnect(true); }
  }
  private async rooms(socket: Socket, p: Principal) {
    const rooms = new Set([socket.id, `user:${p.userId}`]);
    if (p.explorerId) rooms.add(`explorer:${p.explorerId}`);
    if (p.role === 'COMMAND_CENTER') {
      const assignments = await this.db.explorerAssignment.findMany({ where: { operatorId: p.userId, revokedAt: null }, select: { explorerId: true } });
      for (const a of assignments) rooms.add(`explorer:${a.explorerId}`);
    }
    const changed = [...socket.rooms].some(room => !rooms.has(room)) || [...rooms].some(room => !socket.rooms.has(room));
    for (const room of socket.rooms) if (!rooms.has(room)) await socket.leave(room);
    for (const room of rooms) await socket.join(room);
    if (changed && socket.data.ready === true && p.role === 'COMMAND_CENTER') socket.emit('access.changed');
  }
  async revalidate() {
    if (!this.server) return;
    for (const socket of this.server.sockets.sockets.values()) {
      try { const token = socket.handshake.auth.token as string; const p = await this.auth.authenticate(token); await this.rooms(socket, p); }
      catch { socket.disconnect(true); }
    }
  }
  async publish(explorerId:string,eventType:string) {
    if(!this.server)return;
    await this.revalidate();
    this.server.to('explorer:'+explorerId).emit(eventType,{eventId:randomUUID(),eventType,occurredAt:new Date().toISOString(),explorerId,payload:{}});
  }
  private async tick() {
    if (this.running || !this.server) return;
    this.running = true;
    try {
      await this.revalidate();
      const pending = await this.db.notificationDelivery.findMany({ where: { status: 'PENDING', nextAttemptAt: { lte: new Date() } }, take: 25, include: { notification: true } });
      for (const d of pending) {
        // Claim atomically. A crash before emission is retried after the lease;
        // eventId stays stable so clients can safely deduplicate.
        const claimed = await this.db.notificationDelivery.updateMany({ where: { id: d.id, status: 'PENDING', nextAttemptAt: { lte: new Date() } }, data: { attempts: { increment: 1 }, nextAttemptAt: new Date(Date.now() + 30000) } });
        if (!claimed.count) continue;
        const room = `user:${d.notification.userId}`;
        if (this.server.sockets.adapter.rooms.get(room)?.size) {
          this.server.to(room).emit('notification.created', { eventId: d.id, eventType: 'notification.created', occurredAt: d.notification.createdAt.toISOString(), entityId: d.notificationId, payload: { notificationId: d.notificationId } });
          await this.db.notificationDelivery.update({ where: { id: d.id }, data: { status: 'EMITTED', emittedAt: new Date() } });
        } else if (d.attempts + 1 >= 5) await this.db.notificationDelivery.update({ where: { id: d.id }, data: { status: 'EXHAUSTED' } });
      }
    } finally { this.running = false; }
  }
}
