const express = require('express')
const {
  applyToJob,
  getJobApplications
} = require('../controllers/applicationController')
const {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  getMyPostedJobs,
  updateJob
} = require('../controllers/jobController')
const { authenticateToken } = require('../middleware/authMiddleware')
const { uploadResume } = require('../middleware/uploadMiddleware')

const router = express.Router()

router.get('/', getAllJobs)
router.get('/my-posts', authenticateToken, getMyPostedJobs)
router.get('/:id', authenticateToken, getJobById)
router.post('/', authenticateToken, createJob)
router.put('/:id', authenticateToken, updateJob)
router.delete('/:id', authenticateToken, deleteJob)
router.post('/:id/apply', authenticateToken, uploadResume, applyToJob)
router.get('/:id/applications', authenticateToken, getJobApplications)

module.exports = router
