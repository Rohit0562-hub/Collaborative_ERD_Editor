-- AlterTable
ALTER TABLE "Conflict" ALTER COLUMN "deletedAt" DROP NOT NULL,
ALTER COLUMN "deletedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "DiagramVersion" ADD CONSTRAINT "DiagramVersion_pkey" PRIMARY KEY ("id");
