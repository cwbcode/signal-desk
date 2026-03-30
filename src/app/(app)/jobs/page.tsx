import Link from 'next/link';
import { getJobs } from '@/lib/services/job.service';
import { JobStatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { JobsFilter } from '@/components/jobs/JobsFilter';

interface PageProps {
  searchParams: Promise<{ status?: string; q?: string }>;
}

export default async function JobsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const jobs = await getJobs({ status: params.status, search: params.q });

  const quoted = jobs.filter((j) => j.status === 'QUOTED').length;
  const active = jobs.filter((j) => ['SCHEDULED', 'IN_PROGRESS'].includes(j.status)).length;
  const unpaid = jobs.filter((j) => j.status === 'UNPAID').length;
  const paid = jobs.filter((j) => j.status === 'PAID').length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Jobs</h1>
        <p className="text-sm text-slate-500 mt-1">{jobs.length} job{jobs.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Quoted" value={quoted} accent="blue" />
        <StatCard label="Active" value={active} accent="green" />
        <StatCard label="Unpaid" value={unpaid} accent="red" />
        <StatCard label="Paid" value={paid} accent="slate" />
      </div>

      <JobsFilter currentStatus={params.status} currentSearch={params.q} />

      {jobs.length === 0 ? (
        <EmptyState title="No jobs found" description="Jobs are created when you convert a lead." icon="🔧" />
      ) : (
        <div className="space-y-2">
          {jobs.map((job) => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <Card className="hover:border-slate-300 transition-colors cursor-pointer" padding="sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-800 truncate">{job.title}</p>
                      <JobStatusBadge status={job.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                      <span>{job.customerName}</span>
                      {job.serviceType && <span>{job.serviceType}</span>}
                      {job.scheduledDate && <span>Scheduled: {formatDate(job.scheduledDate)}</span>}
                    </div>
                    {job.locationText && (
                      <p className="text-xs text-slate-500 mt-1">{job.locationText}</p>
                    )}
                  </div>
                  <div className="text-right">
                    {job.quotedAmount && (
                      <p className="text-sm font-semibold text-slate-700">{formatCurrency(job.quotedAmount)}</p>
                    )}
                    {job.finalAmount && job.finalAmount !== job.quotedAmount && (
                      <p className="text-xs text-slate-500">Final: {formatCurrency(job.finalAmount)}</p>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
