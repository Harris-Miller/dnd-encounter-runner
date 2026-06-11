import * as Arr from '@ts-fns/stdlib/array';

import { supabase } from '../services/supabase';

import { getCachedUserProfile } from './userProfile';
import { buildAvatarObjectPath } from './utils/resolveProfileAvatarUrl';

export const AVATAR_BUCKET = 'avatars';

export const AVATAR_OBJECT_PATH_SUFFIX = 'avatar';

// updated to 10MB
// TODO: uncommented when ready to enforce again
// export const MAX_AVATAR_BYTES = 1_048_576;

export const ALLOWED_AVATAR_MIME_TYPES = ['image/gif', 'image/jpeg', 'image/png', 'image/webp'] as const;

export type AllowedAvatarMimeType = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];

const isAllowedAvatarMimeType = (mimeType: string): mimeType is AllowedAvatarMimeType =>
  Arr.includes(ALLOWED_AVATAR_MIME_TYPES, mimeType);

export const uploadAvatar = async (file: File): Promise<string> => {
  if (!isAllowedAvatarMimeType(file.type)) {
    throw new Error(`Avatar must be one of: ${Arr.join([...ALLOWED_AVATAR_MIME_TYPES], ', ')}`);
  }

  // TODO: uncommented when ready to enforce again
  // if (file.size > MAX_AVATAR_BYTES) {
  //   throw new Error(`Avatar must be at most ${MAX_AVATAR_BYTES} bytes`);
  // }

  const userProfile = getCachedUserProfile();

  if (userProfile == null) {
    throw new Error('Not authenticated');
  }

  const objectPath = buildAvatarObjectPath(userProfile.id);

  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).upload(objectPath, file, {
    contentType: file.type,
    upsert: true,
  });

  if (error != null) {
    throw error;
  }

  if (data.id === '') {
    throw new Error('Avatar upload succeeded but storage object id is missing');
  }

  return data.id;
};
