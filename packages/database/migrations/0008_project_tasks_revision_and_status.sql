-- Phase 8 Core ERP Repository Alignment:
-- - Add optimistic concurrency column `revision` to `app.project_tasks` so
--   `transitionProjectTaskRecord` can enforce compare-and-swap transitions.
-- - Align `app.project_tasks.status` CHECK constraint with `PROJECT_TASK_STATUSES`
--   in `@nirvor/contracts` by adding `'in_review'`.
--
-- Rollout & environment note:
-- - Preserves checksums of migrations 0001 through 0007 untouched.
-- - Idempotent DDL safe to re-run in dev/staging/prod.
-- - See ROLLOUT-0008.md for rollout order, verification SQL, and rollback notes.

ALTER TABLE app.project_tasks
  ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 1;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'project_tasks'
      AND con.conname = 'project_tasks_revision_positive_check'
  ) THEN
    ALTER TABLE app.project_tasks
      ADD CONSTRAINT project_tasks_revision_positive_check
      CHECK (revision >= 1);
  END IF;
END $$;

DO $$
DECLARE
  constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT con.conname
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'project_tasks'
      AND con.contype = 'c'
      AND pg_get_constraintdef(con.oid) LIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE app.project_tasks DROP CONSTRAINT %I', constraint_name);
  END LOOP;

  ALTER TABLE app.project_tasks
    ADD CONSTRAINT project_tasks_status_allowed_check
    CHECK (status IN ('todo', 'in_progress', 'blocked', 'in_review', 'done', 'cancelled'));
END $$;
