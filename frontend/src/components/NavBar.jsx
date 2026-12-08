import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Activity, LogOut } from 'lucide-react'
import { useAuth } from '../AuthContext'

export function Brand() {
  return <span className="brand"><i><Activity size={25}/></i>MediSlot</span>
}

export default function NavBar() {
  const { token, user, role, logout } = useAuth()
  const { pathname } = useLocation()
  if (!token) return null
  const links = role === 'doctor' ? [['/doctor','Doctor panel']] :
    [['/my-appointments','My appointments'],['/book','Book a visit']]
  return <header><div className="bar">
    <Brand/>
    <nav>{links.map(([path, label]) =>
      <Link key={path} aria-current={pathname === path ? 'page' : undefined} to={path}>{label}</Link>
    )}</nav>
    <div className="account"><span>{user.name}</span>
      <button className="icon" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={19}/></button>
    </div>
  </div></header>
}
