BEGIN;

ALTER TABLE "WorkEntry" ADD COLUMN "workDate" DATE;

-- All existing work entries are test data. Their original
-- timezones were not stored, so use Europe/Warsaw for this backfill only.
-- startedAt is a UTC timestamp without time zone.
UPDATE "WorkEntry"
SET "workDate" = ("startedAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Europe/Warsaw')::date;

ALTER TABLE "WorkEntry" ALTER COLUMN "workDate" SET NOT NULL;

CREATE INDEX "WorkEntry_organizationId_workDate_idx"
  ON "WorkEntry" ("organizationId", "workDate");
CREATE INDEX "WorkEntry_organizationId_userId_workDate_idx"
  ON "WorkEntry" ("organizationId", "userId", "workDate");
CREATE INDEX "WorkEntry_organizationId_startedAt_idx"
  ON "WorkEntry" ("organizationId", "startedAt");
CREATE INDEX "WorkEntry_userId_organizationId_startedAt_idx"
  ON "WorkEntry" ("userId", "organizationId", "startedAt");
CREATE INDEX "User_organizationId_idx" ON "User" ("organizationId");

-- The new employee index also covers lookups on its first two columns.
DROP INDEX "WorkEntry_userId_organizationId_idx";

COMMIT;
