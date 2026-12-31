-- Add SBA v4 admin-console fields and tables without dropping existing data.
BEGIN;
-- AlterTable
ALTER TABLE "schools" ADD COLUMN     "districtId" INTEGER,
ADD COLUMN     "gender" TEXT,
ADD COLUMN     "headTeacherPhone" TEXT,
ADD COLUMN     "numberOfTeachers" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "schoolType" TEXT NOT NULL DEFAULT 'E&SED',
ADD COLUMN     "tehsilId" INTEGER;

-- AlterTable
ALTER TABLE "subjects" ADD COLUMN     "code" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "paperType" TEXT NOT NULL DEFAULT 'system';

-- AlterTable
ALTER TABLE "item_bank_questions" ADD COLUMN     "category" TEXT,
ADD COLUMN     "itemImage" TEXT,
ADD COLUMN     "markingHints" TEXT,
ADD COLUMN     "month" TEXT,
ADD COLUMN     "optionAImage" TEXT,
ADD COLUMN     "optionBImage" TEXT,
ADD COLUMN     "optionCImage" TEXT,
ADD COLUMN     "optionDImage" TEXT,
ADD COLUMN     "optionType" TEXT NOT NULL DEFAULT 'text',
ADD COLUMN     "possibleAnswers" TEXT,
ADD COLUMN     "rubric" TEXT,
ADD COLUMN     "skill" TEXT,
ADD COLUMN     "slo" TEXT,
ADD COLUMN     "sloNo" TEXT,
ADD COLUMN     "stimulus" TEXT,
ADD COLUMN     "totalMarks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "zone" TEXT,
ALTER COLUMN "semester" SET DATA TYPE TEXT USING "semester"::text;

-- AlterTable
ALTER TABLE "paper_controls" ADD COLUMN     "allowedMonths" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "allowedSemesters" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "scheduleEnd" TIMESTAMP(3),
ADD COLUMN     "scheduleStart" TIMESTAMP(3),
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "papers" ADD COLUMN     "createdBy" TEXT NOT NULL DEFAULT 'school',
ADD COLUMN     "erqCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "formatVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "rrqCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tehsilName" TEXT,
ADD COLUMN     "totalQuestions" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "schoolId" DROP NOT NULL;

ALTER TABLE "paper_controls" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "districts" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "districts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tehsils" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "districtId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tehsils_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "academic_years" (
    "id" SERIAL NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "academic_years_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zone_settings" (
    "id" SERIAL NOT NULL,
    "zone" TEXT NOT NULL,
    "currentAcademicYear" TEXT NOT NULL,
    "promotionYear" TEXT,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zone_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "login_alerts" (
    "id" SERIAL NOT NULL,
    "title" TEXT,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "status" TEXT NOT NULL DEFAULT 'active',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "login_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "district_managers" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "role" TEXT NOT NULL,
    "districtId" INTEGER,
    "gender" TEXT,
    "passwordHash" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "district_managers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_logs" (
    "id" SERIAL NOT NULL,
    "actionType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "schoolId" INTEGER,
    "schoolName" TEXT,
    "tehsilName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paper_formats" (
    "id" SERIAL NOT NULL,
    "gradeId" INTEGER NOT NULL,
    "subjectId" INTEGER NOT NULL,
    "paperType" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "perMonthQs" INTEGER NOT NULL DEFAULT 0,
    "mcqEasy" INTEGER NOT NULL DEFAULT 0,
    "mcqMedium" INTEGER NOT NULL DEFAULT 0,
    "mcqHard" INTEGER NOT NULL DEFAULT 0,
    "mcqKnowledge" INTEGER NOT NULL DEFAULT 0,
    "mcqApplication" INTEGER NOT NULL DEFAULT 0,
    "mcqUnderstand" INTEGER NOT NULL DEFAULT 0,
    "rrqEasy" INTEGER NOT NULL DEFAULT 0,
    "rrqMedium" INTEGER NOT NULL DEFAULT 0,
    "rrqHard" INTEGER NOT NULL DEFAULT 0,
    "rrqKnowledge" INTEGER NOT NULL DEFAULT 0,
    "rrqApplication" INTEGER NOT NULL DEFAULT 0,
    "rrqUnderstand" INTEGER NOT NULL DEFAULT 0,
    "erqEasy" INTEGER NOT NULL DEFAULT 0,
    "erqMedium" INTEGER NOT NULL DEFAULT 0,
    "erqHard" INTEGER NOT NULL DEFAULT 0,
    "erqKnowledge" INTEGER NOT NULL DEFAULT 0,
    "erqApplication" INTEGER NOT NULL DEFAULT 0,
    "erqUnderstand" INTEGER NOT NULL DEFAULT 0,
    "totalMcq" INTEGER NOT NULL DEFAULT 0,
    "totalRrq" INTEGER NOT NULL DEFAULT 0,
    "totalErq" INTEGER NOT NULL DEFAULT 0,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "totalMarks" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paper_formats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "districts_name_key" ON "districts"("name");

-- CreateIndex
CREATE INDEX "tehsils_districtId_idx" ON "tehsils"("districtId");

-- CreateIndex
CREATE UNIQUE INDEX "tehsils_districtId_name_key" ON "tehsils"("districtId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "academic_years_label_key" ON "academic_years"("label");

-- CreateIndex
CREATE UNIQUE INDEX "zone_settings_zone_key" ON "zone_settings"("zone");

-- CreateIndex
CREATE INDEX "login_alerts_status_sortOrder_idx" ON "login_alerts"("status", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "district_managers_email_key" ON "district_managers"("email");

-- CreateIndex
CREATE INDEX "district_managers_districtId_idx" ON "district_managers"("districtId");

-- CreateIndex
CREATE INDEX "system_logs_actionType_createdAt_idx" ON "system_logs"("actionType", "createdAt");

-- CreateIndex
CREATE INDEX "system_logs_schoolId_idx" ON "system_logs"("schoolId");

-- CreateIndex
CREATE INDEX "paper_formats_paperType_idx" ON "paper_formats"("paperType");

-- CreateIndex
CREATE UNIQUE INDEX "paper_formats_gradeId_subjectId_paperType_version_key" ON "paper_formats"("gradeId", "subjectId", "paperType", "version");

-- CreateIndex
CREATE INDEX "schools_districtId_idx" ON "schools"("districtId");

-- CreateIndex
CREATE INDEX "schools_tehsilId_idx" ON "schools"("tehsilId");

-- AddForeignKey
ALTER TABLE "schools" ADD CONSTRAINT "schools_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "schools" ADD CONSTRAINT "schools_tehsilId_fkey" FOREIGN KEY ("tehsilId") REFERENCES "tehsils"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tehsils" ADD CONSTRAINT "tehsils_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "district_managers" ADD CONSTRAINT "district_managers_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "districts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paper_formats" ADD CONSTRAINT "paper_formats_gradeId_fkey" FOREIGN KEY ("gradeId") REFERENCES "grades"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paper_formats" ADD CONSTRAINT "paper_formats_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Keep new tables inaccessible through the public API unless explicit policies are added.
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tehsils ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zone_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.district_managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_formats ENABLE ROW LEVEL SECURITY;

COMMIT;
