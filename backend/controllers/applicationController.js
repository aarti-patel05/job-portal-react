const fs = require('fs')
const path = require('path')
const db = require('../config/db')
const { RESUME_UPLOAD_DIR } = require('../middleware/uploadMiddleware')

const VALID_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Rejected']

const cleanupUploadedFile = (file) => {
  if (file?.path) {
    fs.unlink(file.path, () => {})
  }
}

const removeResumeFileSafely = async (resumeUrl) => {
  if (typeof resumeUrl !== 'string' || !resumeUrl.startsWith('/uploads/resumes/')) {
    return
  }
  const [appRefs] = await db.query(
    'SELECT COUNT(*) AS cnt FROM applications WHERE resume_url = ?',
    [resumeUrl]
  )
  const [userRefs] = await db.query(
    'SELECT COUNT(*) AS cnt FROM users WHERE default_resume_url = ?',
    [resumeUrl]
  )
  if ((appRefs[0]?.cnt || 0) === 0 && (userRefs[0]?.cnt || 0) === 0) {
    const filePath = path.join(RESUME_UPLOAD_DIR, path.basename(resumeUrl))
    fs.unlink(filePath, () => {})
  }
}

const applyToJob = async (req, res) => {
  try {
    const { id } = req.params
    const {
      fullName,
      email,
      phone,
      currentCity,
      collegeName,
      degree,
      graduationYear,
      experienceYears,
      skills,
      linkedinUrl,
      resumeUrl,
      useProfileResume,
      coverLetter
    } = req.body

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !currentCity?.trim() ||
      !collegeName?.trim() ||
      !degree?.trim() ||
      !graduationYear?.trim()
    ) {
      cleanupUploadedFile(req.file)
      return res.status(400).json({
        message:
          'Full name, email, phone, city, college name, degree, and passing year are required'
      })
    }

    const [jobRows] = await db.query('SELECT id FROM jobs WHERE id = ?', [id])
    if (jobRows.length === 0) {
      cleanupUploadedFile(req.file)
      return res.status(404).json({ message: 'Job not found' })
    }

    const [existing] = await db.query(
      'SELECT id FROM applications WHERE job_id = ? AND user_id = ?',
      [id, req.user.id]
    )

    if (existing.length > 0) {
      cleanupUploadedFile(req.file)
      return res.status(409).json({
        message: 'You have already applied for this job'
      })
    }

    let finalResumeUrl = req.file
      ? `/uploads/resumes/${req.file.filename}`
      : resumeUrl?.trim() || null
    let resumeFilename = req.file
      ? (req.file.originalname || 'resume.pdf').slice(0, 255)
      : null

    if (!req.file && !finalResumeUrl && useProfileResume === 'true') {
      const [userRows] = await db.query(
        'SELECT default_resume_url, default_resume_filename FROM users WHERE id = ?',
        [req.user.id]
      )
      if (userRows[0]?.default_resume_url) {
        finalResumeUrl = userRows[0].default_resume_url
        resumeFilename = userRows[0].default_resume_filename
      }
    }

    const [result] = await db.query(
      `INSERT INTO applications (
         job_id, user_id, full_name, email, phone,
         current_city, college_name, degree, graduation_year,
         experience_years, skills, linkedin_url,
         resume_url, resume_filename, cover_letter
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        req.user.id,
        fullName.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        currentCity.trim(),
        collegeName.trim(),
        degree.trim(),
        graduationYear.trim(),
        experienceYears?.trim() || 'Fresher',
        skills?.trim() || null,
        linkedinUrl?.trim() || null,
        finalResumeUrl,
        resumeFilename,
        coverLetter?.trim() || null
      ]
    )

    return res.status(201).json({
      message: 'Application submitted successfully',
      applicationId: result.insertId,
      resumeUrl: finalResumeUrl,
      resumeFilename
    })
  } catch (error) {
    cleanupUploadedFile(req.file)
    console.error('Error submitting application:', error.message)
    return res.status(500).json({
      message: 'Failed to submit application'
    })
  }
}

const getMyApplications = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         a.id,
         a.job_id,
         a.full_name,
         a.email,
         a.phone,
         a.current_city,
         a.college_name,
         a.degree,
         a.graduation_year,
         a.experience_years,
         a.skills,
         a.linkedin_url,
         a.resume_url,
         a.resume_filename,
         a.cover_letter,
         a.status,
         a.recruiter_note,
         a.applied_at,
         a.updated_at,
         j.title AS job_title,
         j.company,
         j.location,
         j.type,
         j.salary,
         j.experience
       FROM applications a
       INNER JOIN jobs j ON a.job_id = j.id
       WHERE a.user_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    )

    return res.json(rows)
  } catch (error) {
    console.error('Error fetching applications:', error.message)
    return res.status(500).json({
      message: 'Failed to fetch applications'
    })
  }
}

const getJobApplications = async (req, res) => {
  try {
    const { id } = req.params
    const [jobRows] = await db.query(
      'SELECT id, title, posted_by FROM jobs WHERE id = ?',
      [id]
    )

    if (jobRows.length === 0) {
      return res.status(404).json({ message: 'Job not found' })
    }

    if (jobRows[0].posted_by !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to view applicants for this job'
      })
    }

    const [applicants] = await db.query(
      `SELECT
         id, job_id, user_id, full_name, email, phone,
         current_city, college_name, degree, graduation_year,
         experience_years, skills, linkedin_url,
         resume_url, resume_filename, cover_letter,
         status, recruiter_note, applied_at, updated_at
       FROM applications
       WHERE job_id = ?
       ORDER BY applied_at DESC`,
      [id]
    )

    return res.json({
      jobTitle: jobRows[0].title,
      applicants
    })
  } catch (error) {
    console.error('Error fetching job applicants:', error.message)
    return res.status(500).json({
      message: 'Failed to fetch job applicants'
    })
  }
}

const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status, recruiterNote } = req.body

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`
      })
    }

    const [rows] = await db.query(
      `SELECT a.id, j.posted_by
       FROM applications a
       INNER JOIN jobs j ON a.job_id = j.id
       WHERE a.id = ?`,
      [id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' })
    }

    if (rows[0].posted_by !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to update this application'
      })
    }

    await db.query(
      'UPDATE applications SET status = ?, recruiter_note = ? WHERE id = ?',
      [status, recruiterNote?.trim() || null, id]
    )

    return res.json({
      message: 'Application status updated',
      status,
      recruiter_note: recruiterNote?.trim() || null
    })
  } catch (error) {
    console.error('Error updating application status:', error.message)
    return res.status(500).json({
      message: 'Failed to update application status'
    })
  }
}

const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params
    const [existing] = await db.query(
      'SELECT id, resume_url FROM applications WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    )

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Application not found' })
    }

    await db.query('DELETE FROM applications WHERE id = ? AND user_id = ?', [
      id,
      req.user.id
    ])
    await removeResumeFileSafely(existing[0].resume_url)

    return res.json({ message: 'Application withdrawn successfully' })
  } catch (error) {
    console.error('Error withdrawing application:', error.message)
    return res.status(500).json({ message: 'Failed to withdraw application' })
  }
}

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  withdrawApplication
}
