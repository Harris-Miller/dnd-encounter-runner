import { Effect, Random } from 'effect';

export interface LandingReviewer {
  avatarSrc: string;
  handle: string;
  id: string;
  name: string;
  reviews: readonly [string, string, string];
}

export interface DisplayedReview {
  avatarSrc: string;
  handle: string;
  id: string;
  name: string;
  text: string;
}

const LANDING_REVIEW_DISPLAY_COUNT = 8;

export const pickLandingReviews = (reviewers: readonly LandingReviewer[]): DisplayedReview[] => {
  const count = LANDING_REVIEW_DISPLAY_COUNT;

  if (count > reviewers.length) {
    throw new Error(`pickLandingReviews count ${String(count)} exceeds reviewer pool size ${String(reviewers.length)}`);
  }

  const shuffledReviewers = Effect.runSync(Random.shuffle(reviewers));

  return shuffledReviewers.slice(0, LANDING_REVIEW_DISPLAY_COUNT).map(reviewer => {
    const reviewIndex = Math.floor(Math.random() * reviewer.reviews.length);
    const text = reviewer.reviews[reviewIndex]!;

    return {
      avatarSrc: reviewer.avatarSrc,
      handle: reviewer.handle,
      id: reviewer.id,
      name: reviewer.name,
      text,
    };
  });
};
