import React, { useEffect, useState } from 'react'
import { request } from '../api'
import { useAuth } from '../AuthContext'

const actions = {
  booked: ['Check in', 'checked-in'],
  'checked-in': ['Start consultation', 'in-consultation'],
  'in-consultation': ['Complete visit', 'completed']
}

export default function DoctorPanel() {
  const { token, logout } = useAuth()
  const [visits, setVisits] = useState([])
  const [view, setView] = useState('Active')
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function refresh() {
    setLoading(true)
    setError('')
    try {
      setVisits(await request('/appointments', { token, logout }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  async function advance(visit) {
    setBusy(true)
    setError('')
    try {
      const status = actions[visit.status][1]
      const result = await request('/appointments/' + visit._id + '/status', {
        method: 'PATCH', body: { status }, token, logout
      })
      // Preserve populated names when the PATCH response contains only IDs.
      setVisits(rows => rows.map(row => row._id === result._id ? { ...row, status: result.status } : row))
      if (view !== 'Active' || result.status === 'completed') setView('All')
    } catch (err) {
      setError(err.message + ' Refresh the queue to see recent changes.')
    } finally {
      setBusy(false)
    }
  }
  const visible = visits.filter(v => view === 'All' || (view === 'Active' ? actions[v.status] : v.status === view))
  useEffect(() => {
    refresh()
    request('/doctors').then(setDoctors).catch(err => setError(err.message))
  }, [])
  async function toggle(id) {
    setBusy(true)
    setError('')
    try {
      const result = await request('/doctors/' + id, { method: 'PATCH', token, logout })
      setDoctors(rows => rows.map(d => d._id === id ? result : d))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return <main><div className="row"><h1>Doctor panel</h1>
      <button disabled={busy || loading} onClick={refresh}>Refresh queue</button>
    </div>
    <section className="panel">
      <div className="row"><h2>Appointments</h2>
        <select style={{width: 190}} aria-label="Filter appointments" value={view} onChange={e => setView(e.target.value)}>
          {['Active','All','booked','checked-in','in-consultation','completed','cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p role="alert">{error}</p>}
      {loading ? <p>Loading appointments…</p> : visible.map(v => {
        const action = actions[v.status]
        return <article key={v._id} className="row bottom">
          <div><h3>{v.patientId?.name}</h3><small>#{v.appointmentNo}</small></div>
          <div>{v.doctorId?.name} · {v.visitType}<br/>{v.date.slice(0,10).split('-').reverse().join('/')} · {v.timeSlot}</div>
          <span className={'badge ' + (action ? 'blue' : v.status === 'completed' ? 'green' : 'grey')}>{v.status}</span>
          {action && <button disabled={busy} onClick={() => advance(v)}>{action[0]}</button>}
        </article>
      })}
      {!loading && !error && !visible.length && <p>No matching appointments.</p>}
    </section>
    <section className="panel"><h2>Clinic availability</h2>
      {error && <p role="alert">{error}</p>}
      {!doctors && !error && <p>Loading doctors…</p>}
      {doctors?.map(d => <div className="row bottom" key={d._id}>
        <div><h3>{d.name}</h3>{d.specialization}</div>
        <button disabled={busy} onClick={() => toggle(d._id)}>{d.isAvailable ? 'Mark unavailable' : 'Mark available'}</button>
      </div>)}
    </section>
  </main>
}
