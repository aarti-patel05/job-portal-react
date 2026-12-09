const fs = require('fs')
const path = require('path')
const multer = require('multer')

const RESUME_UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'resumes')
fs.mkdirSync(RESUME_UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(RESUME_UPLOAD_DIR, { recursive: true })
    cb(null, RESUME_UPLOAD_DIR)
  },
  filename: (req, _file, cb) => {
    const userId = req.user?.id || 'user'
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`
    cb(null, `resume-${userId}-${uniqueSuffix}.pdf`)
  }
})

const fileFilter = (_req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf'
  const isPdfExt = path.extname(file.originalname || '').toLowerCase() === '.pdf'

  if (!isPdfMime || !isPdfExt) {
    const err = new Error('Only PDF files (.pdf) are allowed for resumes')
    err.status = 400
    return cb(err)
  }

  return cb(null, true)
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB
  }
})

const uploadResume = (req, res, next) => {
  const handler = upload.single('resume')

  handler(req, res, (err) => {
    if (!err) return next()

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: 'Resume PDF must be 5 MB or smaller'
        })
      }
      return res.status(400).json({
        message: err.message || 'File upload failed'
      })
    }

    return res.status(err.status || 400).json({
      message: err.message || 'Invalid resume file'
    })
  })
}

module.exports = { uploadResume, RESUME_UPLOAD_DIR }
