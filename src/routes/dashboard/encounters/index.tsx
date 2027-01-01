import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';

import { queryEncountersList } from '../../../api/encounters';
import { EncounterListReadOnly } from '../../../components/encounter/encounterLists/EncounterListReadOnlyProps';
import { queryClient } from '../../../queryClient';

const EncountersPage: FC = () => {
  const { data, isError, isLoading } = useQuery(queryEncountersList());

  return (
    <div className="flex flex-col gap-6">
      <h2 className="font-heading text-3xl font-semibold">Encounters</h2>
      <EncounterListReadOnly encounters={data ?? []} isError={isError} isLoading={isLoading} />
    </div>
  );
};

export const Route = createFileRoute('/dashboard/encounters/')({
  component: EncountersPage,
  loader: async () => {
    await queryClient.ensureQueryData(queryEncountersList());
  },
});
