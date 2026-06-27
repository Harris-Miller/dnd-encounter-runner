import * as Arr from '@ts-fns/stdlib/array';

import { readFileSync } from 'node:fs';

export const readJsonArray = <T>(path: string, label: string): T[] => {
  const raw = readFileSync(path, 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (!Arr.isArray(parsed)) {
    throw new TypeError(`Expected ${label} to be a JSON array at ${path}`);
  }
  return parsed as T[];
};
