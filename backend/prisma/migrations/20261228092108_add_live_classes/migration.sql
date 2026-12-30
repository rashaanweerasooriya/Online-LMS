-- CreateTable
CREATE TABLE `live_classes` (
    `id` VARCHAR(36) NOT NULL,
    `module_id` VARCHAR(36) NOT NULL,
    `topic` VARCHAR(120) NOT NULL,
    `starts_at` DATETIME(3) NOT NULL,
    `duration` INTEGER NOT NULL,
    `meeting_url` TEXT NOT NULL,
    `recording_url` TEXT NOT NULL,
    `description` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `live_classes_module_id_starts_at_idx`(`module_id`, `starts_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `live_classes` ADD CONSTRAINT `live_classes_module_id_fkey` FOREIGN KEY (`module_id`) REFERENCES `course_modules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
