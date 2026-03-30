'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { JOB_STATUSES, JOB_STATUS_LABELS } from '@/lib/types';
import { Select } from '@/components/ui/FormFields';
import { Input } from '@/components/ui/FormFields';
import { useCallback, useTransition } from 'react';

interface JobsFilterProps {
  currentStatus?: string;
  currentSearch?: string;
}

export function JobsFilter({ currentStatus, currentSearch }: JobsFilterProps) {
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
        router.push(`/jobs?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-wrap gap-3">
      <div className="w-full sm:w-auto sm:min-w-[200px]">
        <Input
          placeholder="Search jobs..."
          defaultValue={currentSearch}
          onChange={(e) => updateFilter('q', e.target.value)}
        />
      </div>
      <Select
        options={[
          { value: '', label: 'All statuses' },
          ...JOB_STATUSES.map((s) => ({ value: s, label: JOB_STATUS_LABELS[s] })),
        ]}
        value={currentStatus ?? ''}
        onChange={(e) => updateFilter('status', e.target.value)}
      />
    </div>
  );
}
