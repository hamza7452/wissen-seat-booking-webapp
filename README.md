# Wisson Seat Booking System

A hybrid office seat booking system built with React and Node.js. Employees book seats for their assigned batch days, admins manage holidays, and the system handles waitlists when seats run out.

## Tech Stack

- **Frontend** — React 18, Vite, Vanilla CSS, React Router, Axios
- **Backend** — Node.js, Express
- **Database** — MySQL with Sequelize ORM
- **Auth** — JWT (JSON Web Tokens), bcryptjs

---

## How to Run

### Requirements

- Node.js v18 or above
- MySQL running locally

---

### 1. Create the database

Open MySQL and run:

```sql
CREATE DATABASE wisson_seat;
```

---

### 2. Configure environment variables

Go into the `backend` folder and open the `.env` file. Fill in your MySQL credentials:

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=wisson_seat
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=any_random_secret_string
PORT=5000
```

---

### 3. Install backend dependencies and seed the database

```bash
cd backend
npm install
node seed/seed.js
```

This creates 50 seats and 81 employee accounts in the database.

---

### 4. Start the backend

```bash
npm run dev
```

Runs on `http://localhost:5000`

---

### 5. Install frontend dependencies and start it

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`

---

## Login Credentials (after seeding)

| Role     | Email                      | Password    |
|----------|----------------------------|-------------|
| Admin    | admin@wisson.com           | admin123    |
| Employee | batch1.emp1@wisson.com     | password123 |
| Employee | batch2.emp1@wisson.com     | password123 |

---

## Project Structure

```
wisson-seat/
├── backend/
│   ├── config/database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── adminController.js
│   │   ├── seatController.js
│   │   └── leaveController.js
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── index.js
│   │   ├── Employee.js
│   │   ├── Seat.js
│   │   ├── Booking.js
│   │   ├── Holiday.js
│   │   ├── Leave.js
│   │   └── Waitlist.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── booking.js
│   │   ├── admin.js
│   │   ├── seat.js
│   │   └── leave.js
│   ├── seed/seed.js
│   ├── utils/scheduleHelper.js
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── SeatGrid.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── MyBookings.jsx
        │   ├── MyLeaves.jsx
        │   └── AdminHolidays.jsx
        └── App.jsx
```

---

## Features

- Employees register with a batch (Batch 1 or Batch 2) which determines which days they come to the office
- Seat booking is allowed only on working days within the employee's schedule
- 40 reserved seats and 10 floating seats — on non-batch days only floating seats are available
- If all seats are full, the employee is added to a waitlist with a position number
- When a booking is cancelled, the next person in the waitlist gets promoted
- Admins can mark specific dates as holidays — no bookings allowed on those days
- After 3 PM, employees can only book for the next working day
- Employees with accounts older than 14 days must have at least 5 days of attendance in the last 14 days to be eligible to book
- Employees can apply for leave with an optional reason and cancel upcoming leaves
- The hybrid week schedule is calculated mathematically from the ISO week number, no hardcoded dates

---

## API Endpoints

**Auth**
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

**Bookings**
```
POST   /api/bookings
GET    /api/bookings/my
GET    /api/bookings/date/:date
PUT    /api/bookings/:id/cancel
```

**Seats**
```
GET    /api/seats?date=YYYY-MM-DD
GET    /api/seats/all
```

**Leaves**
```
POST   /api/leaves
GET    /api/leaves/my
DELETE /api/leaves/:id
```

**Admin** (admin role required)
```
GET    /api/admin/stats
GET    /api/admin/holidays
POST   /api/admin/holidays
DELETE /api/admin/holidays/:id
GET    /api/admin/employees
GET    /api/admin/bookings
```

---

## Hybrid Schedule

Week type is determined from the ISO week number of the selected date:

```
Odd week  = Week 1 → Batch 1 comes Mon–Wed, Batch 2 comes Thu–Fri
Even week = Week 2 → Batch 2 comes Mon–Wed, Batch 1 comes Thu–Fri
```

---

## Database Tables

| Table     | Description                              |
|-----------|------------------------------------------|
| employees | All user accounts including admins       |
| seats     | 40 reserved + 10 floating seats          |
| bookings  | Seat bookings with confirmed/cancelled status |
| holidays  | Dates blocked by admin                   |
| leaves    | Employee leave records                   |
| waitlist  | Queue when all seats are booked          |
