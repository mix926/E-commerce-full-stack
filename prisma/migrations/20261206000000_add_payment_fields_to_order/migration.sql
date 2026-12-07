-- AlterTable
ALTER TABLE `Order` ADD COLUMN `paymentMethod` VARCHAR(191) NULL,
    ADD COLUMN `abaTransactionId` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Order_abaTransactionId_key` ON `Order`(`abaTransactionId`);
