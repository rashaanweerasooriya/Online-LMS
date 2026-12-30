-- CreateTable
CREATE TABLE `attendance_students` (
    `id` VARCHAR(36) NOT NULL,
    `course_id` VARCHAR(160) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `attendance_students_course_id_email_key`(`course_id`, `email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attendance_marks` (
    `id` VARCHAR(36) NOT NULL,
    `live_class_id` VARCHAR(36) NOT NULL,
    `student_id` VARCHAR(36) NOT NULL,
    `status` ENUM('Present', 'Late', 'Absent', 'Leave') NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `attendance_marks_student_id_idx`(`student_id`),
    UNIQUE INDEX `attendance_marks_live_class_id_student_id_key`(`live_class_id`, `student_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `attendance_students` ADD CONSTRAINT `attendance_students_course_id_fkey` FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendance_marks` ADD CONSTRAINT `attendance_marks_live_class_id_fkey` FOREIGN KEY (`live_class_id`) REFERENCES `live_classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendance_marks` ADD CONSTRAINT `attendance_marks_student_id_fkey` FOREIGN KEY (`student_id`) REFERENCES `attendance_students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
