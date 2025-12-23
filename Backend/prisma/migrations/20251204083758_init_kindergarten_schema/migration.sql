/*
  Warnings:

  - You are about to drop the column `birthDate` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `firstName` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `lastName` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `parentId` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Group` table. All the data in the column will be lost.
  - You are about to alter the column `name` on the `Group` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `fullName` on the `Parent` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(150)`.
  - You are about to alter the column `phone` on the `Parent` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(20)`.
  - You are about to drop the `Teacher` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[name]` on the table `Group` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Parent` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `dateOfBirth` to the `Child` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fullName` to the `Child` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Child" DROP CONSTRAINT "Child_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Teacher" DROP CONSTRAINT "Teacher_groupId_fkey";

-- AlterTable
ALTER TABLE "Child" DROP COLUMN "birthDate",
DROP COLUMN "firstName",
DROP COLUMN "lastName",
DROP COLUMN "parentId",
ADD COLUMN     "address" VARCHAR(255),
ADD COLUMN     "dateOfBirth" DATE NOT NULL,
ADD COLUMN     "fullName" VARCHAR(150) NOT NULL;

-- AlterTable
ALTER TABLE "Group" DROP COLUMN "description",
ADD COLUMN     "ageRange" VARCHAR(20),
ADD COLUMN     "educator" VARCHAR(100),
ALTER COLUMN "name" SET DATA TYPE VARCHAR(50);

-- AlterTable
ALTER TABLE "Parent" ADD COLUMN     "email" VARCHAR(100),
ALTER COLUMN "fullName" SET DATA TYPE VARCHAR(150),
ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "phone" SET DATA TYPE VARCHAR(20);

-- DropTable
DROP TABLE "Teacher";

-- CreateTable
CREATE TABLE "ChildOnParent" (
    "childId" INTEGER NOT NULL,
    "parentId" INTEGER NOT NULL,

    CONSTRAINT "ChildOnParent_pkey" PRIMARY KEY ("childId","parentId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Group_name_key" ON "Group"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Parent_email_key" ON "Parent"("email");

-- AddForeignKey
ALTER TABLE "ChildOnParent" ADD CONSTRAINT "ChildOnParent_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChildOnParent" ADD CONSTRAINT "ChildOnParent_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Parent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
