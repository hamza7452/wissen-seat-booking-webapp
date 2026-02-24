const express = require('express');
const router = express.Router();
const { getSeatAvailability, getAllSeats } = require('../controllers/seatController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', getSeatAvailability);
router.get('/all', getAllSeats);

module.exports = router;
