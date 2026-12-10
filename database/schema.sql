-- KaamConnect MySQL Relational Database Schema
-- Charset: utf8mb4 for full English & Kannada (Unicode) support

CREATE DATABASE IF NOT EXISTS kaamconnect_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kaamconnect_db;

-- 1. Users (Core Authentication & RBAC)
CREATE TABLE IF NOT EXISTS Users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('worker', 'employer', 'admin') NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(160) NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_mobile (mobile_number)
) ENGINE=InnoDB;

-- 2. WorkerProfiles
CREATE TABLE IF NOT EXISTS WorkerProfiles (
  worker_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  state VARCHAR(80) NOT NULL DEFAULT 'Karnataka',
  district VARCHAR(80) NOT NULL DEFAULT 'Mysuru',
  city_village VARCHAR(120) NOT NULL,
  work_location VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  primary_skill VARCHAR(100) NOT NULL,
  years_experience DECIMAL(4, 1) NOT NULL DEFAULT 0.0,
  expected_daily_wage INT NOT NULL DEFAULT 500,
  availability_status ENUM('Available Immediately', 'Available This Week', 'Busy / Engaged', 'Part-Time Only') NOT NULL DEFAULT 'Available Immediately',
  profile_photo_url VARCHAR(500) NULL,
  work_history TEXT NULL,
  bio TEXT NULL,
  average_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  total_reviews INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_worker_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  INDEX idx_worker_location (state, district, city_village),
  INDEX idx_worker_skill (primary_skill),
  INDEX idx_worker_availability (availability_status)
) ENGINE=InnoDB;

-- 3. EmployerProfiles
CREATE TABLE IF NOT EXISTS EmployerProfiles (
  employer_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_name VARCHAR(160) NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  business_category VARCHAR(100) NOT NULL,
  business_location VARCHAR(255) NOT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'Karnataka',
  district VARCHAR(80) NOT NULL DEFAULT 'Mysuru',
  city_village VARCHAR(120) NOT NULL,
  description TEXT NULL,
  verification_status ENUM('Pending', 'Verified', 'Rejected') NOT NULL DEFAULT 'Pending',
  verified_at TIMESTAMP NULL,
  average_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  total_reviews INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employer_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  INDEX idx_employer_verification (verification_status),
  INDEX idx_employer_location (district, city_village)
) ENGINE=InnoDB;

