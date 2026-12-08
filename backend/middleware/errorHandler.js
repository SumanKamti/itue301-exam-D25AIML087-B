module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error)
  const fail = (status, message, errors) => res.status(status).json({ success: false, message, errors })
  if (error.code === 11000) {
    if (error.keyPattern?.email) return fail(409, 'Email already registered.')
    return fail(409, 'This slot is already taken.')
  }
  if (error.name === 'ValidationError') {
    return fail(400, 'Validation failed.', Object.values(error.errors).map(item => item.message))
  }
  if (error.name === 'CastError') return fail(400, 'Invalid identifier.')
  if (error.status === 400 || error.status === 413) return fail(400, 'Invalid request body.')
  console.error(error.name)
  fail(500, 'Internal server error.')
}
