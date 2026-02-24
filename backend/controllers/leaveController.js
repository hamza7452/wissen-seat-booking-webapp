const { Leave } = require('../models');
const { Op } = require('sequelize');

const applyLeave = async (req, res) => {
  const { leave_date, reason } = req.body;
  const employeeId = req.employee.id;

  if (!leave_date) {
    return res.status(400).json({ message: 'Leave date is required.' });
  }

  const day = new Date(leave_date).getDay();
  if (day === 0 || day === 6) {
    return res.status(400).json({ message: 'Leave cannot be applied on weekends.' });
  }

  try {
    const existing = await Leave.findOne({ where: { employee_id: employeeId, leave_date } });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for leave on this date.' });
    }

    const leave = await Leave.create({ employee_id: employeeId, leave_date, reason: reason || null });

    res.status(201).json({ message: 'Leave applied successfully.', leave });
  } catch (error) {
    res.status(500).json({ message: 'Failed to apply leave.', error: error.message });
  }
};

const getMyLeaves = async (req, res) => {
  const employeeId = req.employee.id;

  try {
    const leaves = await Leave.findAll({
      where: { employee_id: employeeId },
      order: [['leave_date', 'DESC']],
    });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leaves.', error: error.message });
  }
};

const cancelLeave = async (req, res) => {
  const employeeId = req.employee.id;
  const { id } = req.params;

  try {
    const leave = await Leave.findOne({ where: { id, employee_id: employeeId } });

    if (!leave) {
      return res.status(404).json({ message: 'Leave record not found.' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (leave.leave_date < today) {
      return res.status(400).json({ message: 'Cannot cancel a leave that is already in the past.' });
    }

    await leave.destroy();
    res.json({ message: 'Leave cancelled successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel leave.', error: error.message });
  }
};

module.exports = { applyLeave, getMyLeaves, cancelLeave };
