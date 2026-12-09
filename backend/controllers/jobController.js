const fs = require('fs')
const path = require('path')
const db = require('../config/db')
const { RESUME_UPLOAD_DIR } = require('../middleware/uploadMiddleware')
const { formatJob } = require('../utils/formatters')

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills
      .map((s) => String(s).trim())
      .filter(Boolean)
      .join(', ')
  }

  return String(skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ')
}

const getAllJobs = async (req, res) => {
  try {
    const { search, location, type, experience } = req.query
    const conditions = []
    const params = []

    if (search?.trim()) {
      const term = `%${search.trim()}%`
      conditions.push(
        '(title LIKE ? OR company LIKE ? OR location LIKE ? OR skills LIKE ?)'
      )
      params.push(term, term, term, term)
    }

    if (location && location !== 'All') {
      conditions.push('location = ?')
      params.push(location)
    }

    if (type && type !== 'All') {
      conditions.push('type = ?')
      params.push(type)
    }

    if (experience && experience !== 'All') {
      conditions.push('experience = ?')
      params.push(experience)
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const [results] = await db.query(
      `SELECT * FROM jobs ${whereClause} ORDER BY id DESC`,
      params
    )

    return res.json(results.map(formatJob))
  } catch (error) {
    console.error('Error fetching jobs:', error.message)
    return res.status(500).json({
      message: 'Failed to fetch jobs'
    })
  }
}

const getMyPostedJobs = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT j.*, COUNT(a.id) AS applicant_count
       FROM jobs j
       LEFT JOIN applications a ON j.id = a.job_id
       WHERE j.posted_by = ?
       GROUP BY j.id
       ORDER BY j.id DESC`,
      [req.user.id]
    )

    return res.json(
      rows.map((row) => ({
        ...formatJob(row),
        applicant_count: Number(row.applicant_count || 0)
      }))
    )
  } catch (error) {
    console.error('Error fetching posted jobs:', error.message)
    return res.status(500).json({
      message: 'Failed to fetch your posted jobs'
    })
  }
}

const getJobById = async (req, res) => {
  try {
    const { id } = req.params
    const [results] = await db.query('SELECT * FROM jobs WHERE id = ?', [id])

    if (results.length === 0) {
      return res.status(404).json({
        message: 'Job not found'
      })
    }

    const [appliedRows] = await db.query(
      'SELECT id, status, applied_at FROM applications WHERE job_id = ? AND user_id = ?',
      [id, req.user.id]
    )

    const [savedRows] = await db.query(
      'SELECT id FROM saved_jobs WHERE job_id = ? AND user_id = ?',
      [id, req.user.id]
    )

    return res.json({
      ...formatJob(results[0]),
      hasApplied: appliedRows.length > 0,
      applicationStatus: appliedRows[0]?.status || null,
      appliedAt: appliedRows[0]?.applied_at || null,
      isSaved: savedRows.length > 0
    })
  } catch (error) {
    console.error('Error fetching job:', error.message)
    return res.status(500).json({
      message: 'Failed to fetch job'
    })
  }
}

const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      experience,
      type,
      salary,
      description,
      skills
    } = req.body

    if (
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !experience?.trim() ||
      !type?.trim() ||
      !salary?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        message: 'All job fields are required'
      })
    }

    const skillsText = normalizeSkills(skills)
    if (!skillsText) {
      return res.status(400).json({
        message: 'Please provide at least one required skill'
      })
    }

    const [result] = await db.query(
      `INSERT INTO jobs (title, company, location, experience, type, salary, description, skills, posted_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        company.trim(),
        location.trim(),
        experience.trim(),
        type.trim(),
        salary.trim(),
        description.trim(),
        skillsText,
        req.user.id
      ]
    )

    const [createdRows] = await db.query('SELECT * FROM jobs WHERE id = ?', [
      result.insertId
    ])

    return res.status(201).json({
      message: 'Job posted successfully',
      job: formatJob(createdRows[0])
    })
  } catch (error) {
    console.error('Error creating job:', error.message)
    return res.status(500).json({
      message: 'Failed to post job'
    })
  }
}

const updateJob = async (req, res) => {
  try {
    const { id } = req.params
    const {
      title,
      company,
      location,
      experience,
      type,
      salary,
      description,
      skills
    } = req.body

    const [rows] = await db.query('SELECT posted_by FROM jobs WHERE id = ?', [
      id
    ])

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' })
    }

    if (rows[0].posted_by !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to update this job'
      })
    }

    const skillsText = normalizeSkills(skills)
    if (
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !experience?.trim() ||
      !type?.trim() ||
      !salary?.trim() ||
      !description?.trim() ||
      !skillsText
    ) {
      return res.status(400).json({
        message: 'All job fields and at least one skill are required'
      })
    }

    await db.query(
      `UPDATE jobs
       SET title = ?, company = ?, location = ?, experience = ?, type = ?, salary = ?, description = ?, skills = ?
       WHERE id = ?`,
      [
        title.trim(),
        company.trim(),
        location.trim(),
        experience.trim(),
        type.trim(),
        salary.trim(),
        description.trim(),
        skillsText,
        id
      ]
    )

    const [updatedRows] = await db.query('SELECT * FROM jobs WHERE id = ?', [
      id
    ])

    return res.json({
      message: 'Job updated successfully',
      job: formatJob(updatedRows[0])
    })
  } catch (error) {
    console.error('Error updating job:', error.message)
    return res.status(500).json({ message: 'Failed to update job' })
  }
}

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params
    const [rows] = await db.query('SELECT posted_by FROM jobs WHERE id = ?', [
      id
    ])

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' })
    }

    if (rows[0].posted_by !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to delete this job'
      })
    }

    const [appRows] = await db.query(
      'SELECT resume_url FROM applications WHERE job_id = ?',
      [id]
    )

    await db.query('DELETE FROM jobs WHERE id = ?', [id])

    for (const row of appRows) {
      if (
        typeof row.resume_url === 'string' &&
        row.resume_url.startsWith('/uploads/resumes/')
      ) {
        const filePath = path.join(
          RESUME_UPLOAD_DIR,
          path.basename(row.resume_url)
        )
        fs.unlink(filePath, () => {})
      }
    }

    return res.json({ message: 'Job deleted successfully' })
  } catch (error) {
    console.error('Error deleting job:', error.message)
    return res.status(500).json({ message: 'Failed to delete job' })
  }
}

module.exports = {
  getAllJobs,
  getMyPostedJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
}
