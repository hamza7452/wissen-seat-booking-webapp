const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { sequelize, Employee, Seat, Holiday } = require('../models');

async function seed() {
  try {
    console.log('🌱 Starting database seed...\n');

    await sequelize.sync({ force: true });
    console.log('✅ Tables created\n');

    const seats = [];

    for (let i = 1; i <= 40; i++) {
      seats.push({ seat_number: `S${i}`, seat_type: 'reserved' });
    }

    for (let i = 41; i <= 50; i++) {
      seats.push({ seat_number: `S${i}`, seat_type: 'floating' });
    }

    await Seat.bulkCreate(seats);
    console.log('✅ 50 seats created (40 reserved + 10 floating)\n');

    const password = await bcrypt.hash('password123', 10);
    const employees = [];

    employees.push({
      name: 'Admin User',
      email: 'admin@wisson.com',
      password: await bcrypt.hash('admin123', 10),
      batch: 'batch1',
      role: 'admin',
    });

    for (let i = 1; i <= 40; i++) {
      employees.push({
        name: `Batch1 Employee ${i}`,
        email: `batch1.emp${i}@wisson.com`,
        password,
        batch: 'batch1',
        role: 'employee',
      });
    }

    for (let i = 1; i <= 40; i++) {
      employees.push({
        name: `Batch2 Employee ${i}`,
        email: `batch2.emp${i}@wisson.com`,
        password,
        batch: 'batch2',
        role: 'employee',
      });
    }

    await Employee.bulkCreate(employees);
    console.log('✅ 81 employees created (1 admin + 40 batch1 + 40 batch2)\n');

    const year = new Date().getFullYear();
    const holidays = [
      { holiday_date: `${year}-03-23`, description: 'Pakistan Day' },
      { holiday_date: `${year}-08-14`, description: 'Independence Day' },
      { holiday_date: `${year}-12-25`, description: 'Christmas / Quaid-e-Azam Day' },
    ];

    await Holiday.bulkCreate(holidays, { ignoreDuplicates: true });
    console.log('✅ Sample holidays added\n');

    console.log('🎉 Seeding complete!\n');
    console.log('Credentials to use:');
    console.log('  Admin    → admin@wisson.com / admin123');
    console.log('  Employee → batch1.emp1@wisson.com / password123');
    console.log('  Employee → batch2.emp1@wisson.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
