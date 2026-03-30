'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { JobStatusBadge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import { JOB_STATUSES, JOB_STATUS_LABELS } from '@/lib/types';
import { updateJobStatusAction } from '@/lib/actions/job.actions';
import type { Job, Lead } from '@/generated/prisma/client';

interface JobDetailViewProps {
  job: Job & { lead: Lead | null };
}

export function JobDetailView({ job }: JobDetailViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      await updateJobStatusAction(job.id, status);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 mb-2">
            &larr; Back to jobs
          </button>
          <h1 className="text-xl font-bold text-slate-900">{job.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <JobStatusBadge status={job.status} />
          </div>
        </div>
        <div className="text-right">
          {job.quotedAmount && (
            <p className="text-lg font-bold text-slate-800">{formatCurrency(job.quotedAmount)}</p>
          )}
          {job.finalAmount && job.finalAmount !== job.quotedAmount && (
            <p className="text-sm text-slate-500">Final: {formatCurrency(job.finalAmount)}</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Main content */}
        <div className="md:col-span-2 space-y-4">
          {/* Job info */}
          <Card>
            <CardHeader><CardTitle>Job Details</CardTitle></CardHeader>
            <div className="space-y-1.5 text-sm">
              <p><span className="text-slate-500">Customer:</span> <span className="font-medium">{job.customerName}</span></p>
              {job.serviceType && <p><span className="text-slate-500">Service:</span> {job.serviceType}</p>}
              {job.locationText && <p><span className="text-slate-500">Location:</span> {job.locationText}</p>}
              <p><span className="text-slate-500">Created:</span> {formatDate(job.createdAt)}</p>
              {job.scheduledDate && <p><span className="text-slate-500">Scheduled:</span> {formatDate(job.scheduledDate)}</p>}
              {job.completedDate && <p><span className="text-slate-500">Completed:</span> {formatDate(job.completedDate)}</p>}
            </div>
          </Card>

          {/* Financials */}
          <Card>
            <CardHeader><CardTitle>Financials</CardTitle></CardHeader>
            <div className="space-y-1.5 text-sm">
              <p><span className="text-slate-500">Quoted:</span> <span className="font-medium">{job.quotedAmount ? formatCurrency(job.quotedAmount) : '—'}</span></p>
              <p><span className="text-slate-500">Final:</span> <span className="font-medium">{job.finalAmount ? formatCurrency(job.finalAmount) : '—'}</span></p>
            </div>
          </Card>

          {/* Notes */}
          {job.notes && (
            <Card>
              <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{job.notes}</p>
            </Card>
          )}

          {/* Origin lead */}
          {job.lead && (
            <Card>
              <CardHeader><CardTitle>Origin Lead</CardTitle></CardHeader>
              <button
                onClick={() => router.push(`/leads/${job.lead!.id}`)}
                className="text-sm text-slate-700 hover:text-slate-900 underline"
              >
                {job.lead.title} — {job.lead.customerName}
              </button>
            </Card>
          )}
        </div>

        {/* Sidebar actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Change Status</CardTitle></CardHeader>
            <div className="flex flex-wrap gap-2">
              {JOB_STATUSES.filter((s) => s !== job.status).map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant="secondary"
                  onClick={() => handleStatusChange(status)}
                  disabled={isPending}
                >
                  {JOB_STATUS_LABELS[status]}
                </Button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
