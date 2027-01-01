CREATE TABLE `lesson_progress` (
  `enrollment_id` INTEGER NOT NULL,
  `lesson_id` VARCHAR(36) NOT NULL,
  `completed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  PRIMARY KEY (`enrollment_id`, `lesson_id`),
  INDEX `lesson_progress_lesson_id_idx` (`lesson_id`),
  CONSTRAINT `lesson_progress_enrollment_id_fkey`
    FOREIGN KEY (`enrollment_id`) REFERENCES `Enrollment` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `lesson_progress_lesson_id_fkey`
    FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;