CREATE TABLE `class_recordings` (
  `id` VARCHAR(36) NOT NULL,
  `live_class_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `visible` BOOLEAN NOT NULL DEFAULT false,
  `external_url` TEXT,
  `file_name` VARCHAR(255),
  `mime_type` VARCHAR(120),
  `size` INTEGER,
  `file_data` LONGBLOB,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `class_recordings_live_class_id_created_at_idx` (`live_class_id`, `created_at`),
  CONSTRAINT `class_recordings_live_class_id_fkey` FOREIGN KEY (`live_class_id`) REFERENCES `live_classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Keep previously shared class links available under the new access checks.
INSERT INTO `class_recordings` (`id`, `live_class_id`, `title`, `description`, `visible`, `external_url`, `updated_at`)
SELECT UUID(), `id`, `topic`, '', 1, `recording_url`, CURRENT_TIMESTAMP(3)
FROM `live_classes` WHERE `recording_url` LIKE 'https://%';