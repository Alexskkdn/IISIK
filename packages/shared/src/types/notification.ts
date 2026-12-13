export interface NotificationDTO {
  id: number;
  userId: number;
  type: string;
  text: string;
  sentAt: string;
  readStatus: string;
}
