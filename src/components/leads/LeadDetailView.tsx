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
import { normalizeLeadInsightFromSummary } from '@/lib/utils/lead-insight';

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
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main content col */}
        <div className="md:col-span-2 space-y-5">
          {/* Top Overview Band */}
          <Card className="bg-slate-50 border-slate-200">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 p-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-0.5">Customer</p>
                <p className="font-medium text-slate-900 truncate" title={lead.customerName || 'Unknown'}>{lead.customerName || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-0.5">Location</p>
                <p className="font-medium text-slate-900 truncate" title={lead.locationText || 'Not specified'}>{lead.locationText || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-0.5">Service</p>
                <p className="font-medium text-slate-900 truncate" title={lead.requestedServiceType || 'Not specified'}>{lead.requestedServiceType || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-0.5">Est. Value</p>
                <p className="font-medium text-slate-900 truncate">{lead.estimatedValue ? formatCurrency(lead.estimatedValue) : 'TBD'}</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-0.5">Follow-up</p>
                <p className="font-medium text-slate-900 truncate">{lead.followUpDate ? formatDate(lead.followUpDate) : 'None set'}</p>
              </div>
            </div>
          </Card>

          {/* AI Insight */}
          {(() => {
            const insight = normalizeLeadInsightFromSummary(lead.normalizedSummary);
            return (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 mb-4">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-lg">AI Insight</CardTitle>
                    {insight.confidence === 'high' && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-800">High Confidence</span>}
                    {insight.confidence === 'medium' && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-yellow-100 text-yellow-800">Med Confidence</span>}
                    {insight.confidence === 'low' && <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800">Low Confidence</span>}
                  </div>
                  <Button size="sm" variant="secondary" onClick={handleGenerateSummary} disabled={isPendingSummary}>
                    {isPendingSummary ? 'Generating...' : (lead.normalizedSummary ? 'Regenerate' : 'Generate Insight')}
                  </Button>
                </CardHeader>
                <div className="px-6 pb-6 space-y-5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Why it matters</h4>
                    <p className="text-sm text-slate-800 leading-relaxed">{insight.reason}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Likely need</h4>
                      <p className="text-sm text-slate-800 leading-relaxed">{insight.need}</p>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Outreach angle</h4>
                      <p className="text-sm text-slate-800 leading-relaxed">{insight.angle}</p>
                    </div>
                  </div>
                  
                  {/* Preserved Raw Summary */}
                  {lead.normalizedSummary && (
                    <details className="mt-4 pt-4 border-t border-slate-100 group">
                      <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-700 font-medium list-none flex items-center gap-1.5 w-fit">
                        <span className="group-open:hidden">▶ Show raw AI output</span>
                        <span className="hidden group-open:inline">▼ Hide raw AI output</span>
                      </summary>
                      <p className="mt-3 text-xs text-slate-600 whitespace-pre-wrap bg-slate-50 p-4 rounded-lg border border-slate-200 leading-relaxed font-mono">
                        {lead.normalizedSummary}
                      </p>
                    </details>
                  )}
                </div>
              </Card>
            );
          })()}

          {/* Original Message (Source of truth) */}
          <Card padding="none">
            <details className="group">
              <summary className="flex cursor-pointer items-start justify-between p-5 font-semibold list-none [&::-webkit-details-marker]:hidden focus:outline-none hover:bg-slate-50/80 rounded-xl group-open:rounded-b-none transition-colors">
                <div className="flex flex-col w-full pr-6">
                  <span className="text-slate-900 font-medium mb-1">Original Message</span>
                  <span className="text-sm font-normal text-slate-500 line-clamp-2 group-open:hidden leading-relaxed">
                    {lead.rawMessage || "No original message was provided by the customer."}
                  </span>
                </div>
                <span className="text-slate-400 group-open:rotate-180 transition-transform mt-0.5">▼</span>
              </summary>
              <div className="px-5 pb-5 pt-3 border-t border-slate-100/60">
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {lead.rawMessage || "No original message was provided by the customer."}
                </p>
              </div>
            </details>
          </Card>

          {/* Draft reply */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle>Draft Reply</CardTitle>
              <Button size="sm" variant="secondary" onClick={handleGenerateDraft} disabled={isPendingDraft}>
                {isPendingDraft ? 'Generating...' : (lead.aiDraftReply ? 'Regenerate' : 'Generate Draft')}
              </Button>
            </CardHeader>
            <div className="px-6 pb-6 pt-0">
              {lead.aiDraftReply ? (
                <div className="bg-white border text-sm text-slate-800 whitespace-pre-wrap leading-relaxed border-slate-200 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] p-4 rounded-md">
                  {lead.aiDraftReply}
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">No draft reply yet. Click generate to create one.</p>
              )}
            </div>
          </Card>



          {/* Notes */}
          {lead.notes && (
            <Card>
              <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
              <div className="px-6 pb-6 pt-0">
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{lead.notes}</p>
              </div>
            </Card>
          )}
          
          {/* Secondary Metadata (Replaces legacy Customer card) */}
          <div className="grid grid-cols-3 gap-4 pt-2">
            {lead.customerContact && (
              <div className="text-sm text-slate-600">
                <span className="text-slate-400 text-xs uppercase tracking-wider block mb-0.5">Contact</span> 
                {lead.customerContact}
              </div>
            )}
            <div className="text-sm text-slate-600">
              <span className="text-slate-400 text-xs uppercase tracking-wider block mb-0.5">Lead Source</span> 
              {lead.sourceLabel || lead.sourceType}
            </div>
            <div className="text-sm text-slate-600">
              <span className="text-slate-400 text-xs uppercase tracking-wider block mb-0.5">Created Date</span> 
              {formatDate(lead.createdAt)}
            </div>
          </div>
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
                    {LEAD_STATUS_LABELS[status]}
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
