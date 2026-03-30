import { db } from '@/lib/db';
import { getRecentActivities } from './activity.service';

export async function getDashboardStats() {
  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const [
    newLeadsCount,
    followUpLeads,
    activeJobs,
    unpaidJobs,
    quotedJobs,
    recentActivity,
  ] = await Promise.all([
    db.lead.count({ where: { status: 'NEW' } }),
    db.lead.findMany({
      where: {
        status: 'FOLLOW_UP_NEEDED',
        followUpDate: { lte: threeDaysFromNow },
      },
      orderBy: { followUpDate: 'asc' },
    }),
    db.job.findMany({
      where: { status: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
      orderBy: { scheduledDate: 'asc' },
    }),
    db.job.findMany({
      where: { status: 'UNPAID' },
    }),
    db.job.findMany({
      where: { status: 'QUOTED' },
    }),
    getRecentActivities(10),
  ]);

  const pipelineRevenue = quotedJobs.reduce(
    (sum, j) => sum + (j.quotedAmount ?? 0),
    0
  );

  // Today's priorities: follow-ups due + active jobs
  const priorities: Array<{ type: string; label: string; id: string; date?: Date | null }> = [];
  for (const lead of followUpLeads.slice(0, 5)) {
    priorities.push({
      type: 'follow_up',
      label: `Follow up: ${lead.customerName} — ${lead.title}`,
      id: lead.id,
      date: lead.followUpDate,
    });
  }
  for (const job of activeJobs.slice(0, 5)) {
    priorities.push({
      type: 'active_job',
      label: `Active: ${job.customerName} — ${job.title}`,
      id: job.id,
      date: job.scheduledDate,
    });
  }

  return {
    newLeadsCount,
    followUpCount: followUpLeads.length,
    activeJobsCount: activeJobs.length,
    unpaidJobsCount: unpaidJobs.length,
    pipelineRevenue,
    priorities,
    recentActivity,
  };
}
