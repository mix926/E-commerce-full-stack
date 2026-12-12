-- Prevent stock from going negative at the database level.
-- MySQL 8.0+ enforces CHECK constraints.
ALTER TABLE `Product`
  ADD CONSTRAINT `chk_product_stock_non_negative` CHECK (`stock` >= 0);
