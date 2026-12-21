-- SBA Portal v3.1: additive migration for admin-configurable paper blueprints.
-- Generated from the v3.0 -> v3.1 Prisma schema diff.
-- No existing tables or data are modified.

CREATE TABLE "paper_blueprints" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "paperType" TEXT NOT NULL,
    "mcqCount" INTEGER NOT NULL DEFAULT 10,
    "rrqCount" INTEGER NOT NULL DEFAULT 4,
    "erqCount" INTEGER NOT NULL DEFAULT 1,
    "timeMinutes" INTEGER NOT NULL DEFAULT 90,
    "instructions" TEXT NOT NULL DEFAULT '',
    "academicYear" TEXT NOT NULL DEFAULT '2026-27',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "paper_blueprints_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "paper_blueprints_paperType_isActive_idx"
    ON "paper_blueprints"("paperType", "isActive");

-- Match the project's deny-by-default Supabase API policy for server-only data.
ALTER TABLE public."paper_blueprints" ENABLE ROW LEVEL SECURITY;
