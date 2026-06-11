import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import * as Set from '@ts-fns/stdlib/set';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LANDING_REVIEWERS } from '../../data/landingReviews';
import { pickLandingReviews } from '../pickLandingReviews';

const createSeededRandom = (values: readonly number[]) => {
  let index = 0;

  return () => {
    const value = values[index];

    if (value === undefined) {
      throw new Error('createSeededRandom ran out of seeded values');
    }

    index += 1;
    return value;
  };
};

describe('pickLandingReviews', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns exactly 8 reviews from the landing reviewer pool', () => {
    const reviews = pickLandingReviews(LANDING_REVIEWERS);

    expect(reviews).toHaveLength(8);
  });

  it('returns at most one review per person', () => {
    const reviews = pickLandingReviews(LANDING_REVIEWERS);

    const uniqueReviewerIds = Func.pipe(
      reviews,
      Arr.map(review => review.id),
      Set.from,
    );

    expect(uniqueReviewerIds.size).toBe(reviews.length);
  });

  it("selects review text from that reviewer's three options", () => {
    const reviews = pickLandingReviews(LANDING_REVIEWERS);

    Arr.forEach(reviews, review => {
      const found = Arr.find(LANDING_REVIEWERS, entry => entry.id === review.id);
      const reviewer = found instanceof Error ? undefined : found;

      expect(reviewer).toBeDefined();
      expect(reviewer?.reviews).toContain(review.text);
    });
  });

  it('is deterministic when Math.random is seeded', () => {
    const seededValues = Arr.from({ length: 30 }, (_, index) => (index + 1) / 31);
    const seededRandom = createSeededRandom(seededValues);

    vi.spyOn(Math, 'random').mockImplementation(seededRandom);

    const firstPass = pickLandingReviews(LANDING_REVIEWERS);

    vi.spyOn(Math, 'random').mockImplementation(createSeededRandom(seededValues));

    const secondPass = pickLandingReviews(LANDING_REVIEWERS);

    expect(secondPass).toEqual(firstPass);
  });

  it('throws when display count exceeds reviewer pool size', () => {
    const smallPool = Arr.take(LANDING_REVIEWERS, 7);

    expect(() => pickLandingReviews(smallPool)).toThrow(/exceeds reviewer pool size/);
  });
});
