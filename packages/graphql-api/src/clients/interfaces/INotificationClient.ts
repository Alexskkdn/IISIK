import { NotificationDTO } from '@bank/shared';

export interface INotificationClient {
  getNotifications(filter?: {
    userId?: number;
    readStatus?: string;
  }): Promise<NotificationDTO[]>;
  createNotification(input: {
    userId: number;
    type: string;
    text: string;
  }): Promise<NotificationDTO>;
}
