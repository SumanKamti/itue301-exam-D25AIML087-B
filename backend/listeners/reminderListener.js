const events = require('../events/appointmentEvents')
const { setTimeout: delay } = require('node:timers/promises')

events.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log('[REMINDER] start', new Date().toISOString(), appointmentNo, doctorName, date, timeSlot)
    await delay(2000)
    console.log('[REMINDER] done', new Date().toISOString(), appointmentNo)
  } catch (error) {
    console.error('[REMINDER] failed', error.message)
  }
})
