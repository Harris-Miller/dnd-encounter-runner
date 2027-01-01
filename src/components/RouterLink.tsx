import { createLink } from '@tanstack/react-router';
import type { ComponentProps, FC } from 'react';

import { cn } from '@/lib/utils';

const TextLink: FC<ComponentProps<'a'>> = ({ children, className, ...props }) => (
  <a className={cn('text-primary underline-offset-4 hover:underline', className)} {...props}>
    {children}
  </a>
);

export const RouterLink = createLink(TextLink);
