# Migration 0008 Rollout & Rollback Notes

**Migration:** `0008_project_tasks_revision_and_status.sql`  
**Phase:** Core ERP Repository Alignment (`app.project_tasks`)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. Adds `revision integer NOT NULL DEFAULT 1` with `project_tasks_revision_positive_check` (`revision >= 1`) to `app.project_tasks` to support optimistic concurrency control in `transitionProjectTaskRecord`.
2. Replaces the inline `status` CHECK constraint on `app.project_tasks` with the named constraint `project_tasks_status_allowed_check` allowing `('todo', 'in_progress', 'blocked', 'in_review', 'done', 'cancelled')`, matching `PROJECT_TASK_STATUSES` in `@nirvor/contracts`.

## Forward Rollout Order

1. Apply `0008_project_tasks_revision_and_status.sql` via `packages/database/src/migrate.ts` (preserves `0001`–`0007` checksums).
2. Run the verification SQL below.
3. Deploy application code calling `transitionProjectTaskRecord`.

## Post-Migration Verification SQL

```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'app'
  AND table_name = 'project_tasks'
  AND column_name = 'revision';

SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'app.project_tasks'::regclass
  AND contype = 'c'
ORDER BY conname;
```

## Rollback Strategy

**Important:** Prefer forward-fix migrations over destructive drops.

- Adding `revision` with `DEFAULT 1` is backward-compatible with older application versions.
- Adding `'in_review'` to the status allowlist is backward-compatible with existing rows.
