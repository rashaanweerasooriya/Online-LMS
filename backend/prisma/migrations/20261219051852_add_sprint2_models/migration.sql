-- AlterTable
ALTER TABLE `notification` MODIFY `userId` INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE `Certificate` (
    `certificateId` INTEGER NOT NULL AUTO_INCREMENT,
    `certificateCode` VARCHAR(191) NOT NULL,
    `studentId` INTEGER NOT NULL,
    `courseName` VARCHAR(191) NOT NULL,
    `studentName` VARCHAR(191) NOT NULL,
    `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `grade` VARCHAR(191) NULL,
    `totalMarks` INTEGER NULL,

    UNIQUE INDEX `Certificate_certificateCode_key`(`certificateCode`),
    PRIMARY KEY (`certificateId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DiscussionTopic` (
    `topicId` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `courseId` INTEGER NULL,
    `authorId` INTEGER NOT NULL DEFAULT 1,
    `authorName` VARCHAR(191) NOT NULL DEFAULT 'User',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`topicId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DiscussionComment` (
    `commentId` INTEGER NOT NULL AUTO_INCREMENT,
    `topicId` INTEGER NOT NULL,
    `content` TEXT NOT NULL,
    `authorId` INTEGER NOT NULL DEFAULT 1,
    `authorName` VARCHAR(191) NOT NULL DEFAULT 'User',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`commentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `DiscussionComment` ADD CONSTRAINT `DiscussionComment_topicId_fkey` FOREIGN KEY (`topicId`) REFERENCES `DiscussionTopic`(`topicId`) ON DELETE CASCADE ON UPDATE CASCADE;
