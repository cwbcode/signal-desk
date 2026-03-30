import { db } from '@/lib/db';

/**
 * Log an activity to the ActivityLog table.
 */
export async function logActivity(params: {
  entityType: string;
  entityId: string;
  actionType: string;
  description: string;
}) {
  return db.activityLog.create({
    data: params,
  });
}

/**
 * Fetch recent activity entries, newest first.
 */
export async function getRecentActivities(limit = 20) {
  return db.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
