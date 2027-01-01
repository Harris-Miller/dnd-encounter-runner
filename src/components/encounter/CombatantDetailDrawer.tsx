import * as Arr from '@ts-fns/stdlib/array';
import { HeartIcon, HeartPulseIcon, MinusIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useId, useState } from 'react';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { Combatant } from '../../types/encounterState';

export interface CombatantDetailDrawerProps {
  combatant: Combatant | null;
  onAdjustHp: (combatantId: string, delta: number) => void;
  onApplyEffect: (combatantId: string) => void;
  onClose: () => void;
  onMarkReactionUsed: (combatantId: string, used: boolean) => void;
  onRemoveCombatant: (combatantId: string) => void;
  onRemoveEffect: (combatantId: string, effectId: string) => void;
  onSetInitiative: (combatantId: string, initiative: number) => void;
}

export const CombatantDetailDrawer: FC<CombatantDetailDrawerProps> = ({
  combatant,
  onAdjustHp,
  onApplyEffect,
  onClose,
  onMarkReactionUsed,
  onRemoveCombatant,
  onRemoveEffect,
  onSetInitiative,
}) => {
  const fieldId = useId();
  const [hpAdjust, setHpAdjust] = useState('5');
  const [initiativeDraft, setInitiativeDraft] = useState<string>('');

  const isOpen = combatant !== null;
  const hpPercent =
    combatant != null && combatant.maxHp > 0 ? Math.min(100, (combatant.currentHp / combatant.maxHp) * 100) : 0;

  const handleSetInitiative = () => {
    if (combatant == null) return;
    const parsed = Number(initiativeDraft);
    if (Number.isFinite(parsed)) {
      onSetInitiative(combatant.id, parsed);
      setInitiativeDraft('');
    }
  };

  const handleReactionChange = (groupValue: string[]) => {
    if (combatant == null) {
      throw new Error('Reaction changed while no combatant is selected');
    }

    match(groupValue)
      .with(['available'], () => {
        onMarkReactionUsed(combatant.id, false);
      })
      .with(['used'], () => {
        onMarkReactionUsed(combatant.id, true);
      })
      // Pressing the selected item again empties the group; keep the current state.
      .with([], () => undefined)
      .otherwise(() => {
        throw new Error(`Unexpected reaction selection: ${Arr.join(groupValue, ', ')}`);
      });
  };

  return (
    <Sheet
      onOpenChange={nextOpen => {
        if (!nextOpen) {
          onClose();
        }
      }}
      open={isOpen}
    >
      <SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        {combatant != null && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2 pr-8">
                <Badge variant={combatant.type === 'monster' ? 'destructive' : 'info'}>
                  {combatant.type === 'monster' ? 'Monster' : 'Player'}
                </Badge>
                <SheetTitle className="grow text-xl">{combatant.name}</SheetTitle>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        aria-label="Remove combatant"
                        onClick={() => {
                          onRemoveCombatant(combatant.id);
                          onClose();
                        }}
                        size="icon"
                        variant="destructive"
                      />
                    }
                  >
                    <Trash2Icon />
                  </TooltipTrigger>
                  <TooltipContent>Remove combatant</TooltipContent>
                </Tooltip>
              </div>
              <SheetDescription>
                AC {combatant.armorClass} · Initiative {combatant.initiative ?? '—'}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-6 px-4 pb-6">
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">Hit points</h3>
                <div className="flex items-center gap-2">
                  <HeartIcon className="size-4 text-destructive" />
                  <span className="text-sm">
                    {String(combatant.currentHp)} / {String(combatant.maxHp)}
                  </span>
                  <Progress
                    aria-label="Hit points"
                    className={cn(
                      'grow',
                      hpPercent < 25
                        ? '[&_[data-slot=progress-indicator]]:bg-destructive'
                        : hpPercent < 50
                          ? '[&_[data-slot=progress-indicator]]:bg-warning'
                          : '[&_[data-slot=progress-indicator]]:bg-success',
                    )}
                    value={hpPercent}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Field className="w-24">
                    <FieldLabel htmlFor={`${fieldId}-hp-amount`}>Amount</FieldLabel>
                    <Input
                      id={`${fieldId}-hp-amount`}
                      onChange={event => {
                        setHpAdjust(event.target.value);
                      }}
                      type="number"
                      value={hpAdjust}
                    />
                  </Field>
                  <Button
                    onClick={() => {
                      onAdjustHp(combatant.id, -Math.abs(Number(hpAdjust) || 0));
                    }}
                    variant="destructive"
                  >
                    <MinusIcon data-icon="inline-start" />
                    Damage
                  </Button>
                  <Button
                    onClick={() => {
                      onAdjustHp(combatant.id, Math.abs(Number(hpAdjust) || 0));
                    }}
                    variant="secondary"
                  >
                    <HeartPulseIcon data-icon="inline-start" />
                    Heal
                  </Button>
                </div>
              </section>

              <Separator />

              <section className="flex items-end gap-2">
                <Field className="w-28">
                  <FieldLabel htmlFor={`${fieldId}-initiative`}>Initiative roll</FieldLabel>
                  <Input
                    id={`${fieldId}-initiative`}
                    onChange={event => {
                      setInitiativeDraft(event.target.value);
                    }}
                    type="number"
                    value={initiativeDraft}
                  />
                </Field>
                <Button onClick={handleSetInitiative} variant="outline">
                  Set
                </Button>
              </section>

              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">Reaction</h3>
                <ToggleGroup
                  aria-label="Reaction"
                  onValueChange={handleReactionChange}
                  size="sm"
                  spacing={0}
                  value={[combatant.actionEconomy.reactionUsed ? 'used' : 'available']}
                  variant="outline"
                >
                  <ToggleGroupItem value="available">Available</ToggleGroupItem>
                  <ToggleGroupItem value="used">Used</ToggleGroupItem>
                </ToggleGroup>
              </section>

              <Separator />

              <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Active effects</h3>
                  <Button
                    onClick={() => {
                      onApplyEffect(combatant.id);
                    }}
                    size="sm"
                    variant="outline"
                  >
                    <PlusIcon data-icon="inline-start" />
                    Apply
                  </Button>
                </div>
                {combatant.effects.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No active effects.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {Arr.map(combatant.effects, effect => (
                      <div className="flex items-center gap-2 rounded-lg border p-2" key={effect.id}>
                        <div className="flex grow flex-col">
                          <span className="text-sm">{effect.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {effect.description}
                            {effect.remainingRounds != null ? ` · ${String(effect.remainingRounds)} round(s) left` : ''}
                          </span>
                        </div>
                        <Button
                          aria-label={`Remove ${effect.name}`}
                          onClick={() => {
                            onRemoveEffect(combatant.id, effect.id);
                          }}
                          size="icon-sm"
                          variant="ghost"
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <Separator />

              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">Damage modifiers</h3>
                <div className="flex flex-wrap gap-1">
                  {Arr.map(combatant.damageImmunities, immunity => (
                    <Badge key={`immune-${immunity}`} variant="success">
                      Immune: {immunity}
                    </Badge>
                  ))}
                  {Arr.map(combatant.damageResistances, resistance => (
                    <Badge key={`resist-${resistance}`} variant="info">
                      Resist: {resistance}
                    </Badge>
                  ))}
                  {Arr.map(combatant.damageVulnerabilities, vulnerability => (
                    <Badge key={`vuln-${vulnerability}`} variant="warning">
                      Vulnerable: {vulnerability}
                    </Badge>
                  ))}
                  {combatant.damageImmunities.length === 0 &&
                    combatant.damageResistances.length === 0 &&
                    combatant.damageVulnerabilities.length === 0 && (
                      <p className="text-sm text-muted-foreground">No baseline modifiers.</p>
                    )}
                </div>
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
