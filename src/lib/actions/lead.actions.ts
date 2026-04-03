'use server';

import { revalidatePath } from 'next/cache';
import { createLeadSchema, updateLeadSchema } from '@/lib/schemas';
import * as leadService from '@/lib/services/lead.service';
import { generateDraftReply } from '@/lib/services/mock-ai.service';
import { generateLeadInsight } from '@/lib/services/openrouter.service';
import { logActivity } from '@/lib/services/activity.service';
import type { ActionResult } from '@/lib/types';

export async function createLeadAction(
  _prevState: ActionResult<{ id: string }> | null,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const rawData = {
    customerName: formData.get('customerName') as string,
    customerContact: formData.get('customerContact') as string,
    sourceType: formData.get('sourceType') as string,
    sourceLabel: formData.get('sourceLabel') as string,
    title: formData.get('title') as string,
    rawMessage: formData.get('rawMessage') as string,
    requestedServiceType: formData.get('requestedServiceType') as string,
    urgency: formData.get('urgency') as string,
    budgetSignal: formData.get('budgetSignal') as string,
    locationText: formData.get('locationText') as string,
    estimatedValue: formData.get('estimatedValue')
      ? Number(formData.get('estimatedValue'))
      : null,
    notes: formData.get('notes') as string,
  };

  const parsed = createLeadSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const lead = await leadService.createLead(parsed.data);
    revalidatePath('/leads');
    revalidatePath('/');
    return { success: true, data: { id: lead.id } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function updateLeadAction(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  const parsed = updateLeadSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await leadService.updateLead(id, parsed.data);
    revalidatePath(`/leads/${id}`);
    revalidatePath('/leads');
    revalidatePath('/');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function updateLeadStatusAction(
  id: string,
  status: string
): Promise<ActionResult> {
  try {
    await leadService.updateLeadStatus(id, status);
    revalidatePath(`/leads/${id}`);
    revalidatePath('/leads');
    revalidatePath('/');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function generateSummaryAction(id: string): Promise<ActionResult<string>> {
  try {
    const lead = await leadService.getLeadById(id);
    if (!lead) return { success: false, error: 'Lead not found' };

    const insight = await generateLeadInsight({
      title: lead.title,
      customerName: lead.customerName || 'Unknown',
      requestedServiceType: lead.requestedServiceType || 'Not specified',
      locationText: lead.locationText || 'Not specified',
      estimatedValue: lead.estimatedValue,
      rawMessage: lead.rawMessage || 'No specific message',
    });

    const summaryJsonStr = JSON.stringify(insight);
    await leadService.updateLead(id, { normalizedSummary: summaryJsonStr });

    await logActivity({
      entityType: 'LEAD',
      entityId: id,
      actionType: 'AI_SUMMARY_GENERATED',
      description: `Generated summary for lead "${lead.title}"`,
    });

    revalidatePath(`/leads/${id}`);
    return { success: true, data: summaryJsonStr };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function generateDraftReplyAction(id: string): Promise<ActionResult<string>> {
  try {
    const lead = await leadService.getLeadById(id);
    if (!lead) return { success: false, error: 'Lead not found' };

    const draft = generateDraftReply(lead);
    await leadService.updateLead(id, { aiDraftReply: draft });

    await logActivity({
      entityType: 'LEAD',
      entityId: id,
      actionType: 'AI_DRAFT_GENERATED',
      description: `Generated draft reply for lead "${lead.title}"`,
    });

    revalidatePath(`/leads/${id}`);
    return { success: true, data: draft };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function setFollowUpDateAction(
  id: string,
  date: string
): Promise<ActionResult> {
  try {
    await leadService.updateLead(id, {
      followUpDate: new Date(date),
      status: 'FOLLOW_UP_NEEDED',
    });
    revalidatePath(`/leads/${id}`);
    revalidatePath('/');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
