/*
  Warnings:

  - You are about to drop the column `description` on the `Group` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[educatorId]` on the table `Group` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Group" DROP COLUMN "description",
ADD COLUMN     "educatorId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Group_educatorId_key" ON "Group"("educatorId");

-- AddForeignKey
ALTER TABLE "Group" ADD CONSTRAINT "Group_educatorId_fkey" FOREIGN KEY ("educatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
