export interface ResponseDTO {
  id: number;
  offerId: number;
  responseType: string;
  responseDate: string;
  channel: string | null;
  comment: string | null;
}
