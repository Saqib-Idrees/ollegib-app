-- CreateTable
CREATE TABLE `processed_data` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `handle` VARCHAR(255) NOT NULL,
    `description_old` TEXT NOT NULL,
    `description_new` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `sessionId` VARCHAR(255) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
