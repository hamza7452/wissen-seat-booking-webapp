import React, { useState, useEffect } from 'react'
import api from '../api/axios'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const res = await api.get('/bookings/my')
      setBookings(res.data)
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load bookings.' })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return

    try {
      const res = await api.put(`/bookings/${bookingId}/cancel`)
      setMessage({ type: 'success', text: res.data.message })
      fetchBookings()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Cancellation failed.' })
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h2>My Bookings</h2>
        <p>All your upcoming and past seat bookings.</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type === 'error' ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '30px 0' }}>
            No bookings found. Go to the Dashboard to book a seat!
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Seat</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.booking_date}</td>
                    <td>
                      <strong>{booking.Seat?.seat_number || '—'}</strong>
                    </td>
                    <td>
                      <span className={`badge badge-${booking.Seat?.seat_type === 'floating' ? 'floating' : 'reserved'}`}>
                        {booking.Seat?.seat_type || '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${booking.status}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      {booking.status === 'confirmed' && booking.booking_date >= today ? (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(booking.id)}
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

export default MyBookings
