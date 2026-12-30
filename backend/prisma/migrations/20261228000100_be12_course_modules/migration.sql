CREATE TABLE `courses` (
  `id` VARCHAR(160) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE=InnoDB;

CREATE TABLE `course_modules` (
  `id` VARCHAR(36) NOT NULL,
  `course_id` VARCHAR(160) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `objectives` TEXT NOT NULL,
  `position` INTEGER NOT NULL,
  UNIQUE INDEX `course_modules_course_id_position_key` (`course_id`, `position`),
  PRIMARY KEY (`id`),
  CONSTRAINT `course_modules_course_id_fkey`
    FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE=InnoDB;
