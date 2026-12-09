const express = require('express')
const {
  getMyApplications,
  updateApplicationStatus,
  withdrawApplication
} = require('../controllers/applicationController')
const { authenticateToken } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/me', authenticateToken, getMyApplications)
router.patch('/:id/status', authenticateToken, updateApplicationStatus)
router.delete('/:id', authenticateToken, withdrawApplication)

module.exports = router
