/*
  Warnings:

  - You are about to drop the column `address` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `dateOfBirth` on the `Child` table. All the data in the column will be lost.
  - You are about to drop the column `educator` on the `Group` table. All the data in the column will be lost.
  - You are about to drop the `ChildOnParent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Parent` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `birthDate` to the `Child` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gender` to the `Child` table without a default value. This is not possible if the table is not empty.
  - Added the required column `parentId` to the `Child` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ChildOnParent" DROP CONSTRAINT "ChildOnParent_childId_fkey";

-- DropForeignKey
ALTER TABLE "ChildOnParent" DROP CONSTRAINT "ChildOnParent_parentId_fkey";

-- DropIndex
DROP INDEX "Group_name_key";

-- AlterTable
ALTER TABLE "Child" DROP COLUMN "address",
DROP COLUMN "dateOfBirth",
ADD COLUMN     "birthDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "gender" TEXT NOT NULL,
ADD COLUMN     "parentId" INTEGER NOT NULL,
ALTER COLUMN "fullName" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Group" DROP COLUMN "educator",
ADD COLUMN     "description" TEXT,
ALTER COLUMN "name" SET DATA TYPE TEXT,
ALTER COLUMN "ageRange" SET DATA TYPE TEXT;

-- DropTable
DROP TABLE "ChildOnParent";

-- DropTable
DROP TABLE "Parent";

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'parent',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "Child" ADD CONSTRAINT "Child_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
