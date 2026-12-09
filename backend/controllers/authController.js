const fs = require('fs')
const path = require('path')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')
const { RESUME_UPLOAD_DIR } = require('../middleware/uploadMiddleware')

const USER_PUBLIC_FIELDS = `
  id, name, email, role, phone, city, headline,
  college_name, degree, graduation_year, experience_years,
  skills, linkedin_url, bio, default_resume_url,
  default_resume_filename, created_at
`

const safelyRemoveUnusedResume = async (resumeUrl) => {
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

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const cleanEmail = email.trim().toLowerCase()
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      })
    }

    const cleanName = name.trim()
    const cleanRole = role === 'employer' ? 'employer' : 'seeker'

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    )

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'Email is already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [cleanName, cleanEmail, hashedPassword, cleanRole]
    )

    return res.status(201).json({
      message: 'Registration successful',
      userId: result.insertId
    })
  } catch (error) {
    console.error('User registration failed:', error.message)
    return res.status(500).json({
      message: 'Failed to register user'
    })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    const cleanEmail = email.trim().toLowerCase()

    const [results] = await db.query(
      `SELECT ${USER_PUBLIC_FIELDS}, password FROM users WHERE email = ?`,
      [cleanEmail]
    )

    if (results.length === 0) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const { password: hashedPassword, ...user } = results[0]
    const isMatch = await bcrypt.compare(password, hashedPassword)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing from the environment')
      return res.status(500).json({
        message: 'Server authentication is not configured'
      })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || 'seeker' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    return res.json({
      message: 'Login successful',
      token,
      user
    })
  } catch (error) {
    console.error('Login failed:', error.message)
    return res.status(500).json({
      message: 'Login failed'
    })
  }
}

const getMe = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ${USER_PUBLIC_FIELDS} FROM users WHERE id = ?`,
      [req.user.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    return res.json({ user: rows[0] })
  } catch (error) {
    console.error('Error fetching profile:', error.message)
    return res.status(500).json({ message: 'Failed to fetch user profile' })
  }
}

const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      city,
      headline,
      collegeName,
      degree,
      graduationYear,
      experienceYears,
      skills,
      linkedinUrl,
      bio,
      removeDefaultResume
    } = req.body

    if (!name?.trim()) {
      if (req.file?.path) fs.unlink(req.file.path, () => {})
      return res.status(400).json({ message: 'Name is required' })
    }

    const [currentRows] = await db.query(
      'SELECT default_resume_url, default_resume_filename FROM users WHERE id = ?',
      [req.user.id]
    )

    if (currentRows.length === 0) {
      if (req.file?.path) fs.unlink(req.file.path, () => {})
      return res.status(404).json({ message: 'User not found' })
    }

    const previousResumeUrl = currentRows[0].default_resume_url
    let nextResumeUrl = previousResumeUrl
    let nextResumeFilename = currentRows[0].default_resume_filename

    if (req.file) {
      nextResumeUrl = `/uploads/resumes/${req.file.filename}`
      nextResumeFilename = (req.file.originalname || 'resume.pdf').slice(0, 255)
    } else if (removeDefaultResume === 'true') {
      nextResumeUrl = null
      nextResumeFilename = null
    }

    await db.query(
      `UPDATE users
       SET name = ?, phone = ?, city = ?, headline = ?,
           college_name = ?, degree = ?, graduation_year = ?,
           experience_years = ?, skills = ?, linkedin_url = ?,
           bio = ?, default_resume_url = ?, default_resume_filename = ?
       WHERE id = ?`,
      [
        name.trim(),
        phone?.trim() || null,
        city?.trim() || null,
        headline?.trim() || null,
        collegeName?.trim() || null,
        degree?.trim() || null,
        graduationYear?.trim() || null,
        experienceYears?.trim() || null,
        skills?.trim() || null,
        linkedinUrl?.trim() || null,
        bio?.trim() || null,
        nextResumeUrl,
        nextResumeFilename,
        req.user.id
      ]
    )

    if (previousResumeUrl && previousResumeUrl !== nextResumeUrl) {
      await safelyRemoveUnusedResume(previousResumeUrl)
    }

    const [updatedRows] = await db.query(
      `SELECT ${USER_PUBLIC_FIELDS} FROM users WHERE id = ?`,
      [req.user.id]
    )

    return res.json({
      message: 'Profile updated successfully',
      user: updatedRows[0]
    })
  } catch (error) {
    if (req.file?.path) fs.unlink(req.file.path, () => {})
    console.error('Error updating profile:', error.message)
    return res.status(500).json({ message: 'Failed to update profile' })
  }
}

module.exports = { register, login, getMe, updateProfile }
