-- Add consultation bookings to a database that was imported before this table existed.
-- phpMyAdmin: select the Marqetise database, then Import this file.
-- Safe to run once. It does not change pages, services or the existing inbox.
-- Do not re-import seed.sql for this change — that file truncates the site content.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS booking_settings (
  id TINYINT UNSIGNED NOT NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Africa/Accra',
  slot_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  day_start TIME NOT NULL DEFAULT '09:00:00',
  day_end TIME NOT NULL DEFAULT '17:00:00',
  working_days JSON NOT NULL,
  service_slugs JSON NOT NULL,
  blocked_dates JSON NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  service_slug VARCHAR(190) NOT NULL,
  service_title VARCHAR(190) NOT NULL,
  slot_date DATE NOT NULL,
  slot_time CHAR(5) NOT NULL,
  duration_minutes SMALLINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  message VARCHAR(300) NOT NULL DEFAULT '',
  status ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  active_slot VARCHAR(32) NULL, -- date + time while the slot is held; NULL once cancelled so it can be booked again
  PRIMARY KEY (id),
  UNIQUE KEY uniq_booking_slot (active_slot),
  KEY idx_bookings_date (slot_date),
  KEY idx_bookings_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO booking_settings (id, timezone, slot_minutes, day_start, day_end, working_days, service_slugs, blocked_dates)
VALUES (1, 'Africa/Accra', 30, '09:00:00', '17:00:00', '[1,2,3,4,5,6]', '[]', '[]')
ON DUPLICATE KEY UPDATE id = id;
