CREATE DATABASE IF NOT EXISTS job_portal;
USE job_portal;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('seeker', 'employer') NOT NULL DEFAULT 'seeker',
  phone VARCHAR(30) NULL,
  city VARCHAR(100) NULL,
  headline VARCHAR(180) NULL,
  college_name VARCHAR(200) NULL,
  degree VARCHAR(150) NULL,
  graduation_year VARCHAR(20) NULL,
  experience_years VARCHAR(50) NULL,
  skills VARCHAR(400) NULL,
  linkedin_url VARCHAR(500) NULL,
  bio TEXT NULL,
  default_resume_url VARCHAR(500) NULL,
  default_resume_filename VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  location VARCHAR(100) NOT NULL,
  experience VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL,
  salary VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  skills TEXT NOT NULL,
  posted_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_user FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  user_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  current_city VARCHAR(100) NULL,
  college_name VARCHAR(200) NULL,
  degree VARCHAR(150) NULL,
  graduation_year VARCHAR(20) NULL,
  experience_years VARCHAR(50) NULL,
  skills VARCHAR(300) NULL,
  linkedin_url VARCHAR(500) NULL,
  resume_url VARCHAR(500) NULL,
  resume_filename VARCHAR(255) NULL,
  cover_letter TEXT NULL,
  status ENUM('Applied', 'Under Review', 'Shortlisted', 'Rejected') NOT NULL DEFAULT 'Applied',
  recruiter_note TEXT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_job_user_application (job_id, user_id),
  CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  user_id INT NOT NULL,
  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_saved_job (job_id, user_id),
  CONSTRAINT fk_saved_jobs_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_jobs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
