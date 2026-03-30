'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { LEAD_STATUSES, LEAD_STATUS_LABELS, SOURCE_TYPES, SOURCE_TYPE_LABELS } from '@/lib/types';
import { Select } from '@/components/ui/FormFields';
import { Input } from '@/components/ui/FormFields';
import { useCallback, useTransition } from 'react';

interface LeadsFilterProps {
  currentStatus?: string;
  currentSource?: string;
  currentSearch?: string;
}

export function LeadsFilter({ currentStatus, currentSource, currentSearch }: LeadsFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      startTransition(() => {
        router.push(`/leads?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-wrap gap-3">
      <div className="w-full sm:w-auto sm:min-w-[200px]">
        <Input
          placeholder="Search leads..."
          defaultValue={currentSearch}
          onChange={(e) => updateFilter('q', e.target.value)}
        />
      </div>
      <Select
        options={[
          { value: '', label: 'All statuses' },
          ...LEAD_STATUSES.map((s) => ({ value: s, label: LEAD_STATUS_LABELS[s] })),
        ]}
        value={currentStatus ?? ''}
        onChange={(e) => updateFilter('status', e.target.value)}
      />
      <Select
        options={[
          { value: '', label: 'All sources' },
          ...SOURCE_TYPES.map((s) => ({ value: s, label: SOURCE_TYPE_LABELS[s] })),
        ]}
        value={currentSource ?? ''}
        onChange={(e) => updateFilter('source', e.target.value)}
      />
    </div>
  );
}
