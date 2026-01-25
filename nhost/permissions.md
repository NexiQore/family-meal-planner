# Hasura permissions (MVP)

Roles:
- `owner`
- `member`

Scope rules (apply to all tables):
- `organization_members` filtered by `organization_id` linked to the logged-in user.
- `profiles`, `recipes`, `week_plans`, `planned_meals`, `shopping_lists`, `shopping_items`, `chat_sessions`, `chat_messages` scoped to the user's organization.

Field access:
- `member` can only update own profile fields (likes/dislikes/diet/goals) and cannot update `allergies` or `medical_restrictions`.
- `owner` can update all profile fields and manage members/invites.

Actions:
- `finalize_plan` requires `owner`.
- `edit_plan`, `edit_recipes`, `edit_shopping_list` allowed for `member`.

This file is a policy checklist for Hasura metadata implementation.
