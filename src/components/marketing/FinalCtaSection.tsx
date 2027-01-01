import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';

import { queryUserProfile } from '../../api/userProfile';

export const FinalCtaSection: FC = () => {
  const { data: user, isError, isLoading } = useQuery(queryUserProfile);
  const isSignedIn = !isLoading && !isError && user != null;

  const action = isLoading ? null : isSignedIn ? (
    <Button nativeButton={false} render={<Link to="/dashboard" />} size="lg">
      Go to Dashboard
    </Button>
  ) : (
    <Button nativeButton={false} render={<Link to="/sign-up" />} size="lg">
      Sign Up Free
    </Button>
  );

  return (
    <section className="rounded-xl bg-muted py-12 text-center md:py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4">
        <h3 className="font-heading text-2xl font-semibold md:text-3xl">Ready to roll initiative?</h3>
        <p className="text-muted-foreground">
          Create a free account and start running encounters in minutes. No credit card required.
        </p>
        {action}
      </div>
    </section>
  );
};
