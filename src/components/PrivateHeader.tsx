import type { FC } from 'react';

import { RouterLink } from './RouterLink';
import { ThemeModeMenu } from './ThemeModeMenu';
import { UserAvatar } from './UserAvatar';

const navLinkClassName = 'text-foreground data-[status=active]:font-bold data-[status=active]:underline';

export const PrivateHeader: FC = () => (
  <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
    <div className="mx-auto flex h-14 w-full max-w-screen-2xl items-center gap-6 px-4 sm:px-6">
      <RouterLink
        activeOptions={{ exact: true, includeSearch: false }}
        className="text-foreground hover:no-underline"
        to="/dashboard"
      >
        <h1 className="font-heading text-lg font-semibold">D&D Encounter Runner</h1>
      </RouterLink>
      <nav className="flex gap-4">
        <RouterLink activeOptions={{ includeSearch: false }} className={navLinkClassName} to="/dashboard/campaigns">
          Campaigns
        </RouterLink>
        <RouterLink activeOptions={{ includeSearch: false }} className={navLinkClassName} to="/dashboard/characters">
          Characters
        </RouterLink>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <ThemeModeMenu />
        <UserAvatar />
      </div>
    </div>
  </header>
);
