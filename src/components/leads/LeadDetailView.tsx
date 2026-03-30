'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LeadStatusBadge, UrgencyBadge, BudgetBadge, SourceBadge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/lib/types';
import {
  updateLeadStatusAction,
  generateSummaryAction,
  generateDraftReplyAction,
  setFollowUpDateAction,
} from '@/lib/actions/lead.actions';
import { convertLeadToJobAction } from '@/lib/actions/job.actions';
import type { Lead, Job } from '@/generated/prisma/client';

interface LeadDetailViewProps {
  lead: Lead & { jobs: Job[] };
}

export function LeadDetailView({ lead }: LeadDetailViewProps) {
  const router = useRouter();
  const [isPendingStatus, startStatusTransition] = useTransition();
  const [isPendingSummary, startSummaryTransition] = useTransition();
  const [isPendingDraft, startDraftTransition] = useTransition();
  const [isPendingFollowUp, startFollowUpTransition] = useTransition();
  const [isPendingConvert, startConvertTransition] = useTransition();
  const [followUpDate, setFollowUpDate] = useState('');

  const handleStatusChange = (status: string) => {
    startStatusTransition(async () => {
      await updateLeadStatusAction(lead.id, status);
      router.refresh();
    });
  };

  const handleGenerateSummary = () => {
    if (lead.normalizedSummary && !confirm('Are you sure you want to regenerate the summary? This will overwrite the current one.')) return;
    startSummaryTransition(async () => {
      await generateSummaryAction(lead.id);
      router.refresh();
    });
  };

  const handleGenerateDraft = () => {
    if (lead.aiDraftReply && !confirm('Are you sure you want to regenerate the draft? This will overwrite the current one.')) return;
    startDraftTransition(async () => {
      await generateDraftReplyAction(lead.id);
      router.refresh();
    });
  };

  const handleSetFollowUp = () => {
    if (!followUpDate) return;
    startFollowUpTransition(async () => {
      await setFollowUpDateAction(lead.id, followUpDate);
      router.refresh();
    });
  };

  const handleConvertToJob = () => {
    startConvertTransition(async () => {
      const result = await convertLeadToJobAction(lead.id, {
        title: lead.title,
        serviceType: lead.requestedServiceType,
        customerName: lead.customerName,
        locationText: lead.locationText,
        quotedAmount: lead.estimatedValue,
      });
      if (result.success) {
        router.push(`/jobs/${result.data.id}`);
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button onClick={() => router.back()} className="text-sm text-slate-500 hover:text-slate-700 mb-2">
            &larr; Back to leads
          </button>
          <h1 className="text-xl font-bold text-slate-900">{lead.title}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <LeadStatusBadge status={lead.status} />
            <UrgencyBadge urgency={lead.urgency} />
            <SourceBadge source={lead.sourceType} />
          </div>
        </div>
        {lead.estimatedValue && (
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-1">Estimated Value</p>
            <p className="text-xl font-bold text-slate-800">{formatCurrency(lead.estimatedValue)}</p>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Main content - 2 cols */}
        <div className="md:col-span-2 space-y-4">
          {/* Customer info */}
          <Card>
            <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
            <div className="space-y-1.5 text-sm">
              <p><span className="text-slate-500">Name:</span> <span className="font-medium">{lead.customerName}</span></p>
              {lead.customerContact && (
                <p><span className="text-slate-500">Contact:</span> {lead.customerContact}</p>
              )}
              {lead.locationText && (
                <p><span className="text-slate-500">Location:</span> {lead.locationText}</p>
              )}
              <p><span className="text-slate-500">Source:</span> {lead.sourceLabel || lead.sourceType}</p>
              <p><span className="text-slate-500">Service:</span> {lead.requestedServiceType || 'Not specified'}</p>
              <p><span className="text-slate-500">Created:</span> {formatDate(lead.createdAt)}</p>
            </div>
          </Card>

          {/* Raw message */}
          {lead.rawMessage && (
            <Card>
              <CardHeader><CardTitle>Original Message</CardTitle></CardHeader>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{lead.rawMessage}</p>
            </Card>
          )}

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
              <Button size="sm" variant="secondary" onClick={handleGenerateSummary} disabled={isPendingSummary}>
                {isPendingSummary ? 'Generating...' : (lead.normalizedSummary ? 'Regenerate' : 'Generate Summary')}
              </Button>
            </CardHeader>
            {lead.normalizedSummary ? (
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{lead.normalizedSummary}</div>
            ) : (
              <p className="text-sm text-slate-400 italic">No summary yet. Click generate to create one.</p>
            )}
          </Card>

          {/* Draft reply */}
          <Card>
            <CardHeader>
              <CardTitle>Draft Reply</CardTitle>
              <Button size="sm" variant="secondary" onClick={handleGenerateDraft} disabled={isPendingDraft}>
                {isPendingDraft ? 'Generating...' : (lead.aiDraftReply ? 'Regenerate' : 'Generate Draft')}
              </Button>
            </CardHeader>
            {lead.aiDraftReply ? (
              <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">{lead.aiDraftReply}</pre>
            ) : (
              <p className="text-sm text-slate-400 italic">No draft reply yet. Click generate to create one.</p>
            )}
          </Card>

          {/* Notes */}
          {lead.notes && (
            <Card>
              <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{lead.notes}</p>
            </Card>
          )}
        </div>

        {/* Sidebar - actions */}
        <div className="space-y-4">
          {/* Budget & urgency */}
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Urgency</span>
                <UrgencyBadge urgency={lead.urgency} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Budget Signal</span>
                <BudgetBadge signal={lead.budgetSignal} />
              </div>
              {lead.followUpDate && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Follow-up</span>
                  <span className="font-medium">{formatDate(lead.followUpDate)}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Status actions */}
          <Card>
            <CardHeader><CardTitle>Status</CardTitle></CardHeader>
            <div className="space-y-3">
              <select
                value={lead.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={isPendingStatus}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status === lead.status ? `Current: ${LEAD_STATUS_LABELS[status]}` : `Change to ${LEAD_STATUS_LABELS[status]}`}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {/* Follow-up date */}
          <Card>
            <CardHeader><CardTitle>Set Follow-up</CardTitle></CardHeader>
            <div className="flex gap-2">
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <Button size="sm" variant="secondary" onClick={handleSetFollowUp} disabled={isPendingFollowUp || !followUpDate}>
                Set
              </Button>
            </div>
          </Card>

          {/* Convert to job */}
          {lead.status !== 'WON' && lead.status !== 'LOST' && lead.status !== 'ARCHIVED' && (
            <Card>
              <CardHeader><CardTitle>Convert to Job</CardTitle></CardHeader>
              <p className="text-xs text-slate-500 mb-3">
                Create a job from this lead. The lead will be marked as won.
              </p>
              <Button onClick={handleConvertToJob} disabled={isPendingConvert} variant="secondary" className="w-full">
                {isPendingConvert ? 'Converting...' : 'Convert to Job'}
              </Button>
            </Card>
          )}

          {/* Linked jobs */}
          {lead.jobs.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Linked Jobs</CardTitle></CardHeader>
              <ul className="space-y-2">
                {lead.jobs.map((job) => (
                  <li key={job.id}>
                    <button
                      onClick={() => router.push(`/jobs/${job.id}`)}
                      className="text-sm text-slate-700 hover:text-slate-900 underline"
                    >
                      {job.title}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
