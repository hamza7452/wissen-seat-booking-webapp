import React, { useState, useEffect } from 'react'
import api from '../api/axios'

function MyLeaves() {
  const [leaves, setLeaves] = useState([])
  const [form, setForm] = useState({ leave_date: '', reason: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    setLoading(true)
    try {
      const res = await api.get('/leaves/my')
      setLeaves(res.data)
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load leave records.' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const res = await api.post('/leaves', form)
      setMessage({ type: 'success', text: res.data.message })
      setForm({ leave_date: '', reason: '' })
      fetchLeaves()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to apply leave.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave application?')) return
    setMessage(null)

    try {
      const res = await api.delete(`/leaves/${id}`)
      setMessage({ type: 'success', text: res.data.message })
      fetchLeaves()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to cancel leave.' })
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h2>My Leaves</h2>
        <p>Apply for leave and view your leave history.</p>
      </div>

      <div className="card">
        <div className="card-title">Apply for Leave</div>

        {message && (
          <div className={`alert alert-${message.type === 'error' ? 'error' : 'success'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Leave Date</label>
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={form.leave_date}
              min={today}
              onChange={(e) => setForm({ ...form, leave_date: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 200 }}>
            <label className="form-label">Reason (optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Medical appointment"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Applying...' : 'Apply Leave'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-title">Leave History ({leaves.length})</div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : leaves.length === 0 ? (
          <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '20px 0' }}>
            No leave records found.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>Applied On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td><strong>{leave.leave_date}</strong></td>
                    <td>{leave.reason || <span style={{ color: 'var(--text-light)' }}>—</span>}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                      {new Date(leave.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      {leave.leave_date >= today ? (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(leave.id)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-light)', fontSize: '0.8rem' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default MyLeaves
