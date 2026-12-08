const mongoose = require('mongoose')
const { Schema } = mongoose
const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30']
const stages = ['booked','checked-in','in-consultation','completed']
const visits = ['in-person','video']
const requiredText = { type: String, trim: true, required: true }

const user = new Schema({
  name: requiredText,
  email: { ...requiredText, unique: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false },
  phone: { ...requiredText, match: /^\d{10}$/ },
  role: { type: String, enum: ['patient','doctor','admin'], default: 'patient' }
}, { timestamps: true })

const doctor = new Schema({
  name: requiredText,
  specialization: requiredText,
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true })

const appointment = new Schema({
  appointmentNo: { ...requiredText, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { ...requiredText, enum: slots },
  visitType: { type: String, enum: visits, default: 'in-person' },
  fee: { type: Number, required: true, min: 0 },
  status: { type: String, enum: [...stages,'cancelled'], default: 'booked' }
}, { timestamps: true })

// MongoDB arbitrates simultaneous bookings. Cancellation releases the slot.
appointment.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true, partialFilterExpression: { status: { $in: stages } }
})
appointment.index({ patientId: 1, date: -1 })

module.exports = {
  User: mongoose.model('User', user, 'User'),
  Doctor: mongoose.model('Doctor', doctor, 'Doctor'),
  Appointment: mongoose.model('Appointment', appointment, 'Appointment'),
  slots, stages, visits
}
