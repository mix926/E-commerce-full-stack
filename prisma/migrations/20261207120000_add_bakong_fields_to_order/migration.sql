-- AlterTable: Bakong KHQR payment tracking
ALTER TABLE `Order` ADD COLUMN `bakongMd5` VARCHAR(191) NULL,
    ADD COLUMN `bakongHash` VARCHAR(191) NULL,
    ADD COLUMN `qrExpiration` DATETIME(3) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Order_bakongMd5_key` ON `Order`(`bakongMd5`);
