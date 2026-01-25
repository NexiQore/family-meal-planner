# Nhost migrations workflow

1. Add new SQL migrations in `nhost/migrations/` with an incrementing prefix.
2. Apply locally with Nhost CLI (when configured): `nhost migrations apply`.
3. Add seed data in `nhost/seeds/` for local/dev only.
4. Commit migration and seed files together with any Hasura metadata updates.

Notes:
- Keep migrations idempotent (`create if not exists`).
- Avoid destructive changes without a clear rollback plan.
