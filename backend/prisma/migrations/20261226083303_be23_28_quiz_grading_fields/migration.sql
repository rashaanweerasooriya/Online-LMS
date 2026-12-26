-- AlterTable
ALTER TABLE `quiz` ADD COLUMN `allowMultipleAttempts` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `availableFrom` DATETIME(3) NULL,
    ADD COLUMN `availableUntil` DATETIME(3) NULL,
    ADD COLUMN `courseId` INTEGER NULL,
    ADD COLUMN `resultsPublished` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `quizanswer` ADD COLUMN `feedback` TEXT NULL,
    ADD COLUMN `gradedAt` DATETIME(3) NULL,
    ADD COLUMN `marksAwarded` INTEGER NULL,
    ADD COLUMN `textAnswer` TEXT NULL;

-- AlterTable
ALTER TABLE `quizattempt` ADD COLUMN `feedback` TEXT NULL,
    ADD COLUMN `gradingStatus` VARCHAR(191) NOT NULL DEFAULT 'PENDING';
