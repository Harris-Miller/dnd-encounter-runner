import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import * as Arr from '@ts-fns/stdlib/array';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';

import { queryUserProfile } from '../../api/userProfile';
import dndLogo from '../../assets/dnd-logo.svg';
import { RouterLink } from '../RouterLink';
import { UserAvatar } from '../UserAvatar';

const PUBLIC_NAV_LINKS: readonly { label: string; to: string }[] = [];

export const PublicHeader: FC = () => {
  const { data: user, isError, isLoading } = useQuery(queryUserProfile);

  const isSignedIn = !isLoading && !isError && user != null;

  const buttons = isLoading ? null : isSignedIn ? (
    <>
      <Button nativeButton={false} render={<Link to="/dashboard" />}>
        Dashboard
      </Button>
      <UserAvatar />
    </>
  ) : (
    <>
      <Button className="hidden sm:inline-flex" nativeButton={false} render={<Link to="/sign-in" />} variant="ghost">
        Sign In
      </Button>
      <Button nativeButton={false} render={<Link to="/dashboard" />}>
        Start your adventure
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-screen-2xl items-center gap-4 px-4 sm:px-6">
        <RouterLink
          activeOptions={{ exact: true, includeSearch: false }}
          className="mr-2 flex shrink-0 items-center gap-3 text-foreground hover:no-underline"
          to="/"
        >
          <img alt="D&D Logo" className="block h-7 w-auto shrink-0" src={dndLogo} />
          <h1 className="hidden font-heading text-lg font-semibold sm:block">D&D Encounter Runner</h1>
        </RouterLink>

        <nav className="hidden gap-4 md:flex">
          {Arr.map(PUBLIC_NAV_LINKS, link => (
            <RouterLink
              activeOptions={{ includeSearch: false }}
              className="text-foreground data-[status=active]:font-bold data-[status=active]:underline"
              key={link.to}
              to={link.to}
            >
              {link.label}
            </RouterLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">{buttons}</div>
      </div>
    </header>
  );
};
