const { Holiday, Booking, Employee, Seat, Waitlist } = require('../models');
const { Op } = require('sequelize');


const addHoliday = async (req, res) => {
  try {
    const { holiday_date, description } = req.body;

    if (!holiday_date) {
      return res.status(400).json({ message: 'Holiday date is required.' });
    }

    const holiday = await Holiday.create({ holiday_date, description });

    res.status(201).json({
      message: 'Holiday added successfully.',
      holiday,
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'This date is already marked as a holiday.' });
    }
    res.status(500).json({ message: 'Failed to add holiday.', error: error.message });
  }
};


const getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.findAll({
      order: [['holiday_date', 'ASC']],
    });
    res.json(holidays);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch holidays.', error: error.message });
  }
};


const deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);

    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found.' });
    }

    await holiday.destroy();
    res.json({ message: 'Holiday deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete holiday.', error: error.message });
  }
};

const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.findAll({
      attributes: { exclude: ['password'] },
      order: [['name', 'ASC']],
    });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch employees.', error: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { status: 'confirmed' };
    if (startDate && endDate) {
      where.booking_date = { [Op.between]: [startDate, endDate] };
    }

    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Employee, attributes: ['id', 'name', 'email', 'batch'] },
        { model: Seat, attributes: ['seat_number', 'seat_type'] },
      ],
      order: [['booking_date', 'DESC']],
    });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings.', error: error.message });
  }
};

const getStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const totalEmployees = await Employee.count();
    const totalBookingsToday = await Booking.count({
      where: { booking_date: today, status: 'confirmed' },
    });
    const totalWaitlistToday = await Waitlist.count({
      where: { booking_date: today, status: 'waiting' },
    });
    const totalHolidays = await Holiday.count();

    res.json({
      totalEmployees,
      totalBookingsToday,
      availableSeatsToday: 50 - totalBookingsToday,
      totalWaitlistToday,
      totalHolidays,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats.', error: error.message });
  }
};

module.exports = { addHoliday, getHolidays, deleteHoliday, getAllEmployees, getAllBookings, getStats };
