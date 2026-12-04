-- Marqetise content + admin schema
-- MySQL 8 / MariaDB 10.4+ · utf8mb4 · InnoDB
-- Import in cPanel → phpMyAdmin (or: mysql dbname < database/schema.sql)
-- Then import database/seed.sql

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS activity_log;
DROP TABLE IF EXISTS submissions;
DROP TABLE IF EXISTS curriculum_items;
DROP TABLE IF EXISTS curriculum_modules;
DROP TABLE IF EXISTS cohorts;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS service_items;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS page_sections;
DROP TABLE IF EXISTS pages;
DROP TABLE IF EXISTS media_assets;
DROP TABLE IF EXISTS case_studies;
DROP TABLE IF EXISTS testimonials;
DROP TABLE IF EXISTS team_members;
DROP TABLE IF EXISTS core_values;
DROP TABLE IF EXISTS timeline_events;
DROP TABLE IF EXISTS business_units;
DROP TABLE IF EXISTS nav_links;
DROP TABLE IF EXISTS social_links;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS content_meta;
DROP TABLE IF EXISTS admin_users;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  description VARCHAR(255) NOT NULL,
  permissions JSON NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admin_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT UNSIGNED NOT NULL,
  status ENUM('Active','Invited','Disabled') NOT NULL DEFAULT 'Active',
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_users_email (email),
  CONSTRAINT fk_admin_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per publication state. Contact, SEO and brand colours are columns;
