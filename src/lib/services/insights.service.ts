import { db } from '@/lib/db';

export async function getInsights() {
  const [leads, jobs] = await Promise.all([
    db.lead.findMany(),
    db.job.findMany(),
  ]);

  // Leads by source
  const leadsBySource: Record<string, number> = {};
  for (const lead of leads) {
    leadsBySource[lead.sourceType] = (leadsBySource[lead.sourceType] ?? 0) + 1;
  }

  // Win rate by source
  const winsBySource: Record<string, { won: number; total: number }> = {};
  for (const lead of leads) {
    if (!winsBySource[lead.sourceType]) {
      winsBySource[lead.sourceType] = { won: 0, total: 0 };
    }
    winsBySource[lead.sourceType].total++;
    if (lead.status === 'WON') {
      winsBySource[lead.sourceType].won++;
    }
  }
  const winRateBySource: Record<string, number> = {};
  for (const [source, data] of Object.entries(winsBySource)) {
    winRateBySource[source] = data.total > 0 ? Math.round((data.won / data.total) * 100) : 0;
  }

  // Most common service types
  const serviceTypeCounts: Record<string, number> = {};
  for (const lead of leads) {
    if (lead.requestedServiceType) {
      serviceTypeCounts[lead.requestedServiceType] =
        (serviceTypeCounts[lead.requestedServiceType] ?? 0) + 1;
    }
  }

  // Average quoted amount by service type
  const serviceAmounts: Record<string, { total: number; count: number }> = {};
  for (const job of jobs) {
    if (job.serviceType && job.quotedAmount) {
      if (!serviceAmounts[job.serviceType]) {
        serviceAmounts[job.serviceType] = { total: 0, count: 0 };
      }
      serviceAmounts[job.serviceType].total += job.quotedAmount;
      serviceAmounts[job.serviceType].count++;
    }
  }
  const avgQuotedByService: Record<string, number> = {};
  for (const [service, data] of Object.entries(serviceAmounts)) {
    avgQuotedByService[service] = Math.round(data.total / data.count);
  }

  // Won vs Lost
  const wonCount = leads.filter((l) => l.status === 'WON').length;
  const lostCount = leads.filter((l) => l.status === 'LOST').length;

  // Unpaid jobs
  const unpaidCount = jobs.filter((j) => j.status === 'UNPAID').length;

  return {
    leadsBySource,
    winRateBySource,
    serviceTypeCounts,
    avgQuotedByService,
    wonCount,
    lostCount,
    unpaidCount,
    totalLeads: leads.length,
    totalJobs: jobs.length,
  };
}
