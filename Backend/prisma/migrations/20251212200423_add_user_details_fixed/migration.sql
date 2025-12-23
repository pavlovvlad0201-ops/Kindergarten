-- DropIndex
DROP INDEX "Group_educatorId_key";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "city" TEXT,
ADD COLUMN     "dateOfBirth" TEXT,
ADD COLUMN     "job" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "street" TEXT;
