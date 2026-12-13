import { Notification } from '../models/Notification';
import { NotificationDTO } from '@bank/shared';

function toDTO(n: Notification): NotificationDTO {
  return {
    id: n.id,
    userId: n.userId,
    type: n.type,
    text: n.text,
    sentAt: n.sentAt.toISOString(),
    readStatus: n.readStatus,
  };
}

export class NotificationRepository {
  async create(input: any): Promise<NotificationDTO> {
    const row = await Notification.create({ userId: input.userId, type: input.type, text: input.text,
      sentAt: new Date(), readStatus: 'unread' });
    return toDTO(row);
  }

  async findById(id: number): Promise<NotificationDTO | null> {
    const n = await Notification.findByPk(id);
    return n ? toDTO(n) : null;
  }

  async findByUserId(userId: number): Promise<NotificationDTO[]> {
    return this.findAll({ userId });
  }

  async findAll(filter: { userId?: number; readStatus?: string }): Promise<NotificationDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.userId) where.userId = filter.userId;
    if (filter.readStatus) where.readStatus = filter.readStatus;
    const rows = await Notification.findAll({ where, order: [['sentAt', 'DESC']] });
    return rows.map(toDTO);
  }
}
