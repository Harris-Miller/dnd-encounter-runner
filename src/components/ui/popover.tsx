'use client';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import type React from 'react';

import { cn } from '@/lib/utils';

export const Popover = (props: PopoverPrimitive.Root.Props) => <PopoverPrimitive.Root data-slot="popover" {...props} />;

export const PopoverTrigger = (props: PopoverPrimitive.Trigger.Props) => (
  <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
);

export const PopoverContent = (
  props: PopoverPrimitive.Popup.Props &
    Pick<PopoverPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>,
) => {
  const { className, align = 'center', alignOffset = 0, side = 'bottom', sideOffset = 4, ...rest } = props;

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        className="isolate z-50"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          className={cn(
            'bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-end-2 data-[side=inline-end]:slide-in-from-start-2 z-50 w-72 max-w-[calc(100vw-2rem)] origin-(--transform-origin) outline-hidden',
            className,
          )}
          data-slot="popover-content"
          {...rest}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
};

export const PopoverHeader = (props: React.ComponentProps<'div'>) => {
  const { className, ...rest } = props;

  return <div className={cn('flex flex-col gap-0.5 text-sm', className)} data-slot="popover-header" {...rest} />;
};

export const PopoverTitle = (props: PopoverPrimitive.Title.Props) => {
  const { className, ...rest } = props;

  return <PopoverPrimitive.Title className={cn('font-medium', className)} data-slot="popover-title" {...rest} />;
};

export const PopoverDescription = (props: PopoverPrimitive.Description.Props) => {
  const { className, ...rest } = props;

  return (
    <PopoverPrimitive.Description
      className={cn('text-muted-foreground', className)}
      data-slot="popover-description"
      {...rest}
    />
  );
};

// Base UI traps focus in a `modal` popover only while one of these is inside.
export const PopoverClose = (props: PopoverPrimitive.Close.Props) => (
  <PopoverPrimitive.Close data-slot="popover-close" {...props} />
);
