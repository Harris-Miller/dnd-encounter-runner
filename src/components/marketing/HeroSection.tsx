import { Link } from '@tanstack/react-router';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';

export const HeroSection: FC = () => (
  <section className="py-12 text-center md:py-20">
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4">
      <h2 className="max-w-3xl font-heading text-3xl font-bold md:text-5xl">
        Run D&D encounters without the spreadsheet chaos
      </h2>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Organize campaigns, track character stats, and run initiative-driven combat sessions — all in one place built
        for dungeon masters and players.
      </p>
      <Button nativeButton={false} render={<Link to="/dashboard" />} size="lg">
        Start your adventure
      </Button>
    </div>
  </section>
);
