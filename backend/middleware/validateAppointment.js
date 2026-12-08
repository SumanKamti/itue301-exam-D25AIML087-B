const mongoose = require('mongoose')
const { slots, visits } = require('../models')
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {}
  // Compare clinic calendar days, and store a canonical UTC midnight.
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())
  const validDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date && date >= today
  if (typeof doctorId !== 'string' || !mongoose.isObjectIdOrHexString(doctorId) ||
      !validDate || !slots.includes(timeSlot) || !visits.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Select a valid doctor, date, slot and visit type.' })
  }
  next()
}
