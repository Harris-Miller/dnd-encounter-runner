import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import * as Arr from '@ts-fns/stdlib/array';
import { CopyIcon, LinkIcon, PencilIcon, RefreshCwIcon, UserMinusIcon } from 'lucide-react';
import { useId, useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import {
  mutateRemoveCharacterFromCampaign,
  mutateSetCampaignInvite,
  mutateUpdateCampaign,
  queryCampaign,
  queryCampaignCharacters,
} from '../../../api/campaigns';
import { queryEncountersList } from '../../../api/encounters';
import { queryUserProfile } from '../../../api/userProfile';
import { EncounterListSection } from '../../../components/encounter/encounterLists/EncounterListSection';
import { RouterLink } from '../../../components/RouterLink';
import { queryClient } from '../../../queryClient';
import { fetchQueryOrNotFound } from '../../../utils/fetchQueryOrNotFound';

const routeApi = getRouteApi('/dashboard/campaigns/$campaignId');

const buildInviteUrl = (inviteId: string): string => `${window.location.origin}/dashboard/invite/${inviteId}`;

const CampaignDetailPage: FC = () => {
  const { campaignId } = routeApi.useParams();
  const fieldId = useId();
  const campaignQuery = useQuery(queryCampaign(campaignId));
  const userProfileQuery = useQuery(queryUserProfile);
  const charactersQuery = useQuery(queryCampaignCharacters(campaignId));
  const encountersQuery = useQuery(queryEncountersList({ campaignId }));

  const updateMutation = useMutation({
    ...mutateUpdateCampaign,
    mutationKey: ['campaigns', campaignId, 'update'],
  });
  const inviteMutation = useMutation({
    ...mutateSetCampaignInvite,
    mutationKey: ['campaigns', campaignId, 'invite'],
  });
  const removeCharacterMutation = useMutation({
    ...mutateRemoveCharacterFromCampaign,
    mutationKey: ['campaigns', campaignId, 'remove-character'],
  });

  const [renameDraft, setRenameDraft] = useState<null | string>(null);
  const renameOpen = renameDraft !== null;

  const [pendingRemoveCharacterId, setPendingRemoveCharacterId] = useState<null | string>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  if (campaignQuery.isLoading || userProfileQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-60" />
      </div>
    );
  }

  if (campaignQuery.isError || campaignQuery.data == null) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Campaign not found.</AlertDescription>
      </Alert>
    );
  }

  const campaign = campaignQuery.data;
  const userProfile = userProfileQuery.data;
  const isOwner = campaign.profileId === userProfile?.id;
  const characters = charactersQuery.data ?? [];
  const pendingRemoveCharacter =
    pendingRemoveCharacterId == null
      ? null
      : (() => {
          const found = Arr.find(characters, character => character.id === pendingRemoveCharacterId);
          return found instanceof Error ? null : found;
        })();

  const handleRenameOpen = () => {
    setRenameDraft(campaign.name);
  };

  const handleRenameClose = () => {
    setRenameDraft(null);
  };

  const handleRenameConfirm = () => {
    if (renameDraft == null) {
      return;
    }
    const next = renameDraft.trim();

    if (next === '' || next === campaign.name) {
      setRenameDraft(null);
      return;
    }

    updateMutation.mutate({ id: campaignId, name: next });
    setRenameDraft(null);
  };

  const handleRemoveCharacterRequest = (characterId: string) => {
    setPendingRemoveCharacterId(characterId);
  };

  const handleRemoveCharacterCancel = () => {
    setPendingRemoveCharacterId(null);
  };

  const handleRemoveCharacterConfirm = () => {
    if (pendingRemoveCharacterId == null) return;
    const characterId = pendingRemoveCharacterId;
    removeCharacterMutation.mutate(
      { campaignId, characterId },
      {
        onSettled: () => {
          setPendingRemoveCharacterId(null);
        },
      },
    );
  };

  const handleEnableInvite = () => {
    inviteMutation.mutate({ id: campaignId, inviteId: crypto.randomUUID() });
  };

  const handleRegenerateInvite = () => {
    inviteMutation.mutate({ id: campaignId, inviteId: crypto.randomUUID() });
  };

  const handleDisableInvite = () => {
    inviteMutation.mutate({ id: campaignId, inviteId: null });
  };

  const handleCopyInviteLink = async () => {
    if (campaign.inviteId == null) {
      return;
    }

    await navigator.clipboard.writeText(buildInviteUrl(campaign.inviteId));
    setCopySuccess(true);
    window.setTimeout(() => {
      setCopySuccess(false);
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <RouterLink className="text-sm" to="/dashboard/campaigns">
          Back to campaigns
        </RouterLink>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-3xl font-semibold">{campaign.name}</h2>
          {isOwner ? (
            <Button aria-label="Rename campaign" onClick={handleRenameOpen} size="icon-sm" variant="ghost">
              <PencilIcon />
            </Button>
          ) : null}
        </div>
      </div>

      {isOwner ? (
        <section className="flex flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">Invite link</h3>
          {campaign.inviteId == null ? (
            <div className="flex flex-col items-start gap-4">
              <p className="text-sm text-muted-foreground">
                Generate a link to invite others to join this campaign with one of their characters.
              </p>
              <Button disabled={inviteMutation.isPending} onClick={handleEnableInvite}>
                <LinkIcon data-icon="inline-start" />
                Enable invite link
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <Field>
                <FieldLabel htmlFor={`${fieldId}-invite-link`}>Invite link</FieldLabel>
                <InputGroup>
                  <InputGroupInput id={`${fieldId}-invite-link`} readOnly value={buildInviteUrl(campaign.inviteId)} />
                  <InputGroupAddon align="inline-end">
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <InputGroupButton
                            aria-label="Copy invite link"
                            onClick={handleCopyInviteLink}
                            size="icon-xs"
                          />
                        }
                      >
                        <CopyIcon />
                      </TooltipTrigger>
                      <TooltipContent>{copySuccess ? 'Copied!' : 'Copy link'}</TooltipContent>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>Regenerating creates a new link and invalidates the previous one.</FieldDescription>
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button disabled={inviteMutation.isPending} onClick={handleRegenerateInvite} variant="outline">
                  <RefreshCwIcon data-icon="inline-start" />
                  Regenerate
                </Button>
                <Button disabled={inviteMutation.isPending} onClick={handleDisableInvite} variant="destructive">
                  Disable
                </Button>
              </div>
            </div>
          )}
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <h3 className="font-heading text-xl font-semibold">Characters</h3>

        {charactersQuery.isLoading ? <Skeleton className="h-18" /> : null}

        {charactersQuery.isError ? (
          <Alert variant="destructive">
            <AlertDescription>Failed to load characters.</AlertDescription>
          </Alert>
        ) : null}

        {!charactersQuery.isLoading && !charactersQuery.isError && characters.length === 0 && (
          <Alert variant="info">
            <AlertDescription>No characters in this campaign yet.</AlertDescription>
          </Alert>
        )}

        {!charactersQuery.isLoading && !charactersQuery.isError && characters.length > 0 && (
          <div className="flex flex-col gap-4">
            {Arr.map(characters, character => (
              <Card className="flex-row items-center gap-2 py-0 pr-2" key={character.id}>
                <RouterLink
                  className="flex min-w-0 grow flex-col gap-1 p-4 text-foreground hover:bg-muted/50 hover:no-underline"
                  params={{ characterId: character.id }}
                  to="/dashboard/characters/$characterId"
                >
                  <span className="font-heading text-lg font-medium">{character.name}</span>
                  <span className="text-sm text-muted-foreground">
                    Level {String(character.level)} · AC {String(character.armorClass)} ·{' '}
                    {String(character.maxHitPoints)} HP
                  </span>
                </RouterLink>
                {isOwner ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          aria-label="Remove from campaign"
                          onClick={() => {
                            handleRemoveCharacterRequest(character.id);
                          }}
                          size="icon"
                          variant="destructive"
                        />
                      }
                    >
                      <UserMinusIcon />
                    </TooltipTrigger>
                    <TooltipContent>Remove from campaign</TooltipContent>
                  </Tooltip>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </section>

      <EncounterListSection
        campaignId={campaignId}
        encounters={encountersQuery.data ?? []}
        isError={encountersQuery.isError}
        isLoading={encountersQuery.isLoading}
        isOwner={isOwner}
      />

      <Dialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleRenameClose();
          }
        }}
        open={renameOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename campaign</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={`${fieldId}-campaign-name`}>Campaign name</FieldLabel>
            <Input
              id={`${fieldId}-campaign-name`}
              onChange={event => {
                setRenameDraft(event.target.value);
              }}
              value={renameDraft ?? ''}
            />
          </Field>
          <DialogFooter>
            <Button onClick={handleRenameClose} variant="outline">
              Cancel
            </Button>
            <Button disabled={updateMutation.isPending} onClick={handleRenameConfirm}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleRemoveCharacterCancel();
          }
        }}
        open={pendingRemoveCharacterId !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Remove <strong>{pendingRemoveCharacter?.name ?? 'this character'}</strong> from this campaign? The
              character will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={removeCharacterMutation.isPending}
              onClick={handleRemoveCharacterConfirm}
              variant="destructive"
            >
              Remove
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const Route = createFileRoute('/dashboard/campaigns/$campaignId')({
  component: CampaignDetailPage,
  loader: async ({ params }) => {
    const { campaignId } = params;
    await fetchQueryOrNotFound(queryClient, queryCampaign(campaignId));
    await Promise.all([
      queryClient.ensureQueryData(queryUserProfile),
      queryClient.ensureQueryData(queryCampaignCharacters(campaignId)),
      queryClient.ensureQueryData(queryEncountersList({ campaignId })),
    ]);
  },
});
