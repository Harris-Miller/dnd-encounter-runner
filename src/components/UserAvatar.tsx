import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { UserIcon } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { queryUserProfile } from '../api/userProfile';
import { resolveProfileAvatarUrl } from '../api/utils/resolveProfileAvatarUrl';
import { ProfileEditDialog } from './ProfileEditDialog';

export const UserAvatar: FC = () => {
  const navigate = useNavigate();

  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  const userProfile = useQuery(queryUserProfile);

  const avatarUrl = userProfile.data != null ? resolveProfileAvatarUrl(userProfile.data, userProfile.data) : undefined;
  const avatarAlt = userProfile.data?.name ?? '';

  const handleProfileOpen = () => {
    setProfileDialogOpen(true);
  };

  const handleProfileDialogClose = () => {
    setProfileDialogOpen(false);
  };

  const handleLogout = () => {
    navigate({ to: '/sign-out' });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button aria-label="Account" className="rounded-full" size="icon" variant="ghost" />}
        >
          <Avatar>
            <AvatarImage alt={avatarAlt} src={avatarUrl} />
            <AvatarFallback>
              <UserIcon />
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleProfileOpen}>Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfileEditDialog onClose={handleProfileDialogClose} open={profileDialogOpen} />
    </>
  );
};
