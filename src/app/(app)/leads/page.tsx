import Link from 'next/link';
import { getLeads } from '@/lib/services/lead.service';
import { LeadStatusBadge, UrgencyBadge, SourceBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LeadsFilter } from '@/components/leads/LeadsFilter';

interface PageProps {
  searchParams: Promise<{ status?: string; source?: string; service?: string; q?: string }>;
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const leads = await getLeads({
    status: params.status,
    sourceType: params.source,
    serviceType: params.service,
    search: params.q,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500 mt-1">{leads.length} lead{leads.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/leads/new">
          <Button>+ New Lead</Button>
        </Link>
      </div>

      <LeadsFilter
        currentStatus={params.status}
        currentSource={params.source}
        currentSearch={params.q}
      />

      {leads.length === 0 ? (
        <EmptyState
          title="No leads found"
          description="Try adjusting your filters or create a new lead."
          icon="📭"
        />
      ) : (
        <div className="space-y-2">
          {leads.map((lead) => (
            <Link key={lead.id} href={`/leads/${lead.id}`}>
              <Card className="hover:border-slate-300 transition-colors cursor-pointer" padding="sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-800 truncate">{lead.title}</p>
                      <LeadStatusBadge status={lead.status} />
                      <UrgencyBadge urgency={lead.urgency} />
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                      <span>{lead.customerName}</span>
                      <SourceBadge source={lead.sourceType} />
                      <span>{formatDate(lead.createdAt)}</span>
                    </div>
                    {lead.requestedServiceType && (
                      <p className="text-xs text-slate-500 mt-1">{lead.requestedServiceType}</p>
                    )}
                  </div>
                  {lead.estimatedValue && (
                    <p className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                      {formatCurrency(lead.estimatedValue)}
                    </p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
