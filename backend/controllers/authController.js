const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Employee } = require('../models');


const register = async (req, res) => {
  try {
    const { name, email, password, batch, role } = req.body;

    if (!name || !email || !password || !batch) {
      return res.status(400).json({ message: 'Name, email, password, and batch are required.' });
    }

    const existingEmployee = await Employee.findOne({ where: { email } });
    if (existingEmployee) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      name,
      email,
      password: hashedPassword,
      batch,
      role: role || 'employee',
    });

    res.status(201).json({
      message: 'Account created successfully.',
      employee: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        batch: employee.batch,
        role: employee.role,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const employee = await Employee.findOne({ where: { email } });
    if (!employee) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, employee.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        batch: employee.batch,
        role: employee.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful.',
      token,
      employee: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        batch: employee.batch,
        role: employee.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed.', error: error.message });
  }
};


const getMe = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.employee.id, {
      attributes: { exclude: ['password'] },
    });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch profile.', error: error.message });
  }
};

module.exports = { register, login, getMe };
