import { db } from '@/lib/db';
import { createJobSchema, updateJobSchema, CreateJobInput, UpdateJobInput } from '@/lib/schemas';
import { logActivity } from './activity.service';

export async function getJobs(filters?: {
  status?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.search) {
    where.OR = [
      { customerName: { contains: filters.search } },
      { title: { contains: filters.search } },
    ];
  }

  return db.job.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { lead: true },
  });
}

export async function getJobById(id: string) {
  return db.job.findUnique({
    where: { id },
    include: { lead: true },
  });
}

export async function createJob(input: CreateJobInput) {
  const validated = createJobSchema.parse(input);
  const job = await db.job.create({ data: validated });

  await logActivity({
    entityType: 'JOB',
    entityId: job.id,
    actionType: 'CREATED',
    description: `New job created: "${job.title}" for ${job.customerName}`,
  });

  return job;
}

export async function updateJob(id: string, input: UpdateJobInput) {
  const validated = updateJobSchema.parse(input);
  return db.job.update({ where: { id }, data: validated });
}

export async function updateJobStatus(id: string, status: string) {
  const job = await db.job.update({
    where: { id },
    data: {
      status,
      ...(status === 'COMPLETED' ? { completedDate: new Date() } : {}),
    },
  });

  await logActivity({
    entityType: 'JOB',
    entityId: job.id,
    actionType: 'STATUS_CHANGED',
    description: `Job "${job.title}" status changed to ${status}`,
  });

  return job;
}

/**
 * Convert an existing lead into a job, pre-filling fields from the lead.
 */
export async function convertLeadToJob(
  leadId: string,
  overrides?: Partial<CreateJobInput>
) {
  const lead = await db.lead.findUnique({ where: { id: leadId } });
  if (!lead) throw new Error('Lead not found');

  const jobData: CreateJobInput = {
    leadId: lead.id,
    title: overrides?.title ?? lead.title,
    serviceType: overrides?.serviceType ?? lead.requestedServiceType,
    customerName: overrides?.customerName ?? lead.customerName,
    locationText: overrides?.locationText ?? lead.locationText,
    status: 'QUOTED',
    quotedAmount: overrides?.quotedAmount ?? lead.estimatedValue ?? undefined,
    notes: overrides?.notes ?? '',
  };

  const job = await createJob(jobData);

  // Mark the lead as won
  await db.lead.update({
    where: { id: leadId },
    data: { status: 'WON' },
  });

  await logActivity({
    entityType: 'LEAD',
    entityId: leadId,
    actionType: 'CONVERTED_TO_JOB',
    description: `Lead "${lead.title}" converted to job "${job.title}"`,
  });

  return job;
}
