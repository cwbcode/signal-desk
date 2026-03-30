import { getDashboardStats } from '@/lib/services/dashboard.service';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatCurrency, formatRelativeTime, formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Your business at a glance</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="New Leads"
          value={stats.newLeadsCount}
          accent="blue"
          subtitle="Awaiting review"
        />
        <StatCard
          label="Follow-ups"
          value={stats.followUpCount}
          accent="amber"
          subtitle="Due soon"
        />
        <StatCard
          label="Active Jobs"
          value={stats.activeJobsCount}
          accent="green"
          subtitle="Scheduled or in progress"
        />
        <StatCard
          label="Unpaid"
          value={stats.unpaidJobsCount}
          accent="red"
          subtitle="Work done, awaiting payment"
        />
      </div>

      {/* Pipeline revenue */}
      <Card>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Quoted Pipeline</p>
        <p className="text-2xl font-bold text-slate-800 mt-1">{formatCurrency(stats.pipelineRevenue)}</p>
        <p className="text-xs text-slate-500 mt-0.5">Total quoted but not yet completed</p>
      </Card>

      {/* Two-column layout for priorities and activity */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Today's priorities */}
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Priorities</CardTitle>
          </CardHeader>
          {stats.priorities.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">All caught up! No urgent priorities.</p>
          ) : (
            <ul className="space-y-2">
              {stats.priorities.map((p, i) => (
                <li key={i}>
                  <Link
                    href={p.type === 'follow_up' ? `/leads/${p.id}` : `/jobs/${p.id}`}
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-base mt-0.5">
                      {p.type === 'follow_up' ? '📞' : '🔧'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-800 truncate">{p.label}</p>
                      {p.date && (
                        <p className="text-xs text-slate-500 mt-0.5">{formatDate(p.date)}</p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          {stats.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No activity yet.</p>
          ) : (
            <ul className="space-y-2">
              {stats.recentActivity.map((a) => (
                <li key={a.id} className="flex items-start gap-3 py-1.5">
                  <span className="text-xs text-slate-400 whitespace-nowrap mt-0.5">
                    {formatRelativeTime(a.createdAt)}
                  </span>
                  <p className="text-sm text-slate-700 flex-1">{a.description}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
