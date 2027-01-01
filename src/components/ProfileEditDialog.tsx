import { useMutation, useQuery } from '@tanstack/react-query';
import { Schema } from 'effect';
import { CameraIcon, UserIcon } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { ChangeEvent, FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { uploadAvatar } from '../api/avatar';
import {
  mutateUpdateProfile,
  mutateUpdateProfileAfterUpload,
  mutateUpdateProfileAvatarSource,
  queryUserProfile,
} from '../api/userProfile';
import type { ProfileAvatarSource, UserProfile } from '../api/userProfile';
import { resolveProfileAvatarUrl } from '../api/utils/resolveProfileAvatarUrl';

const AvatarSourceOption = Schema.Literals(['oauth', 'uploaded']);
type AvatarSourceOption = typeof AvatarSourceOption.Type;

const decodeAvatarSourceSelection = Schema.decodeUnknownSync(Schema.Tuple([AvatarSourceOption]));

type ProfileEditDialogProps = {
  onClose: () => void;
  open: boolean;
};

type ProfileEditFormProps = {
  onClose: () => void;
  userProfile: UserProfile;
};

const ProfileEditForm: FC<ProfileEditFormProps> = ({ onClose, userProfile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputId = useId();

  const [draftName, setDraftName] = useState(userProfile.name ?? '');
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [pendingAvatarPreviewUrl, setPendingAvatarPreviewUrl] = useState<null | string>(null);
  const [draftAvatarSource, setDraftAvatarSource] = useState<ProfileAvatarSource>(userProfile.avatar_source);
  const [formError, setFormError] = useState<null | string>(null);

  const updateNameMutation = useMutation(mutateUpdateProfile);
  const updateAvatarSourceMutation = useMutation(mutateUpdateProfileAvatarSource);
  const updateAfterUploadMutation = useMutation(mutateUpdateProfileAfterUpload);

  const isPending =
    updateNameMutation.isPending || updateAvatarSourceMutation.isPending || updateAfterUploadMutation.isPending;

  const mutationError =
    formError ??
    updateNameMutation.error?.message ??
    updateAvatarSourceMutation.error?.message ??
    updateAfterUploadMutation.error?.message ??
    null;

  const handleCancel = () => {
    if (pendingAvatarPreviewUrl != null) {
      URL.revokeObjectURL(pendingAvatarPreviewUrl);
    }

    onClose();
  };

  const trimmedName = draftName.trim();
  const isNameValid = trimmedName !== '';
  const hasUploadedAvatar = userProfile.uploaded_avatar_id != null || pendingAvatarFile != null;

  const previewAvatarUrl = (() => {
    if (pendingAvatarPreviewUrl != null && draftAvatarSource === 'uploaded') {
      return pendingAvatarPreviewUrl;
    }

    return resolveProfileAvatarUrl({ ...userProfile, avatar_source: draftAvatarSource }, userProfile);
  })();

  const handleAvatarSourceChange = (groupValue: string[]) => {
    // Pressing the selected item again empties the group; keep the current source.
    if (groupValue.length === 0) {
      return;
    }

    const [nextAvatarSource]: readonly [AvatarSourceOption] = decodeAvatarSourceSelection(groupValue);
    setDraftAvatarSource(nextAvatarSource);
  };

  const handlePhotoButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile == null) {
      return;
    }

    if (pendingAvatarPreviewUrl != null) {
      URL.revokeObjectURL(pendingAvatarPreviewUrl);
    }

    setPendingAvatarFile(selectedFile);
    setPendingAvatarPreviewUrl(URL.createObjectURL(selectedFile));
    setDraftAvatarSource('uploaded');
    event.target.value = '';
  };

  const handleUpdate = async () => {
    if (!isNameValid) {
      return;
    }

    setFormError(null);

    const nameChanged = trimmedName !== (userProfile.name ?? '');
    const avatarSourceChanged = draftAvatarSource !== userProfile.avatar_source;

    try {
      if (pendingAvatarFile != null) {
        const uploadedAvatarId = await uploadAvatar(pendingAvatarFile);
        await updateAfterUploadMutation.mutateAsync({
          avatarSource: 'uploaded',
          uploadedAvatarId,
        });
      } else if (avatarSourceChanged) {
        await updateAvatarSourceMutation.mutateAsync({ avatarSource: draftAvatarSource });
      }

      if (nameChanged) {
        await updateNameMutation.mutateAsync({ name: trimmedName });
      }

      if (pendingAvatarPreviewUrl != null) {
        URL.revokeObjectURL(pendingAvatarPreviewUrl);
      }

      onClose();
    } catch (error: unknown) {
      setFormError(error instanceof Error ? error.message : 'Profile update failed');
    }
  };

  return (
    <>
      {mutationError != null ? (
        <Alert variant="destructive">
          <AlertDescription>{mutationError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col items-center gap-4">
        <Avatar className="size-24">
          <AvatarImage alt={trimmedName} src={previewAvatarUrl} />
          <AvatarFallback>
            <UserIcon className="size-10" />
          </AvatarFallback>
        </Avatar>
        <input accept="image/*" hidden onChange={handleFileChange} ref={fileInputRef} type="file" />
        <Button onClick={handlePhotoButtonClick} variant="outline">
          <CameraIcon data-icon="inline-start" />
          Change photo
        </Button>
        <ToggleGroup
          aria-label="Avatar source"
          onValueChange={handleAvatarSourceChange}
          spacing={0}
          value={[draftAvatarSource]}
          variant="outline"
        >
          <ToggleGroupItem value="oauth">OAuth</ToggleGroupItem>
          <ToggleGroupItem disabled={!hasUploadedAvatar} value="uploaded">
            Uploaded
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Field>
        <FieldLabel htmlFor={nameInputId}>Name</FieldLabel>
        <Input
          autoFocus
          id={nameInputId}
          onChange={event => {
            setDraftName(event.target.value);
          }}
          value={draftName}
        />
      </Field>
      <DialogFooter>
        <Button disabled={isPending} onClick={handleCancel} variant="outline">
          Cancel
        </Button>
        <Button disabled={!isNameValid || isPending} onClick={handleUpdate}>
          Update
        </Button>
      </DialogFooter>
    </>
  );
};

export const ProfileEditDialog: FC<ProfileEditDialogProps> = ({ onClose, open }) => {
  const userProfileQuery = useQuery({ ...queryUserProfile, enabled: open });

  const handleCancel = () => {
    onClose();
  };

  const userProfile = open ? userProfileQuery.data : null;

  return (
    <Dialog
      onOpenChange={nextOpen => {
        if (!nextOpen) {
          handleCancel();
        }
      }}
      open={open}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        {userProfileQuery.isError ? (
          <Alert variant="destructive">
            <AlertDescription>{userProfileQuery.error.message}</AlertDescription>
          </Alert>
        ) : null}
        {userProfile != null ? <ProfileEditForm onClose={onClose} userProfile={userProfile} /> : null}
      </DialogContent>
    </Dialog>
  );
};
