import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import * as Obj from '@ts-fns/stdlib/object';
import * as Set from '@ts-fns/stdlib/set';
import * as Str from '@ts-fns/stdlib/string';
import type { InferInsertModel } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { reset, seed } from 'drizzle-seed';

import type { createSeedClient } from './connection.ts';

type SeedRefineTableKey = 'magicItems' | 'monsters' | 'spells';

type SeedDb = ReturnType<typeof createSeedClient>['db'];

const OMIT_VALUE_COLUMNS = Set.from(['createdAt', 'id', 'updatedAt']);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Arr.isArray(value);

const readRowValue = <Table extends PgTable>(row: InferInsertModel<Table>, key: string): unknown => {
  if (!isRecord(row)) {
    throw new Error('Each seed row must be a plain object.');
  }
  return (row as Record<string, unknown>)[key];
};

export const resetAndDeterministicSeedPgTable = async <Table extends PgTable>(params: {
  columnsFalse: readonly string[];
  db: SeedDb;
  refineTableKey: SeedRefineTableKey;
  rows: InferInsertModel<Table>[];
  seedNumber: number;
  table: Table;
}): Promise<void> => {
  const { columnsFalse, db, refineTableKey, rows, seedNumber, table } = params;

  await reset(db, { [refineTableKey]: table });

  if (Arr.isEmpty(rows)) {
    return;
  }

  const falseColumnSet = Set.from(columnsFalse);

  const keys = Arr.flatMap(rows, row => {
    if (!isRecord(row)) {
      throw new Error('Each seed row must be a plain object.');
    }

    return Arr.filter(Obj.keys(row), key => !OMIT_VALUE_COLUMNS.has(key) && !falseColumnSet.has(key));
  });

  const sortedDataKeys = Func.pipe(keys, Arr.unique, Arr.sort(Str.compare));

  await seed(db, { [refineTableKey]: table } as never, { count: rows.length, seed: seedNumber }).refine(funcs => {
    const dataKeyEntries = Arr.map(
      sortedDataKeys,
      key => [key, funcs.valuesFromArray({ values: Arr.map(rows, row => readRowValue(row, key)) as never })] as const,
    );

    const falseEntries = Arr.map(columnsFalse, key => [key, false] as const);

    const columns: Record<string, unknown> = {
      createdAt: false,
      id: funcs.uuid(),
      updatedAt: false,
      ...Obj.fromEntries(dataKeyEntries),
      ...Obj.fromEntries(falseEntries),
    };

    return {
      [refineTableKey]: {
        columns,
        count: rows.length,
      },
    } as never;
  });
};
