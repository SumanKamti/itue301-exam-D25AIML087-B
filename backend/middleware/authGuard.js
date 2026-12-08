const jwt = require('jsonwebtoken')
module.exports = (req, res, next) => {
  try {
    const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = { id, role }
  } catch {
    return res.status(401).json({ success: false, message: 'Please sign in again.' })
  }
  next()
}
