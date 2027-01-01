# D&D Encounter Runner

A tool for a **DM** running D&D 5e combat inside a **Campaign**. It tracks the **Initiative Order**, HP and **Effects**, and raises **Reminders** about rules the DM would otherwise have to remember.

## Language

### People and Campaigns

**User**:
A person signed in to the app.
_Avoid_: Profile, Account

**DM**:
The **User** who owns a **Campaign** and runs its **Encounters**.
_Avoid_: GM, Dungeon Master, Owner, Campaign Owner

**Player**:
A **User** with a **Character** enrolled in a given **Campaign**. A Player can view that Campaign but not its **Encounters**.
_Avoid_: Member, Invitee

**Campaign**:
A **DM**'s container for **Encounters** and the **Characters** enrolled in it.
_Avoid_: Game, Table, Group

**Character**:
A **User**'s persistent player character, with its own level, armor class and max HP, independent of any **Encounter**.
_Avoid_: PC, Hero, Combatant

**Enrollment**:
A **Character** belonging to a **Campaign**. A Character has at most one Enrollment, and Enrollment is the only way a **User** becomes a **Player**.
_Avoid_: Membership, Joining

**Campaign Roster**:
The **Characters** enrolled in one **Campaign**.
_Avoid_: Party, a bare "roster" (which could also mean a **User**'s own Characters)

**Invite Link**:
A **Campaign**'s single shareable link that lets a **User** enroll one of their unenrolled **Characters**. The **DM** can regenerate or disable it, and either one invalidates the old link.
_Avoid_: Invite Code, Invitation

### Reference Data

**Reference Data**:
The shared, read-only catalog of published **Monsters**, spells and magic items that every **DM** can draw from.
_Avoid_: Compendium, SRD, Library

**Monster**:
A creature stat block in the **Reference Data**.
_Avoid_: Creature, Enemy, Stat Block

### Encounters

**Encounter**:
A single combat that a **DM** runs within a **Campaign**. It holds its **Combatants**, **Initiative Order**, current **Round** and **Turn**, **Event Log** and **Reminders**. Only the DM can see it.
_Avoid_: Fight, Battle, Combat, Session

**Active Encounter**:
An **Encounter** the **DM** is running right now. Any other Encounter is still being prepared or is already finished.
_Avoid_: Live, Running, In-progress

**Combatant**:
A participant in one **Encounter**, with its own HP, armor class, **Effects** and **Action Economy**. It is a copy of a **Character** or **Monster**, or made from scratch. Changes to a Combatant never reach its source, and changes to the source never reach the Combatant.
_Avoid_: Character (for a Combatant), Creature, Token, Participant

**Initiative Order**:
An **Encounter**'s **Combatants** ranked by initiative, highest first, which fixes the order of **Turns**. Combatants without an initiative come last.
_Avoid_: Turn Order, Queue

**Round**:
One full pass through the **Initiative Order**. Every **Encounter** starts at Round 1.

**Turn**:
The part of a **Round** that belongs to one **Combatant**. Moving past the last Turn of a Round starts the next Round.

**Action Economy**:
A **Combatant**'s action, bonus action and reaction, each either available or used. It resets at the start of that Combatant's **Turn**.

### Events

**Encounter Event**:
Something that happened in an **Encounter**: a **Turn** or **Round** starting or ending, an attack, hit, critical hit, miss, damage, spell cast or reaction used. Turn and Round events are recorded automatically, and the **DM** records the rest.
_Avoid_: Trigger, Trigger Event, Action

**Event Log**:
The ordered record of every **Encounter Event** in an **Encounter**.
_Avoid_: History, Audit Log

### Effects and Reminders

**Effect**:
Something attached to a **Combatant** that changes how rules apply to it, such as a **Condition**, a damage resistance or a reaction it may take. Each Effect has a source (a spell, an item, a Condition or the **DM**) and an **Effect Duration**.
_Avoid_: Active Effect, Buff, Debuff, Status

**Condition**:
A standard 5e condition, such as blinded or prone, applied to a **Combatant** as an **Effect**. This app also treats **Concentration** as a Condition.
_Avoid_: Status, Status Effect

**Concentration**:
The **Condition** of a **Combatant** maintaining a spell.

**Effect Duration**:
How long an **Effect** lasts: forever, until the **Encounter** ends, or a set number of **Rounds**.
_Avoid_: Expiry, Timer

**Reminder**:
A prompt to the **DM**, raised by an **Encounter Event** or an ending **Effect**, that points out a rule now in play: a resistance, a **Concentration** save, a reaction a **Combatant** may take, or an Effect that ended. A Reminder never changes the **Encounter** by itself. The DM decides what to apply and then dismisses it.
_Avoid_: Notification, Alert, Warning

**Reaction Prompt**:
A **Reminder** that a **Combatant** with its reaction still available may use it in response to an **Encounter Event** that involves them.
_Avoid_: Reaction Alert
