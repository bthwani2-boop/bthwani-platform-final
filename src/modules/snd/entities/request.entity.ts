export enum SndRequestType {
  SPECIALIZED = 'specialized',
}

export enum SndRequestStatus {
  PENDING = 'pending',
  ROUTED = 'routed',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  ESCALATED = 'escalated',
  DISPUTED = 'disputed',
}

export class SndRequestEntity {
  id!: string;
  requester_id!: string;
  assigned_provider_id?: string;
  type!: SndRequestType;
  status!: SndRequestStatus;
  amount_yer!: number;
  created_at!: Date;
}