-- 4. Skills (Normalized Master Skill Dictionary)
CREATE TABLE IF NOT EXISTS Skills (
  skill_id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(80) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. WorkerSkills (Many-to-Many Junction)
CREATE TABLE IF NOT EXISTS WorkerSkills (
  worker_skill_id INT AUTO_INCREMENT PRIMARY KEY,
  worker_id INT NOT NULL,
  skill_id INT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ws_worker FOREIGN KEY (worker_id) REFERENCES WorkerProfiles(worker_id) ON DELETE CASCADE,
  CONSTRAINT fk_ws_skill FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE,
  UNIQUE KEY uq_worker_skill (worker_id, skill_id)
) ENGINE=InnoDB;

-- 6. Jobs
CREATE TABLE IF NOT EXISTS Jobs (
  job_id INT AUTO_INCREMENT PRIMARY KEY,
  employer_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'Karnataka',
  district VARCHAR(80) NOT NULL DEFAULT 'Mysuru',
  city_village VARCHAR(120) NOT NULL,
  job_location VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  daily_wage INT NOT NULL,
  working_hours VARCHAR(60) NOT NULL DEFAULT '9:00 AM - 5:00 PM',
  experience_required DECIMAL(4, 1) NOT NULL DEFAULT 0.0,
  vacancies INT NOT NULL DEFAULT 1,
  job_duration VARCHAR(80) NOT NULL DEFAULT 'Daily / Short-Term',
  job_type ENUM('Daily Wage', 'Contract', 'Full-Time Local', 'Seasonal') NOT NULL DEFAULT 'Daily Wage',
  required_availability ENUM('Immediate', 'This Week', 'Flexible') NOT NULL DEFAULT 'Immediate',
  start_date DATE NOT NULL,
  application_deadline DATE NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  status ENUM('Open', 'Filled', 'Completed', 'Removed') NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_job_employer FOREIGN KEY (employer_id) REFERENCES EmployerProfiles(employer_id) ON DELETE CASCADE,
  INDEX idx_job_category (category),
  INDEX idx_job_location (state, district, city_village),
  INDEX idx_job_wage (daily_wage),
  INDEX idx_job_status (status)
) ENGINE=InnoDB;

-- 7. JobRequiredSkills (Many-to-Many Junction)
CREATE TABLE IF NOT EXISTS JobRequiredSkills (
  job_skill_id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  skill_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jrs_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
  CONSTRAINT fk_jrs_skill FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE,
  UNIQUE KEY uq_job_skill (job_id, skill_id)
) ENGINE=InnoDB;

-- 8. Applications
CREATE TABLE IF NOT EXISTS Applications (
  application_id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  worker_id INT NOT NULL,
  status ENUM('Applied', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected', 'Completed', 'Withdrawn') NOT NULL DEFAULT 'Applied',
  match_score DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  cover_note TEXT NULL,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
  CONSTRAINT fk_app_worker FOREIGN KEY (worker_id) REFERENCES WorkerProfiles(worker_id) ON DELETE CASCADE,
  UNIQUE KEY uq_job_worker_application (job_id, worker_id),
  INDEX idx_app_status (status)
) ENGINE=InnoDB;

-- 9. SavedJobs
CREATE TABLE IF NOT EXISTS SavedJobs (
  saved_id INT AUTO_INCREMENT PRIMARY KEY,
  worker_id INT NOT NULL,
  job_id INT NOT NULL,
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_saved_worker FOREIGN KEY (worker_id) REFERENCES WorkerProfiles(worker_id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
  UNIQUE KEY uq_worker_saved_job (worker_id, job_id)
) ENGINE=InnoDB;

-- 10. Reviews
CREATE TABLE IF NOT EXISTS Reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  reviewer_user_id INT NOT NULL,
  reviewee_user_id INT NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rev_job FOREIGN KEY (job_id) REFERENCES Jobs(job_id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_rev_reviewee FOREIGN KEY (reviewee_user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  UNIQUE KEY uq_job_reviewer_reviewee (job_id, reviewer_user_id, reviewee_user_id)
) ENGINE=InnoDB;

-- 11. Notifications
CREATE TABLE IF NOT EXISTS Notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('application', 'shortlist', 'acceptance', 'rejection', 'verification', 'system') NOT NULL DEFAULT 'system',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read)
) ENGINE=InnoDB;

-- 12. Complaints
CREATE TABLE IF NOT EXISTS Complaints (
  complaint_id INT AUTO_INCREMENT PRIMARY KEY,
  reporter_user_id INT NOT NULL,
  subject VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  related_job_id INT NULL,
  status ENUM('Open', 'Under Investigation', 'Resolved', 'Dismissed') NOT NULL DEFAULT 'Open',
  admin_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_comp_user FOREIGN KEY (reporter_user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_comp_job FOREIGN KEY (related_job_id) REFERENCES Jobs(job_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 13. Certificates
CREATE TABLE IF NOT EXISTS Certificates (
  certificate_id INT AUTO_INCREMENT PRIMARY KEY,
  worker_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  issuing_authority VARCHAR(160) NOT NULL,
  issue_year SMALLINT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(40) NOT NULL,
  file_size_kb INT NOT NULL,
  verified_status ENUM('Pending', 'Verified') NOT NULL DEFAULT 'Pending',
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cert_worker FOREIGN KEY (worker_id) REFERENCES WorkerProfiles(worker_id) ON DELETE CASCADE
) ENGINE=InnoDB;
