import { Link } from '@tanstack/react-router';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';

import { FullScreenCenter } from './FullScreenCenter';

export const NotFoundPage: FC = () => (
  <FullScreenCenter>
    <div className="flex flex-col items-center gap-3 px-4 text-center">
      <h1 className="font-heading text-5xl font-bold">404</h1>
      <p className="text-muted-foreground">This page does not exist or the resource could not be found.</p>
      <Button className="mt-3" nativeButton={false} render={<Link to="/" />}>
        Go home
      </Button>
    </div>
  </FullScreenCenter>
);
