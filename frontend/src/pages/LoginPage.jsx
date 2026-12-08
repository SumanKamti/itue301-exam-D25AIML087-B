import React, { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Video, Stethoscope } from 'lucide-react'
import { useAuth } from '../AuthContext'
import { Brand } from '../components/NavBar'
import { request } from '../api'

export default function LoginPage() {
  const { login, token, role } = useAuth()
  const navigate = useNavigate()
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      if (register) await request('/auth/register', { method: 'POST', body: fields })
      const access = await login({ email: fields.email, password: fields.password })
      navigate(access === 'doctor' ? '/doctor' : '/my-appointments', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return <div className="welcome">
    <aside><Brand/><div className="intro">
      <div className="art"><CalendarCheck size={92} strokeWidth={1.4}/><i><Video/></i><i><Stethoscope/></i></div>
      <h1>Your clinic visits,<br/>in one place.</h1>
      <p>Book a time with your doctor, choose a video or in-person visit, and track your appointments.</p>
    </div></aside>
    <main className="login"><form onSubmit={submit}>
      <h2>{register ? 'Create an account' : 'Welcome back'}</h2>
      <p>{register ? 'Register as a patient to book your first visit.' : 'Sign in to your MediSlot account.'}</p>
      {register && <><label>Full name<input name="name" required autoComplete="name"/></label>
        <label>Phone number<input name="phone" type="tel" pattern="[0-9]{10}" placeholder="10-digit number" required/></label></>}
      <label>Email address<input type="email" name="email" placeholder="you@example.com" required autoComplete="email"/></label>
      <label>Password<input type="password" name="password" minLength={8} placeholder="At least 8 characters" required autoComplete={register ? 'new-password' : 'current-password'}/></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}<ArrowRight size={18}/></button>
      <p className="switch">{register ? 'Already registered?' : 'New to MediSlot?'} <button type="button" className="text" disabled={busy} onClick={() => { setRegister(!register); setError('') }}>{register ? 'Sign in' : 'Create account'}</button></p>
    </form></main>
  </div>
}
