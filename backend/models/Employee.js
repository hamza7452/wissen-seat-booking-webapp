const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  batch: {
    type: DataTypes.ENUM('batch1', 'batch2'),
    allowNull: false,
    defaultValue: 'batch1',
  },
  role: {
    type: DataTypes.ENUM('employee', 'admin'),
    allowNull: false,
    defaultValue: 'employee',
  },
}, {
  tableName: 'employees',
  timestamps: true,
});

module.exports = Employee;
