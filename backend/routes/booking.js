const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, cancelBooking, getBookingsByDate } = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/date/:date', getBookingsByDate);
router.put('/:id/cancel', cancelBooking);

module.exports = router;
