import React, { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import SeatGrid from '../components/SeatGrid'

function formatDate(date) {
  const d = new Date(date)
  return d.toISOString().split('T')[0]
}

function getToday() {
  return formatDate(new Date())
}

function isAfter3PM() {
  return new Date().getHours() >= 15
}

function getNextWorkingDay() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1)
  }
  return formatDate(d)
}

function getWeekTypeLabel(date) {
  const d = new Date(date)
  const startOfYear = new Date(d.getFullYear(), 0, 1)
  const diff = d - startOfYear
  const oneWeek = 7 * 24 * 60 * 60 * 1000
  const weekNumber = Math.ceil((diff / oneWeek) + startOfYear.getDay() / 7)
  return weekNumber % 2 !== 0 ? 'Week 1' : 'Week 2'
}

function Dashboard() {
  const { employee } = useAuth()

  const defaultDate = isAfter3PM() ? getNextWorkingDay() : getToday()

  const [selectedDate, setSelectedDate] = useState(defaultDate)
  const [seats, setSeats] = useState([])
  const [seatSummary, setSeatSummary] = useState(null)
  const [bookingInfo, setBookingInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (selectedDate) {
      fetchSeats(selectedDate)
      checkExistingBooking(selectedDate)
    }
  }, [selectedDate])

  const fetchSeats = async (date) => {
    setLoading(true)
    try {
      const res = await api.get(`/seats?date=${date}`)
      setSeats(res.data.seats)
      setSeatSummary(res.data.summary)
    } catch (err) {
      console.error('Failed to fetch seats:', err)
    } finally {
      setLoading(false)
    }
  }

  const checkExistingBooking = async (date) => {
    try {
      const res = await api.get('/bookings/my')
      const existing = res.data.find(b => b.booking_date === date && b.status === 'confirmed')
      setBookingInfo(existing || null)
    } catch (err) {
      console.error('Failed to check booking:', err)
    }
  }

  const handleBookSeat = async () => {
    setBookingLoading(true)
    setMessage(null)

    try {
      const res = await api.post('/bookings', { booking_date: selectedDate })

      if (res.data.waitlist) {
        setMessage({ type: 'warning', text: res.data.message })
      } else {
        setMessage({ type: 'success', text: `✅ ${res.data.message} Seat: ${res.data.booking.seat_number}` })
        setBookingInfo(res.data.booking)
        fetchSeats(selectedDate)
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed.' })
    } finally {
      setBookingLoading(false)
    }
  }

  const dayOfWeek = new Date(selectedDate).getDay()
  const isMonToWed = dayOfWeek >= 1 && dayOfWeek <= 3
  const isThurFri = dayOfWeek === 4 || dayOfWeek === 5
  const weekType = getWeekTypeLabel(selectedDate)
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

  let mainBatch = null
  if (!isWeekend) {
    if (weekType === 'Week 1') mainBatch = isMonToWed ? 'batch1' : isThurFri ? 'batch2' : null
    else mainBatch = isMonToWed ? 'batch2' : isThurFri ? 'batch1' : null
  }

  const isBatchDay = mainBatch === employee?.batch

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h2>Book a Seat</h2>
        <p>Select a date and book your seat for the day.</p>
      </div>

      <div className="info-box">
        You are in <span>{employee?.batch === 'batch1' ? 'Batch 1' : 'Batch 2'}</span>.
        {' '}Selected date is <span>{weekType}</span> — {' '}
        {isWeekend
          ? '⛔ Weekend (no bookings)'
          : isBatchDay
          ? `✅ Your batch day (reserved + floating seats available)`
          : `⚠️ Not your batch day (only floating seats available)`}
      </div>

      <div className="card">
        <div className="date-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Select Booking Date</label>
            <input
              type="date"
              className="form-input"
              style={{ width: 'auto' }}
              value={selectedDate}
              min={getToday()}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setMessage(null)
              }}
            />
          </div>

          {isAfter3PM() && (
            <div className="alert alert-warning" style={{ marginBottom: 0, padding: '8px 14px' }}>
              ⏰ It's after 3 PM. You can only book for the next working day.
            </div>
          )}
        </div>

        {message && (
          <div className={`alert alert-${message.type === 'error' ? 'error' : message.type === 'warning' ? 'warning' : 'success'}`}>
            {message.text}
          </div>
        )}

        {bookingInfo && (
          <div className="alert alert-success">
            ✅ You already have a booking for this date — Seat <strong>{bookingInfo.seat_number || bookingInfo.Seat?.seat_number}</strong>
          </div>
        )}

        {!bookingInfo && !isWeekend && (
          <button
            className="btn btn-primary"
            onClick={handleBookSeat}
            disabled={bookingLoading}
            style={{ marginTop: 4 }}
          >
            {bookingLoading ? 'Booking...' : '🪑 Book Seat'}
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-title">Seat Availability — {selectedDate}</div>

        {seatSummary && (
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-number">{seatSummary.total}</div>
              <div className="stat-label">Total Seats</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: 'var(--success)' }}>{seatSummary.available}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: 'var(--danger)' }}>{seatSummary.booked}</div>
              <div className="stat-label">Booked</div>
            </div>
            <div className="stat-card">
              <div className="stat-number" style={{ color: '#e67e22' }}>{seatSummary.floating_total}</div>
              <div className="stat-label">Floating Seats</div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading seats...</div>
        ) : (
          <SeatGrid seats={seats} />
        )}
      </div>
    </div>
  )
}

export default Dashboard
