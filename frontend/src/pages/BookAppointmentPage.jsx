import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Video, Hospital } from 'lucide-react'
import { useAuth } from '../AuthContext'
import { request } from '../api'

const slots = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30']
export default function BookAppointmentPage() {
  const { token, logout } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorId, setDoctor] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTime] = useState('')
  const [visitType, setType] = useState('in-person')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [number, setNumber] = useState('')
  useEffect(() => {
    request('/doctors').then(setDoctors).catch(err => setError(err.message)).finally(() => setLoading(false))
  }, [])
  const selected = doctors.find(item => item._id === doctorId)
  const fee = selected ? Math.round(selected.consultationFee * (visitType === 'video' ? 0.8 : 1)) : 0
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())
  async function book(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const result = await request('/appointments', { method: 'POST', token, logout, body: { doctorId, date, timeSlot, visitType } })
      setNumber(result.appointmentNo)
      setTime('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return <main className="narrow"><h1>Book a visit</h1>
    <form className="panel" onSubmit={book} onChange={() => { setNumber(''); setError('') }}>
      <label>Doctor<select required value={doctorId} onChange={e => setDoctor(e.target.value)}>
        <option value="">{loading ? 'Loading doctors…' : 'Select a doctor'}</option>
        {doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} · {d.specialization} · ₹{d.consultationFee}{!d.isAvailable && ' (Unavailable)'}</option>)}
      </select></label>
      <label>Appointment date<input type="date" min={today} required value={date} onChange={e => setDate(e.target.value)}/></label>
      <fieldset><legend>Time slot</legend><div className="slots">{slots.map(slot =>
        <label key={slot}><input required type="radio" name="slot" checked={slot === timeSlot} onChange={() => setTime(slot)}/>{slot}</label>
      )}</div></fieldset>
      <fieldset><legend>Visit type</legend><div className="slots types">
        {['in-person','video'].map(type => <label key={type}>
          <input type="radio" name="visit" checked={visitType === type} onChange={() => setType(type)}/>
          {type === 'video' ? <><Video size={18}/>Video · 20% off</> : <><Hospital size={18}/>In-person</>}
        </label>)}
      </div></fieldset>
      {error && <p role="alert">{error}</p>}
      {number && <p role="status">Appointment confirmed · <strong>{number}</strong> <Link to="/my-appointments">View appointments</Link></p>}
      <div className="row bottom"><strong aria-live="polite">Payable fee: ₹{fee}</strong><button disabled={loading || saving}>{saving ? 'Booking…' : 'Book appointment'}<ArrowRight size={17}/></button></div>
    </form></main>
}
