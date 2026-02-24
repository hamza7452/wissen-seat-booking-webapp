import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { employee, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">🪑 Wisson Seat</div>

      <div className="navbar-links">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
          Dashboard
        </NavLink>

        <NavLink to="/my-bookings" className={({ isActive }) => isActive ? 'active' : ''}>
          My Bookings
        </NavLink>

        <NavLink to="/my-leaves" className={({ isActive }) => isActive ? 'active' : ''}>
          My Leaves
        </NavLink>

        {isAdmin && (
          <NavLink to="/admin/holidays" className={({ isActive }) => isActive ? 'active' : ''}>
            Admin
          </NavLink>
        )}

        <span className="navbar-user">👤 {employee?.name}</span>

        <button className="btn btn-outline btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar
