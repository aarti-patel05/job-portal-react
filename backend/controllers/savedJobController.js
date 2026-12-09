const db = require('../config/db')
const { formatJob } = require('../utils/formatters')

const getSavedJobs = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT j.*, s.saved_at
       FROM saved_jobs s
       INNER JOIN jobs j ON s.job_id = j.id
       WHERE s.user_id = ?
       ORDER BY s.saved_at DESC`,
      [req.user.id]
    )

    return res.json(rows.map(formatJob))
  } catch (error) {
    console.error('Error fetching saved jobs:', error.message)
    return res.status(500).json({ message: 'Failed to fetch saved jobs' })
  }
}

const toggleSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params

    const [jobRows] = await db.query('SELECT id FROM jobs WHERE id = ?', [
      jobId
    ])
    if (jobRows.length === 0) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const [existing] = await db.query(
      'SELECT id FROM saved_jobs WHERE job_id = ? AND user_id = ?',
      [jobId, req.user.id]
    )

    if (existing.length > 0) {
      await db.query('DELETE FROM saved_jobs WHERE id = ?', [existing[0].id])
      return res.json({ saved: false, message: 'Removed from saved jobs' })
    }

    await db.query('INSERT INTO saved_jobs (job_id, user_id) VALUES (?, ?)', [
      jobId,
      req.user.id
    ])
    return res.status(201).json({ saved: true, message: 'Job saved' })
  } catch (error) {
    console.error('Error toggling saved job:', error.message)
    return res.status(500).json({ message: 'Failed to update saved job' })
  }
}

module.exports = { getSavedJobs, toggleSavedJob }
