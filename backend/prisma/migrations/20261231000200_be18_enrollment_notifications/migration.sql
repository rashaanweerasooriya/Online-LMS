CREATE TABLE `enrollment_notifications` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `enrollment_id` INTEGER NOT NULL,
  `status` ENUM('PENDING','ACTIVE','REJECTED','BLOCKED','REVOKED','COMPLETED') NOT NULL,
  `message` VARCHAR(250) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `read_at` DATETIME(3) NULL,

  PRIMARY KEY (`id`),
  INDEX `enrollment_notifications_enrollment_id_created_at_idx`
    (`enrollment_id`, `created_at`),
  CONSTRAINT `enrollment_notifications_enrollment_id_fkey`
    FOREIGN KEY (`enrollment_id`) REFERENCES `Enrollment` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;