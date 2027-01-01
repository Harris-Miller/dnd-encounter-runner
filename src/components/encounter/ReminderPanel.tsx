import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import { BellRingIcon, CheckIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FC } from 'react';
import { match, P } from 'ts-pattern';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import type { BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { EncounterState, Reminder } from '../../types/encounterState';

const REMINDER_KIND_LABEL: Record<Reminder['kind'], string> = {
  concentration_save: 'Concentration save',
  condition_tick: 'Condition tick',
  crit_damage_immunity: 'Crit immunity',
  damage_immunity: 'Damage immunity',
  damage_resistance: 'Damage resistance',
  damage_vulnerability: 'Damage vulnerability',
  effect_expired: 'Effect ended',
  info: 'Info',
  reaction_prompt: 'Reaction prompt',
};

const REMINDER_KIND_VARIANT: Record<Reminder['kind'], BadgeVariant> = {
  concentration_save: 'warning',
  condition_tick: 'info',
  crit_damage_immunity: 'success',
  damage_immunity: 'success',
  damage_resistance: 'info',
  damage_vulnerability: 'warning',
  effect_expired: 'secondary',
  info: 'secondary',
  reaction_prompt: 'destructive',
};

type FilterMode = 'active' | 'all';

export interface ReminderPanelProps {
  onDismissReminder: (reminderId: string) => void;
  state: EncounterState;
}

export const ReminderPanel: FC<ReminderPanelProps> = ({ onDismissReminder, state }) => {
  const [filter, setFilter] = useState<FilterMode>('active');

  const allReminders = useMemo(
    () =>
      Func.pipe(
        state.reminders,
        Arr.sortBy(reminder => reminder.ts),
        Arr.reverse,
      ),
    [state.reminders],
  );
  const activeReminders = useMemo(
    () => Arr.filter(allReminders, (reminder: Reminder): boolean => !reminder.dismissed),
    [allReminders],
  );
  const visibleReminders = filter === 'active' ? activeReminders : allReminders;
  const activeCount = Arr.length(activeReminders);

  const handleFilterChange = (groupValue: string[]) => {
    match(groupValue)
      .with([P.union('active', 'all')], ([nextFilter]) => {
        setFilter(nextFilter);
      })
      // Pressing the selected item again empties the group; keep the current filter.
      .with([], () => undefined)
      .otherwise(() => {
        throw new Error(`Unexpected reminder filter selection: ${Arr.join(groupValue, ', ')}`);
      });
  };

  return (
    <Card>
      <CardHeader className="flex items-center gap-2">
        <BellRingIcon className={cn('size-5', activeCount > 0 ? 'text-destructive' : 'text-muted-foreground')} />
        <CardTitle>Reminders</CardTitle>
        <Badge variant={activeCount > 0 ? 'destructive' : 'secondary'}>{`${String(activeCount)} active`}</Badge>
        <CardAction>
          <ToggleGroup
            aria-label="Reminder filter"
            onValueChange={handleFilterChange}
            size="sm"
            spacing={0}
            value={[filter]}
            variant="outline"
          >
            <ToggleGroupItem value="active">Active</ToggleGroupItem>
            <ToggleGroupItem value="all">All</ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>

      <CardContent>
        {Arr.isEmpty(visibleReminders) ? (
          <Alert variant={activeCount === 0 ? 'success' : 'info'}>
            <AlertDescription>{filter === 'active' ? 'No active reminders.' : 'No reminders yet.'}</AlertDescription>
          </Alert>
        ) : (
          <div className="flex flex-col gap-2">
            {Arr.map(visibleReminders, reminder => {
              const combatant = reminder.combatantId == null ? null : state.combatants[reminder.combatantId];
              return (
                <div
                  className={cn('flex items-start gap-2 rounded-lg border p-3', reminder.dismissed && 'opacity-50')}
                  key={reminder.id}
                >
                  <div className="flex grow flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <Badge variant={REMINDER_KIND_VARIANT[reminder.kind]}>{REMINDER_KIND_LABEL[reminder.kind]}</Badge>
                      {combatant != null && <Badge variant="outline">{combatant.name}</Badge>}
                    </div>
                    <p className="text-sm">{reminder.message}</p>
                  </div>
                  {!reminder.dismissed && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            aria-label="Dismiss reminder"
                            onClick={() => {
                              onDismissReminder(reminder.id);
                            }}
                            size="icon-sm"
                            variant="ghost"
                          />
                        }
                      >
                        <CheckIcon />
                      </TooltipTrigger>
                      <TooltipContent>Dismiss</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {filter === 'active' && activeCount > 0 && (
        <CardFooter>
          <Button
            onClick={() => {
              Arr.forEach(activeReminders, reminder => {
                onDismissReminder(reminder.id);
              });
            }}
            size="sm"
            variant="outline"
          >
            Dismiss all
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
