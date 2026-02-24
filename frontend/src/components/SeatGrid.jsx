function SeatGrid({ seats }) {
  if (!seats || seats.length === 0) {
    return <p style={{ color: 'var(--text-light)', fontSize: '0.88rem' }}>No seat data available.</p>
  }

  return (
    <div>
      <div className="seat-grid">
        {seats.map((seat) => {
          let className = 'seat '
          if (seat.is_booked) {
            className += 'seat-booked'
          } else if (seat.seat_type === 'floating') {
            className += 'seat-floating'
          } else {
            className += 'seat-available'
          }

          return (
            <div key={seat.id} className={className} title={`${seat.seat_number} - ${seat.seat_type} - ${seat.is_booked ? 'Booked' : 'Available'}`}>
              {seat.seat_number}
            </div>
          )
        })}
      </div>

      <div className="seat-legend">
        <div className="seat-legend-item">
          <div className="legend-dot" style={{ background: 'var(--primary-light)', border: '1.5px solid var(--primary)' }}></div>
          <span>Reserved - Available</span>
        </div>
        <div className="seat-legend-item">
          <div className="legend-dot" style={{ background: '#fff3e0', border: '1.5px solid #e67e22' }}></div>
          <span>Floating - Available</span>
        </div>
        <div className="seat-legend-item">
          <div className="legend-dot" style={{ background: '#f0f0f0', border: '1.5px solid #ddd' }}></div>
          <span>Booked</span>
        </div>
      </div>
    </div>
  )
}

export default SeatGrid
