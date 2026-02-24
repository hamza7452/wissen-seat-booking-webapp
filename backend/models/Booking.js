const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  seat_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  booking_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('confirmed', 'cancelled'),
    allowNull: false,
    defaultValue: 'confirmed',
  },
}, {
  tableName: 'bookings',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'booking_date'],
      name: 'unique_employee_date',
    },
    {
      unique: true,
      fields: ['seat_id', 'booking_date'],
      name: 'unique_seat_date',
    },
  ],
});

module.exports = Booking;
