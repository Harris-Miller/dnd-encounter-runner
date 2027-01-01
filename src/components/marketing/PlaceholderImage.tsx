import type { FC } from 'react';

import { cn } from '@/lib/utils';

interface PlaceholderImageProps {
  className?: string;
  label?: string;
}

export const PlaceholderImage: FC<PlaceholderImageProps> = ({ className, label = 'Screenshot placeholder' }) => (
  <div className={cn('flex aspect-video w-full items-center justify-center rounded-xl bg-muted', className)}>
    <span className="text-sm text-muted-foreground">{label}</span>
  </div>
);
