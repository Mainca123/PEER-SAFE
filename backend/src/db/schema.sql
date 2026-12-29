-- Kết nối an toàn số Schema cho MySQL 8 / TiDB Cloud Serverless
-- Backend sẽ tự động chạy schema này khi khởi động, bạn không cần chạy tay trừ khi muốn kiểm tra.

CREATE DATABASE IF NOT EXISTS `peer_safe`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `peer_safe`;

CREATE TABLE IF NOT EXISTS `sos_reports` (
  `code` VARCHAR(32) NOT NULL PRIMARY KEY,
  `category` VARCHAR(160) NOT NULL,
  `content_enc` LONGTEXT NOT NULL,
  `evidence_image_enc` LONGTEXT,
  `evidence_name_enc` VARCHAR(512),
  `student_code` VARCHAR(32) DEFAULT 'AN-DANH',
  `date_str` VARCHAR(32) NOT NULL,
  `risk_level` TINYINT NULL,
  `step` TINYINT NOT NULL DEFAULT 1,
  `status` VARCHAR(160) NOT NULL,
  `note_enc` TEXT,
  `cipher` VARCHAR(32) NOT NULL DEFAULT 'AES-256-GCM',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `student_progress` (
  `student_code` VARCHAR(32) NOT NULL PRIMARY KEY,
  `modules_done` JSON NOT NULL,
  `game_score` INT NOT NULL DEFAULT 0,
  `badges` INT NOT NULL DEFAULT 0,
  `updated_at_str` VARCHAR(64) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `system_logs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `time_str` VARCHAR(64) NOT NULL,
  `actor` VARCHAR(48) NOT NULL,
  `action` VARCHAR(64) NOT NULL,
  `detail` VARCHAR(300) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_system_logs_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
