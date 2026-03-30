import { db } from '@/lib/db';
import { createLeadSchema, updateLeadSchema, CreateLeadInput, UpdateLeadInput } from '@/lib/schemas';
import { logActivity } from './activity.service';

export async function getLeads(filters?: {
  status?: string;
  sourceType?: string;
  serviceType?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.sourceType) {
    where.sourceType = filters.sourceType;
  }
  if (filters?.serviceType) {
    where.requestedServiceType = { contains: filters.serviceType };
  }
  if (filters?.search) {
    where.OR = [
      { customerName: { contains: filters.search } },
      { title: { contains: filters.search } },
      { rawMessage: { contains: filters.search } },
    ];
  }

  return db.lead.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getLeadById(id: string) {
  return db.lead.findUnique({ where: { id }, include: { jobs: true } });
}

export async function createLead(input: CreateLeadInput) {
  const validated = createLeadSchema.parse(input);
  const lead = await db.lead.create({ data: validated });

  await logActivity({
    entityType: 'LEAD',
    entityId: lead.id,
    actionType: 'CREATED',
    description: `New lead created: "${lead.title}" from ${lead.customerName}`,
  });

  return lead;
}

export async function updateLead(id: string, input: UpdateLeadInput) {
  const validated = updateLeadSchema.parse(input);
  const lead = await db.lead.update({
    where: { id },
    data: validated,
  });
  return lead;
}

export async function updateLeadStatus(id: string, status: string) {
  const lead = await db.lead.update({
    where: { id },
    data: { status },
  });

  await logActivity({
    entityType: 'LEAD',
    entityId: lead.id,
    actionType: 'STATUS_CHANGED',
    description: `Lead "${lead.title}" status changed to ${status}`,
  });

  return lead;
}
