-- Monthly rent + English listing copy.
-- Run in phpMyAdmin BEFORE deploying the matching code. Only adds columns, so
-- the running site keeps working, and it is safe to run twice.
ALTER TABLE `Property`
  ADD COLUMN IF NOT EXISTS `titleEn` VARCHAR(200) NULL,
  ADD COLUMN IF NOT EXISTS `descriptionEn` TEXT NULL,
  ADD COLUMN IF NOT EXISTS `districtEn` VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS `rentPeriod` VARCHAR(20) NOT NULL DEFAULT 'YEARLY';
