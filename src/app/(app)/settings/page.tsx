import { getSettings } from '@/lib/services/settings.service';
import { SettingsForm } from '@/components/settings/SettingsForm';

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Configure your SignalDesk preferences</p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
