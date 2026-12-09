const mysql = require('mysql2/promise')
const db = require('./db')

const SEED_JOBS = [
  {
    title: 'Frontend Developer',
    company: 'TCS',
    location: 'Indore',
    experience: '0-2 Years',
    type: 'Full Time',
    salary: '₹4 - 6 LPA',
    description:
      'We are looking for a Frontend Developer with knowledge of React.js, JavaScript, HTML, and CSS to build clean, responsive user interfaces and collaborate with backend engineers.',
    skills: 'HTML, CSS, JavaScript, React.js, Tailwind CSS'
  },
  {
    title: 'React Developer',
    company: 'Infosys',
    location: 'Bangalore',
    experience: '1-3 Years',
    type: 'Full Time',
    salary: '₹5 - 8 LPA',
    description:
      'We are looking for a React Developer who can architect reusable UI components, integrate REST APIs, and optimize web application performance.',
    skills: 'JavaScript, React.js, Redux, REST APIs, CSS'
  },
  {
    title: 'Java Developer',
    company: 'Persistent',
    location: 'Pune',
    experience: '0-2 Years',
    type: 'Full Time',
    salary: '₹4 - 7 LPA',
    description:
      'We are looking for a Java Developer with solid knowledge of Core Java, OOPs, Spring Boot, and relational database concepts.',
    skills: 'Java, OOPs, SQL, Spring Boot'
  },
  {
    title: 'Full Stack Developer (MERN)',
    company: 'Yash Technologies',
    location: 'Indore',
    experience: '1-3 Years',
    type: 'Full Time',
    salary: '₹6 - 10 LPA',
    description:
      'Build scalable full-stack web features across React, Node.js, Express, and SQL/NoSQL databases in an agile product team.',
    skills: 'React.js, Node.js, Express, MySQL, JavaScript'
  },
  {
    title: 'Backend Node.js Developer',
    company: 'Wipro',
    location: 'Hyderabad',
    experience: '3-5 Years',
    type: 'Full Time',
    salary: '₹10 - 15 LPA',
    description:
      'Design and maintain high-availability RESTful APIs, authentication pipelines, and optimized database queries using Node.js and MySQL.',
    skills: 'Node.js, Express, MySQL, JWT, REST APIs'
  },
  {
    title: 'UI/UX & Frontend Intern',
    company: 'Zoho',
    location: 'Remote',
    experience: '0-2 Years',
    type: 'Internship',
    salary: '₹20,000 - 30,000 / month',
    description:
      'Work closely with designers and senior frontend engineers to prototype interfaces, improve accessibility, and ship production React components.',
    skills: 'Figma, HTML, CSS, React.js, Tailwind CSS'
  },
  {
    title: 'QA Automation Engineer',
    company: 'Tech Mahindra',
    location: 'Pune',
    experience: '1-3 Years',
    type: 'Full Time',
    salary: '₹5 - 8 LPA',
    description:
      'Write automated end-to-end test suites, validate API contracts, and ensure high release quality across web applications.',
    skills: 'Selenium, Playwright, JavaScript, API Testing, SQL'
  },
  {
    title: 'Part-Time Content & Technical Writer',
    company: 'Freshworks',
    location: 'Bangalore',
    experience: '0-2 Years',
    type: 'Part Time',
    salary: '₹3 - 4.5 LPA',
    description:
      'Create clear developer documentation, API guides, and product tutorials for SaaS engineering teams.',
    skills: 'Technical Writing, Markdown, API Docs, Git'
  }
]

async function ensureColumn(tableName, columnName, columnDef) {
  const [rows] = await db.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tableName, columnName]
  )

  if (rows.length === 0) {
    await db.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`)
  }
}

async function initDb() {
  try {
    const dbName = process.env.DB_NAME || 'job_portal'
    const bootstrapConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD ?? 'Aarti'
    })
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, '')}\``
    )
    await bootstrapConn.end()

    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('seeker', 'employer') NOT NULL DEFAULT 'seeker',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await ensureColumn(
      'users',
      'role',
      "ENUM('seeker', 'employer') NOT NULL DEFAULT 'seeker'"
    )
    await ensureColumn('users', 'phone', 'VARCHAR(30) NULL')
    await ensureColumn('users', 'city', 'VARCHAR(100) NULL')
    await ensureColumn('users', 'headline', 'VARCHAR(180) NULL')
    await ensureColumn('users', 'college_name', 'VARCHAR(200) NULL')
    await ensureColumn('users', 'degree', 'VARCHAR(150) NULL')
    await ensureColumn('users', 'graduation_year', 'VARCHAR(20) NULL')
    await ensureColumn('users', 'experience_years', 'VARCHAR(50) NULL')
    await ensureColumn('users', 'skills', 'VARCHAR(400) NULL')
    await ensureColumn('users', 'linkedin_url', 'VARCHAR(500) NULL')
    await ensureColumn('users', 'bio', 'TEXT NULL')
    await ensureColumn('users', 'default_resume_url', 'VARCHAR(500) NULL')
    await ensureColumn('users', 'default_resume_filename', 'VARCHAR(255) NULL')
    await ensureColumn(
      'users',
      'created_at',
      'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
    )

    await db.query(`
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
      )
    `)

    await ensureColumn('jobs', 'posted_by', 'INT NULL')
    await ensureColumn(
      'jobs',
      'created_at',
      'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
    )

    await db.query(`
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
      )
    `)

    await ensureColumn('applications', 'current_city', 'VARCHAR(100) NULL')
    await ensureColumn('applications', 'college_name', 'VARCHAR(200) NULL')
    await ensureColumn('applications', 'degree', 'VARCHAR(150) NULL')
    await ensureColumn('applications', 'graduation_year', 'VARCHAR(20) NULL')
    await ensureColumn('applications', 'experience_years', 'VARCHAR(50) NULL')
    await ensureColumn('applications', 'skills', 'VARCHAR(300) NULL')
    await ensureColumn('applications', 'linkedin_url', 'VARCHAR(500) NULL')
    await ensureColumn('applications', 'resume_filename', 'VARCHAR(255) NULL')
    await ensureColumn('applications', 'recruiter_note', 'TEXT NULL')
    await ensureColumn(
      'applications',
      'updated_at',
      'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
    )

    await db.query(`
      CREATE TABLE IF NOT EXISTS saved_jobs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id INT NOT NULL,
        user_id INT NOT NULL,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_saved_job (job_id, user_id),
        CONSTRAINT fk_saved_jobs_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        CONSTRAINT fk_saved_jobs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `)

    const [countRows] = await db.query('SELECT COUNT(*) AS count FROM jobs')
    if (countRows[0].count === 0) {
      for (const job of SEED_JOBS) {
        await db.query(
          `INSERT INTO jobs (title, company, location, experience, type, salary, description, skills)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            job.title,
            job.company,
            job.location,
            job.experience,
            job.type,
            job.salary,
            job.description,
            job.skills
          ]
        )
      }
      console.log(`Seeded ${SEED_JOBS.length} sample jobs into database`)
    }

    console.log('Database tables verified')
  } catch (error) {
    console.error('Database initialization skipped/failed:', error.message)
  }
}

module.exports = initDb
