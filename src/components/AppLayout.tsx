import { Outlet } from '@tanstack/react-router';
import type { FC, PropsWithChildren, ReactNode } from 'react';

interface AppLayoutProps {
  header: ReactNode;
}

export const AppLayout: FC<PropsWithChildren<AppLayoutProps>> = ({ children, header }) => {
  const content = children ?? <Outlet />;

  return (
    <>
      {header}
      <main className="grow">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6">{content}</div>
      </main>
    </>
  );
};
