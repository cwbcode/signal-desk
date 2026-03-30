// Domain types and enums for SignalDesk

export const SOURCE_TYPES = [
  'EMAIL', 'TEXT', 'FACEBOOK', 'INSTAGRAM', 'REFERRAL', 'WEBSITE', 'OTHER',
] as const;
export type SourceType = typeof SOURCE_TYPES[number];

export const LEAD_STATUSES = [
  'NEW', 'REVIEWED', 'QUOTE_DRAFTED', 'FOLLOW_UP_NEEDED', 'WON', 'LOST', 'ARCHIVED',
] as const;
export type LeadStatus = typeof LEAD_STATUSES[number];

export const JOB_STATUSES = [
  'QUOTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'UNPAID', 'PAID', 'CANCELED',
] as const;
export type JobStatus = typeof JOB_STATUSES[number];

export const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'ASAP'] as const;
export type Urgency = typeof URGENCY_LEVELS[number];

export const BUDGET_SIGNALS = ['UNKNOWN', 'LOW', 'MEDIUM', 'HIGH'] as const;
export type BudgetSignal = typeof BUDGET_SIGNALS[number];

// Display helpers
export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  EMAIL: 'Email',
  TEXT: 'Text',
  FACEBOOK: 'Facebook',
  INSTAGRAM: 'Instagram',
  REFERRAL: 'Referral',
  WEBSITE: 'Website',
  OTHER: 'Other',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'New',
  REVIEWED: 'Reviewed',
  QUOTE_DRAFTED: 'Quote Drafted',
  FOLLOW_UP_NEEDED: 'Follow-up Needed',
  WON: 'Won',
  LOST: 'Lost',
  ARCHIVED: 'Archived',
};

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  QUOTED: 'Quoted',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  UNPAID: 'Unpaid',
  PAID: 'Paid',
  CANCELED: 'Canceled',
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  ASAP: 'ASAP',
};

export const BUDGET_SIGNAL_LABELS: Record<BudgetSignal, string> = {
  UNKNOWN: 'Unknown',
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

// Service action result type
export type ActionResult<T = void> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
};
