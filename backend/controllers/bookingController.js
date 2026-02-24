const { Op } = require('sequelize');
const { sequelize, Booking, Seat, Employee, Holiday, Waitlist } = require('../models');
const {
  isWeekend,
  isEmployeeBatchDay,
  getValidBookingDate,
  getMainBatchForDate,
  formatDate,
} = require('../utils/scheduleHelper');

const createBooking = async (req, res) => {
  const { booking_date } = req.body;
  const employeeId = req.employee.id;
  const employeeBatch = req.employee.batch;

  if (!booking_date) {
    return res.status(400).json({ message: 'Booking date is required.' });
  }

  if (isWeekend(booking_date)) {
    return res.status(400).json({ message: 'Bookings are not allowed on weekends.' });
  }


  const timeCheck = getValidBookingDate(booking_date);
  if (!timeCheck.valid) {
    return res.status(400).json({ message: timeCheck.message });
  }

  // ── Rule 2: No holidays ────────────────────────────────────
  const holiday = await Holiday.findOne({ where: { holiday_date: booking_date } });
  if (holiday) {
    return res.status(400).json({
      message: `Booking not allowed. ${booking_date} is a holiday${holiday.description ? ': ' + holiday.description : ''}.`,
    });
  }

  const today = new Date();
  const fourteenDaysAgo = new Date(today);
  fourteenDaysAgo.setDate(today.getDate() - 14);

  const employeeRecord = await Employee.findByPk(employeeId);
  const accountAgeDays = Math.floor((today - new Date(employeeRecord.createdAt)) / (1000 * 60 * 60 * 24));

  if (accountAgeDays >= 14) {
    const attendanceCount = await Booking.count({
      where: {
        employee_id: employeeId,
        status: 'confirmed',
        booking_date: {
          [Op.between]: [formatDate(fourteenDaysAgo), formatDate(today)],
        },
      },
    });

    if (attendanceCount < 5) {
      return res.status(400).json({
        message: `You must have at least 5 days of attendance in the last 14 days. You have ${attendanceCount} days.`,
      });
    }
  }

  const isOnBatchDay = isEmployeeBatchDay(employeeBatch, booking_date);
  const allowedSeatTypes = isOnBatchDay ? ['reserved', 'floating'] : ['floating'];

  const transaction = await sequelize.transaction();

  try {
    const existingBooking = await Booking.findOne({
      where: { employee_id: employeeId, booking_date, status: 'confirmed' },
      transaction,
    });

    if (existingBooking) {
      await transaction.rollback();
      return res.status(409).json({ message: 'You already have a booking for this date.' });
    }

    const bookedSeatIds = await Booking.findAll({
      where: { booking_date, status: 'confirmed' },
      attributes: ['seat_id'],
      transaction,
      lock: true,
    }).then(bookings => bookings.map(b => b.seat_id));

    const availableSeat = await Seat.findOne({
      where: {
        seat_type: { [Op.in]: allowedSeatTypes },
        is_active: true,
        id: { [Op.notIn]: bookedSeatIds.length ? bookedSeatIds : [0] },
      },
      transaction,
      lock: true,
    });

    if (!availableSeat) {
      await transaction.rollback();

      const existingWaitlist = await Waitlist.findOne({
        where: { employee_id: employeeId, booking_date, status: 'waiting' },
      });

      if (existingWaitlist) {
        return res.status(409).json({
          message: 'All seats are full. You are already in the waitlist.',
          waitlistPosition: existingWaitlist.position,
        });
      }

      const lastWaitlistEntry = await Waitlist.findOne({
        where: { booking_date },
        order: [['position', 'DESC']],
      });

      const nextPosition = lastWaitlistEntry ? lastWaitlistEntry.position + 1 : 1;

      const waitlistEntry = await Waitlist.create({
        employee_id: employeeId,
        booking_date,
        position: nextPosition,
        status: 'waiting',
      });

      return res.status(200).json({
        message: `All seats are full. You have been added to the waitlist at position ${nextPosition}.`,
        waitlistPosition: nextPosition,
        waitlist: true,
      });
    }

    let booking = await Booking.findOne({
      where: { employee_id: employeeId, booking_date },
      transaction,
    });

    if (booking) {
      await booking.update({ seat_id: availableSeat.id, status: 'confirmed' }, { transaction });
    } else {
      booking = await Booking.create({
        employee_id: employeeId,
        seat_id: availableSeat.id,
        booking_date,
        status: 'confirmed',
      }, { transaction });
    }

    await transaction.commit();

    res.status(201).json({
      message: 'Seat booked successfully!',
      booking: {
        id: booking.id,
        seat_number: availableSeat.seat_number,
        seat_type: availableSeat.seat_type,
        booking_date,
        status: booking.status,
        is_batch_day: isOnBatchDay,
      },
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Booking error:', error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'This seat was just booked by someone else. Please try again.' });
    }

    res.status(500).json({ message: 'Booking failed.', error: error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { employee_id: req.employee.id },
      include: [{ model: Seat, attributes: ['seat_number', 'seat_type'] }],
      order: [['booking_date', 'DESC']],
    });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings.', error: error.message });
  }
};

const cancelBooking = async (req, res) => {
  const { id } = req.params;
  const employeeId = req.employee.id;

  const transaction = await sequelize.transaction();

  try {
    const booking = await Booking.findOne({
      where: { id, employee_id: employeeId, status: 'confirmed' },
      include: [{ model: Seat }],
      transaction,
    });

    if (!booking) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Booking not found or already cancelled.' });
    }

    const today = formatDate(new Date());
    if (booking.booking_date < today) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Cannot cancel a past booking.' });
    }

    booking.status = 'cancelled';
    await booking.save({ transaction });

    const firstInWaitlist = await Waitlist.findOne({
      where: { booking_date: booking.booking_date, status: 'waiting' },
      order: [['position', 'ASC']],
      transaction,
    });

    if (firstInWaitlist) {
      await Booking.create({
        employee_id: firstInWaitlist.employee_id,
        seat_id: booking.seat_id,
        booking_date: booking.booking_date,
        status: 'confirmed',
      }, { transaction });

      firstInWaitlist.status = 'promoted';
      await firstInWaitlist.save({ transaction });
    }

    await transaction.commit();

    res.json({
      message: 'Booking cancelled successfully.',
      promoted: firstInWaitlist ? 'A waitlisted employee has been assigned the seat.' : null,
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Cancellation failed.', error: error.message });
  }
};

const getBookingsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const mainBatch = getMainBatchForDate(date);

    const bookings = await Booking.findAll({
      where: { booking_date: date, status: 'confirmed' },
      include: [
        { model: Employee, attributes: ['id', 'name', 'batch'] },
        { model: Seat, attributes: ['seat_number', 'seat_type'] },
      ],
    });

    const totalBookedSeats = bookings.length;
    const totalSeats = 50;

    res.json({
      date,
      mainBatch,
      totalSeats,
      bookedSeats: totalBookedSeats,
      availableSeats: totalSeats - totalBookedSeats,
      bookings,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings for date.', error: error.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking, getBookingsByDate };
