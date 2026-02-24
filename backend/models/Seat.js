const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Seat = sequelize.define('Seat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  seat_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  seat_type: {
    type: DataTypes.ENUM('reserved', 'floating'),
    allowNull: false,
    defaultValue: 'reserved',
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'seats',
  timestamps: true,
});

module.exports = Seat;
