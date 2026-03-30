'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/FormFields';
import { updateSettingsAction } from '@/lib/actions/settings.actions';
import type { Settings } from '@/generated/prisma/client';

interface SettingsFormProps {
  settings: Settings;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const [businessName, setBusinessName] = useState(settings.businessName);
  const [replyTone, setReplyTone] = useState(settings.defaultReplyTone);
  const [followUpDays, setFollowUpDays] = useState(String(settings.defaultFollowUpDays));
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);

  const handleSave = () => {
    startTransition(async () => {
      await updateSettingsAction({
        businessName,
        defaultReplyTone: replyTone,
        defaultFollowUpDays: Number(followUpDays),
        currencySymbol,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4 max-w-xl">
      <Card>
        <CardHeader><CardTitle>Business</CardTitle></CardHeader>
        <div className="space-y-4">
          <Input
            label="Business Display Name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
          <Select
            label="Default Reply Tone"
            value={replyTone}
            onChange={(e) => setReplyTone(e.target.value)}
            options={[
              { value: 'friendly', label: 'Friendly' },
              { value: 'professional', label: 'Professional' },
              { value: 'casual', label: 'Casual' },
            ]}
          />
          <Input
            label="Default Follow-up Delay (days)"
            type="number"
            min={1}
            max={30}
            value={followUpDays}
            onChange={(e) => setFollowUpDays(e.target.value)}
          />
          <Input
            label="Currency Symbol"
            value={currencySymbol}
            onChange={(e) => setCurrencySymbol(e.target.value)}
            maxLength={5}
          />
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
        <p className="text-sm text-slate-500">Theme customization will be available in a future update.</p>
      </Card>

      <Card>
        <CardHeader><CardTitle>Integrations</CardTitle></CardHeader>
        <p className="text-sm text-slate-500">
          Integrations with email, SMS, social media, and AI providers will be added in future updates.
        </p>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Settings'}
        </Button>
        {saved && <span className="text-sm text-emerald-600 font-medium">Saved!</span>}
      </div>
    </div>
  );
}
