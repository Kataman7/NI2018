import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { Severity } from './generated/prisma/enums';
@Injectable()
export class NotificationsService {
  constructor(private db: PrismaService) {}
  async create(input: { userId: string; title: string; message: string; type: string; severity: Severity; entityId?: string }) {
    // Nested create is atomic: a notification cannot be committed without its delivery row.
    return this.db.notification.create({ data: { ...input, deliveries: { create: {} } } });
  }
}
