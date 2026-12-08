import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, CalendarDays } from 'lucide-react'
import AppointmentCard from '../components/AppointmentCard'
import { request } from '../api'
import { useAuth } from '../AuthContext'

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('All')
  const [type, setType] = useState('All')
  const [busy, setBusy] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    setLoading(true)
    setError('')
    request('/appointments/my', { token, logout })
      .then(setAppointments)
      .catch(() => setError('Unable to load your appointments. Please try again.'))
      .finally(() => setLoading(false))
  }, [token, logout, retry])

  async function cancel(number) {
    if (!window.confirm('Cancel appointment ' + number + '?')) return
    const booking = appointments.find(item => item.appointmentNo === number)
    setBusy(number)
    setError('')
    try {
      const updated = await request('/appointments/' + booking._id + '/cancel', { method: 'PATCH', token, logout })
      setAppointments(rows => rows.map(row => row._id === updated._id ? updated : row))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }
  const visible = appointments.filter(item =>
    (status === 'All' || item.status === status) && (type === 'All' || item.visitType === type))
  return <main>
    <div className="row heading"><h1>My appointments</h1><Link className="button" to="/book"><Plus size={18}/>Book a visit</Link></div>
    <div className="filters">
      <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>
        {['All','booked','checked-in','in-consultation','completed','cancelled'].map(s => <option key={s}>{s}</option>)}
      </select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>
        {['All','in-person','video'].map(t => <option key={t}>{t}</option>)}
      </select></label>
    </div>
    {loading && <p>Loading appointments…</p>}
    {error && <p role="alert">{error} <button className="text" onClick={() => setRetry(retry + 1)}>Retry</button></p>}
    {!loading && !error && !visible.length && <section className="empty"><CalendarDays size={38}/>
      <h3>{appointments.length ? 'No visits match these filters' : 'No appointments yet'}</h3>
      {appointments.length ? <button className="text" onClick={() => { setStatus('All'); setType('All') }}>Clear filters</button> : <Link to="/book">Book your first visit</Link>}
    </section>}
    <div className="grid">{visible.map(item => <AppointmentCard key={item._id} {...item}
      doctorName={item.doctorId?.name} onCancel={cancel} busy={busy === item.appointmentNo}/>)}</div>
  </main>
}
