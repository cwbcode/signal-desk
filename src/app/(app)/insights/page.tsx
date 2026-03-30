import { getInsights } from '@/lib/services/insights.service';
import { generatePatternInsights } from '@/lib/services/mock-ai.service';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { SOURCE_TYPE_LABELS } from '@/lib/types';
import type { SourceType } from '@/lib/types';

export default async function InsightsPage() {
  const insights = await getInsights();
  const patterns = generatePatternInsights(insights);

  const maxLeadsBySource = Math.max(...Object.values(insights.leadsBySource), 1);
  const maxServiceCount = Math.max(...Object.values(insights.serviceTypeCounts), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Insights</h1>
        <p className="text-sm text-slate-500 mt-1">
          Business patterns from your {insights.totalLeads} leads and {insights.totalJobs} jobs
        </p>
      </div>

      {/* Patterns section */}
      {patterns.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Patterns</CardTitle></CardHeader>
          <ul className="space-y-2">
            {patterns.map((p, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="text-base mt-0.5">💡</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {/* Leads by source */}
        <Card>
          <CardHeader><CardTitle>Leads by Source</CardTitle></CardHeader>
          <div className="space-y-3">
            {Object.entries(insights.leadsBySource)
              .sort(([, a], [, b]) => b - a)
              .map(([source, count]) => (
                <div key={source}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700">{SOURCE_TYPE_LABELS[source as SourceType] ?? source}</span>
                    <span className="font-medium text-slate-800">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-slate-600 h-2 rounded-full transition-all"
                      style={{ width: `${(count / maxLeadsBySource) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </Card>

        {/* Win rate by source */}
        <Card>
          <CardHeader><CardTitle>Win Rate by Source</CardTitle></CardHeader>
          <div className="space-y-3">
            {Object.entries(insights.winRateBySource)
              .sort(([, a], [, b]) => b - a)
              .map(([source, rate]) => (
                <div key={source}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700">{SOURCE_TYPE_LABELS[source as SourceType] ?? source}</span>
                    <span className="font-medium text-slate-800">{rate}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </Card>

        {/* Service types requested */}
        <Card>
          <CardHeader><CardTitle>Most Requested Services</CardTitle></CardHeader>
          <div className="space-y-3">
            {Object.entries(insights.serviceTypeCounts)
              .sort(([, a], [, b]) => b - a)
              .map(([service, count]) => (
                <div key={service}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-700">{service}</span>
                    <span className="font-medium text-slate-800">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(count / maxServiceCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </Card>

        {/* Avg quoted by service */}
        {Object.keys(insights.avgQuotedByService).length > 0 && (
          <Card>
            <CardHeader><CardTitle>Average Quoted Amount by Service</CardTitle></CardHeader>
            <div className="space-y-2">
              {Object.entries(insights.avgQuotedByService)
                .sort(([, a], [, b]) => b - a)
                .map(([service, avg]) => (
                  <div key={service} className="flex justify-between text-sm">
                    <span className="text-slate-700">{service}</span>
                    <span className="font-semibold text-slate-800">${avg}</span>
                  </div>
                ))}
            </div>
          </Card>
        )}

        {/* Won vs Lost */}
        <Card>
          <CardHeader><CardTitle>Won vs Lost</CardTitle></CardHeader>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{insights.wonCount}</p>
              <p className="text-xs text-slate-500">Won</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-500">{insights.lostCount}</p>
              <p className="text-xs text-slate-500">Lost</p>
            </div>
            {(insights.wonCount + insights.lostCount > 0) && (
              <div className="flex-1">
                <div className="w-full bg-red-100 rounded-full h-3">
                  <div
                    className="bg-emerald-500 h-3 rounded-full"
                    style={{
                      width: `${(insights.wonCount / (insights.wonCount + insights.lostCount)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Unpaid count */}
        {insights.unpaidCount > 0 && (
          <Card>
            <CardHeader><CardTitle>Unpaid Jobs</CardTitle></CardHeader>
            <p className="text-2xl font-bold text-red-500">{insights.unpaidCount}</p>
            <p className="text-sm text-slate-500 mt-1">Job{insights.unpaidCount > 1 ? 's' : ''} completed but not yet paid</p>
          </Card>
        )}
      </div>
    </div>
  );
}
