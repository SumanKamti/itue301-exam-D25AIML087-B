const router = require('express').Router()
const { randomUUID } = require('node:crypto')
const { Doctor, Appointment, stages } = require('./models')
const authGuard = require('./middleware/authGuard')
const authorize = require('./middleware/authorize')
const validateAppointment = require('./middleware/validateAppointment')
const NodeCache = require('node-cache')
const events = require('./events/appointmentEvents')
const cache = new NodeCache({ stdTTL: 60 })
const key = 'doctors:all'
let revision = 0
const patient = authorize('patient')
const doctor = authorize('doctor')
const fail = (res, code, message) => res.status(code).json({ success: false, message })
const doctorFields = 'name specialization'

router.get('/doctors', async (req, res) => {
  const cached = cache.get(key)
  if (cached) return res.set('X-Cache', 'HIT').json(cached)
  const version = revision
  const doctors = await Doctor.find().sort({ name: 1 }).lean()
  // Avoid repopulating the cache with a read started before an update.
  if (version === revision) cache.set(key, JSON.parse(JSON.stringify(doctors)))
  res.set('X-Cache', 'MISS').json(doctors)
})

router.patch('/doctors/:id', authGuard, doctor, async (req, res) => {
  const updated = await Doctor.findByIdAndUpdate(req.params.id,
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }], { new: true })
  if (!updated) return fail(res, 404, 'Doctor not found.')
  revision++
  cache.del(key)
  res.json(updated)
})

router.post('/appointments', authGuard, patient, validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.body
  const selected = await Doctor.findById(doctorId)
  if (!selected?.isAvailable) return fail(res, 400, 'Doctor is unavailable.')
  const slot = { doctorId, date: new Date(date), timeSlot }
  if (await Appointment.exists({ ...slot, status: { $ne: 'cancelled' } })) {
    return fail(res, 409, 'This slot is already taken.')
  }
  const fee = visitType === 'video' ? Math.round(selected.consultationFee * 0.8) : selected.consultationFee
  const booking = await Appointment.create({
    ...slot, visitType, fee, patientId: req.user.id,
    appointmentNo: 'MS' + randomUUID().slice(0, 13).replace('-', '').toUpperCase()
  })
  events.emit('appointment-booked', { appointmentNo: booking.appointmentNo, doctorName: selected.name, date, timeSlot })
  res.status(201).json(booking)
})

// The clinic doctor account can manage the visit queue across specialties.
router.get('/appointments', authGuard, doctor, async (req, res) => {
  const rows = await Appointment.find()
    .sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name')
    .populate('doctorId', doctorFields)
  res.json(rows)
})

router.get('/appointments/my', authGuard, patient, async (req, res) => {
  const rows = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: -1, createdAt: -1 }).populate('doctorId', doctorFields)
  res.json(rows)
})

router.patch('/appointments/:id/cancel', authGuard, patient, async (req, res) => {
  const current = await Appointment.findById(req.params.id)
  if (!current) return fail(res, 404, 'Appointment not found.')
  if (!current.patientId.equals(req.user.id)) return fail(res, 403, 'Only the owner can cancel.')
  // Check status again in the write so a concurrent check-in cannot be overwritten.
  const updated = await Appointment.findOneAndUpdate(
    { _id: current.id, patientId: req.user.id, status: 'booked' },
    { status: 'cancelled' }, { new: true }).populate('doctorId', doctorFields)
  if (!updated) return fail(res, 400, 'Only booked appointments can be cancelled.')
  res.json(updated)
})

router.patch('/appointments/:id/status', authGuard, doctor, async (req, res) => {
  const status = req.body?.status
  const index = stages.indexOf(status)
  if (index < 1) return fail(res, 400, 'Invalid next status.')
  const updated = await Appointment.findOneAndUpdate(
    { _id: req.params.id, status: stages[index - 1] }, { status }, { new: true })
  if (updated) return res.json(updated)
  if (!await Appointment.exists({ _id: req.params.id })) return fail(res, 404, 'Appointment not found.')
  fail(res, 400, 'Move forward exactly one stage.')
})
module.exports = router
