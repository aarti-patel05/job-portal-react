const notFoundHandler = (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' })
}

const errorHandler = (err, req, res, _next) => {
  console.error('Unhandled error:', err)
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  })
}

module.exports = { notFoundHandler, errorHandler }
