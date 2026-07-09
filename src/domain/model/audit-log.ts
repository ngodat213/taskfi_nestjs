export class AuditLog {
  id?: string;
  issueId!: string;
  userId!: string;
  fieldChanged!: string;
  oldValue?: string;
  newValue?: string;
  createdAt?: Date;
}
