import { snakeCase, text } from 'drizzle-orm/pg-core';

import { createdAt, updatedAt, uuidPk } from '../column.utils.ts';

export const damageTypes = snakeCase.table.withRLS('damage_types', {
  createdAt: createdAt(),
  id: uuidPk(),
  name: text().notNull(),
  updatedAt: updatedAt(),
});
