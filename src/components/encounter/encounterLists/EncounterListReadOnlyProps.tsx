import { useNavigate } from '@tanstack/react-router';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

import type { EncounterListItem } from '../../../api/encounters';
import { EncounterCards } from './EncounterCards';

export interface EncounterListReadOnlyProps {
  emptyMessage?: string;
  encounters: EncounterListItem[];
  isError: boolean;
  isLoading: boolean;
}

export const EncounterListReadOnly: FC<EncounterListReadOnlyProps> = ({
  emptyMessage = 'No encounters yet. Create encounters from a campaign.',
  encounters,
  isError,
  isLoading,
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4">
      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      {isError ? (
        <Alert variant="destructive">
          <AlertDescription>Failed to load encounters.</AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError && encounters.length === 0 && (
        <Alert variant="info">
          <AlertDescription>{emptyMessage}</AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && encounters.length > 0 && (
        <EncounterCards
          encounters={encounters}
          onSelectEncounter={encounterId => {
            navigate({ params: { encounterId }, to: '/dashboard/encounters/$encounterId' });
          }}
        />
      )}
    </div>
  );
};
