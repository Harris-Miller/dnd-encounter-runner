import * as Arr from '@ts-fns/stdlib/array';
import { useMemo } from 'react';
import type { FC } from 'react';

import { LANDING_REVIEWERS } from '../../data/landingReviews';
import { pickLandingReviews } from '../../utils/pickLandingReviews';
import { ReviewCard } from './ReviewCard';

export const ReviewsSection: FC = () => {
  const displayedReviews = useMemo(() => pickLandingReviews(LANDING_REVIEWERS), []);

  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4">
        <h3 className="text-center font-heading text-2xl font-bold md:text-3xl">
          Dungeon Masters love Encounter Runner!
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {Arr.map(displayedReviews, review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
};
