const express = require('express');
const router = express.Router();
const { applyLeave, getMyLeaves, cancelLeave } = require('../controllers/leaveController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', applyLeave);
router.get('/my', getMyLeaves);
router.delete('/:id', cancelLeave);

module.exports = router;
