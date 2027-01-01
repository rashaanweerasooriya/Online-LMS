-- Reuse exact Course.code matches. Import unmatched legacy courses as drafts.
INSERT INTO `Course` (`code`, `title`, `status`, `updatedAt`)
SELECT legacy.`id`, legacy.`title`, 'DRAFT', CURRENT_TIMESTAMP(3)
FROM `courses` legacy
LEFT JOIN `Course` current_course ON current_course.`code` = legacy.`id`
WHERE current_course.`id` IS NULL;

ALTER TABLE `course_modules` ADD COLUMN `new_course_id` INTEGER;
ALTER TABLE `attendance_students` ADD COLUMN `new_course_id` INTEGER;

UPDATE `course_modules` m JOIN `Course` c ON c.`code` = m.`course_id`
SET m.`new_course_id` = c.`id`;
UPDATE `attendance_students` s JOIN `Course` c ON c.`code` = s.`course_id`
SET s.`new_course_id` = c.`id`;

ALTER TABLE `course_modules` MODIFY `new_course_id` INTEGER NOT NULL;
ALTER TABLE `attendance_students` MODIFY `new_course_id` INTEGER NOT NULL;
ALTER TABLE `course_modules` DROP FOREIGN KEY `course_modules_course_id_fkey`;
ALTER TABLE `attendance_students` DROP FOREIGN KEY `attendance_students_course_id_fkey`;

ALTER TABLE `course_modules`
  DROP INDEX `course_modules_course_id_position_key`,
  DROP COLUMN `course_id`,
  CHANGE COLUMN `new_course_id` `course_id` INTEGER NOT NULL,
  ADD UNIQUE INDEX `course_modules_course_id_position_key` (`course_id`, `position`),
  ADD CONSTRAINT `course_modules_course_id_fkey` FOREIGN KEY (`course_id`) REFERENCES `Course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `attendance_students`
  DROP INDEX `attendance_students_course_id_email_key`,
  DROP COLUMN `course_id`,
  CHANGE COLUMN `new_course_id` `course_id` INTEGER NOT NULL,
  ADD UNIQUE INDEX `attendance_students_course_id_email_key` (`course_id`, `email`),
  ADD CONSTRAINT `attendance_students_course_id_fkey` FOREIGN KEY (`course_id`) REFERENCES `Course` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;