import React, { useEffect, useState } from 'react'
import { request } from '../api'
import { useAuth } from '../AuthContext'

export default function DoctorPanel() {
  const { token, logout } = useAuth()
  const [doctors, setDoctors] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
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
  return <main className="narrow"><h1>Doctor panel</h1>
    <section className="panel"><h2>Clinic availability</h2>
      {error && <p role="alert">{error}</p>}
      {!doctors && !error && <p>Loading doctors…</p>}
      {doctors?.map(d => <div className="row bottom" key={d._id}>
        <div><h3>{d.name}</h3>{d.specialization}</div>
        <button disabled={busy} onClick={() => toggle(d._id)}>{d.isAvailable ? 'Mark unavailable' : 'Mark available'}</button>
      </div>)}
    </section><h2>Visit status updates</h2><p>Use the appointment status API to check in a patient, start a consultation or complete a visit.</p>
  </main>
}
