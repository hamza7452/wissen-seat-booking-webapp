import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import MyBookings from './pages/MyBookings'
import MyLeaves from './pages/MyLeaves'
import AdminHolidays from './pages/AdminHolidays'

function ProtectedRoute({ children }) {
  const { employee, loading } = useAuth()

  if (loading) return <div className="loading">Loading...</div>
  if (!employee) return <Navigate to="/login" replace />

  return children
}

function AdminRoute({ children }) {
  const { employee, loading } = useAuth()

  if (loading) return <div className="loading">Loading...</div>
  if (!employee) return <Navigate to="/login" replace />
  if (employee.role !== 'admin') return <Navigate to="/dashboard" replace />

  return children
}

function AppRoutes() {
  const { employee } = useAuth()

  return (
    <>
      {employee && <Navbar />}

      <Routes>
        <Route path="/login" element={!employee ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!employee ? <Register /> : <Navigate to="/dashboard" />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/my-leaves" element={<ProtectedRoute><MyLeaves /></ProtectedRoute>} />

        <Route path="/admin/holidays" element={<AdminRoute><AdminHolidays /></AdminRoute>} />

        <Route path="/" element={<Navigate to={employee ? "/dashboard" : "/login"} />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
