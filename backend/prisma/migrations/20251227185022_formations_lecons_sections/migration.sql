/*
  Warnings:

  - You are about to drop the column `MoidifiedAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Formations` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `modifiedAt` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Formations" DROP CONSTRAINT "Formations_teacherId_fkey";

-- DropForeignKey
ALTER TABLE "Lecons" DROP CONSTRAINT "Lecons_formationId_fkey";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "MoidifiedAt",
ADD COLUMN     "modifiedAt" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "Formations";

-- CreateTable
CREATE TABLE "Formation" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "teacherId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Formation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Formation" ADD CONSTRAINT "Formation_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lecons" ADD CONSTRAINT "Lecons_formationId_fkey" FOREIGN KEY ("formationId") REFERENCES "Formation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
