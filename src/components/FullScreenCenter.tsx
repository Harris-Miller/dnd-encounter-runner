import type { FC, PropsWithChildren } from 'react';

export const FullScreenCenter: FC<PropsWithChildren> = ({ children }) => (
  <div className="absolute inset-0 flex items-center justify-center p-4">{children}</div>
);
