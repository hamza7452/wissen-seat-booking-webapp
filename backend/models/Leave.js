const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Leave = sequelize.define('Leave', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  leave_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  reason: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
}, {
  tableName: 'leaves',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'leave_date'],
      name: 'unique_employee_leave_date',
    },
  ],
});

module.exports = Leave;
