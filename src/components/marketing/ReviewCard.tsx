import { UserIcon } from 'lucide-react';
import type { FC } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { DisplayedReview } from '../../utils/pickLandingReviews';

interface ReviewCardProps {
  review: DisplayedReview;
}

export const ReviewCard: FC<ReviewCardProps> = ({ review }) => (
  <Card className="h-full">
    <CardHeader className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage alt={review.name} src={review.avatarSrc} />
        <AvatarFallback>
          <UserIcon />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-0.5">
        <CardTitle className="text-sm">{review.name}</CardTitle>
        <CardDescription className="text-xs">{review.handle}</CardDescription>
      </div>
    </CardHeader>
    <CardContent>
      <p>{review.text}</p>
    </CardContent>
  </Card>
);
