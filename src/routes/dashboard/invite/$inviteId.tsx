import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, notFound } from '@tanstack/react-router';
import * as Arr from '@ts-fns/stdlib/array';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { mutateJoinCampaignViaInvite, queryInviteCampaign, queryMyCharactersWithCampaign } from '../../../api/invites';
import { RouterLink } from '../../../components/RouterLink';
import { queryClient } from '../../../queryClient';
import { fetchQueryOrNotFound } from '../../../utils/fetchQueryOrNotFound';

const routeApi = getRouteApi('/dashboard/invite/$inviteId');

const InvitePage: FC = () => {
  const { inviteId } = routeApi.useParams();
  const inviteCampaignQuery = useQuery(queryInviteCampaign(inviteId));
  const charactersQuery = useQuery(queryMyCharactersWithCampaign);
  const joinMutation = useMutation({
    ...mutateJoinCampaignViaInvite,
    mutationKey: ['invites', inviteId, 'join'],
  });

  const [joinedCampaignId, setJoinedCampaignId] = useState<null | string>(null);

  if (inviteCampaignQuery.isLoading || charactersQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-60" />
      </div>
    );
  }

  if (inviteCampaignQuery.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load invite.</AlertDescription>
      </Alert>
    );
  }

  const inviteCampaign = inviteCampaignQuery.data;

  if (inviteCampaign == null) {
    return (
      <Alert variant="destructive">
        <AlertDescription>This invite link is invalid or has expired.</AlertDescription>
      </Alert>
    );
  }

  if (joinedCampaignId != null) {
    return (
      <div className="flex flex-col gap-6">
        <Alert variant="success">
          <AlertDescription>
            You joined <strong>{inviteCampaign.name}</strong>!
          </AlertDescription>
        </Alert>
        <div>
          <RouterLink params={{ campaignId: joinedCampaignId }} to="/dashboard/campaigns/$campaignId">
            View campaign
          </RouterLink>
        </div>
      </div>
    );
  }

  const characters = charactersQuery.data ?? [];

  const handleJoinWithCharacter = (characterId: string) => {
    joinMutation.mutate(
      { characterId, inviteId },
      {
        onSuccess: ({ campaignId }) => {
          setJoinedCampaignId(campaignId);
        },
      },
    );
  };

  const characterStats = (character: (typeof characters)[number]) =>
    `Level ${String(character.level)} · AC ${String(character.armorClass)} · ${String(character.maxHitPoints)} HP`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-3xl font-semibold">Join {inviteCampaign.name}</h2>
        <p className="text-sm text-muted-foreground">Select a character to add to this campaign.</p>
      </div>

      {joinMutation.isError ? (
        <Alert variant="destructive">
          <AlertDescription>{joinMutation.error.message}</AlertDescription>
        </Alert>
      ) : null}

      {charactersQuery.isError ? (
        <Alert variant="destructive">
          <AlertDescription>Failed to load characters.</AlertDescription>
        </Alert>
      ) : null}

      {characters.length === 0 ? (
        <Alert variant="info">
          <AlertDescription>You don&apos;t have any characters yet.</AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-4">
          {Arr.map(characters, character =>
            character.campaignName != null ? (
              <Card className="gap-1 px-4 opacity-70" key={character.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-lg font-medium">{character.name}</span>
                  <Badge variant="outline">In campaign: {character.campaignName}</Badge>
                </div>
                <span className="text-sm text-muted-foreground">{characterStats(character)}</span>
              </Card>
            ) : (
              <Card className="p-0" key={character.id}>
                <button
                  className="flex flex-col items-start gap-1 p-4 text-left hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-50"
                  disabled={joinMutation.isPending}
                  onClick={() => {
                    handleJoinWithCharacter(character.id);
                  }}
                  type="button"
                >
                  <span className="font-heading text-lg font-medium">{character.name}</span>
                  <span className="text-sm text-muted-foreground">{characterStats(character)}</span>
                </button>
              </Card>
            ),
          )}
        </div>
      )}

      <div>
        <Button disabled variant="outline">
          <PlusIcon data-icon="inline-start" />
          Create a new Character
        </Button>
      </div>
    </div>
  );
};

export const Route = createFileRoute('/dashboard/invite/$inviteId')({
  component: InvitePage,
  loader: async ({ params }) => {
    const { inviteId } = params;
    const [inviteCampaign] = await Promise.all([
      fetchQueryOrNotFound(queryClient, queryInviteCampaign(inviteId)),
      fetchQueryOrNotFound(queryClient, queryMyCharactersWithCampaign),
    ]);

    if (inviteCampaign == null) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router notFound API
      throw notFound();
    }
  },
});
