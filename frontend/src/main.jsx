import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import NavBar from './components/NavBar'
import LoginPage from './pages/LoginPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import { lazy, Suspense } from 'react'
import './style.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))

function App() {
  return <BrowserRouter><AuthProvider>
    <NavBar/>
    <Routes>
      <Route path="/" element={<LoginPage/>}/>
      <Route path="/book" element={<ProtectedRoute><BookAppointmentPage/></ProtectedRoute>}/>
      <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage/></ProtectedRoute>}/>
      <Route path="/doctor" element={<ProtectedRoute requiredRole="doctor">
        <Suspense fallback={<main>Loading doctor tools…</main>}><DoctorPanel/></Suspense>
      </ProtectedRoute>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  </AuthProvider></BrowserRouter>
}
createRoot(document.getElementById('root')).render(<App/>)
