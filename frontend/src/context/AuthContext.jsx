import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedEmployee = localStorage.getItem('employee')
    const token = localStorage.getItem('token')

    if (savedEmployee && token) {
      setEmployee(JSON.parse(savedEmployee))
    }

    setLoading(false)
  }, [])

  const login = (token, employeeData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('employee', JSON.stringify(employeeData))
    setEmployee(employeeData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('employee')
    setEmployee(null)
  }

  return (
    <AuthContext.Provider value={{ employee, login, logout, loading, isAdmin: employee?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
