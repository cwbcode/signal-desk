'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/FormFields';
import { SOURCE_TYPES, SOURCE_TYPE_LABELS, URGENCY_LEVELS, URGENCY_LABELS, BUDGET_SIGNALS, BUDGET_SIGNAL_LABELS } from '@/lib/types';
import { createLeadAction } from '@/lib/actions/lead.actions';
import type { ActionResult } from '@/lib/types';

const initialState: ActionResult<{ id: string }> | null = null;

export function LeadForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createLeadAction, initialState);

  useEffect(() => {
    if (state?.success && state.data?.id) {
      router.push(`/leads/${state.data.id}`);
    }
  }, [state, router]);

  const fieldErrors = (!state?.success && state?.fieldErrors) || {};

  return (
    <Card>
      <form action={formAction} className="space-y-4">
        {!state?.success && state?.error && !state?.fieldErrors && (
          <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg">{state.error}</div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Customer Name"
            name="customerName"
            placeholder="e.g. Sarah Chen"
            required
            error={fieldErrors.customerName?.[0]}
          />
          <Input
            label="Customer Contact"
            name="customerContact"
            placeholder="Email or phone"
            error={fieldErrors.customerContact?.[0]}
          />
        </div>

        <Input
          label="Title"
          name="title"
          placeholder="e.g. Fence repair — backyard"
          required
          error={fieldErrors.title?.[0]}
        />

        <div className="grid sm:grid-cols-3 gap-4">
          <Select
            label="Source"
            name="sourceType"
            options={SOURCE_TYPES.map((s) => ({ value: s, label: SOURCE_TYPE_LABELS[s] }))}
            error={fieldErrors.sourceType?.[0]}
          />
          <Select
            label="Urgency"
            name="urgency"
            options={URGENCY_LEVELS.map((u) => ({ value: u, label: URGENCY_LABELS[u] }))}
            error={fieldErrors.urgency?.[0]}
          />
          <Select
            label="Budget Signal"
            name="budgetSignal"
            options={BUDGET_SIGNALS.map((b) => ({ value: b, label: BUDGET_SIGNAL_LABELS[b] }))}
            error={fieldErrors.budgetSignal?.[0]}
          />
        </div>

        <Input
          label="Source Label"
          name="sourceLabel"
          placeholder="e.g. Facebook Marketplace, Google listing"
          error={fieldErrors.sourceLabel?.[0]}
        />

        <Input
          label="Service Type"
          name="requestedServiceType"
          placeholder="e.g. Fence Repair, Car Detailing"
          error={fieldErrors.requestedServiceType?.[0]}
        />

        <Input
          label="Location"
          name="locationText"
          placeholder="e.g. Maple Heights, OH"
          error={fieldErrors.locationText?.[0]}
        />

        <Input
          label="Estimated Value ($)"
          name="estimatedValue"
          type="number"
          placeholder="e.g. 500"
          error={fieldErrors.estimatedValue?.[0]}
        />

        <Textarea
          label="Raw Message"
          name="rawMessage"
          rows={4}
          placeholder="Paste the original customer message here..."
          error={fieldErrors.rawMessage?.[0]}
        />

        <Textarea
          label="Notes"
          name="notes"
          rows={3}
          placeholder="Internal notes..."
          error={fieldErrors.notes?.[0]}
        />

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Creating...' : 'Create Lead'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
