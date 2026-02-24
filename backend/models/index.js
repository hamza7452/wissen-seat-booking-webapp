const sequelize = require('../config/database');

const Employee = require('./Employee');
const Seat = require('./Seat');
const Booking = require('./Booking');
const Holiday = require('./Holiday');
const Leave = require('./Leave');
const Waitlist = require('./Waitlist');

// Associations

Employee.hasMany(Booking, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Booking.belongsTo(Employee, { foreignKey: 'employee_id' });

Seat.hasMany(Booking, { foreignKey: 'seat_id', onDelete: 'CASCADE' });
Booking.belongsTo(Seat, { foreignKey: 'seat_id' });

Employee.hasMany(Waitlist, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Waitlist.belongsTo(Employee, { foreignKey: 'employee_id' });

Employee.hasMany(Leave, { foreignKey: 'employee_id', onDelete: 'CASCADE' });
Leave.belongsTo(Employee, { foreignKey: 'employee_id' });

module.exports = {
  sequelize,
  Employee,
  Seat,
  Booking,
  Holiday,
  Leave,
  Waitlist,
};
