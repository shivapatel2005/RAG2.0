import { createContext, useContext, useState } from 'react'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  // In-memory only — never persisted to localStorage, so the admin key
  // doesn't linger in browser storage. Re-entering it each session is the
  // intentional tradeoff for a small single-admin dashboard.
  const [adminKey, setAdminKey] = useState('')
  const isAuthenticated = Boolean(adminKey)

  return (
    <AdminAuthContext.Provider value={{ adminKey, setAdminKey, isAuthenticated }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
