import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { BookOpenIcon, UsersIcon } from 'lucide-react';
import type { FC } from 'react';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { queryUserProfile } from '../../api/userProfile';
import { RouterLink } from '../../components/RouterLink';
import { queryClient } from '../../queryClient';

const DashboardPage: FC = () => {
  const { data: userProfile } = useQuery(queryUserProfile);
  const displayName = userProfile?.name ?? 'there';

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-3xl font-semibold">Welcome, {displayName}</h2>
        <p className="text-muted-foreground">Organize campaigns and manage your party from here.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <RouterLink className="text-foreground hover:no-underline" to="/dashboard/campaigns">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader className="flex items-center gap-4">
              <BookOpenIcon className="size-8 shrink-0 text-primary" />
              <div className="flex flex-col gap-1">
                <CardTitle>Campaigns</CardTitle>
                <CardDescription>Organize characters and encounters by campaign</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </RouterLink>

        <RouterLink className="text-foreground hover:no-underline" to="/dashboard/characters">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader className="flex items-center gap-4">
              <UsersIcon className="size-8 shrink-0 text-primary" />
              <div className="flex flex-col gap-1">
                <CardTitle>Characters</CardTitle>
                <CardDescription>Manage player characters and stats</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </RouterLink>
      </div>
    </div>
  );
};

export const Route = createFileRoute('/dashboard/')({
  component: DashboardPage,
  loader: async () => {
    await queryClient.ensureQueryData(queryUserProfile);
  },
});
