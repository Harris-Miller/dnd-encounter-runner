import type { FC } from 'react';

import { cn } from '@/lib/utils';

import { PlaceholderImage } from './PlaceholderImage';

interface FeatureSectionProps {
  description: string;
  imagePosition: 'left' | 'right';
  title: string;
}

export const FeatureSection: FC<FeatureSectionProps> = ({ description, imagePosition, title }) => (
  <section className="py-8 md:py-12">
    <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 md:grid-cols-2">
      <div className={cn('flex flex-col justify-center gap-4', imagePosition === 'left' && 'md:order-2')}>
        <h3 className="font-heading text-2xl font-semibold md:text-3xl">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <PlaceholderImage
        className={cn('order-first', imagePosition === 'left' ? 'md:order-1' : 'md:order-2')}
        label={`${title} screenshot`}
      />
    </div>
  </section>
);
