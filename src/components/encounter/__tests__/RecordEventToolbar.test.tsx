import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { buildCombatant, buildState } from '../../../services/__tests__/fixtures';
import { RecordEventToolbar } from '../RecordEventToolbar';

describe('RecordEventToolbar', () => {
  it('renders a button for each attack event kind', () => {
    const state = buildState([buildCombatant({ id: 'a', name: 'Aria' }), buildCombatant({ id: 'b', name: 'Borin' })]);

    render(<RecordEventToolbar onAdvanceRound={vi.fn()} onRecordEvent={vi.fn()} state={state} />);

    expect(screen.getByRole('button', { name: 'Attack' })).toBeInstanceOf(HTMLButtonElement);
    expect(screen.getByRole('button', { name: 'Hit' })).toBeInstanceOf(HTMLButtonElement);
    expect(screen.getByRole('button', { name: 'Miss' })).toBeInstanceOf(HTMLButtonElement);
    expect(screen.getByRole('button', { name: 'Crit' })).toBeInstanceOf(HTMLButtonElement);
  });
});
