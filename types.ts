
export enum Role {
  EO = 'Education Officer',
  RH1 = 'Regional Head 1',
  RH2 = 'Regional Head 2',
  PRESIDENT = 'President'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  assignedSchools: string[];
}

export interface KPI {
  id: number;
  category: string;
  responsibility: string;
  description: string;
  target: string;
  frequency: string;
  format: string;
}

export type FlagStatus = 'green' | 'yellow' | 'red' | 'none';

export interface AuditRecord {
  kpiId: number;
  actual: string;
  rating: number; // 1-5
  findings: string;
  actions: string;
  timeline: string;
  status: FlagStatus;
  evidenceSubmitted: 'Yes' | 'No'; // New field for compliance logic
  unresolvedDays?: number; // For ID 34 logic simulation
  attachment?: {
    name: string;
    type: string;
    data: string; // base64 string
  };
}

export interface VisitPlan {
  schoolName: string;
  visits: {
    '1st Visit': string;
    '2nd Visit': string;
    '3rd Visit': string;
    '4th Visit': string;
  };
}

export interface SchoolAudit {
  schoolName: string;
  region: string;
  lastAuditDate: string;
  visitRecords: Record<string, Record<number, AuditRecord>>; // Visit ID -> KPI ID -> Record
}

export interface ThresholdBreach {
  schoolName: string;
  region: string;
  metric: string;
  score: string;
  status: FlagStatus;
  date: string;
}

export interface Notification {
  id: string;
  performerName: string;
  performerRole: Role;
  schoolName: string;
  visitId: string;
  timestamp: Date;
  isRead: boolean;
}
