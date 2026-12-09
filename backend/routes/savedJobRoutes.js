const express = require('express')
const {
  getSavedJobs,
  toggleSavedJob
} = require('../controllers/savedJobController')
const { authenticateToken } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/', authenticateToken, getSavedJobs)
router.post('/:jobId', authenticateToken, toggleSavedJob)

module.exports = router
