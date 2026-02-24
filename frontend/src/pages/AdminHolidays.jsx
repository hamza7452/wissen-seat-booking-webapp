import React, { useState, useEffect } from 'react'
import api from '../api/axios'

function AdminHolidays() {
  const [holidays, setHolidays] = useState([])
  const [stats, setStats] = useState(null)
  const [form, setForm] = useState({ holiday_date: '', description: '' })
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)
  const [activeTab, setActiveTab] = useState('holidays')
  const [employees, setEmployees] = useState([])

  useEffect(() => {
    fetchHolidays()
    fetchStats()
  }, [])

  const fetchHolidays = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/holidays')
      setHolidays(res.data)
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load holidays.' })
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch (err) {
      console.error('Stats failed:', err)
    }
  }

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/admin/employees')
      setEmployees(res.data)
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load employees.' })
    }
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'employees' && employees.length === 0) {
      fetchEmployees()
    }
    setMessage(null)
  }

  const handleAddHoliday = async (e) => {
    e.preventDefault()
    setMessage(null)

    try {
      await api.post('/admin/holidays', form)
      setMessage({ type: 'success', text: 'Holiday added successfully.' })
      setForm({ holiday_date: '', description: '' })
      fetchHolidays()
      fetchStats()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add holiday.' })
    }
  }

  const handleDeleteHoliday = async (id) => {
    if (!window.confirm('Delete this holiday?')) return

    try {
      await api.delete(`/admin/holidays/${id}`)
      setMessage({ type: 'success', text: 'Holiday deleted.' })
      fetchHolidays()
      fetchStats()
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete holiday.' })
    }
  }

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h2>Admin Panel</h2>
        <p>Manage holidays and view employee data.</p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.totalEmployees}</div>
            <div className="stat-label">Total Employees</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--success)' }}>{stats.totalBookingsToday}</div>
            <div className="stat-label">Bookings Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--primary)' }}>{stats.availableSeatsToday}</div>
            <div className="stat-label">Available Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--warning)' }}>{stats.totalWaitlistToday}</div>
            <div className="stat-label">Waitlisted Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-number" style={{ color: 'var(--danger)' }}>{stats.totalHolidays}</div>
            <div className="stat-label">Total Holidays</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button
          className={`btn ${activeTab === 'holidays' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handleTabChange('holidays')}
        >
          🗓️ Holidays
        </button>
        <button
          className={`btn ${activeTab === 'employees' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handleTabChange('employees')}
        >
          👥 Employees
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type === 'error' ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      {activeTab === 'holidays' && (
        <>
          <div className="card">
            <div className="card-title">Add Holiday</div>
            <form onSubmit={handleAddHoliday} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Holiday Date</label>
                <input
                  type="date"
                  className="form-input"
                  style={{ width: 'auto' }}
                  value={form.holiday_date}
                  onChange={(e) => setForm({ ...form, holiday_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 200 }}>
                <label className="form-label">Description (optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Eid ul-Fitr"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary">Add Holiday</button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">All Holidays ({holidays.length})</div>
            {loading ? (
              <div className="loading">Loading...</div>
            ) : holidays.length === 0 ? (
              <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '20px 0' }}>
                No holidays added yet.
              </p>
            ) : (
              <ul className="holiday-list">
                {holidays.map((h) => (
                  <li key={h.id} className="holiday-item">
                    <div>
                      <strong>{h.holiday_date}</strong>
                      {h.description && <span style={{ color: 'var(--text-light)', marginLeft: 10, fontSize: '0.88rem' }}>— {h.description}</span>}
                    </div>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteHoliday(h.id)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {activeTab === 'employees' && (
        <div className="card">
          <div className="card-title">All Employees ({employees.length})</div>
          {employees.length === 0 ? (
            <div className="loading">Loading employees...</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Batch</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp, index) => (
                    <tr key={emp.id}>
                      <td>{index + 1}</td>
                      <td>{emp.name}</td>
                      <td>{emp.email}</td>
                      <td>
                        <span className="badge badge-reserved">
                          {emp.batch === 'batch1' ? 'Batch 1' : 'Batch 2'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${emp.role === 'admin' ? 'badge-floating' : 'badge-confirmed'}`}>
                          {emp.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminHolidays
