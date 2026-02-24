const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Waitlist = sequelize.define('Waitlist', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  booking_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  position: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('waiting', 'promoted', 'cancelled'),
    defaultValue: 'waiting',
  },
}, {
  tableName: 'waitlist',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'booking_date'],
      name: 'unique_waitlist_employee_date',
    },
  ],
});

module.exports = Waitlist;
