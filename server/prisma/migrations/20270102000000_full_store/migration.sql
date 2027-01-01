-- AlterTable: hide products instead of deleting them once they have orders
ALTER TABLE `products` ADD COLUMN `archived` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `products_archived_idx` ON `products`(`archived`);

-- AlterTable: whether this order's items were taken out of stock, so a
-- cancellation gives them back exactly once (orders from before this change
-- never reduced stock, so they stay false)
ALTER TABLE `orders` ADD COLUMN `stockHeld` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `cancelReason` VARCHAR(300) NULL,
    ADD COLUMN `deliveredAt` DATETIME(3) NULL;

-- AlterTable: exchanges use the same request as returns
ALTER TABLE `return_requests` ADD COLUMN `type` ENUM('RETURN', 'EXCHANGE') NOT NULL DEFAULT 'RETURN';

-- CreateTable
CREATE TABLE `addresses` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `label` VARCHAR(40) NOT NULL DEFAULT 'Home',
    `firstName` VARCHAR(80) NOT NULL,
    `lastName` VARCHAR(80) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `street` VARCHAR(300) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(100) NOT NULL,
    `zipcode` VARCHAR(12) NOT NULL,
    `country` VARCHAR(80) NOT NULL DEFAULT 'India',
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `addresses_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `newsletter_subscribers` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(190) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `newsletter_subscribers_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `addresses` ADD CONSTRAINT `addresses_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
