import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import * as Str from '@ts-fns/stdlib/string';

import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

export const dataDirPath = path.join(repoRoot, 'data');

export const discoverDataJsonFilenames = (): string[] =>
  Func.pipe(
    readdirSync(dataDirPath),
    Arr.filter(name => Str.endsWith(name, '.json')),
    Arr.sort(Str.compare),
  );

export const resolveDataJsonPath = (filename: string): string => path.join(dataDirPath, filename);
