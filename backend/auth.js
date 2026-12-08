const router = require('express').Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { User } = require('./models')

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body || {}
  if (![name, email, phone, password].every(value => typeof value === 'string' && value.trim()) ||
      password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Complete every field. Use at least 8 characters and at most 72 bytes for the password.' })
  }
  // Public registrations always create patients, regardless of the submitted role.
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12), role: 'patient' })
  res.status(201).json({ id: user.id, name: user.name, role: user.role })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  const user = typeof email === 'string' && await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!user || typeof password !== 'string' || Buffer.byteLength(password) > 72 || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' })
  }
  const claims = { id: user.id, role: user.role }
  const token = jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: '1h' })
  res.json({ user: { ...claims, name: user.name }, token, role: user.role })
})
module.exports = router
