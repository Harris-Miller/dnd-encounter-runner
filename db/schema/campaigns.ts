import { snakeCase, text, uuid } from 'drizzle-orm/pg-core';

import { createdAt, updatedAt, uuidFkCascade, uuidPk } from '../column.utils.ts';

import { profiles } from './profile.ts';

export const campaigns = snakeCase.table.withRLS('campaigns', {
  createdAt: createdAt(),
  id: uuidPk(),
  inviteId: uuid().unique(),
  name: text().notNull().default('Untitled Campaign'),
  profileId: uuidFkCascade(() => profiles.id),
  updatedAt: updatedAt(),
});
