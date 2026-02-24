const { Seat, Booking } = require('../models');
const { Op } = require('sequelize');

const getSeatAvailability = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date query parameter is required.' });
    }

    const allSeats = await Seat.findAll({
      where: { is_active: true },
      order: [['seat_number', 'ASC']],
    });

    const bookedSeatIds = await Booking.findAll({
      where: { booking_date: date, status: 'confirmed' },
      attributes: ['seat_id'],
    }).then(bookings => bookings.map(b => b.seat_id));

    const seatsWithStatus = allSeats.map(seat => ({
      id: seat.id,
      seat_number: seat.seat_number,
      seat_type: seat.seat_type,
      is_booked: bookedSeatIds.includes(seat.id),
    }));

    res.json({
      date,
      seats: seatsWithStatus,
      summary: {
        total: allSeats.length,
        booked: bookedSeatIds.length,
        available: allSeats.length - bookedSeatIds.length,
        reserved_total: allSeats.filter(s => s.seat_type === 'reserved').length,
        floating_total: allSeats.filter(s => s.seat_type === 'floating').length,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch seat availability.', error: error.message });
  }
};

const getAllSeats = async (req, res) => {
  try {
    const seats = await Seat.findAll({
      where: { is_active: true },
      order: [['seat_number', 'ASC']],
    });
    res.json(seats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch seats.', error: error.message });
  }
};

module.exports = { getSeatAvailability, getAllSeats };
