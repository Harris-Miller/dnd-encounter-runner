import { Match, Schema } from 'effect';
import { MoonIcon, SunIcon, SunMoonIcon } from 'lucide-react';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ThemeMode, useThemeMode } from '../utils/themeMode';

export const ThemeModeMenu: FC = () => {
  const { setThemeMode, themeMode } = useThemeMode();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button aria-label="Theme mode" size="icon" variant="ghost" />}>
        {Match.value(themeMode).pipe(
          Match.when('light', () => <SunIcon />),
          Match.when('system', () => <SunMoonIcon />),
          Match.when('dark', () => <MoonIcon />),
          Match.exhaustive,
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuRadioGroup
          onValueChange={(nextThemeMode: unknown) => {
            setThemeMode(Schema.decodeUnknownSync(ThemeMode)(nextThemeMode));
          }}
          value={themeMode}
        >
          <DropdownMenuRadioItem value="light">
            <SunIcon />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <SunMoonIcon />
            System
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <MoonIcon />
            Dark
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
