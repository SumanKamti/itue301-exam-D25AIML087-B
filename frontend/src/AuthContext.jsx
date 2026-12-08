import React, { createContext, useContext, useState, useCallback } from 'react'
import { request } from './api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(sessionStorage.getItem('medislot')) || {})
  async function login(credentials) {
    const result = await request('/auth/login', { method: 'POST', body: credentials })
    sessionStorage.setItem('medislot', JSON.stringify(result))
    setSession(result)
    return result.role
  }
  const logout = useCallback(() => {
    sessionStorage.removeItem('medislot')
    setSession({})
  }, [])
  return <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>
}
