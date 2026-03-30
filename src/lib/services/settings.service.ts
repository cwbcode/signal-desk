import { db } from '@/lib/db';
import { updateSettingsSchema, UpdateSettingsInput } from '@/lib/schemas';

export async function getSettings() {
  let settings = await db.settings.findUnique({ where: { id: 'default' } });
  if (!settings) {
    settings = await db.settings.create({ data: { id: 'default' } });
  }
  return settings;
}

export async function updateSettings(input: UpdateSettingsInput) {
  const validated = updateSettingsSchema.parse(input);

  // Ensure default row exists
  const existing = await db.settings.findUnique({ where: { id: 'default' } });
  if (!existing) {
    await db.settings.create({ data: { id: 'default' } });
  }

  return db.settings.update({
    where: { id: 'default' },
    data: validated,
  });
}
