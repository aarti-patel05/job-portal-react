const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const express = require('express')
const cors = require('cors')

const db = require('./config/db')
const initDb = require('./config/initDb')
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler')
const applicationRoutes = require('./routes/applicationRoutes')
const authRoutes = require('./routes/authRoutes')
const jobRoutes = require('./routes/jobRoutes')
const savedJobRoutes = require('./routes/savedJobRoutes')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => {
  res.json({ message: 'Job Portal Backend is running' })
})

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      message: error.message
    })
  }
})

app.use('/api', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/saved-jobs', savedJobRoutes)

app.use('/api', notFoundHandler)
app.use(errorHandler)

const PORT = Number(process.env.PORT) || 5000

const startServer = async () => {
  await initDb()
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
}

startServer()
