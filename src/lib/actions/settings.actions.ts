'use server';

import { revalidatePath } from 'next/cache';
import { updateSettingsSchema } from '@/lib/schemas';
import * as settingsService from '@/lib/services/settings.service';
import type { ActionResult } from '@/lib/types';

export async function updateSettingsAction(
  data: Record<string, unknown>
): Promise<ActionResult> {
  const parsed = updateSettingsSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Validation failed',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    await settingsService.updateSettings(parsed.data);
    revalidatePath('/settings');
    return { success: true, data: undefined };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
