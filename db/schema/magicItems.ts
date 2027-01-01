import { boolean, pgEnum, snakeCase, text } from 'drizzle-orm/pg-core';

import { createdAt, updatedAt, uuidPk } from '../column.utils.ts';

export const magicItemVariantRarityEnum = pgEnum('magic_item_variant_rarity', [
  'Artifact',
  'Legendary',
  'Rare',
  'Uncommon',
  'Very Rare',
]);

export const magicItems = snakeCase.table.withRLS('magic_items', {
  categorySpecifierText: text(),
  createdAt: createdAt(),
  ddbId: text(),
  descriptionText: text(),
  id: uuidPk(),
  isConsumable: boolean().notNull(),
  isCursed: boolean().notNull(),
  magicItemCategory: text().notNull(),
  magicItemRarityId: text().notNull(),
  name: text().notNull(),
  requiresAttunement: boolean().notNull(),
  slug: text(),
  updatedAt: updatedAt(),
  variantRarities: magicItemVariantRarityEnum().array(),
});
