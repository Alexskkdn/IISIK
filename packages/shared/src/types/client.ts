export interface SegmentDTO {
  id: number;
  name: string;
  description: string | null;
  criteria: Record<string, unknown> | null;
}

export interface InteractionHistoryDTO {
  id: number;
  interactionType: string;
  interactionDate: string;
  result: string | null;
}

export interface ClientDTO {
  id: number;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  gender: string | null;
  email: string | null;
  phone: string | null;
  segment: SegmentDTO | null;
  status: string;
}
