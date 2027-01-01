import * as Arr from '@ts-fns/stdlib/array';
import { Trash2Icon } from 'lucide-react';
import type { FC } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import type { EncounterListItem } from '../../../api/encounters';

const formatTimestamp = (raw: string): string => {
  if (raw === '') return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString();
};

interface EncounterCardsProps {
  encounters: EncounterListItem[];
  onDeleteRequest?: (encounterId: string) => void;
  onSelectEncounter: (encounterId: string) => void;
}

export const EncounterCards: FC<EncounterCardsProps> = ({ encounters, onDeleteRequest, onSelectEncounter }) => (
  <div className="flex flex-col gap-4">
    {Arr.map(encounters, encounter => (
      <Card className="flex-row items-center gap-2 py-0 pr-2" key={encounter.id}>
        <button
          className="flex min-w-0 grow flex-col items-start gap-1 p-4 text-left hover:bg-muted/50"
          onClick={() => {
            onSelectEncounter(encounter.id);
          }}
          type="button"
        >
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-lg font-medium">{encounter.name}</span>
            <Badge variant={encounter.active ? 'success' : 'secondary'}>
              {encounter.active ? 'Active' : 'Inactive'}
            </Badge>
          </span>
          <span className="text-sm text-muted-foreground">
            Round {String(encounter.round)} · {String(encounter.combatantCount)} combatant
            {encounter.combatantCount === 1 ? '' : 's'} · Updated {formatTimestamp(encounter.updatedAt)}
          </span>
        </button>
        {onDeleteRequest != null ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  aria-label="Delete encounter"
                  onClick={() => {
                    onDeleteRequest(encounter.id);
                  }}
                  size="icon"
                  variant="destructive"
                />
              }
            >
              <Trash2Icon />
            </TooltipTrigger>
            <TooltipContent>Delete encounter</TooltipContent>
          </Tooltip>
        ) : null}
      </Card>
    ))}
  </div>
);
