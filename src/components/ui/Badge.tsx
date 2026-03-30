import { LEAD_STATUS_LABELS, JOB_STATUS_LABELS, URGENCY_LABELS, BUDGET_SIGNAL_LABELS, SOURCE_TYPE_LABELS } from '@/lib/types';
import type { LeadStatus, JobStatus, Urgency, BudgetSignal, SourceType } from '@/lib/types';

const leadStatusColors: Record<LeadStatus, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  REVIEWED: 'bg-indigo-100 text-indigo-700',
  QUOTE_DRAFTED: 'bg-purple-100 text-purple-700',
  FOLLOW_UP_NEEDED: 'bg-amber-100 text-amber-700',
  WON: 'bg-emerald-100 text-emerald-700',
  LOST: 'bg-red-100 text-red-700',
  ARCHIVED: 'bg-slate-100 text-slate-500',
};

const jobStatusColors: Record<JobStatus, string> = {
  QUOTED: 'bg-blue-100 text-blue-700',
  SCHEDULED: 'bg-indigo-100 text-indigo-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  UNPAID: 'bg-red-100 text-red-700',
  PAID: 'bg-green-100 text-green-700',
  CANCELED: 'bg-slate-100 text-slate-500',
};

const urgencyColors: Record<Urgency, string> = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  ASAP: 'bg-red-100 text-red-700',
};

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}

export function LeadStatusBadge({ status }: { status: string }) {
  const colors = leadStatusColors[status as LeadStatus] ?? 'bg-slate-100 text-slate-600';
  const label = LEAD_STATUS_LABELS[status as LeadStatus] ?? status;
  return <Badge className={colors}>{label}</Badge>;
}

export function JobStatusBadge({ status }: { status: string }) {
  const colors = jobStatusColors[status as JobStatus] ?? 'bg-slate-100 text-slate-600';
  const label = JOB_STATUS_LABELS[status as JobStatus] ?? status;
  return <Badge className={colors}>{label}</Badge>;
}

export function UrgencyBadge({ urgency }: { urgency: string }) {
  const colors = urgencyColors[urgency as Urgency] ?? 'bg-slate-100 text-slate-600';
  const label = URGENCY_LABELS[urgency as Urgency] ?? urgency;
  return <Badge className={colors}>{label}</Badge>;
}

export function BudgetBadge({ signal }: { signal: string }) {
  const label = BUDGET_SIGNAL_LABELS[signal as BudgetSignal] ?? signal;
  return <Badge className="bg-slate-100 text-slate-600">{label}</Badge>;
}

export function SourceBadge({ source }: { source: string }) {
  const label = SOURCE_TYPE_LABELS[source as SourceType] ?? source;
  return <Badge className="bg-slate-100 text-slate-600">{label}</Badge>;
}
