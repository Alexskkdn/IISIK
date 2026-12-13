import { INotificationClient } from '../interfaces/INotificationClient';
import { NotificationDTO } from '@bank/shared';
import { notifications } from './data';
import { logInfo } from '../../utils/logger';
import { publishEvent } from '../../utils/kafka';

export class MockNotificationClient implements INotificationClient {
  async getNotifications(filter?: {
    userId?: number | null;
    readStatus?: string | null;
  }): Promise<NotificationDTO[]> {
    let result = [...notifications];
    if (filter?.userId != null) result = result.filter((n) => n.userId === filter.userId);
    if (filter?.readStatus) result = result.filter((n) => n.readStatus === filter.readStatus);
    return result.sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1));
  }

  async createNotification(input: {
    userId: number;
    type: string;
    text: string;
  }): Promise<NotificationDTO> {
    const n: NotificationDTO = {
      id: notifications.length > 0 ? Math.max(...notifications.map((x) => x.id)) + 1 : 1,
      userId: input.userId,
      type: input.type,
      text: input.text,
      sentAt: new Date().toISOString(),
      readStatus: 'unread',
    };
    notifications.push(n);
    logInfo('notification created', { notificationId: n.id, userId: n.userId, type: n.type });
    await publishEvent('notifications.events', 'NotificationCreated', {
      notificationId: n.id,
      userId: n.userId,
      type: n.type,
    });
    return n;
  }
}
