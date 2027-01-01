import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import * as Arr from '@ts-fns/stdlib/array';
import { PlusIcon, Trash2Icon } from 'lucide-react';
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
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { mutateCreateCampaign, mutateDeleteCampaign, queryCampaignsList } from '../../../api/campaigns';
import { RouterLink } from '../../../components/RouterLink';
import { queryClient } from '../../../queryClient';

const formatTimestamp = (raw: string): string => {
  if (raw === '') return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString();
};

const CampaignsPage: FC = () => {
  const navigate = useNavigate();
  const campaignNameInputId = useId();
  const { data, isError, isLoading } = useQuery(queryCampaignsList);
  const createMutation = useMutation(mutateCreateCampaign);
  const deleteMutation = useMutation(mutateDeleteCampaign);

  const [createDraft, setCreateDraft] = useState<null | string>(null);
  const createOpen = createDraft !== null;

  const [pendingDeleteId, setPendingDeleteId] = useState<null | string>(null);

  const handleCreateOpen = () => {
    setCreateDraft('');
  };

  const handleCreateClose = () => {
    setCreateDraft(null);
  };

  const handleCreateConfirm = () => {
    const name = (createDraft ?? '').trim();
    const finalName = name === '' ? 'Untitled Campaign' : name;

    createMutation.mutate(
      { name: finalName },
      {
        onSuccess: created => {
          setCreateDraft(null);
          navigate({ params: { campaignId: created.id }, to: '/dashboard/campaigns/$campaignId' });
        },
      },
    );
  };

  const handleDeleteRequest = (campaignId: string) => {
    setPendingDeleteId(campaignId);
  };

  const handleDeleteCancel = () => {
    setPendingDeleteId(null);
  };

  const handleDeleteConfirm = () => {
    if (pendingDeleteId == null) return;
    const idToDelete = pendingDeleteId;
    deleteMutation.mutate(idToDelete, {
      onSettled: () => {
        setPendingDeleteId(null);
      },
    });
  };

  const campaigns = data ?? [];
  const pendingDeleteCampaign = (() => {
    if (pendingDeleteId == null) return null;
    const found = Arr.find(campaigns, campaign => campaign.id === pendingDeleteId);
    return found instanceof Error ? null : found;
  })();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <h2 className="font-heading text-3xl font-semibold">Campaigns</h2>
        <Button className="ml-auto" onClick={handleCreateOpen}>
          <PlusIcon data-icon="inline-start" />
          New campaign
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      {isError ? (
        <Alert variant="destructive">
          <AlertDescription>Failed to load campaigns.</AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError && campaigns.length === 0 && (
        <Alert variant="info">
          <AlertDescription>
            No campaigns yet. Click <strong>New campaign</strong> to get started.
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && campaigns.length > 0 && (
        <div className="flex flex-col gap-4">
          {Arr.map(campaigns, campaign => (
            <Card className="flex-row items-center gap-2 py-0 pr-2" key={campaign.id}>
              <RouterLink
                className="flex min-w-0 grow flex-col gap-1 p-4 text-foreground hover:bg-muted/50 hover:no-underline"
                params={{ campaignId: campaign.id }}
                to="/dashboard/campaigns/$campaignId"
              >
                <span className="font-heading text-lg font-medium">{campaign.name}</span>
                <span className="text-sm text-muted-foreground">Updated {formatTimestamp(campaign.updatedAt)}</span>
              </RouterLink>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Delete campaign"
                      onClick={() => {
                        handleDeleteRequest(campaign.id);
                      }}
                      size="icon"
                      variant="destructive"
                    />
                  }
                >
                  <Trash2Icon />
                </TooltipTrigger>
                <TooltipContent>Delete campaign</TooltipContent>
              </Tooltip>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleCreateClose();
          }
        }}
        open={createOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New campaign</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={campaignNameInputId}>Campaign name</FieldLabel>
            <Input
              id={campaignNameInputId}
              onChange={event => {
                setCreateDraft(event.target.value);
              }}
              placeholder="Untitled Campaign"
              value={createDraft ?? ''}
            />
          </Field>
          <DialogFooter>
            <Button onClick={handleCreateClose} variant="outline">
              Cancel
            </Button>
            <Button disabled={createMutation.isPending} onClick={handleCreateConfirm}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleDeleteCancel();
          }
        }}
        open={pendingDeleteId !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <strong>{pendingDeleteCampaign?.name ?? 'this campaign'}</strong>? All encounters in this campaign
              will also be deleted. Characters will be unlinked but not deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button disabled={deleteMutation.isPending} onClick={handleDeleteConfirm} variant="destructive">
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const Route = createFileRoute('/dashboard/campaigns/')({
  component: CampaignsPage,
  loader: async () => {
    await queryClient.ensureQueryData(queryCampaignsList);
  },
});
