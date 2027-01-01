'use client';

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import type React from 'react';

import { Button } from '@/components/ui/button';
import type { ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const AlertDialog = (props: AlertDialogPrimitive.Root.Props) => (
  <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
);

export const AlertDialogTrigger = (props: AlertDialogPrimitive.Trigger.Props) => (
  <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
);

export const AlertDialogPortal = (props: AlertDialogPrimitive.Portal.Props) => (
  <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
);

export const AlertDialogOverlay = (props: AlertDialogPrimitive.Backdrop.Props) => {
  const { className, ...rest } = props;

  return (
    <AlertDialogPrimitive.Backdrop
      className={cn(
        'data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 isolate z-50',
        className,
      )}
      data-slot="alert-dialog-overlay"
      {...rest}
    />
  );
};

interface AlertDialogContentProps extends AlertDialogPrimitive.Popup.Props {
  size?: 'default' | 'sm';
}

export const AlertDialogContent = (props: AlertDialogContentProps) => {
  const { className, size = 'default', ...rest } = props;

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        className={cn(
          'data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-4 rounded-xl p-4 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none',
          className,
        )}
        data-size={size}
        data-slot="alert-dialog-content"
        {...rest}
      />
    </AlertDialogPortal>
  );
};

export const AlertDialogTitle = (props: React.ComponentProps<typeof AlertDialogPrimitive.Title>) => {
  const { className, ...rest } = props;

  return (
    <AlertDialogPrimitive.Title
      className={cn(
        'text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2 font-heading',
        className,
      )}
      data-slot="alert-dialog-title"
      {...rest}
    />
  );
};

export const AlertDialogDescription = (props: React.ComponentProps<typeof AlertDialogPrimitive.Description>) => {
  const { className, ...rest } = props;

  return (
    <AlertDialogPrimitive.Description
      className={cn(
        'text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3',
        className,
      )}
      data-slot="alert-dialog-description"
      {...rest}
    />
  );
};

interface AlertDialogHeaderProps extends React.ComponentProps<'div'> {
  /**
   * The description of the alert dialog
   */
  description?: string;
  /**
   * The title of the alert dialog
   */
  title?: string;
}

export const AlertDialogHeader = (props: AlertDialogHeaderProps) => {
  const { className, title, description, children, ...rest } = props;

  return (
    <div
      className={cn(
        'grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-start sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]',
        className,
      )}
      data-slot="alert-dialog-header"
      {...rest}
    >
      {title === undefined ? null : <AlertDialogTitle>{title}</AlertDialogTitle>}
      {description === undefined ? null : <AlertDialogDescription>{description}</AlertDialogDescription>}
      {title === undefined && typeof children === 'string' ? <AlertDialogTitle>{children}</AlertDialogTitle> : children}
    </div>
  );
};

export const AlertDialogFooter = (props: React.ComponentProps<'div'>) => {
  const { className, ...rest } = props;

  return (
    <div
      className={cn(
        'bg-muted/50 -mx-4 -mb-4 rounded-b-xl border-t p-4 flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end',
        className,
      )}
      data-slot="alert-dialog-footer"
      {...rest}
    />
  );
};

export const AlertDialogMedia = (props: React.ComponentProps<'div'>) => {
  const { className, ...rest } = props;

  return (
    <div
      className={cn(
        "bg-muted mb-2 inline-flex size-10 items-center justify-center rounded-md sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-6",
        className,
      )}
      data-slot="alert-dialog-media"
      {...rest}
    />
  );
};

// Closes the dialog after `onClick`, as Cancel does;
// `event.preventBaseUIHandler()` there keeps it open for work that has to
// finish first.
export const AlertDialogAction = (props: React.ComponentProps<typeof Button>) => {
  const { className, ...rest } = props;

  return (
    <AlertDialogPrimitive.Close
      className={cn('', className)}
      data-slot="alert-dialog-action"
      render={<Button {...rest} />}
    />
  );
};

export const AlertDialogCancel = (props: AlertDialogPrimitive.Close.Props & Pick<ButtonProps, 'variant' | 'size'>) => {
  const { className, variant = 'outline', size = 'md', ...rest } = props;

  return (
    <AlertDialogPrimitive.Close
      className={cn('', className)}
      data-slot="alert-dialog-cancel"
      render={<Button size={size} variant={variant} />}
      {...rest}
    />
  );
};
