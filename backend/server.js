require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const { User, Doctor, Appointment } = require('./models')
require('./listeners/reminderListener')
const app = express()
app.use(require('./middleware/requestLogger'))
app.use(require('cors')({ origin: ['http://localhost:5173','http://127.0.0.1:5173'], exposedHeaders: ['X-Cache'] }))
app.use(express.json({ limit: '16kb' }))
app.use('/api/v1/auth', require('./auth'))
app.use('/api/v1', require('./clinic'))
app.use(require('./middleware/notFound'))
app.use(require('./middleware/errorHandler'))

async function start() {
  if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in .env')
  await mongoose.connect(process.env.MONGO_URI)
  await Promise.all([User.init(), Doctor.init(), Appointment.init()])
  app.listen(process.env.PORT, '127.0.0.1', () => console.log('MediSlot listening on', process.env.PORT))
}
start().catch(error => {
  console.error('Startup failed:', error.message)
  process.exit(1)
})
