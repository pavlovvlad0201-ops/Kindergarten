/*
  Warnings:

  - You are about to drop the column `birthDate` on the `Child` table. All the data in the column will be lost.
  - Added the required column `dateOfBirth` to the `Child` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Child" DROP COLUMN "birthDate",
ADD COLUMN     "dateOfBirth" TEXT NOT NULL,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'pending',
ALTER COLUMN "gender" DROP NOT NULL;
