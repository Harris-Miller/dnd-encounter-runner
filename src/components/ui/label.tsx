'use client';

import type React from 'react';

import { cn } from '@/lib/utils';

export const Label = (props: React.ComponentProps<'label'>) => {
  const { className, ...rest } = props;

  return (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- association is via htmlFor or wrapping at the call site
    <label
      className={cn(
        'gap-2 text-sm leading-none font-medium group-data-disabled:opacity-50 peer-disabled:opacity-50 [:where(.peer):disabled~[data-wrapper]_&[data-wrapped]]:opacity-50 peer-data-disabled:opacity-50 [:where(.peer)[data-disabled]~[data-wrapper]_&[data-wrapped]]:opacity-50 flex select-none items-center peer-disabled:cursor-not-allowed group-data-[disabled=true]:pointer-events-none',
        // Base UI's Checkbox and Switch are spans, which `peer-disabled` never
        // matches: they mark a disabled state with `data-disabled`.
        'peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50',
        className,
      )}
      data-slot="label"
      {...rest}
    />
  );
};
