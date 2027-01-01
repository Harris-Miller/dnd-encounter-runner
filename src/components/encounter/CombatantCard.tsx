import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import { HeartIcon, ShieldIcon } from 'lucide-react';
import type { FC, PropsWithChildren } from 'react';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { STANDARD_CONDITIONS } from '../../data/conditions';
import type { Combatant, EffectDescriptor } from '../../types/encounterState';

const summarizeEffect = (provides: EffectDescriptor[], fallback: string): string => {
  const standard = Func.pipe(
    provides,
    Arr.find(descriptor => descriptor.kind === 'condition'),
    found => found.conditionId,
    key => STANDARD_CONDITIONS[key].name,
  );

  if (standard instanceof Error) {
    return fallback;
  }

  return standard;
};

const HintTooltip: FC<PropsWithChildren<{ className?: string; hint: string }>> = ({ children, className, hint }) => (
  <Tooltip>
    <TooltipTrigger render={<span className={className} />}>{children}</TooltipTrigger>
    <TooltipContent>{hint}</TooltipContent>
  </Tooltip>
);

const ActionEconomyDots: FC<{ combatant: Combatant }> = ({ combatant }) => {
  const dots: { label: string; used: boolean }[] = [
    { label: 'Action', used: combatant.actionEconomy.actionUsed },
    { label: 'Bonus', used: combatant.actionEconomy.bonusActionUsed },
    { label: 'Reaction', used: combatant.actionEconomy.reactionUsed },
  ];

  return (
    <span className="flex gap-1">
      {Arr.map(dots, dot => (
        <HintTooltip
          className={cn('size-2 rounded-full border', dot.used ? 'bg-muted' : 'bg-success')}
          hint={`${dot.label}${dot.used ? ' (used)' : ''}`}
          key={dot.label}
        />
      ))}
    </span>
  );
};

export interface CombatantCardProps {
  combatant: Combatant;
  isCurrentTurn: boolean;
  onSelect?: (combatantId: string) => void;
  selected?: boolean;
}

export const CombatantCard: FC<CombatantCardProps> = ({ combatant, isCurrentTurn, onSelect, selected = false }) => {
  const hpPercent = combatant.maxHp === 0 ? 0 : Math.min(100, (combatant.currentHp / combatant.maxHp) * 100);
  const hpIndicatorClassName =
    hpPercent < 25
      ? '[&_[data-slot=progress-indicator]]:bg-destructive'
      : hpPercent < 50
        ? '[&_[data-slot=progress-indicator]]:bg-warning'
        : '[&_[data-slot=progress-indicator]]:bg-success';

  return (
    <Card className={cn('p-0', isCurrentTurn && 'ring-2 ring-warning', selected && 'ring-2 ring-primary')}>
      <button
        className="flex flex-col gap-2 p-4 text-left hover:bg-muted/50"
        onClick={() => {
          onSelect?.(combatant.id);
        }}
        type="button"
      >
        <span className="flex items-center gap-2">
          <HintTooltip hint={combatant.type === 'monster' ? 'Monster' : 'Player'}>
            <Badge variant={combatant.type === 'monster' ? 'destructive' : 'info'}>
              {combatant.type === 'monster' ? 'M' : 'P'}
            </Badge>
          </HintTooltip>
          <span className="grow font-medium">{combatant.name}</span>
          <HintTooltip hint="Initiative">
            <Badge variant="outline">{combatant.initiative ?? '—'}</Badge>
          </HintTooltip>
        </span>
        <span className="flex items-center gap-4">
          <HintTooltip className="flex items-center gap-1 text-sm" hint="Armour Class">
            <ShieldIcon className="size-4" />
            {combatant.armorClass}
          </HintTooltip>
          <HintTooltip
            className="flex grow items-center gap-2 text-sm"
            hint={`HP ${String(combatant.currentHp)} / ${String(combatant.maxHp)}`}
          >
            <HeartIcon className="size-4 text-destructive" />
            <Progress aria-label="Hit points" className={cn('grow', hpIndicatorClassName)} value={hpPercent} />
            <span>
              {String(combatant.currentHp)} / {String(combatant.maxHp)}
            </span>
          </HintTooltip>
          <ActionEconomyDots combatant={combatant} />
        </span>
        {Arr.length(combatant.effects) > 0 && (
          <span className="flex flex-wrap gap-1">
            {Arr.map(combatant.effects, effect => (
              <HintTooltip hint={effect.description} key={effect.id}>
                <Badge variant="outline">
                  {`${summarizeEffect(effect.provides, effect.name)}${
                    effect.remainingRounds != null ? ` · ${String(effect.remainingRounds)}` : ''
                  }`}
                </Badge>
              </HintTooltip>
            ))}
          </span>
        )}
      </button>
    </Card>
  );
};
