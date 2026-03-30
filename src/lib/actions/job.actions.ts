'use server';

import { revalidatePath } from 'next/cache';
import { createJobSchema, updateJobSchema } from '@/lib/schemas';
import * as jobService from '@/lib/services/job.service';
import type { ActionResult } from '@/lib/types';

export async function createJobAction(
  data: Record<string, unknown>
): Promise<ActionResult<{ id: string }>> {
  const parsed = createJobSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const job = await jobService.createJob(parsed.data);
    revalidatePath('/jobs');
    revalidatePath('/');
    return { success: true, data: { id: job.id } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function updateJobAction(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  const parsed = updateJobSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await jobService.updateJob(id, parsed.data);
    revalidatePath(`/jobs/${id}`);
    revalidatePath('/jobs');
    revalidatePath('/');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function updateJobStatusAction(
  id: string,
  status: string
): Promise<ActionResult> {
  try {
    await jobService.updateJobStatus(id, status);
    revalidatePath(`/jobs/${id}`);
    revalidatePath('/jobs');
    revalidatePath('/');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function convertLeadToJobAction(
  leadId: string,
  overrides: Record<string, unknown>
): Promise<ActionResult<{ id: string }>> {
  try {
    const job = await jobService.convertLeadToJob(leadId, overrides);
    revalidatePath('/jobs');
    revalidatePath('/leads');
    revalidatePath(`/leads/${leadId}`);
    revalidatePath('/');
    return { success: true, data: { id: job.id } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
