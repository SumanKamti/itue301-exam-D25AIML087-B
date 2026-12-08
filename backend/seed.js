require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const { User, Doctor, Appointment } = require('./models')

async function seed() {
  await mongoose.connect(process.env.MONGO_URI)
  await Promise.all([User.init(), Doctor.init(), Appointment.init()])
  for (const [name, specialization, consultationFee, isAvailable] of [
    ['Dr. Asha Shah', 'General Medicine', 500, true],
    ['Dr. Dev Patel', 'Cardiology', 850, true],
    ['Dr. Riya Mehta', 'Dermatology', 650, false]
  ]) {
    await Doctor.updateOne({ name }, { $setOnInsert: { name, specialization, consultationFee, isAvailable } }, { upsert: true })
  }
  if (!process.env.DOCTOR_PASSWORD) throw new Error('Set DOCTOR_PASSWORD before seeding')
  const email = 'doctor@medislot.test'
  const password = await bcrypt.hash(process.env.DOCTOR_PASSWORD, 12)
  await User.updateOne({ email }, { $setOnInsert: {
    name: 'Dr. Asha Shah', email, password, phone: '9000000001', role: 'doctor'
  } }, { upsert: true })
  console.log('Doctor records and login ready', email)
}
seed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => mongoose.disconnect())
