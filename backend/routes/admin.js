const express = require('express');
const router = express.Router();
const { addHoliday, getHolidays, deleteHoliday, getAllEmployees, getAllBookings, getStats } = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/stats', getStats);
router.get('/holidays', getHolidays);
router.post('/holidays', addHoliday);
router.delete('/holidays/:id', deleteHoliday);
router.get('/employees', getAllEmployees);
router.get('/bookings', getAllBookings);

module.exports = router;
