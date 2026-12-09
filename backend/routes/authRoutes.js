const express = require('express')
const {
  getMe,
  login,
  register,
  updateProfile
} = require('../controllers/authController')
const { authenticateToken } = require('../middleware/authMiddleware')
const { uploadResume } = require('../middleware/uploadMiddleware')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/auth/me', authenticateToken, getMe)
router.put('/auth/profile', authenticateToken, uploadResume, updateProfile)

module.exports = router
