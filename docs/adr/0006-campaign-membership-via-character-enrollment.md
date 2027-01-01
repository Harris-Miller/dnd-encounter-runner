# Campaign membership comes from Character Enrollment, not a members table

A User is a Player in a Campaign only when one of their Characters is enrolled in it (`characters.campaign_id`). No separate membership table exists, a Character can be in at most one Campaign, and each Campaign has one Invite Link (`campaigns.invite_id`) that the DM can regenerate or disable. We chose this because in 5e a Player is at the table through their Character. It also leaves one fact to keep consistent instead of two. Players get read-only access to the Campaign, and Encounters stay visible only to the DM.

## Consequences

- RLS on `campaigns` depends on `characters`, and RLS on `characters` depends on `campaigns`. Written as subqueries, the policies recursed forever, so cross-table checks go through `SECURITY DEFINER` helpers (`user_owns_campaign`, `user_is_campaign_member`). Don't inline them back into policies.
- The DM may update enrolled Characters, but `characters.profile_id` is frozen by a trigger. RLS `WITH CHECK` can't compare the old row with the new one, so a policy alone can't stop a DM from taking ownership of a Player's Character.
- Joining and removal go through `SECURITY DEFINER` RPCs (`join_campaign_via_invite`, `remove_character_from_campaign`). The caller can't see the target rows under its own policies, before the change in one case and after it in the other.
- Deleting a Campaign un-enrolls its Characters (`ON DELETE SET NULL`) and deletes its Encounters (`CASCADE`).