-- the brand story and any unknown root keys live in JSON so the editor round-trips.
CREATE TABLE settings (
  status ENUM('draft','published') NOT NULL,
  site_name VARCHAR(120) NOT NULL,
  tagline VARCHAR(190) NOT NULL,
  contact_email VARCHAR(190) NOT NULL,
  contact_phone VARCHAR(190) NOT NULL,
  contact_location VARCHAR(255) NOT NULL,
  contact_hours VARCHAR(190) NOT NULL,
  seo_title VARCHAR(190) NOT NULL,
  seo_description VARCHAR(500) NOT NULL,
  seo_og_image VARCHAR(255) NOT NULL,
  seo_keywords VARCHAR(255) NOT NULL,
  color_primary CHAR(7) NOT NULL,
  color_accent CHAR(7) NOT NULL,
  nav_cta_label VARCHAR(80) NOT NULL,
  nav_cta_to VARCHAR(190) NOT NULL,
  footer_note TEXT NOT NULL,
  brand_json JSON NOT NULL,
  PRIMARY KEY (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE content_meta (
  status ENUM('draft','published') NOT NULL,
  version INT NOT NULL DEFAULT 1,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at DATETIME NULL,
  extras_json JSON NULL,
  PRIMARY KEY (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE social_links (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  name VARCHAR(80) NOT NULL,
  url VARCHAR(255) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_social_status (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE nav_links (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  label VARCHAR(80) NOT NULL,
  link_to VARCHAR(190) NOT NULL,
  badge VARCHAR(40) NOT NULL DEFAULT '',
  visible TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_nav_status (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE business_units (
  status ENUM('draft','published') NOT NULL,
  unit_key VARCHAR(40) NOT NULL,
  name VARCHAR(190) NOT NULL,
  short_name VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  focus TEXT NOT NULL,
  link_to VARCHAR(190) NOT NULL,
  unit_status VARCHAR(40) NOT NULL,
  img VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (status, unit_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE timeline_events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  event_date VARCHAR(80) NOT NULL,
  name VARCHAR(120) NOT NULL,
  body TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_timeline_status (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE core_values (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  name VARCHAR(80) NOT NULL,
  icon VARCHAR(64) NOT NULL,
  body TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_values_status (status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  slug VARCHAR(64) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pages (status, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE page_sections (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  page_id INT UNSIGNED NOT NULL,
  section_key VARCHAR(64) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  hidden TINYINT(1) NOT NULL DEFAULT 0,
  payload JSON NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_section (page_id, section_key),
  CONSTRAINT fk_section_page FOREIGN KEY (page_id) REFERENCES pages (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE services (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  slug VARCHAR(64) NOT NULL,
  icon VARCHAR(64) NOT NULL,
  title VARCHAR(190) NOT NULL,
  img VARCHAR(255) NOT NULL,
  blurb TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_services (status, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE service_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  service_id INT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_service_items (service_id, sort_order),
  CONSTRAINT fk_item_service FOREIGN KEY (service_id) REFERENCES services (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE courses (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('draft','published') NOT NULL,
  slug VARCHAR(80) NOT NULL,
  code VARCHAR(32) NOT NULL,
  title VARCHAR(190) NOT NULL,
  price VARCHAR(64) NOT NULL,
  purpose TEXT NOT NULL,
  delivery VARCHAR(120) NOT NULL,
  duration VARCHAR(80) NOT NULL,
  img VARCHAR(255) NOT NULL,
  unit_label VARCHAR(32) NOT NULL DEFAULT 'Week',
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_courses (status, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE curriculum_modules (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id INT UNSIGNED NOT NULL,
  title VARCHAR(190) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_modules (course_id, sort_order),
  CONSTRAINT fk_module_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE curriculum_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id INT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_curriculum_items (module_id, sort_order),
  CONSTRAINT fk_item_module FOREIGN KEY (module_id) REFERENCES curriculum_modules (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cohorts (
  course_id INT UNSIGNED NOT NULL,
  cohort_key VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL,
  start_on VARCHAR(40) NOT NULL DEFAULT '',
  end_on VARCHAR(40) NOT NULL DEFAULT '',
  mode VARCHAR(80) NOT NULL DEFAULT '',
  seats VARCHAR(40) NOT NULL DEFAULT '',
  cohort_status VARCHAR(40) NOT NULL DEFAULT 'Planning',
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (course_id, cohort_key),
  CONSTRAINT fk_cohort_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE team_members (
  status ENUM('draft','published') NOT NULL,
  member_key VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL DEFAULT '',
  role_title VARCHAR(120) NOT NULL DEFAULT '',
  photo VARCHAR(255) NOT NULL DEFAULT '',
  bio TEXT NOT NULL,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (status, member_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE testimonials (
  status ENUM('draft','published') NOT NULL,
  quote_key VARCHAR(64) NOT NULL,
  quote TEXT NOT NULL,
  name VARCHAR(120) NOT NULL DEFAULT '',
  role_title VARCHAR(120) NOT NULL DEFAULT '',
  company VARCHAR(120) NOT NULL DEFAULT '',
  published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (status, quote_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE case_studies (
  status ENUM('draft','published') NOT NULL,
  case_key VARCHAR(64) NOT NULL,
  title VARCHAR(190) NOT NULL,
  tag VARCHAR(120) NOT NULL DEFAULT '',
  img VARCHAR(255) NOT NULL DEFAULT '',
  client VARCHAR(190) NOT NULL DEFAULT '',
  brief TEXT NOT NULL,
  results TEXT NOT NULL,
  concept TINYINT(1) NOT NULL DEFAULT 0,
  publish_status VARCHAR(40) NOT NULL DEFAULT 'Published',
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (status, case_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE media_assets (
  status ENUM('draft','published') NOT NULL,
  media_key VARCHAR(190) NOT NULL,
  src MEDIUMTEXT NOT NULL,
  name VARCHAR(190) NOT NULL,
  alt VARCHAR(500) NOT NULL DEFAULT '',
  width INT NOT NULL DEFAULT 0,
  height INT NOT NULL DEFAULT 0,
  kb INT NOT NULL DEFAULT 0,
  kind VARCHAR(40) NOT NULL DEFAULT 'Upload',
  `generated` TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (status, media_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE submissions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type ENUM('contact','waitlist') NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  company VARCHAR(190) NOT NULL DEFAULT '',
  interest VARCHAR(80) NOT NULL DEFAULT '',
  message TEXT NULL,
  status ENUM('New','Read','Replied','Archived') NOT NULL DEFAULT 'New',
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_submissions_created (created_at),
  KEY idx_submissions_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE booking_settings (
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

CREATE TABLE bookings (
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

CREATE TABLE activity_log (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor VARCHAR(120) NOT NULL,
  action VARCHAR(40) NOT NULL,
  target VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_activity_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
