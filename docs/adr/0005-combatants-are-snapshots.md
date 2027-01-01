# Combatants are snapshots of their source, linked only by id

Adding a Character or Monster to an Encounter copies its armor class, max HP and damage modifiers into a new Combatant. The Combatant keeps only a `refId` pointing back to its source. After that the two are independent: editing a Character never changes a Combatant already in an Encounter. We chose this so a running Encounter stays stable, and because the copy can live in the Encounter's state document (ADR-0001) without a join.

## Consequences

- `refId` is a plain string inside JSONB with no foreign key. Deleting a Character leaves any Combatant copied from it in place, with a stale `refId`.
- Reference Data seeds (Monsters, spells, magic items) must produce the same UUIDs on every run, so reseeding never orphans a `refId`. `db/seeds/verifyDeterministicReseed.ts` checks this. Don't switch seeding to random ids.
